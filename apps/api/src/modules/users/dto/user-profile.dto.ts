import { ApiProperty } from "@nestjs/swagger";
import { UserRole } from "../../../generated/prisma/client.js";
import type { User } from "../user.js";

export class UserProfileDto {
  @ApiProperty({ format: "uuid" })
  id: string;

  @ApiProperty({ format: "email", example: "user@example.com" })
  email: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;
}

export function toUserProfile({ id, email, role }: User): UserProfileDto {
  return { id, email, role };
}
