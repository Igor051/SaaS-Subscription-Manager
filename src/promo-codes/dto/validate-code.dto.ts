import { IsNotEmpty, IsString } from 'class-validator';

export class ValidateCodeDto {
  @IsString({ message: 'code must be a string' })
  @IsNotEmpty({ message: 'code is required' })
  code: string;
}
