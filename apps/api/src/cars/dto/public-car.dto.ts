import {
  CarCategory,
  CarFeature,
  CarImageKind,
  FuelType,
  Transmission,
} from '@prisma/client';

export class PublicCarDto {
  id!: string;
  slug?: string | null;
  brand!: string;
  model!: string;
  year!: number | null;
  descriptionFr?: string | null;
  descriptionEn?: string | null;
  descriptionAr?: string | null;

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
    kind: CarImageKind;
    isIllustrative: boolean;
  }[];

  availability?: {
    available: boolean;
    availableFrom: Date | null;
  };
}
