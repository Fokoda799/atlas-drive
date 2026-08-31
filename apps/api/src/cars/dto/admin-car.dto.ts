import { CarCategory, CarFeature, FuelType, Transmission } from "@prisma/client";

export class AdminCarDto {
  id!: string;
  registrationNumber!: string;
  brand!: string;
  model!: string;
  year!: number | null;
  status!: string;

  basePriceperDay!: number;
  markupRate!: number;

  category!: CarCategory;
  transmission!: Transmission;
  fuelType!: FuelType;
  features?: CarFeature[];
  currentMileage!: number | null;

  seats!: number;
  doors!: number;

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
