import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Max,
  Min,
  MinLength,
} from 'class-validator';

import { CarCategory, CarFeature, FuelType, Transmission } from '@prisma/client';

export class CreateCarDto {
  @IsString()
  @MinLength(1)
  registrationNumber!: string;

  @IsArray()
  @IsEnum(CarFeature, { each: true })
  @IsOptional()
  features?: CarFeature[];

  @IsString()
  @MinLength(1)
  brand!: string;

  @IsString()
  @MinLength(1)
  model!: string;

  @IsInt()
  @Min(1900)
  @Max(new Date().getFullYear() + 1)
  year!: number;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  descriptionFr?: string;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  descriptionEn?: string;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  descriptionAr?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  basePricePerDay!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  markupRate!: number;

  @IsEnum(CarCategory)
  category!: CarCategory;

  @IsEnum(Transmission)
  transmission!: Transmission;

  @IsEnum(FuelType)
  fuelType!: FuelType;

  @IsInt()
  @Min(1)
  seats!: number;

  @IsInt()
  @Min(1)
  doors!: number; 

  @IsInt()
  @Min(0)
  @IsOptional()
  currentMileage?: number;
}
