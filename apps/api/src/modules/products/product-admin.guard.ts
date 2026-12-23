import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { UserRole } from "../../generated/prisma/client.js";
import type { User } from "../users/user.js";

@Injectable()
export class ProductAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest<{ user?: User }>();
    return user?.role === UserRole.ADMIN;
  }
}
