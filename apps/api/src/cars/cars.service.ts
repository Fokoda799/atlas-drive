import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateCarDto } from './dto/create-car.dto';
import { CheckCarAvailabilityDto } from './dto/check-car-availability.dto';
import { CarStatus, Prisma, ReservationStatus } from '@prisma/client';
import { PublicCarDto } from './dto/public-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateCarImageDto } from './dto/creat-car-image.dto';
import { UpdateCarImageDto } from './dto/update-car-image.dto';
import { CarSort, GetCarsDto } from './dto/get-cars.dto';
import { AdminCarDto } from './dto/admin-car.dto';

@Injectable()
export class CarsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  async findAll(dto: GetCarsDto) {
    const rentalPeriod = this.validateRentalDates(dto.pickupAt, dto.returnAt);

    const page = dto.page;
    const limit = dto.limit;
    const skip = (page - 1) * limit;

    const orderBy = {
      [CarSort.PRICE_LOW]: {
        basePricePerDay: 'asc' as const,
      },

      [CarSort.PRICE_HIGH]: {
        basePricePerDay: 'desc' as const,
      },

      [CarSort.NEWEST]: {
        year: 'desc' as const,
      },

      [CarSort.RECOMMENDED]: {
        createdAt: 'desc' as const,
      },
    }[dto.sort];

    const where = {
      status: {
        not: CarStatus.HIDDEN,
      },
      ...(dto.features && dto.features.length > 0
        ? {
            features: {
              hasSome: dto.features,
            },
          }
        : {}),
      ...(dto.category
        ? {
          category: dto.category,
        }
      : {}),
      ...(dto.brand
        ? {
            brand: {
              contains: dto.brand,
              mode: 'insensitive' as const,
            },
          }
        : {}),
      ...(dto.fuelType
        ? {
            fuelType: dto.fuelType,
          }
        : {}),
      ...(dto.transmission
        ? {
            transmission: dto.transmission,
          }
        : {}),
      ...(dto.seats
        ? {
            seats: dto.seats,
          }
        : {}),
    };

    const [cars, total] = await Promise.all([
      this.prisma.withRetry(
        () =>
          this.prisma.car.findMany({
            where,
            select: {
              id: true,
              brand: true,
              model: true,
              year: true,
              basePricePerDay: true,
              markupRate: true,
              category: true,
              transmission: true,
              fuelType: true,
              seats: true,
              doors: true,
              features: true,

              images: {
                where: {
                  position: 0,
                },
                select: {
                  id: true,
                  url: true,
                },
                take: 1,
              },

              ...(rentalPeriod
                ? {
                    reservations: {
                      where: {
                        status: ReservationStatus.CONFIRMED,
                        pickupAt: {
                          lt: rentalPeriod.returnAt,
                        },
                        returnAt: {
                          gt: rentalPeriod.pickupAt,
                        },
                      },
                      orderBy: {
                        returnAt: 'asc',
                      },
                      select: {
                        returnAt: true,
                      },
                    },
                  }
                : {}),
            },
            orderBy,
            skip,
            take: limit,
          }),
        'list cars',
      ),

      this.prisma.withRetry(
        () =>
          this.prisma.car.count({
            where,
          }),
        'count cars',
      ),
    ]);

    const data = cars.map((car) => {
      const conflictingReservation =
        rentalPeriod && car.reservations.length > 0
          ? car.reservations[0]
          : null;

      return this.toPublicCar(
        car,
        rentalPeriod
          ? {
              available: !conflictingReservation,
              availableFrom: conflictingReservation?.returnAt ?? null,
            }
          : undefined,
      );
    });

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async create(dto: CreateCarDto) {
    const existing = await this.prisma.car.findUnique({
      where: {
        registrationNumber: dto.registrationNumber,
      },
    });

    if (existing) {
      throw new ConflictException({
        code: 'CAR_REGISTRATION_EXISTS',
        message: 'A car with this registration number already exists.',
      });
    }

    const car = await this.prisma.car.create({
      data: {
        registrationNumber: dto.registrationNumber,
        brand: dto.brand,
        model: dto.model,
        year: dto.year,
        basePricePerDay: dto.basePricePerDay,
        markupRate: dto.markupRate,
        category: dto.category,
        transmission: dto.transmission,
        fuelType: dto.fuelType,
        features: dto.features,
        seats: dto.seats,
        doors: dto.doors,
        currentMileage: dto.currentMileage,
      },
    });

    return this.toPublicCar(car);
  }

  async findOne(id: string, role: 'admin' | 'user' = 'user') {
    const car = await this.prisma.withRetry(
      () =>
        this.prisma.car.findUnique({
          where: { id },

          include: {
            images: {
              orderBy: {
                position: 'asc',
              },
            },
          },
        }),
      'find car',
    );

    if (!car) {
      throw new NotFoundException({
        code: 'CAR_NOT_FOUND',
        message: 'Car not found.',
      });
    }

    return role === 'admin' ? this.toAdminCar(car) : this.toPublicCar(car);
  }

  async checkAvailability(carId: string, dto: CheckCarAvailabilityDto) {
    const pickupAt = new Date(dto.pickupAt);
    const returnAt = new Date(dto.returnAt);

    if (returnAt <= pickupAt) {
      throw new BadRequestException({
        code: 'INVALID_RENTAL_PERIOD',
        message: 'Return time must be after pickup time.',
      });
    }

    const car = await this.prisma.withRetry(
      () =>
        this.prisma.car.findUnique({
          where: { id: carId },
          select: {
            id: true,
            status: true,
          },
        }),
      'find car for availability check',
    );

    if (!car) {
      throw new NotFoundException({
        code: 'CAR_NOT_FOUND',
        message: 'Car not found.',
      });
    }

    if (car.status !== CarStatus.ACTIVE) {
      return {
        available: false,
        availableFrom: null,
        reason: 'CAR_UNAVAILABLE',
      };
    }

    const conflictingReservation = await this.prisma.withRetry(
      () =>
        this.prisma.reservation.findFirst({
          where: {
            carId,
            status: ReservationStatus.CONFIRMED,

            pickupAt: {
              lt: returnAt,
            },

            returnAt: {
              gt: pickupAt,
            },
          },

          orderBy: {
            returnAt: 'asc',
          },

          select: {
            returnAt: true,
          },
        }),
      'find conflicting reservation',
    );

    if (!conflictingReservation) {
      return {
        available: true,
        availableFrom: null,
      };
    }

    return {
      available: false,
      availableFrom: conflictingReservation.returnAt,
    };
  }

  async findAvailable(dto: CheckCarAvailabilityDto) {
    const pickupAt = new Date(dto.pickupAt);
    const returnAt = new Date(dto.returnAt);

    if (returnAt <= pickupAt) {
      throw new BadRequestException({
        code: 'INVALID_RENTAL_PERIOD',
        message: 'Return time must be after pickup time.',
      });
    }

    const cars = await this.prisma.withRetry(
      () =>
        this.prisma.car.findMany({
          where: {
            status: CarStatus.ACTIVE,

            reservations: {
              none: {
                status: ReservationStatus.CONFIRMED,

                pickupAt: {
                  lt: returnAt,
                },

                returnAt: {
                  gt: pickupAt,
                },
              },
            },
          },

          include: {
            images: {
              orderBy: {
                position: 'asc',
              },
            },
          },

          orderBy: {
            createdAt: 'desc',
          },
        }),
      'find available cars',
    );

    return cars;
  }

  async update(id: string, dto: UpdateCarDto) {
    const car = await this.prisma.car.findUnique({
      where: { id },
    });

    if (!car) {
      throw new NotFoundException({
        code: 'CAR_NOT_FOUND',
        message: 'Car not found.',
      });
    }

    const updatedCar = await this.prisma.car.update({
      where: { id },
      data: dto,
    });

    return this.toPublicCar(updatedCar);
  }

  async remove(id: string) {
    const car = await this.prisma.car.findUnique({
      where: { id },
    });

    if (!car) {
      throw new NotFoundException({
        code: 'CAR_NOT_FOUND',
        message: 'Car not found.',
      });
    }

    await this.prisma.car.delete({
      where: { id },
    });

    return { message: 'Car deleted successfully.' };
  }

  async getImageUploadSignature(carId: string) {
    const car = await this.prisma.car.findUnique({
      where: { id: carId },
      select: { id: true },
    });

    if (!car) {
      throw new NotFoundException({
        code: 'CAR_NOT_FOUND',
        message: 'Car not found.',
      });
    }

    return this.cloudinary.generateUploadSignature(`atlas-drive/cars/${carId}`);
  }

  async createImage(carId: string, dto: CreateCarImageDto) {
    const car = await this.prisma.car.findUnique({
      where: { id: carId },
      select: { id: true },
    });

    if (!car) {
      throw new NotFoundException({
        code: 'CAR_NOT_FOUND',
        message: 'Car not found.',
      });
    }

    const image = await this.prisma.carImage.create({
      data: {
        carId,
        url: dto.url,
        publicId: dto.publicId,
        position: dto.position ?? 0,
      },
      select: {
        id: true,
        url: true,
        publicId: true,
        position: true,
        createdAt: true,
      },
    });

    return image;
  }

  async deleteImage(carId: string, imageId: string) {
    const image = await this.prisma.carImage.findFirst({
      where: {
        id: imageId,
        carId,
      },
      select: {
        id: true,
        publicId: true,
      },
    });

    if (!image) {
      throw new NotFoundException({
        code: 'CAR_IMAGE_NOT_FOUND',
        message: 'Car image not found.',
      });
    }

    await this.cloudinary.deleteImage(image.publicId!);

    await this.prisma.carImage.delete({
      where: {
        id: image.id,
      },
    });

    return {
      message: 'Car image deleted successfully.',
    };
  }

  async updateImage(carId: string, imageId: string, dto: UpdateCarImageDto) {
    const image = await this.prisma.carImage.findFirst({
      where: {
        id: imageId,
        carId,
      },
      select: {
        id: true,
        position: true,
      },
    });

    if (!image) {
      throw new NotFoundException({
        code: 'CAR_IMAGE_NOT_FOUND',
        message: 'Car image not found.',
      });
    }

    if (image.position === dto.position) {
      return this.prisma.carImage.findUnique({
        where: { id: imageId },
        select: {
          id: true,
          url: true,
          publicId: true,
          position: true,
        },
      });
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.position < image.position) {
        await tx.carImage.updateMany({
          where: {
            carId,
            position: {
              gte: dto.position,
              lt: image.position,
            },
          },
          data: {
            position: {
              increment: 1,
            },
          },
        });
      } else {
        await tx.carImage.updateMany({
          where: {
            carId,
            position: {
              gt: image.position,
              lte: dto.position,
            },
          },
          data: {
            position: {
              decrement: 1,
            },
          },
        });
      }

      return tx.carImage.update({
        where: {
          id: imageId,
        },
        data: {
          position: dto.position,
        },
        select: {
          id: true,
          url: true,
          publicId: true,
          position: true,
        },
      });
    });
  }

  async listImages(nextCursor?: string) {
    return this.cloudinary.listImages('atlas-drive/cars/', nextCursor);
  }

  private toPublicCar(car: any, availability?: any): PublicCarDto {
    const customerPricePerDay = this.calculateCustomerPrice(
      car.basePricePerDay,
      car.markupRate,
    );

    return {
      id: car.id,
      brand: car.brand,
      model: car.model,
      year: car.year,

      pricePerDay: customerPricePerDay.toFixed(2),

      category: car.category,
      doors: car.doors,
      transmission: car.transmission,
      fuelType: car.fuelType,
      seats: car.seats,
      airConditioning: car.airConditioning,
      features: car.features,
      ...(car.images && car.images.length > 0
        ? {
            images: car.images.map((image) => ({
              id: image.id,
              url: image.url,
              position: image.position,
            })),
          }
        : {}),

      ...(availability ? { availability } : {}),
    };
  }

  private toAdminCar(car: any, availability?: any): AdminCarDto {
    return {
      id: car.id,
      brand: car.brand,
      model: car.model,
      year: car.year,
      registrationNumber: car.registrationNumber,
      status: car.status,
      currentMileage: car.currentMileage,
      basePriceperDay: car.basePricePerDay,
      markupRate: car.markupRate,

      category: car.category,
      doors: car.doors,
      transmission: car.transmission,
      fuelType: car.fuelType,
      seats: car.seats,
      features: car.features,
      ...(car.images && car.images.length > 0
        ? {
            images: car.images.map((image) => ({
              id: image.id,
              url: image.url,
              position: image.position,
            })),
          }
        : {}),

      ...(availability ? { availability } : {}),
    };
  }

  private validateRentalDates(pickupAt?: string, returnAt?: string) {
    if (!pickupAt && !returnAt) {
      return null;
    }

    if (!pickupAt || !returnAt) {
      throw new BadRequestException({
        code: 'INVALID_RENTAL_PERIOD',
        message: 'Both pickupAt and returnAt are required.',
      });
    }

    const pickup = new Date(pickupAt);
    const returnDate = new Date(returnAt);

    if (returnDate <= pickup) {
      throw new BadRequestException({
        code: 'INVALID_RENTAL_PERIOD',
        message: 'Return time must be after pickup time.',
      });
    }

    return {
      pickupAt: pickup,
      returnAt: returnDate,
    };
  }

  private calculateCustomerPrice(
    basePricePerDay: Prisma.Decimal,
    markupRate: Prisma.Decimal,
  ) {
    return basePricePerDay.mul(new Prisma.Decimal(1).add(markupRate.div(100)));
  }
}
