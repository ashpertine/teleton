import { HttpException, HttpStatus, Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { message, ReadMessage, readMessage } from "../db/schema.ts";
import { DatabaseError } from "pg";
import { DrizzleQueryError, eq, desc, and, gte, lt, asc, gt, inArray } from "drizzle-orm";
import { GroupAccessService } from "../group/group-access.service.ts";
import type { MessageData, MessageWithRead } from "../types/custom.js";

@Injectable()
export class MessageService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase, private readonly groupAccessService: GroupAccessService) { }

  async insertNewMessage(userId: number, groupId: number, content: string): Promise<MessageWithRead> {
    if (content === "") throw new HttpException("Content should not be empty", HttpStatus.BAD_REQUEST);
    try {
      const { grpUser } = await this.groupAccessService.handleGroupAccess(userId, groupId);
      if (grpUser.role === "invited")
        throw new HttpException("You need to accept the invitation before you can send messages.", HttpStatus.BAD_REQUEST);

      const newMessage = (await this.db.insert(message).values({ userId: userId, groupId: groupId, content: content }).returning())[0] ?? null;
      if (!newMessage) throw new InternalServerErrorException("Message could not be sent due to server error.");
      return {
        message: newMessage,
        reads: []
      }

    } catch (error) {
      if (error instanceof DrizzleQueryError && error.cause instanceof DatabaseError && error.cause.code === "23503") {
        throw new HttpException("You cannot send messages as this user or in this group.", HttpStatus.BAD_REQUEST);
      }
      throw error;
    }
  }

  async setMessagesAsRead(groupId: number, userId: number, messageIds: number[]) {
    try {
      await this.groupAccessService.handleGroupAccess(userId, groupId);
      const now = new Date();
      const messages = await this.db.select().from(message).where(inArray(message.id, messageIds));
      if (messages.find(msg => msg.userId === userId)) {
        throw new HttpException("You cannot set your own messages as read.", HttpStatus.BAD_REQUEST);
      }

      await this.db.insert(readMessage).values(messageIds.map(mId => { return { readByUserId: userId, messageId: mId, readAt: now } }));

      return messageIds;
    } catch (error) {
      if (error instanceof DrizzleQueryError && error.cause instanceof DatabaseError && error.cause.code === "23505") {
        throw new HttpException("A user has already read this message.", HttpStatus.BAD_REQUEST);
      }
      throw error;
    }
  }

  async findMessageData(groupId: number, nextCursor: number | null = null): Promise<MessageData> {
    const limit = 20;
    const extra = limit + 1;
    let messages = await this.findMessagesByGroup(groupId, extra, nextCursor);
    const moreMessages = messages.length === extra;
    messages = moreMessages ? messages.slice(1) : messages;
    return {
      messages,
      moreMessages,
      nextCursor: messages[0]?.message.id ?? null
    }
  }

  async findMessagesByGroup(groupId: number, limit: number, nextCursor: number | null, date?: Date): Promise<MessageWithRead[]> {
    const start = date ?? null;
    const end = start ? new Date(start) : null;
    start?.setHours(0, 0, 0, 0);
    end?.setHours(23, 59, 59, 999);

    const messageResults = (await this.db.select().from(message)
      .leftJoin(readMessage, eq(message.id, readMessage.messageId))
      .where(
        and(
          eq(message.groupId, groupId),
          date && start && end ? and(gte(message.createdAt, start), lt(message.createdAt, end)) : undefined,
          nextCursor ? lt(message.id, nextCursor) : undefined
        ))
      .orderBy(desc(message.createdAt))
      .limit(limit))
      .reverse()

    const messageWithReadMap = new Map<number, MessageWithRead>();
    for (const row of messageResults) {
      let entry = messageWithReadMap.get(row.message.id);
      if (!entry) {
        entry = { message: row.message, reads: [] };
        messageWithReadMap.set(row.message.id, entry);
      }

      if (row.read_message) {
        entry.reads.push(row.read_message as ReadMessage)
        messageWithReadMap.set(row.message.id, entry);
      }
    }

    return [...messageWithReadMap.values()];
  }
}
