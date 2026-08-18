import {
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from 'class-validator';

export class CreateCarImageDto {
  @IsUrl()
  url!: string;

  @IsString()
  publicId!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
