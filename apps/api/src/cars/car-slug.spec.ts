import { createCarSlug } from './car-slug';
import { Prisma } from '@prisma/client';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { PrismaService } from '../prisma/prisma.service';
import { CarsService } from './cars.service';

describe('createCarSlug', () => {
  it('creates an ASCII slug from accented car details', () => {
    expect(createCarSlug('Dáciá', 'Cœur 3008', 2023)).toBe(
      'dacia-coeur-3008-2023',
    );
  });

  it('omits a missing year and falls back for an empty name', () => {
    expect(createCarSlug('Renault', 'Clio')).toBe('renault-clio');
    expect(createCarSlug('', '')).toBe('car');
  });
});

describe('CarsService car slug generation', () => {
  const prismaMock = {
    car: {
      findUnique: jest.fn<Promise<{ id: string } | null>, [unknown]>(),
      create: jest.fn<Promise<unknown>, [unknown]>(),
    },
  };
  const service = new CarsService(
    prismaMock as unknown as PrismaService,
    {} as CloudinaryService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('uses the next numeric suffix when a generated slug already exists', async () => {
    let createInput: unknown;
    prismaMock.car.findUnique
      .mockResolvedValueOnce({ id: 'existing-car' })
      .mockResolvedValueOnce(null);
    prismaMock.car.create.mockImplementation((...args) => {
      createInput = args[0];
      return Promise.resolve({
        id: 'new-car',
        slug: 'dacia-logan-2023-2',
        brand: 'Dacia',
        model: 'Logan',
        year: 2023,
        basePricePerDay: new Prisma.Decimal(100),
        markupRate: new Prisma.Decimal(0),
        category: 'ECONOMY',
        transmission: 'MANUAL',
        fuelType: 'DIESEL',
        seats: 5,
        doors: 4,
      });
    });

    await service.create({
      registrationNumber: '12345-A-6',
      brand: 'Dacia',
      model: 'Logan',
      year: 2023,
      basePricePerDay: 100,
      markupRate: 0,
      category: 'ECONOMY',
      transmission: 'MANUAL',
      fuelType: 'DIESEL',
      seats: 5,
      doors: 4,
    });

    expect(createInput).toMatchObject({
      data: { slug: 'dacia-logan-2023-2' },
    });
  });
});
