import { Controller, HttpCode, Post } from "@nestjs/common";
import {
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { SessionsService } from "./sessions.service.js";

@ApiTags("Sessions")
@ApiCookieAuth("sessionCookie")
@Controller("auth")
export class SessionsController {
  constructor(private readonly sessions: SessionsService) {}

  @Post("sign-out")
  @HttpCode(204)
  @ApiOperation({ summary: "Sign out of the current session" })
  @ApiNoContentResponse({
    description: "Session revoked.",
    headers: {
      "Set-Cookie": {
        description: "Clears the __Host-sid cookie.",
        schema: { type: "string" },
      },
    },
  })
  @ApiUnauthorizedResponse({ description: "A valid session is required." })
  @ApiForbiddenResponse({ description: "Cross-origin write rejected." })
  async signOut() {
    await this.sessions.endCurrent();
  }
}
