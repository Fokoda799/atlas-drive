import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  Transmission,
  FuelType,
  CarStatus,
  CarCategory,
} from "@prisma/client";
import { createCarSlug } from "../src/cars/car-slug";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("🌱 Starting database seed...");

  // Optional: clear existing cars/images
  await prisma.carImage.deleteMany();
  await prisma.car.deleteMany();

  const cars = [
    {
      registrationNumber: "12345-A-1",
      brand: "Toyota",
      model: "Corolla",
      year: 2023,
      basePricePerDay: 350,
      markupRate: 28,
      category: CarCategory.COMPACT,
      transmission: Transmission.AUTOMATIC,
      fuelType: FuelType.PETROL,
      seats: 5,
      airConditioning: true,
      currentMileage: 28500,
      status: CarStatus.ACTIVE,
      doors: 5,
      image: {
        url: "https://images.unsplash.com/photo-1623869675781-80aa31012a5a",
        publicId: "seed-toyota-corolla",
      },
    },

    {
      registrationNumber: "23456-A-2",
      brand: "Dacia",
      model: "Logan",
      year: 2022,
      basePricePerDay: 230,
      markupRate: 30,
      category: CarCategory.COMPACT,
      transmission: Transmission.MANUAL,
      fuelType: FuelType.PETROL,
      seats: 5,
      airConditioning: true,
      currentMileage: 42000,
      status: CarStatus.ACTIVE,
      doors: 5,
      image: {
        url: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2",
        publicId: "seed-dacia-logan",
      },
    },

    {
      registrationNumber: "34567-A-3",
      brand: "Hyundai",
      model: "Tucson",
      year: 2023,
      basePricePerDay: 500,
      markupRate: 30,
      category: CarCategory.COMPACT,
      transmission: Transmission.AUTOMATIC,
      fuelType: FuelType.DIESEL,
      seats: 5,
      airConditioning: true,
      currentMileage: 31000,
      status: CarStatus.ACTIVE,
      doors: 5,
      image: {
        url: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6",
        publicId: "seed-hyundai-tucson",
      },
    },

    {
      registrationNumber: "45678-A-4",
      brand: "Renault",
      model: "Clio",
      year: 2024,
      basePricePerDay: 280,
      markupRate: 30,
      category: CarCategory.COMPACT,
      transmission: Transmission.MANUAL,
      fuelType: FuelType.PETROL,
      seats: 5,
      airConditioning: true,
      currentMileage: 15000,
      status: CarStatus.ACTIVE,
      doors: 5,
      image: {
        url: "https://images.unsplash.com/photo-1544829099-b9a0c07fad1a",
        publicId: "seed-renault-clio",
      },
    },

    {
      registrationNumber: "56789-A-5",
      brand: "Peugeot",
      model: "3008",
      year: 2023,
      basePricePerDay: 480,
      markupRate: 30,
      category: CarCategory.COMPACT,
      transmission: Transmission.AUTOMATIC,
      fuelType: FuelType.DIESEL,
      seats: 5,
      airConditioning: true,
      currentMileage: 22000,
      status: CarStatus.ACTIVE,
      doors: 5,
      image: {
        url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d",
        publicId: "seed-peugeot-3008",
      },
    },

    {
      registrationNumber: "67890-A-6",
      brand: "Dacia",
      model: "Duster",
      year: 2023,
      basePricePerDay: 400,
      markupRate: 30,
      category: CarCategory.COMPACT,
      transmission: Transmission.MANUAL,
      fuelType: FuelType.DIESEL,
      seats: 5,
      airConditioning: true,
      currentMileage: 27000,
      status: CarStatus.ACTIVE,
      doors: 5,
      image: {
        url: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6",
        publicId: "seed-dacia-duster",
      },
    },
  ];

  const slugs = new Set<string>();
  for (const car of cars) {
    const { image, ...carData } = car;
    const baseSlug = createCarSlug(car.brand, car.model, car.year);
    let slug = baseSlug;
    let suffix = 2;
    while (slugs.has(slug)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    slugs.add(slug);

    const createdCar = await prisma.car.create({
      data: {
        ...carData,
        slug,
        basePricePerDay: carData.basePricePerDay,
        markupRate: carData.markupRate,

        images: {
          create: {
            url: image.url,
            publicId: image.publicId,
            position: 0,
          },
        },
      },
      include: {
        images: true,
      },
    });

    console.log(
      `✅ ${createdCar.brand} ${createdCar.model} created`
    );
  }

  console.log(`🚗 Created ${cars.length} cars`);
  console.log("🌱 Seed completed!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
  