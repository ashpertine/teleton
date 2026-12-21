import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from "@nestjs/websockets";
import { UnauthorizedException, UseFilters } from "@nestjs/common";
import { AuthService } from "./auth/auth.service.ts";
import { HttpToWsExceptionFilter } from "./filters/httpToWs.ts";
import { Socket, Server } from "socket.io";
import { SafeUser } from "./db/schema.ts";
import { ConnectedSocketsService } from "./realtime/connectedsockets.service.ts";

// TODO: expired Jwt tokens should disconnect the client

@UseFilters(new HttpToWsExceptionFilter)
@WebSocketGateway({
  cors: {
    origin: "http://localhost:5173"
  },
})
export class AppGateway implements OnGatewayInit, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  constructor(private authService: AuthService,
    private connectedSocketsService: ConnectedSocketsService
  ) { }

  afterInit(server: Server) {
    server.use(async (socket: Socket, next) => {
      try {
        const token = socket.handshake.headers.authorization;
        const user = await this.authService.validateFromToken(token);
        if (!user) throw new UnauthorizedException();
        socket.data.user = user;
        this.connectedSocketsService.add(user.id, socket.id);
        next();
      } catch (error) {
        next(error as Error);
      }
    })
  }

  handleDisconnect(client: Socket, reason?: string) {
    const userId = this.connectedSocketsService.reverse().get(client.id);
    if (!userId) return;
    this.connectedSocketsService.delete(userId);
  }
}
