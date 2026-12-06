import {
  CarCategory,
  CarFeature,
  CarImageKind,
  FuelType,
  Transmission,
} from '@prisma/client';

export class AdminCarDto {
  id!: string;
  slug?: string | null;
  registrationNumber!: string;
  brand!: string;
  model!: string;
  year!: number | null;
  descriptionFr?: string | null;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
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
    publicId: string;
    position: number;
    kind: CarImageKind;
    isIllustrative: boolean;
  }[];

  availability?: {
    available: boolean;
    availableFrom: Date | null;
  };
}
