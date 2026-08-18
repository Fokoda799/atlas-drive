import { FuelType, Transmission } from "@prisma/client";

export class PublicCarDto {
  id!: string;
  brand!: string;
  model!: string;
  year!: number | null;

  pricePerDay!: string;

  transmission!: Transmission;
  fuelType!: FuelType;

  seats!: number;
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
