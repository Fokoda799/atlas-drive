import {
  IsArray,
  IsEnum,
  IsInt,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CarCategory, CarFeature, FuelType, Transmission } from '@prisma/client';

export enum CarSort {
  RECOMMENDED = "recommended",
  PRICE_LOW = "priceLow",
  PRICE_HIGH = "priceHigh",
  NEWEST = "newest",
}

export class GetCarsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 10;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsEnum(CarCategory)
  category?: CarCategory;

  @IsOptional()
  @IsEnum(FuelType)
  fuelType?: FuelType;

  @IsOptional()
  @IsEnum(Transmission)
  transmission?: Transmission;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  seats?: number;

  @IsArray()
  @IsEnum(CarFeature, { each: true })
  @IsOptional()
  features?: CarFeature[];  

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @IsISO8601()
  pickupAt?: string;

  @IsOptional()
  @IsISO8601()
  returnAt?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  pickupCity?: string;

  @IsOptional()
  @IsEnum(CarSort)
  sort: CarSort = CarSort.NEWEST;
}
    