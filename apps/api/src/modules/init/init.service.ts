import { PasswordHasher } from "@nestjs/authentication";
import { ConflictException, Injectable } from "@nestjs/common";
import { UsersService } from "../users/users.service.js";

@Injectable()
export class InitService {
  constructor(
    private readonly users: UsersService,
    private readonly passwords: PasswordHasher,
  ) {}

  async initialize(email: string, password: string) {
    if (await this.users.hasAccounts()) {
      throw new ConflictException("The system is already initialized");
    }

    const passwordHash = await this.passwords.hash(password);
    const admin = await this.users.createFirstAdmin(email, passwordHash);
    if (!admin) {
      throw new ConflictException("The system is already initialized");
    }

    return admin;
  }
}
