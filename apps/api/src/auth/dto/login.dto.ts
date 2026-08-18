import { IsEmail, IsOptional, IsString, MinLength, ValidateIf } from 'class-validator';

export class LoginDto {
  @IsEmail()
  @ValidateIf((o) => o.email !== undefined || o.name === undefined)
  email?: string;

  @IsString()
  @MinLength(3)
  @ValidateIf((o) => o.name !== undefined || o.email === undefined)
  name?: string;

  @IsString()
  @MinLength(8)
  password!: string;
}