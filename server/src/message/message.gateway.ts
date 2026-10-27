import { MessageBody, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from "@nestjs/websockets";
import { UseFilters, UnauthorizedException } from "@nestjs/common";
import { MessageService } from "./message.service.ts";
import { NewMessageDto } from "./message.dto.ts";
import { HttpToWsExceptionFilter } from "../filters/httpToWs.ts";
import { Socket, Server } from "socket.io";
import { AuthService } from "../auth/auth.service.ts";

@UseFilters(new HttpToWsExceptionFilter)
@WebSocketGateway({
  namespace: 'message',
  cors: {
    origin: "http://localhost:5173"
  }
})

export class MessageGateway implements OnGatewayInit {
  @WebSocketServer() server: Socket
  private readonly events: Record<string, string>
  constructor(private authService: AuthService, private messageService: MessageService) {
    this.events = {
      newMsgData: 'new_msg_data'
    }
  }

  afterInit(server: Server) {
    server.use(async (socket: Socket, next) => {
      try {
        const token = socket.handshake.headers.authorization;
        const user = await this.authService.validateFromToken(token);
        if (!user) throw new UnauthorizedException();
        next();
      } catch (error) {
        next(error as Error);
      }
    })
  }

  @SubscribeMessage("new")
  async insertNewMessage(@MessageBody() data: NewMessageDto) {
    const { messageValue, userId, groupId } = data;
    const newMessage = await this.messageService.insertNewMessage(userId, groupId, messageValue);
    this.server.emit(this.events.newMsgData!, { newMessage });
    return {
      newMessage
    }
  }
}
