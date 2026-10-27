import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from "@nestjs/websockets";
import { UnauthorizedException, UseFilters, UseGuards } from "@nestjs/common";
import { AuthService } from "../auth/auth.service.ts";
import { HttpToWsExceptionFilter } from "../filters/httpToWs.ts";
import { JoinGroupDto } from "./group.dto.ts";
import { GroupService } from "./group.service.ts";
import { Socket, Server } from "socket.io";
import { User } from "../db/schema.ts";
import { GroupAccessService } from "./group-access.service.ts";


@UseFilters(new HttpToWsExceptionFilter)
@WebSocketGateway({
  namespace: 'group',
  cors: {
    origin: "http://localhost:5173"
  },
})

export class GroupGateway implements OnGatewayInit {
  @WebSocketServer() server: Socket;
  private readonly events: Record<string, string>
  constructor(private authService: AuthService, private groupService: GroupService, private groupAccessService: GroupAccessService) {
    this.events = {
      newGrpData: "new_grp_data"
    }
  }

  async afterInit(server: Server) {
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

  @SubscribeMessage('joinGrp')
  async joinGroup(@MessageBody() data: JoinGroupDto, @ConnectedSocket() client: Socket) {
    const userId: number = (client.data.user as Omit<User, "password">).id;
    const groupId: number = data.groupId;
    await this.groupService.joinGroup(userId, groupId);
    const groupData = await this.groupService.findAllGroupData(userId, groupId);
    this.server.emit(this.events.newGrpData!, {
      group: groupData
    });
    return {
      group: groupData
    }
  }
}
