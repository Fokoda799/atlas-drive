import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateCarDto } from './dto/create-car.dto';
import { CheckCarAvailabilityDto } from './dto/check-car-availability.dto';
import {
  CarCategory,
  CarImageKind,
  CarStatus,
  FuelType,
  Prisma,
  ReservationStatus,
  Transmission,
} from '@prisma/client';
import { PublicCarDto } from './dto/public-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateCarImageDto } from './dto/creat-car-image.dto';
import { UpdateCarImageDto } from './dto/update-car-image.dto';
import { CarSort, GetCarsDto } from './dto/get-cars.dto';
import { AdminCarDto } from './dto/admin-car.dto';
import { BulkCreateCarsDto } from './dto/bulk-create-cars.dto';
import { createCarSlug } from './car-slug';

@Injectable()
export class CarsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  async findAll(dto: GetCarsDto) {
    const rentalPeriod = this.validateRentalDates(
      dto.pickupAt,
      dto.returnAt,
    );

    const page = dto.page;
    const limit = dto.limit;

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

    const cars = await this.prisma.withRetry(
      () =>
        this.prisma.car.findMany({
          where,

          select: {
            id: true,
            slug: true,
            brand: true,
            model: true,
            year: true,
            descriptionFr: true,
            descriptionEn: true,
            descriptionAr: true,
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
                OR: [{ position: 0 }, { kind: CarImageKind.CUTOUT }],
              },
              orderBy: {
                position: 'asc',
              },
              select: {
                id: true,
                url: true,
                position: true,
                kind: true,
                isIllustrative: true,
              },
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
        }),
      'list cars',
    );

    const filteredCars = cars.filter((car) => {
      const customerPrice = this.calculateCustomerPrice(
        car.basePricePerDay,
        car.markupRate,
      ).toNumber();

      return (
        (dto.minPrice === undefined || customerPrice >= dto.minPrice) &&
        (dto.maxPrice === undefined || customerPrice <= dto.maxPrice)
      );
    });

    /*
    * Group cars by brand + model.
    *
    * Example:
    *
    * Renault Clio V
    *   ├── Automatic Petrol
    *   ├── Manual Petrol
    *   ├── Automatic Diesel
    *   └── Manual Diesel
    */
    const groups = new Map<string, typeof cars>();

    for (const car of filteredCars) {
      const brand = car.brand.trim().toLowerCase();
      const model = car.model.trim().toLowerCase();

      const key = `${brand}:${model}`;

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key)!.push(car);
    }

    /*
    * Each group already contains cars in the requested
    * database sort order because findMany() was ordered above.
    */
    const carGroups = Array.from(groups.values());

    // Distribute model variants round-robin, repeating a model only when
    // there are not enough distinct models to fill the page.
    const pages: (typeof cars[number])[][] = [];

    const indexes = new Array(carGroups.length).fill(0);

    let groupPointer = 0;

    while (true) {
      const pageCars: (typeof cars[number])[] = [];
      let pageStart = groupPointer;

      while (pageCars.length < limit) {
        let addedInPass = false;
        let lastGroup = pageStart;

        for (
          let offset = 0;
          offset < carGroups.length && pageCars.length < limit;
          offset++
        ) {
          const groupIndex = (pageStart + offset) % carGroups.length;
          const group = carGroups[groupIndex];
          const variantIndex = indexes[groupIndex];

          if (variantIndex < group.length) {
            pageCars.push(group[variantIndex]);
            indexes[groupIndex]++;
            addedInPass = true;
            lastGroup = groupIndex;
          }
        }

        if (!addedInPass) {
          break;
        }

        groupPointer = (lastGroup + 1) % carGroups.length;
        pageStart = groupPointer;
      }

      if (pageCars.length === 0) break;
      pages.push(pageCars);
    }

    const total = filteredCars.length;
    const totalPages = pages.length;

    const pageCars = pages[page - 1] ?? [];

    const data = pageCars.map((car) => {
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
        totalPages,
      },
    };
  }

  async createBulk(dto: BulkCreateCarsDto) {
    const registrationNumbers = dto.variants.map((v) => v.registrationNumber);

    // Reject duplicate plates within the same request before touching the DB.
    const seen = new Set<string>();
    const duplicatesInPayload = new Set<string>();
    for (const reg of registrationNumbers) {
      if (seen.has(reg)) duplicatesInPayload.add(reg);
      seen.add(reg);
    }
    if (duplicatesInPayload.size > 0) {
      throw new ConflictException({
        code: 'DUPLICATE_REGISTRATION_IN_BATCH',
        message: `Registration numbers must be unique within the batch: ${[...duplicatesInPayload].join(', ')}`,
      });
    }

    // One query instead of N findUnique calls to check against existing cars.
    const existing = await this.prisma.car.findMany({
      where: { registrationNumber: { in: registrationNumbers } },
      select: { registrationNumber: true },
    });
    if (existing.length > 0) {
      throw new ConflictException({
        code: 'CAR_REGISTRATION_EXISTS',
        message: `These registration numbers already exist: ${existing.map((c) => c.registrationNumber).join(', ')}`,
      });
  }

  // $transaction with an array of Prisma operations runs them all in a
  // single DB transaction — if one insert fails (e.g. a race-condition
  // duplicate), everything rolls back instead of leaving a half-created batch.
  const reservedSlugs = new Set<string>();
  const variantsWithSlugs: {
    variant: BulkCreateCarsDto['variants'][number];
    slug: string;
  }[] = [];
  for (const variant of dto.variants) {
    variantsWithSlugs.push({
      variant,
      slug: await this.generateUniqueSlug(
        dto.brand,
        dto.model,
        dto.year,
        reservedSlugs,
      ),
    });
  }
  const cars = await this.prisma.$transaction(
    variantsWithSlugs.map(({ variant, slug }) =>
      this.prisma.car.create({
        data: {
          slug,
          registrationNumber: variant.registrationNumber,
          brand: dto.brand,
          model: dto.model,
          year: dto.year,
          descriptionFr: dto.descriptionFr,
          descriptionEn: dto.descriptionEn,
          descriptionAr: dto.descriptionAr,
          basePricePerDay: dto.basePricePerDay,
          markupRate: dto.markupRate,
          category: variant.category ?? dto.category,
          transmission: variant.transmission ?? dto.transmission,
          fuelType: variant.fuelType ?? dto.fuelType,
          features: dto.features,
          seats: dto.seats,
          doors: dto.doors,
          currentMileage: variant.currentMileage,
        },
      }),
    ),
  );

  return cars.map((car) => this.toPublicCar(car));
}

  async create(dto: CreateCarDto) {
    const slug = await this.generateUniqueSlug(dto.brand, dto.model, dto.year);
    const car = await this.prisma.car.create({
      data: { ...dto, slug },
    });
    return this.toPublicCar(car);
  }

  async findOne(id: string, role: 'admin' | 'user' = 'user') {
    const car = await this.prisma.withRetry(
      () =>
        this.prisma.car.findFirst({
          where: {
            OR: [{ id }, { slug: id }],
          },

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

    return this.cloudinary.generateUploadSignature(`kelvo-cars/cars/${carId}`);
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
        kind: dto.kind ?? CarImageKind.PHOTO,
        isIllustrative: dto.isIllustrative ?? false,
      },
      select: {
        id: true,
        url: true,
        publicId: true,
        position: true,
        kind: true,
        isIllustrative: true,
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

    const metadata: Prisma.CarImageUpdateInput = {
      ...(dto.kind !== undefined ? { kind: dto.kind } : {}),
      ...(dto.isIllustrative !== undefined
        ? { isIllustrative: dto.isIllustrative }
        : {}),
    };

    if (image.position === dto.position) {
      if (Object.keys(metadata).length === 0) {
        return this.prisma.carImage.findUnique({
          where: { id: imageId },
          select: {
            id: true,
            url: true,
            publicId: true,
            position: true,
            kind: true,
            isIllustrative: true,
          },
        });
      }

      return this.prisma.carImage.update({
        where: { id: imageId },
        data: metadata,
        select: {
          id: true,
          url: true,
          publicId: true,
          position: true,
          kind: true,
          isIllustrative: true,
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
          ...metadata,
          position: dto.position,
        },
        select: {
          id: true,
          url: true,
          publicId: true,
          position: true,
          kind: true,
          isIllustrative: true,
        },
      });
    });
  }

  async listImages(nextCursor?: string) {
    return this.cloudinary.listImages('kelvo-cars/cars/', nextCursor);
  }

  async getFilters() {
    const visibleCars = await this.prisma.car.findMany({
      where: {
        status: {
          not: CarStatus.HIDDEN,
        },
      },
      select: {
        brand: true,
        seats: true,
        category: true,
        fuelType: true,
        transmission: true,
        basePricePerDay: true,
        markupRate: true,
      },
      orderBy: {
        brand: 'asc',
      },
    });

    const uniqueBrands = [
      ...new Set(
        visibleCars
          .map(({ brand }) => brand.trim())
          .filter(Boolean),
      ),
    ];

    const priceRange = visibleCars.reduce<{ min: number; max: number } | null>(
      (range, car) => {
        const customerPrice = this.calculateCustomerPrice(
          car.basePricePerDay,
          car.markupRate,
        ).toNumber();
        const min = Math.floor(customerPrice / 50) * 50;
        const max = Math.ceil(customerPrice / 50) * 50;

        return range
          ? {
              min: Math.min(range.min, min),
              max: Math.max(range.max, max),
            }
          : { min, max };
      },
      null,
    );

    return {
      data: {
        brands: uniqueBrands,
        categories: Object.values(CarCategory).filter((category) =>
          visibleCars.some((car) => car.category === category),
        ),
        fuelTypes: Object.values(FuelType).filter((fuelType) =>
          visibleCars.some((car) => car.fuelType === fuelType),
        ),
        transmissions: Object.values(Transmission).filter((transmission) =>
          visibleCars.some((car) => car.transmission === transmission),
        ),
        seats: [...new Set(visibleCars.map((car) => car.seats))].sort(
          (a, b) => a - b,
        ),
        ...(priceRange ? { priceRange } : {}),
      }
    };
  }

  private toPublicCar(car: any, availability?: any): PublicCarDto {
    const customerPricePerDay = this.calculateCustomerPrice(
      car.basePricePerDay,
      car.markupRate,
    );

    return {
      id: car.id,
      slug: car.slug,
      brand: car.brand,
      model: car.model,
      year: car.year,
      descriptionFr: car.descriptionFr,
      descriptionEn: car.descriptionEn,
      descriptionAr: car.descriptionAr,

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
              kind: image.kind,
              isIllustrative: image.isIllustrative,
            })),
          }
        : {}),

      ...(availability ? { availability } : {}),
    };
  }

  private toAdminCar(car: any, availability?: any): AdminCarDto {
    return {
      id: car.id,
      slug: car.slug,
      brand: car.brand,
      model: car.model,
      year: car.year,
      descriptionFr: car.descriptionFr,
      descriptionEn: car.descriptionEn,
      descriptionAr: car.descriptionAr,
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
              publicId: image.publicId,
              kind: image.kind,
              isIllustrative: image.isIllustrative,
            })),
          }
        : {}),

      ...(availability ? { availability } : {}),
    };
  }

  async findSitemapCars() {
    return this.prisma.car.findMany({
      where: { status: CarStatus.ACTIVE },
      select: { id: true, slug: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
    });
  }

  private async generateUniqueSlug(
    brand: string,
    model: string,
    year?: number | null,
    reserved: Set<string> = new Set(),
  ): Promise<string> {
    const base = createCarSlug(brand, model, year);

    let candidate = base;
    let suffix = 2;
    while (
      reserved.has(candidate) ||
      (await this.prisma.car.findUnique({
        where: { slug: candidate },
        select: { id: true },
      }))
    ) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }

    reserved.add(candidate);
    return candidate;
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
    const price = basePricePerDay.mul(
      new Prisma.Decimal(1).add(markupRate.div(100)),
    );

    return price
      .div(10)
      .round()
      .mul(10);
  }
}
