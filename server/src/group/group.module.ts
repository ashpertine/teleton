import { Module } from "@nestjs/common";
import { GroupService } from "./group.service.ts";
import { GroupController } from "./group.controller.ts";
import { UserModule } from "../users/user.module.ts";
import { MessageModule } from "../message/message.module.ts";
import { GroupAccessModule } from "./group-access.module.ts";
import { AuthModule } from "../auth/auth.module.ts";

@Module({
  controllers: [GroupController],
  imports: [UserModule, MessageModule, GroupAccessModule, AuthModule],
  providers: [GroupService],
  exports: [GroupService],
})
export class GroupModule {
  constructor() { }
}
