import { Injectable } from "@nestjs/common";

@Injectable()
export class TypingService {
  // room names to a list of userIds currently typing
  private roomToTypingMap = new Map<string, number[]>();

  getFromMap(roomId: string) {
    return this.roomToTypingMap.get(roomId) ?? [];
  }

  addToMap(roomId: string, userId: number) {
    if(this.roomToTypingMap.has(roomId)) {
      const userList = this.roomToTypingMap.get(roomId)!;
      userList.push(userId);
    }else {
      this.roomToTypingMap.set(roomId, [userId]);
    }

    return this.getFromMap(roomId);
  }

  deleteFromMap(roomId: string, userId: number) {
    const list = this.roomToTypingMap.get(roomId);
    if(!list) return [];
    const filtered = list.filter(id => id !== userId);
    if(filtered.length === 0) {
      this.roomToTypingMap.delete(roomId);
    }else {
      this.roomToTypingMap.set(roomId, filtered);
    }

    return filtered;
  }
}
