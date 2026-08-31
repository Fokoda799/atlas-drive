import { CarCategory, CarFeature, FuelType, Transmission } from "@prisma/client";

export class PublicCarDto {
  id!: string;
  brand!: string;
  model!: string;
  year!: number | null;

  pricePerDay!: string;

  category!: CarCategory;
  transmission!: Transmission;
  fuelType!: FuelType;
  features?: CarFeature[];

  seats!: number;
  doors!: number;
  airConditioning!: boolean;

  images?: {
    id: string;
    url: string;
    position: number;
  }[];

  availability?: {
    available: boolean;
    availableFrom: Date | null;
  };
}
