import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { CarCategory, FuelType, Transmission } from '@prisma/client';

// One row of the generated combination grid. registrationNumber is the
// only field that's always required — it's the one thing that can never
// be shared between cars. category/transmission/fuelType are optional
// here because a given batch might only vary ONE of them; whichever ones
// aren't overridden fall back to the base value in BulkCreateCarsDto.
export class CreateCarVariantDto {
  @IsString()
  @MinLength(1)
  registrationNumber!: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  currentMileage?: number;

  @IsEnum(CarCategory)
  @IsOptional()
  category?: CarCategory;

  @IsEnum(Transmission)
  @IsOptional()
  transmission?: Transmission;

  @IsEnum(FuelType)
  @IsOptional()
  fuelType?: FuelType;
}
