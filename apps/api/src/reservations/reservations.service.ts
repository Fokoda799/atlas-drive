import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { PricingService } from '../pricing/pricing.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { ReservationStatus } from '@prisma/client';
import { RejectReservationDto } from './dto/rejected-reservation.dto';
import { ReservationStateService } from './reservation-state.service';
import { CancelReservationDto } from './dto/cancel-reservation.dto';
import { ListReservationsDto } from './dto/list-reservation.dto';

@Injectable()
export class ReservationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pricingService: PricingService,
    private readonly stateService: ReservationStateService,
  ) {}

  async findAll(dto: ListReservationsDto) {
    const page = dto.page;
    const limit = dto.limit;

    const where = {
      ...(dto.status
        ? {
            status: dto.status,
          }
        : {}),
    };

    const [items, total] = await this.prisma.withRetry(
      () =>
        this.prisma.$transaction([
          this.prisma.reservation.findMany({
            where,
            orderBy: {
              createdAt: 'desc',
            },
            skip: (page - 1) * limit,
            take: limit,
            include: {
              car: {
                select: {
                  id: true,
                  brand: true,
                  model: true,
                  registrationNumber: true,
                },
              },
            },
          }),

          this.prisma.reservation.count({
            where,
          }),
        ]),
      'list reservations',
    );

    return {
      data: items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const reservation = await this.prisma.withRetry(
      () =>
        this.prisma.reservation.findUnique({
          where: { id },

          include: {
            car: {
              include: {
                images: {
                  orderBy: {
                    position: 'asc',
                  },
                },
              },
            },
          },
        }),
      'find reservation',
    );

    if (!reservation) {
      throw new NotFoundException({
        code: 'RESERVATION_NOT_FOUND',
        message: 'Reservation not found.',
      });
    }

    return reservation;
  }

  async findOneByReference(referenceNumber: string) {
    const isValidReference = /^RES-\d+-[A-F0-9]{6}$/i.test(referenceNumber);
    if (!isValidReference) {
      throw new BadRequestException({
        code: 'INVALID_REFERENCE_NUMBER',
        message: 'Invalid reference number format.',
      });
    }

    const uniquePart = referenceNumber.split('-').pop() || "";

    const reservation = await this.prisma.withRetry(
      () => this.prisma.reservation.findFirst({
      where: {
        id: {
          endsWith: uniquePart.toLowerCase(),
        },
      },

      include: {
            car: {
              include: {
                images: {
                  orderBy: {
                    position: 'asc',
                  },
                },
              },
            },
          },
      }),
      'find reservation',
    );

    if (!reservation) {
      throw new NotFoundException({
        code: 'RESERVATION_NOT_FOUND',
        message: 'Reservation not found.',
      });
    }

    return reservation;
  }

  async create(dto: CreateReservationDto) {
    const pickupAt = new Date(dto.pickupAt);
    const returnAt = new Date(dto.returnAt);

    this.validateRentalPeriod(pickupAt, returnAt);

    return this.prisma.$transaction(async (tx) => {
      const car = await tx.car.findUnique({
        where: { id: dto.carId },
      });

      if (!car) {
        throw new NotFoundException({
          code: 'CAR_NOT_FOUND',
          message: 'Car not found.',
        });
      }

      if (car.status !== 'ACTIVE') {
        throw new ConflictException({
          code: 'CAR_UNAVAILABLE',
          message: 'This car is currently unavailable.',
        });
      }

      const overlappingConfirmedReservation = await tx.reservation.findFirst({
        where: {
          carId: car.id,
          status: ReservationStatus.CONFIRMED,
          pickupAt: { lt: returnAt },
          returnAt: { gt: pickupAt },
        },
        orderBy: { returnAt: 'asc' },
      });

      const status = overlappingConfirmedReservation
        ? ReservationStatus.WAITING
        : ReservationStatus.PENDING;

      const rentalDays = this.calculateRentalDays(pickupAt, returnAt);
      const basePricePerDay = Number(car.basePricePerDay);
      const markupRate = Number(car.markupRate);
      const customerPricePerDay = this.pricingService.calculateCustomerPrice(
        basePricePerDay,
        markupRate,
      );
      const totalPrice = this.pricingService.calculateTotal(
        customerPricePerDay,
        rentalDays,
      );

      const reservation = await tx.reservation.create({
        data: {
          carId: car.id,
          pickupCity: dto.pickupCity,
          pickupAddress: dto.pickupAddress,
          customerName: dto.customerName,
          customerPhone: dto.customerPhone,
          customerEmail: dto.customerEmail,
          pickupAt,
          returnAt,
          basePricePerDay,
          markupRate,
          customerPricePerDay,
          rentalDays,
          totalPrice,
          status,
          customerNotes: dto.customerNotes,
          expiresAt:
            status === ReservationStatus.PENDING
              ? new Date(Date.now() + 30 * 60 * 1000)
              : null,
        },
      });

      const referenceNumber = this.generateReferenceNumber(reservation.id);

      return {
        id: reservation.id,
        referenceNumber,
        status: reservation.status,
        pickupAt: reservation.pickupAt,
        returnAt: reservation.returnAt,
        rentalDays: reservation.rentalDays,
        customerPricePerDay: reservation.customerPricePerDay,
        totalPrice: reservation.totalPrice,
      };
    });
  }

  async confirm(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const reservation = await tx.reservation.findUnique({
        where: { id },
      });

      if (!reservation) {
        throw new NotFoundException({
          code: 'RESERVATION_NOT_FOUND',
          message: 'Reservation not found.',
        });
      }

      this.stateService.assertCanConfirm(reservation.status);

      const conflictingConfirmed = await tx.reservation.findFirst({
        where: {
          carId: reservation.carId,
          status: ReservationStatus.CONFIRMED,
          id: { not: reservation.id },
          pickupAt: { lt: reservation.returnAt },
          returnAt: { gt: reservation.pickupAt },
        },
      });

      if (conflictingConfirmed) {
        throw new ConflictException({
          code: 'CAR_UNAVAILABLE',
          message: 'The car is already reserved for this period.',
        });
      }

      const confirmed = await tx.reservation.update({
        where: { id: reservation.id },
        data: {
          status: ReservationStatus.CONFIRMED,
          confirmedAt: new Date(),
          expiresAt: null,
        },
      });

      return {
        id: confirmed.id,
        status: confirmed.status,
        confirmedAt: confirmed.confirmedAt,
      };
    });
  }

  async reject(id: string, dto: RejectReservationDto) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { id },
    });

    if (!reservation) {
      throw new NotFoundException({
        code: 'RESERVATION_NOT_FOUND',
        message: 'Reservation not found.',
      });
    }

    this.stateService.assertCanReject(reservation.status);

    const rejected = await this.prisma.reservation.update({
      where: { id },
      data: {
        status: ReservationStatus.REJECTED,
        rejectionReason: dto.reason,
        rejectedAt: new Date(),
      },
    });

    return {
      id: rejected.id,
      status: rejected.status,
      rejectionReason: rejected.rejectionReason,
      rejectedAt: rejected.rejectedAt,
    };
  }

  async cancel(id: string, dto: CancelReservationDto) {
    return this.prisma.$transaction(async (tx) => {
      const reservation = await tx.reservation.findUnique({
        where: { id },
      });

      if (!reservation) {
        throw new NotFoundException({
          code: 'RESERVATION_NOT_FOUND',
          message: 'Reservation not found.',
        });
      }

      this.stateService.assertCanCancel(reservation.status);

      const cancelled = await tx.reservation.update({
        where: {
          id: reservation.id,
        },
        data: {
          status: ReservationStatus.CANCELLED,
          cancellationReason: dto.reason,
          cancelledAt: new Date(),
          expiresAt: null,
        },
      });

      let promoted: any = null;

      if (reservation.status === ReservationStatus.CONFIRMED) {
        const nextWaiting = await tx.reservation.findFirst({
          where: {
            carId: reservation.carId,
            status: ReservationStatus.WAITING,
            pickupAt: { lt: reservation.returnAt },
            returnAt: { gt: reservation.pickupAt },
          },
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        });

        if (nextWaiting) {
          promoted = await tx.reservation.update({
            where: { id: nextWaiting.id },
            data: {
              status: ReservationStatus.PENDING,
              expiresAt: new Date(Date.now() + 30 * 60 * 1000),
            },
          });
        }
      }

      return {
        reservation: {
          id: cancelled.id,
          status: cancelled.status,
          cancelledAt: cancelled.cancelledAt,
        },
        promotedReservation: promoted
          ? {
              id: promoted.id,
              status: promoted.status,
            }
          : null,
      };
    });
  }

  async update(id: string, dto: Partial<CreateReservationDto>) {
    return this.prisma.$transaction(async (tx) => {
      const reservation = await tx.reservation.findUnique({
        where: { id },
      });

      if (!reservation) {
        throw new NotFoundException({
          code: 'RESERVATION_NOT_FOUND',
          message: 'Reservation not found.',
        });
      }

      if (
        reservation.status === ReservationStatus.CANCELLED ||
        reservation.status === ReservationStatus.REJECTED ||
        reservation.status === ReservationStatus.EXPIRED
      ) {
        throw new BadRequestException({
          code: 'INVALID_RESERVATION_STATUS',
          message: 'This reservation cannot be updated.',
        });
      }

      const nextPickupAt = dto.pickupAt
        ? new Date(dto.pickupAt)
        : reservation.pickupAt;
      const nextReturnAt = dto.returnAt
        ? new Date(dto.returnAt)
        : reservation.returnAt;

      if (nextReturnAt <= nextPickupAt) {
        throw new BadRequestException({
          code: 'INVALID_RENTAL_PERIOD',
          message: 'Return time must be after pickup time.',
        });
      }

      const conflictingReservation = await tx.reservation.findFirst({
        where: {
          carId: reservation.carId,
          id: { not: reservation.id },
          status: ReservationStatus.CONFIRMED,
          pickupAt: { lt: nextReturnAt },
          returnAt: { gt: nextPickupAt },
        },
      });

      if (conflictingReservation) {
        throw new ConflictException({
          code: 'CAR_UNAVAILABLE',
          message: 'This car is already reserved for the selected period.',
        });
      }

      const updated = await tx.reservation.update({
        where: { id },
        data: {
          ...(dto.pickupCity ? { pickupCity: dto.pickupCity } : {}),
          ...(dto.pickupAddress !== undefined
            ? { pickupAddress: dto.pickupAddress || null }
            : {}),
          ...(dto.customerName ? { customerName: dto.customerName } : {}),
          ...(dto.customerPhone ? { customerPhone: dto.customerPhone } : {}),
          ...(dto.customerEmail !== undefined
            ? { customerEmail: dto.customerEmail || null }
            : {}),
          ...(dto.pickupAt ? { pickupAt: nextPickupAt } : {}),
          ...(dto.returnAt ? { returnAt: nextReturnAt } : {}),
          ...(dto.customerNotes !== undefined
            ? { customerNotes: dto.customerNotes || null }
            : {}),
          ...(dto.pickupAt || dto.returnAt
            ? {
                expiresAt:
                  reservation.status === ReservationStatus.PENDING
                    ? new Date(Date.now() + 30 * 60 * 1000)
                    : null,
              }
            : {}),
        },
      });

      return {
        id: updated.id,
        status: updated.status,
        pickupAt: updated.pickupAt,
        returnAt: updated.returnAt,
      };
    });
  }

  private validateRentalPeriod(pickupAt: Date, returnAt: Date) {
    if (Number.isNaN(pickupAt.getTime()) || Number.isNaN(returnAt.getTime())) {
      throw new BadRequestException({
        code: 'INVALID_DATE',
        message: 'Invalid pickup or return date.',
      });
    }

    if (returnAt <= pickupAt) {
      throw new BadRequestException({
        code: 'INVALID_RENTAL_PERIOD',
        message: 'Return time must be after pickup time.',
      });
    }
  }

  private calculateRentalDays(pickupAt: Date, returnAt: Date): number {
    const duration = returnAt.getTime() - pickupAt.getTime();

    const day = 24 * 60 * 60 * 1000;

    return Math.ceil(duration / day);
  }

  private generateReferenceNumber(reservationId: string): string {
    const prefix = 'RES';
    const timestamp = Date.now();
    const uniquePart = reservationId.slice(-6).toUpperCase();

    return `${prefix}-${timestamp}-${uniquePart}`;
  }
}
