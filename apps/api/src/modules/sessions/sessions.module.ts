import { AuthenticationModule } from "@nestjs/authentication";
import { Module } from "@nestjs/common";
import { UsersModule } from "../users/users.module.js";
import { SessionAuth } from "./session.provider.js";
import { PrismaSessionStore } from "./session.store.js";
import { SessionsController } from "./sessions.controller.js";
import { SessionsService } from "./sessions.service.js";

@Module({
  imports: [AuthenticationModule.forRoot(), UsersModule],
  controllers: [SessionsController],
  providers: [PrismaSessionStore, SessionAuth, SessionsService],
  exports: [SessionsService],
})
export class SessionsModule {}
