import { Public } from "@nestjs/authentication";
import { Body, Controller, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { SignUpDto } from "../auth/dto/credentials.dto.js";
import {
  toUserProfile,
  UserProfileDto,
} from "../users/dto/user-profile.dto.js";
import { InitService } from "./init.service.js";

@ApiTags("Initialization")
@Controller("init")
export class InitController {
  constructor(private readonly initService: InitService) {}

  @Public()
  @Post()
  @ApiOperation({
    summary: "Create the first administrator in an empty users table",
  })
  @ApiCreatedResponse({ type: UserProfileDto })
  @ApiBadRequestResponse({ description: "Invalid email or password." })
  @ApiConflictResponse({ description: "The system is already initialized." })
  @ApiForbiddenResponse({ description: "Cross-origin write rejected." })
  async initialize(@Body() { email, password }: SignUpDto) {
    return toUserProfile(await this.initService.initialize(email, password));
  }
}
