import { SignInService, type SignInOptions } from "@nestjs/authentication";
import { Injectable } from "@nestjs/common";

@Injectable()
export class SessionsService {
  constructor(private readonly signInService: SignInService) {}

  async start(userId: string, method: NonNullable<SignInOptions["method"]>) {
    await this.signInService.signIn(userId, { method });
  }

  async endCurrent() {
    await this.signInService.signOut();
  }
}
