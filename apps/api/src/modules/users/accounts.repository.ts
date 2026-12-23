import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { DatabaseService } from "../../infra/database/database.service.js";

const publicFields = { id: true, email: true, role: true } as const;

@Injectable()
export class AccountsRepository {
  constructor(private readonly database: DatabaseService) {}

  async create(email: string, passwordHash: string) {
    try {
      return await this.database.user.create({
        data: { email, passwordHash },
        select: publicFields,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        return null;
      }
      throw error;
    }
  }

  async hasAccounts() {
    return Boolean(
      await this.database.user.findFirst({ select: { id: true } }),
    );
  }

  createFirstAdmin(email: string, passwordHash: string) {
    return this.database.$transaction(async (transaction) => {
      // Serialize initialization with other writes to users, including sign-up.
      await transaction.$executeRaw`LOCK TABLE "users" IN SHARE ROW EXCLUSIVE MODE`;
      if (await transaction.user.findFirst({ select: { id: true } })) {
        return null;
      }

      return transaction.user.create({
        data: { email, passwordHash, role: "ADMIN" },
        select: publicFields,
      });
    });
  }

  async findCredentials(email: string) {
    const row = await this.database.user.findUnique({
      where: { email },
      select: { ...publicFields, passwordHash: true },
    });
    if (!row) {
      return null;
    }
    const { passwordHash, ...user } = row;
    return { user, passwordHash };
  }

  findById(id: string) {
    return this.database.user.findUnique({
      where: { id },
      select: publicFields,
    });
  }
}
