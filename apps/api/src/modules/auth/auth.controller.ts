import { Public } from "@nestjs/authentication";
import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { AuthService } from "./auth.service.js";
import { SignInDto, SignUpDto } from "./dto/credentials.dto.js";
import {
  toUserProfile,
  UserProfileDto,
} from "../users/dto/user-profile.dto.js";

@ApiTags("Authentication")
@ApiBadRequestResponse({ description: "Invalid email or password format." })
@ApiForbiddenResponse({ description: "Cross-origin write rejected." })
@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post("sign-up")
  @ApiOperation({ summary: "Register an account and start a session" })
  @ApiCreatedResponse({
    description: "Account created.",
    type: UserProfileDto,
    headers: {
      "Set-Cookie": {
        description: "New __Host-sid session cookie.",
        schema: { type: "string" },
      },
    },
  })
  @ApiConflictResponse({ description: "Email is already registered." })
  async signUp(@Body() { email, password }: SignUpDto) {
    return toUserProfile(await this.auth.signUp(email, password));
  }

  @Public()
  @Post("sign-in")
  @HttpCode(200)
  @ApiOperation({ summary: "Sign in with email and password" })
  @ApiOkResponse({
    description: "Signed in.",
    type: UserProfileDto,
    headers: {
      "Set-Cookie": {
        description: "New __Host-sid session cookie.",
        schema: { type: "string" },
      },
    },
  })
  @ApiUnauthorizedResponse({ description: "Invalid email or password." })
  async signIn(@Body() { email, password }: SignInDto) {
    return toUserProfile(await this.auth.signIn(email, password));
  }
}
