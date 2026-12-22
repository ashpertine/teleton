import { UseFilters } from "@nestjs/common";
import { WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { HttpToWsExceptionFilter } from "../filters/httpToWs.ts";
import { Server } from "socket.io";
import { ConnectedSocketsService } from "./connectedsockets.service.ts";
import { groupEvents } from "../gatewayEvents.ts";
import { getRoomName } from "../socketRoomName.ts";
import { GetGroupData } from "../types/custom.ts";

@UseFilters(new HttpToWsExceptionFilter)
@WebSocketGateway({
  cors: {
    origin: "http://localhost:5173"
  },
})
export class RealtimeGateway {
  @WebSocketServer() server: Server
  constructor(private connectedSocketsService: ConnectedSocketsService) { }

  emitNewGroupListData(userIds: number[], groupId: number) {
    const socketIds = userIds.map(userId => this.connectedSocketsService.get(userId)).filter(socketId => socketId !== undefined);
    this.server.to(socketIds).emit(groupEvents.grpListData, {
      groupId
    });
  };

  // takes all of a user's sockets (every open tab) out of the group's room
  async removeFromGroup(userId: number, groupId: number) {
    const sockets = (await this.server.fetchSockets()).filter(socket => socket.data.user?.id === userId);
    sockets.forEach(socket => {
      socket.leave(getRoomName(groupId));
      socket.emit(groupEvents.grpListData, { groupId });
      socket.emit(groupEvents.grpLeaveData, { groupId });
    });
  }

  emitGroupMetadata(group: Omit<GetGroupData, "messageData">, groupId: number) {
    this.server.to(getRoomName(groupId)).emit(groupEvents.modifiedGrpMetadata, {
      group
    })
  }
}
