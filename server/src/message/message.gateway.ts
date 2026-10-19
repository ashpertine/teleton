import { MessageBody, SubscribeMessage, WebSocketGateway } from "@nestjs/websockets";

@WebSocketGateway(3001, {
  namespace: "message", 
  cors: {
    origin: "http://localhost:5173"
  }
})
export class MessageGateway {
  @SubscribeMessage("new")
  handleEvent(@MessageBody() data: string): string {
    return `hello here's the data: ${data}`;
  }
}