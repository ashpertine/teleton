import { Module } from "@nestjs/common";
import { UserService } from "./user.service.ts";
import { UserController } from "./user.controller.ts";
import { GroupAccessModule } from "../access/group-access.module.ts";
import { BlockedUserService } from "../access/blockeduser.service.ts";
import { RealtimeModule } from "../realtime/realtime.module.ts";

@Module({
  imports: [GroupAccessModule, RealtimeModule],
  controllers: [UserController],
  providers: [UserService, BlockedUserService],
  exports: [UserService, BlockedUserService]
})
export class UserModule { }
