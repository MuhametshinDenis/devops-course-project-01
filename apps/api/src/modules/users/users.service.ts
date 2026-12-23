import { Injectable } from "@nestjs/common";
import { AccountsRepository } from "./accounts.repository.js";

@Injectable()
export class UsersService {
  constructor(private readonly accounts: AccountsRepository) {}

  createAccount(email: string, passwordHash: string) {
    return this.accounts.create(email, passwordHash);
  }

  hasAccounts() {
    return this.accounts.hasAccounts();
  }

  createFirstAdmin(email: string, passwordHash: string) {
    return this.accounts.createFirstAdmin(email, passwordHash);
  }

  findCredentials(email: string) {
    return this.accounts.findCredentials(email);
  }

  findById(id: string) {
    return this.accounts.findById(id);
  }
}
