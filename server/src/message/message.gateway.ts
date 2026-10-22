import { MessageBody, OnGatewayConnection, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { MessageService } from "./message.service.ts";
import { AuthService } from "../auth/auth.service.ts";


@WebSocketGateway({
  namespace: "message",
  cors: {
    origin: "http://localhost:5173"
  }
})
export class MessageGateway implements OnGatewayConnection {
  constructor(private authService: AuthService, private messageService: MessageService) {}

  async handleConnection(client: any, ...args: any[]) {
    const headers = client.handshake.headers;
    const user = await this.authService.validateFromToken(headers.authorization);
    if(!user) client.disconnect();
  }

  @SubscribeMessage("new")
  handleEvent(@MessageBody() data: string): string {
    return `hello here's the data: ${data}`;
  }
}
