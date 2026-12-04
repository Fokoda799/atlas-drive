import { CarImageKind } from '@prisma/client';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { PrismaService } from '../prisma/prisma.service';
import { CarsService } from './cars.service';

describe('CarsService image metadata', () => {
  const prismaMock = {
    car: {
      findUnique: jest.fn(),
    },
    carImage: {
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  };
  const service = new CarsService(
    prismaMock as unknown as PrismaService,
    {} as CloudinaryService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    prismaMock.car.findUnique.mockResolvedValue({ id: 'car-1' });
  });

  it('defaults legacy image creates to photos that are not illustrative', async () => {
    prismaMock.carImage.create.mockResolvedValue({
      id: 'image-1',
      url: 'https://example.com/photo.jpg',
      publicId: 'photo',
      position: 0,
      kind: CarImageKind.PHOTO,
      isIllustrative: false,
    });

    await service.createImage('car-1', {
      url: 'https://example.com/photo.jpg',
      publicId: 'photo',
    });

    expect(prismaMock.carImage.create).toHaveBeenCalledWith({
      data: {
        carId: 'car-1',
        url: 'https://example.com/photo.jpg',
        publicId: 'photo',
        position: 0,
        kind: CarImageKind.PHOTO,
        isIllustrative: false,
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
  });

  it('persists image metadata updates without requiring a position change', async () => {
    prismaMock.carImage.findFirst.mockResolvedValue({
      id: 'image-1',
      position: 0,
    });
    prismaMock.carImage.update.mockResolvedValue({
      id: 'image-1',
      url: 'https://example.com/cutout.webp',
      publicId: 'cutout',
      position: 0,
      kind: CarImageKind.CUTOUT,
      isIllustrative: true,
    });

    await service.updateImage('car-1', 'image-1', {
      position: 0,
      kind: CarImageKind.CUTOUT,
      isIllustrative: true,
    });

    expect(prismaMock.carImage.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          kind: CarImageKind.CUTOUT,
          isIllustrative: true,
        },
      }),
    );
  });
});
