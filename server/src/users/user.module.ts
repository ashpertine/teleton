import { Module } from "@nestjs/common";
import { UserService } from "./user.service.ts";
import { UserController } from "./user.controller.ts";
import { GroupAccessModule } from "../access/group-access.module.ts";
import { BlockedUserService } from "../access/blockeduser.service.ts";

@Module({
  imports: [GroupAccessModule],
  controllers: [UserController],
  providers: [UserService, BlockedUserService],
  exports: [UserService, BlockedUserService]
})
export class UserModule {}