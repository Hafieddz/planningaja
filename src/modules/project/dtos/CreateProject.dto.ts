import {
  IsEmpty,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateProjectDto {
  @IsString({
    message: 'Project name should be string',
  })
  @MaxLength(100)
  @IsNotEmpty({
    message: 'Project name cannot be empty',
  })
  name: string;

  @IsString({
    message: 'Project description should be string',
  })
  @MinLength(0)
  @MaxLength(300)
  description: string;
}

export type CreateProjectPayload = CreateProjectDto & { userId: string };

export class CreateProjectResponseDto {}
