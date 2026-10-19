import { Module } from "@nestjs/common";
import { MessageService} from "./message.service.ts";
import { MessageGateway } from "./message.gateway.ts";

@Module({
  imports: [],
  providers: [MessageService, MessageGateway],
  exports: [MessageService]
})
export class MessageModule {}