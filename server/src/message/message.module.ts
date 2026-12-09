import { Module } from "@nestjs/common";
import { MessageService } from "./message.service.ts";
import { AuthModule } from "../auth/auth.module.ts";
import { GroupAccessModule } from "../access/group-access.module.ts";

@Module({
  imports: [AuthModule, GroupAccessModule],
  providers: [MessageService],
  exports: [MessageService]
})
export class MessageModule { }
