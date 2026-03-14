import { Transform, TransformInstanceToInstance } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';
import { ProjectRole } from 'prisma/generated/enums';

export class UpdateRoleDto {
  @IsNotEmpty({ message: 'Target user id cannot be empty' })
  @Transform(({ value }) => value.trim())
  userId: string;

  @IsNotEmpty({
    message: 'Role cannot be empty',
  })
  @IsString({
    message: 'Role should be a string',
  })
  role: ProjectRole;
}

export type UpdateRoleData = UpdateRoleDto & { projectId: string };
