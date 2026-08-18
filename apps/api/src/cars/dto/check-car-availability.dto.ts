import { IsISO8601 } from 'class-validator';

export class CheckCarAvailabilityDto {
  @IsISO8601()
  pickupAt!: string;

  @IsISO8601()
  returnAt!: string;
}