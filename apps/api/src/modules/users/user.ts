import type { UserRole } from "../../generated/prisma/client.js";

export interface User {
  id: string;
  email: string;
  role: UserRole;
}
