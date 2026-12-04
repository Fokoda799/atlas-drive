import { CarImageKind } from '@prisma/client';
import { IsBoolean, IsEnum, IsInt, IsOptional, Min } from 'class-validator';

export class UpdateCarImageDto {
  @IsInt()
  @Min(0)
  position!: number;

  @IsOptional()
  @IsEnum(CarImageKind)
  kind?: CarImageKind;

  @IsOptional()
  @IsBoolean()
  isIllustrative?: boolean;
}
