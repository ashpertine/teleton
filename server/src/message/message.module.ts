import { Module } from "@nestjs/common";
import { MessageService } from "./message.service.ts";
import { MessageGateway } from "./message.gateway.ts";
import { AuthModule } from "../auth/auth.module.ts";

@Module({
  imports: [AuthModule],
  providers: [MessageService, MessageGateway],
  exports: [MessageService]
})
export class MessageModule { }
