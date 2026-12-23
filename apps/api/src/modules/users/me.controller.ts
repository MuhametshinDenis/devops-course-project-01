import { CurrentUser } from "@nestjs/authentication";
import { Controller, Get } from "@nestjs/common";
import {
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import type { User } from "./user.js";
import { toUserProfile, UserProfileDto } from "./dto/user-profile.dto.js";

@ApiTags("Users")
@ApiCookieAuth("sessionCookie")
@Controller("me")
export class MeController {
  @Get()
  @ApiOperation({ summary: "Read the current user profile" })
  @ApiOkResponse({ description: "Current user profile.", type: UserProfileDto })
  @ApiUnauthorizedResponse({ description: "A valid session is required." })
  me(@CurrentUser() user: User) {
    return toUserProfile(user);
  }
}
