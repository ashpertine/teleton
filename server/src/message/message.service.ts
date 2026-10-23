import { BadRequestException, HttpException, HttpStatus, Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { Message, message, ReadMessage, readMessage } from "../db/schema.ts";
import { DatabaseError } from "pg";
import { DrizzleQueryError, eq, asc } from "drizzle-orm";
import { GroupAccessService } from "../group/group-access.service.ts";

export type MessageResult = {
  message: Message,
  reads: ReadMessage[]
};

@Injectable()
export class MessageService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase, private readonly groupAccessService: GroupAccessService) { }

  async insertNewMessage(userId: number, groupId: number, content: string) {
    if (content === "") throw new HttpException("Content should not be empty", HttpStatus.BAD_REQUEST);
    try {
      const groupUserRes = await this.groupAccessService.findGroupUserByGroup(userId, groupId);
      if (!groupUserRes) throw new HttpException("You are not in this group!", HttpStatus.BAD_REQUEST);
      else if (groupUserRes.group_user.role === "invited")
        throw new HttpException("You need to accept the invitation before you can send messages.", HttpStatus.BAD_REQUEST);

      const newMessage = (await this.db.insert(message).values({ userId: userId, groupId: groupId, content: content }).returning())[0] ?? null;
      if (!newMessage) throw new InternalServerErrorException("Message could not be sent due to server error.");
      return newMessage;
    } catch (error) {
      if (error instanceof DrizzleQueryError && error.cause instanceof DatabaseError && error.cause.code === "23503") {
        throw new HttpException("You cannot send messages as this user or in this group.", HttpStatus.BAD_REQUEST);
      }
      throw error;
    }
  }

  async findMessagesByGroup(groupId: number, limit: number) {
    const messageResults = (await this.db.select().from(message)
      .leftJoin(readMessage, eq(message.id, readMessage.messageId))
      .where(eq(message.groupId, groupId))
      .orderBy(asc(message.createdAt))
      .limit(limit));

    const messageResultsMap = new Map<number, MessageResult>();
    for (const row of messageResults) {
      let entry = messageResultsMap.get(row.message.id);
      if (!entry) {
        entry = { message: row.message, reads: [] };
        messageResultsMap.set(row.message.id, entry);
      }

      if (row.read_message) {
        entry.reads.push(row.read_message as ReadMessage)
        messageResultsMap.set(row.message.id, entry);
      }
    }

    return [...messageResultsMap.values()];
  }
}
