import { Module } from "@nestjs/common";
import { AccountsRepository } from "./accounts.repository.js";
import { MeController } from "./me.controller.js";
import { UsersService } from "./users.service.js";

@Module({
  controllers: [MeController],
  providers: [AccountsRepository, UsersService],
  exports: [UsersService],
})
export class UsersModule {}
