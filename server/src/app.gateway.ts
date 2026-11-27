import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from "@nestjs/websockets";
import { UnauthorizedException, UseFilters } from "@nestjs/common";
import { AuthService } from "./auth/auth.service.ts";
import { HttpToWsExceptionFilter } from "./filters/httpToWs.ts";
import { DeleteMessageDto, EditMessageDto, NewMessageDto, ReadMessageDto } from "./message/message.dto.ts";
import { JoinGroupDto } from "./group/group.dto.ts";
import { GroupService } from "./group/group.service.ts";
import { Socket, Server } from "socket.io";
import { SafeUser, User } from "./db/schema.ts";
import { MessageService } from "./message/message.service.ts";
import { GroupAccessService } from "./group/group-access.service.ts";
import { TypingService } from "./typing.service.ts";

function getRoomName(groupId: number) {
  return `group-${groupId}`;
}

// const roomMeta = new Map<string, string[]>();

// function addClientRmMeta(room: string, clientId: string, joinFunc?: () => unknown) {
//   const clients = roomMeta.get(room);
//   if (clients && clients.includes(clientId)) return;
//   joinFunc?.();

//   if (!clients) {
//     roomMeta.set(room, [clientId]);
//   }else {
//     roomMeta.set(room, [...clients, clientId])
//   };
// }

// function eraseClientRmMeta(clientId: string) {
//   const roomKeyValueArr = Array.from(roomMeta.entries()).filter(([k, value]) => value.includes(clientId));
//   if (!roomKeyValueArr.length) return;
//   roomKeyValueArr.forEach(([room, clients]) => {
//     if (!clients || !clients.includes(clientId)) return;
//     else {
//       const newClients = clients.filter((client) => client !== clientId);
//       newClients.length > 0 ? roomMeta.set(room, newClients) : roomMeta.delete(room);
//     }
//   });
// }

// TODO: expired Jwt tokens should disconnect the client

@UseFilters(new HttpToWsExceptionFilter)
@WebSocketGateway({
  cors: {
    origin: "http://localhost:5173"
  },
})
export class AppGateway implements OnGatewayInit {
  @WebSocketServer() server: Server;
  private readonly events: Record<string, string>
  constructor(private authService: AuthService,
    private groupService: GroupService,
    private groupAccessService: GroupAccessService,
    private messageService: MessageService,
    private typingService: TypingService
  ) {
    this.events = {
      newGrpData: "group:new_grp_data",
      newMsgData: 'group:new_msg_data',
      editMsgData: 'group:edit_msg_data',
      deleteMsgData: 'group:delete_msg_data',
      typingData: 'group:user_typing_data',
      readMsgData: 'group:read_msg_data'
    }
  }

  afterInit(server: Server) {
    server.use(async (socket: Socket, next) => {
      try {
        const token = socket.handshake.headers.authorization;
        const user = await this.authService.validateFromToken(token);
        if (!user) throw new UnauthorizedException();
        socket.data.user = user;
        next();
      } catch (error) {
        next(error as Error);
      }
    })
  }

  @SubscribeMessage("group:active")
  async joinLiveGroup(@MessageBody() data: JoinGroupDto, @ConnectedSocket() client: Socket) {
    const userId: number = (client.data.user as SafeUser).id;
    const groupId: number = data.groupId;

    const groupUser = await this.groupAccessService.findGroupUserByGroup(userId, groupId);
    if (!groupUser) throw new WsException("You cannot join this chat.");

    const room = getRoomName(groupId);
    client.join(room);
    return {
      activeRoom: room
    }
  }

  @SubscribeMessage("group:accept_invite")
  async acceptInvite(@MessageBody() data: JoinGroupDto, @ConnectedSocket() client: Socket) {
    const userId: number = (client.data.user as SafeUser).id;
    const groupId: number = data.groupId;
    await this.groupService.acceptGroupInvite(userId, groupId);
    const groupData = await this.groupService.findAllGroupData(userId, groupId);
    this.server.to(getRoomName(groupId)).emit(this.events.newGrpData!, {
      group: groupData
    });
    return {
      group: groupData
    };
  }

  @SubscribeMessage("group:new_msg")
  async insertNewMessage(@MessageBody() data: NewMessageDto, @ConnectedSocket() client: Socket) {
    const userId: number = (client.data.user as SafeUser).id;
    const { messageValue, groupId } = data;
    if (!client.rooms.has(getRoomName(groupId))) return;

    const message = await this.messageService.insertNewMessage(userId, groupId, messageValue);
    this.server.to(getRoomName(groupId)).emit(this.events.newMsgData!, {
      message,
    });

    return {
      message,
    };
  }

  @SubscribeMessage("group:edit_msg")
  async editMessage(@MessageBody() data: EditMessageDto, @ConnectedSocket() client: Socket) {
    const userId: number = (client.data.user as SafeUser).id;
    const { messageValue, messageId, groupId } = data;
    if (!client.rooms.has(getRoomName(groupId))) return;

    const message = await this.messageService.updateMessage(userId, messageId, messageValue);
    this.server.to(getRoomName(groupId)).emit(this.events.editMsgData!, {
      message
    });

    return {
      message
    }
  }

  @SubscribeMessage("group:delete_msg")
  async deleteMessage(@MessageBody() data: DeleteMessageDto, @ConnectedSocket() client: Socket) {
    const userId: number = (client.data.user as SafeUser).id;
    const { messageId, groupId } = data;
    if (!client.rooms.has(getRoomName(groupId))) return;

    const message = await this.messageService.deleteMessage(userId, messageId);
    this.server.to(getRoomName(groupId)).emit(this.events.deleteMsgData!, {
      message
    });

    return {
      message 
    }
  }
 
  @SubscribeMessage("group:read_msg")
  async readMessages(@MessageBody() data: ReadMessageDto, @ConnectedSocket() client: Socket) {
    const userId: number = (client.data.user as SafeUser).id;
    const { groupId, messageIds } = data;
    const updatedMessages = await this.messageService.setMessagesAsRead(groupId, userId, messageIds);
    if (!client.rooms.has(getRoomName(groupId))) return;

    this.server.to(getRoomName(groupId)).emit(this.events.readMsgData!, {
      updatedMessages
    });

    return {
      updatedMessages
    };
  }

  private typingCommon(typingStart: boolean = true, client: Socket, data: any) {
    const userId: number = (client.data.user as SafeUser).id;
    const { groupId } = data as { groupId: number };
    if (!client.rooms.has(getRoomName(groupId))) return;

    const usersTyping = typingStart ? this.typingService.addToMap(getRoomName(groupId), userId) : this.typingService.deleteFromMap(getRoomName(groupId), userId);
    this.server.to(getRoomName(groupId)).emit(this.events.typingData!, {
      usersTyping,
      isTyping: typingStart
    });

    return {
      usersTyping,
      isTyping: typingStart
    }
  }

  @SubscribeMessage("group:type_start")
  typingStart(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
    return this.typingCommon(true, client, data);
  }

  @SubscribeMessage("group:type_stop")
  typingStop(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
    return this.typingCommon(false, client, data);
  }
}
