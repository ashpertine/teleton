import { Module } from "@nestjs/common";
import { MessageService } from "./message.service.ts";
import { MessageGateway } from "./message.gateway.ts";
import { AuthModule } from "../auth/auth.module.ts";
import { GroupAccessModule } from "../group/group-access.module.ts";

@Module({
  imports: [AuthModule, GroupAccessModule],
  providers: [MessageService, MessageGateway],
  exports: [MessageService]
})
export class MessageModule { }
