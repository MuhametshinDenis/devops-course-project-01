import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from "@nestjs/authentication";
import { Injectable } from "@nestjs/common";
import { DatabaseService } from "../../infra/database/database.service.js";

@Injectable()
export class PrismaSessionStore implements SessionStore {
  constructor(
    private readonly database: DatabaseService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  async getSession(id: string) {
    return (
      (await this.database.session.findUnique({ where: { id } })) ?? undefined
    );
  }

  async createSession({
    id,
    userId,
    createdAt,
    expiresAt,
    lastActiveAt,
  }: SessionRecord) {
    await this.database.$transaction([
      this.database.session.create({
        data: { id, userId, createdAt, expiresAt, lastActiveAt },
      }),
      this.database.session.deleteMany({
        where: { expiresAt: { lte: createdAt } },
      }),
    ]);
  }

  async touchSession(id: string, lastActiveAt: Date) {
    await this.database.session.updateMany({
      where: { id, lastActiveAt: { lt: lastActiveAt } },
      data: { lastActiveAt },
    });
  }

  async deleteSession(id: string) {
    const { count } = await this.database.session.deleteMany({ where: { id } });
    return count > 0;
  }

  listUserSessions(userId: string) {
    return this.database.session.findMany({ where: { userId } });
  }

  async deleteUserSessions(userId: string) {
    await this.database.session.deleteMany({ where: { userId } });
  }
}
