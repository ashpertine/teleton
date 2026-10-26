import { BaseWsExceptionFilter, MessageBody, OnGatewayConnection, SubscribeMessage, WebSocketGateway, WsException } from "@nestjs/websockets";
import { ArgumentsHost, HttpException, UseFilters } from "@nestjs/common";
import { MessageService } from "./message.service.ts";
import { AuthService } from "../auth/auth.service.ts";
import { NewMessageDto } from "./message.dto.ts";
import { HttpToWsExceptionFilter } from "../filters/httpToWs.ts";


@UseFilters(new HttpToWsExceptionFilter)
@WebSocketGateway({
  namespace: 'messages',
  cors: {
    origin: "http://localhost:5173"
  }
})
export class MessageGateway implements OnGatewayConnection {
  constructor(private authService: AuthService, private messageService: MessageService) { }

  async handleConnection(client: any, ...args: any[]) {
    const headers = client.handshake.headers;
    const user = await this.authService.validateFromToken(headers.authorization);
    if (!user) client.disconnect();
  }

  @SubscribeMessage("new")
  async insertNewMessage(@MessageBody() data: NewMessageDto) {
    const { messageValue, userId, groupId } = data;
    const newMessage = await this.messageService.insertNewMessage(userId, groupId, messageValue);
    return {
      newMessage
    }
  }
}
