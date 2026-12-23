import { PasswordHasher } from "@nestjs/authentication";
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { SessionsService } from "../sessions/sessions.service.js";
import { UsersService } from "../users/users.service.js";

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly passwords: PasswordHasher,
    private readonly sessions: SessionsService,
  ) {}

  async signUp(email: string, password: string) {
    const passwordHash = await this.passwords.hash(password);
    const user = await this.users.createAccount(email, passwordHash);
    if (!user) {
      throw new ConflictException("Email already registered");
    }

    await this.sessions.start(user.id, "password");
    return user;
  }

  async signIn(email: string, password: string) {
    const account = await this.users.findCredentials(email);
    const valid = await this.passwords.verify(password, account?.passwordHash);
    if (!account || !valid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    await this.sessions.start(account.user.id, "password");
    return account.user;
  }
}
