import { IsInt, Min } from 'class-validator';

export class UpdateCarImageDto {
  @IsInt()
  @Min(0)
  position!: number;
}
