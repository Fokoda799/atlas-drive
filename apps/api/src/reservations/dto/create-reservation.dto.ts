import {
  IsEmail,
  IsISO8601,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateReservationDto {
  @IsString()
  @MinLength(1)
  carId!: string;

  @IsString()
  @MinLength(2)
  pickupCity!: string;

  @IsString()
  @IsOptional()
  @MinLength(2)
  pickupAddress?: string;

  @IsString()
  @MinLength(2)
  customerName!: string;

  @IsString()
  @MinLength(6)
  customerPhone!: string;

  @IsEmail()
  @IsOptional()
  customerEmail?: string;

  @IsISO8601()
  pickupAt!: string;

  @IsISO8601()
  returnAt!: string;

  @IsString()
  @IsOptional()
  customerNotes?: string;
}
