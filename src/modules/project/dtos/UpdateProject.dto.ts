import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateProjectDto {
  @IsOptional()
  @Transform(({ value }) => value.trim())
  @IsString({ message: 'Project name should be a string' })
  @IsNotEmpty({ message: 'Project name cannot be empty' })
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @Transform(({ value }) => value.trim())
  @IsString({ message: 'Project name should be a string' })
  @MaxLength(300)
  description?: string;

  @IsOptional()
  @Transform(({ value }) => value.trim())
  @Matches(/^[0-9A-F]{6}$/, {
    message: 'Color must be a valid hex format',
  })
  color?: string;
}
