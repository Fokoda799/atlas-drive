import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

import { FuelType, Transmission } from '@prisma/client';

export class CreateCarDto {
  @IsString()
  @MinLength(1)
  registrationNumber!: string;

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

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  basePricePerDay!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  markupRate!: number;

  @IsEnum(Transmission)
  transmission!: Transmission;

  @IsEnum(FuelType)
  fuelType!: FuelType;

  @IsInt()
  @Min(1)
  seats!: number;

  @IsBoolean()
  @IsOptional()
  airConditioning?: boolean;

  @IsInt()
  @Min(0)
  @IsOptional()
  currentMileage?: number;
}
