import { Module } from "@nestjs/common";
import { GroupService } from "./group.service.ts";
import { GroupController } from "./group.controller.ts";
import { UserModule } from "../users/user.module.ts";
import { MessageModule } from "../message/message.module.ts";
import { GroupAccessModule } from "../access/group-access.module.ts";
import { AuthModule } from "../auth/auth.module.ts";
import { GroupGateway } from "./group.gateway.ts";
import { TypingService } from "./typing.service.ts";
import { ConnectedSocketsService } from "./connectedsockets.service.ts";

@Module({
  controllers: [GroupController],
  imports: [UserModule, MessageModule, GroupAccessModule, AuthModule],
  providers: [GroupService, GroupGateway, TypingService, ConnectedSocketsService],
  exports: [GroupService, ConnectedSocketsService],
})
export class GroupModule {
  constructor() { }
}
