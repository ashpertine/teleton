import { ConnectedSocket, MessageBody, OnGatewayConnection, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from "@nestjs/websockets";
import { UseFilters } from "@nestjs/common";
import { AuthService } from "../auth/auth.service.ts";
import { HttpToWsExceptionFilter } from "../filters/httpToWs.ts";
import { JoinGroupDto } from "./group.dto.ts";
import { GroupService } from "./group.service.ts";
import { Socket } from "socket.io";
import { User } from "../db/schema.ts";
import { GroupAccessService } from "./group-access.service.ts";


@UseFilters(new HttpToWsExceptionFilter)
@WebSocketGateway({
  namespace: 'group',
  cors: {
    origin: "http://localhost:5173"
  },
})

export class GroupGateway implements OnGatewayConnection {
  @WebSocketServer() server: Socket;
  constructor(private authService: AuthService, private groupService: GroupService, private groupAccessService: GroupAccessService) { }

  async handleConnection(client: any, ...args: any[]) {
    console.log(client);
    const headers = client.handshake.headers;
    const user = await this.authService.validateFromToken(headers.authorization);
    client.data.user = user;
    if (!user) client.disconnect();
  }

  @SubscribeMessage('joinGrp')
  async joinGroup(@MessageBody() data: JoinGroupDto, @ConnectedSocket() client: Socket) {
    const event = 'newGrpData';
    const userId: number = (client.data.user as Omit<User, "password">).id;
    const groupId: number = data.groupId;
    await this.groupService.joinGroup(userId, groupId);
    const groupData = await this.groupService.findAllGroupData(userId, groupId);
    this.server.emit(event, {
      group: groupData
    });
    return {
      group: groupData
    }
  }
}