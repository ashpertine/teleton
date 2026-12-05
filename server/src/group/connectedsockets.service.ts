import { Injectable } from "@nestjs/common";

@Injectable()
export class ConnectedSocketsService {
  private userToConnectedSocketMap = new Map<number, string>();

  add(userId: number, socketId: string) {
    return this.userToConnectedSocketMap.set(userId, socketId);
  }

  get(userId: number) {
    return this.userToConnectedSocketMap.get(userId);
  }

  delete(userId: number) {
    return this.userToConnectedSocketMap.delete(userId);
  }

  reverse() {
    return new Map<string, number>(Array.from(this.userToConnectedSocketMap.entries()).map(([k, v]) => [v, k] as [string, number]));
  }

}
