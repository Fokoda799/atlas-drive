import { IsString, MinLength } from 'class-validator';

export class CancelReservationDto {
  @IsString()
  @MinLength(2)
  reason!: string;
}
