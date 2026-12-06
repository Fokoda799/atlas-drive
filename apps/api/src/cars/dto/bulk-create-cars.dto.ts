import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { CarCategory, CarFeature, FuelType, Transmission } from '@prisma/client';
import { CreateCarVariantDto } from './create-car-variant.dto';

// Everything here except `variants` is identical to CreateCarDto minus
// registrationNumber/currentMileage — it's the shared base every
// generated car starts from. category/transmission/fuelType act as the
// DEFAULT for any variant that doesn't override them (a variant only
// needs to set the field(s) the admin actually chose to vary).
export class BulkCreateCarsDto {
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

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50) // sanity cap so one request can't hammer the DB — bump if you need more
  @ValidateNested({ each: true })
  @Type(() => CreateCarVariantDto)
  variants!: CreateCarVariantDto[];
}
