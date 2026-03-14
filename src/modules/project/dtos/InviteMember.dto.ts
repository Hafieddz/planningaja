import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

enum InvitationStatus {
  ACCEPTED,
  DECLINED,
  PENDING,
  EXPIRED,
}

enum ProjectRole {
  OWNER,
  ADMIN,
  MEMBER,
  VIEWER,
}

export class InviteMemberDto {
  @Transform(({ value }) => value.trim())
  @IsNotEmpty({ message: 'User id cannot be empty' })
  userId: string;

  @IsOptional()
  @IsString({
    message: 'Role should be a string',
  })
  role: ProjectRole | ProjectRole.MEMBER;
}

export class InviteMemberData {
  userId: string;
  projectId: string;
  invitedBy: string;
  expiresAt: Date;
  role: ProjectRole;
}
