import { HttpException, HttpStatus, Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase, NodePgQueryResultHKT } from "drizzle-orm/node-postgres";
import { Message, message, ReadMessage, readMessage } from "../db/schema.ts";
import { DatabaseError } from "pg";
import { DrizzleQueryError, eq, desc, and, gte, lt, asc, gt, inArray, EmptyRelations } from "drizzle-orm";
import { GroupAccessService } from "../access/group-access.service.ts";
import type { DbOrTx, MessageData, MessageWithRead } from "../types/custom.js";

@Injectable()
export class MessageService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase, private readonly groupAccessService: GroupAccessService) { }

  validateAndReturnMessage(message: Message | null, userId: number, checkForDelete: boolean = true) {
    if (!message) throw new HttpException("Message not found!", HttpStatus.NOT_FOUND);
    if (!message.userId || !message.groupId) throw new HttpException("You cannot modify this message.", HttpStatus.BAD_REQUEST);
    if (message.userId !== userId) throw new HttpException("You are not the sender of this message.", HttpStatus.BAD_REQUEST);
    if (checkForDelete && message.deleted) throw new HttpException("This message has already been deleted.", HttpStatus.BAD_REQUEST);

    return message as Omit<Message, "groupId" | "userId"> & { groupId: number, userId: number };
  }

  async insertNewMessage(userId: number, groupId: number, content: string): Promise<MessageWithRead> {
    if (content === "") throw new HttpException("Content should not be empty", HttpStatus.BAD_REQUEST);
    try {
      const { grpUser } = await this.groupAccessService.handleGroupAccessWithBlocked(userId, groupId);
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

  private async findMessagesWithReadRecords(groupId: number,
    executor: DbOrTx = this.db,
    limit: number,
    nextCursor: number | null,
    messageIds: number[] = []): Promise<{ message: Message, read_message: ReadMessage | null }[]> {
    const messageResults = (await executor.select().from(message)
      .where(
        and(
          eq(message.groupId, groupId),
          messageIds.length > 0 ? inArray(message.id, messageIds) : undefined,
          nextCursor ? lt(message.id, nextCursor) : undefined
        ))
        .orderBy(desc(message.createdAt))
        .limit(limit))
      .reverse();

    const messageReads = (await executor.select().from(readMessage).where(inArray(readMessage.messageId, messageResults.map(_ => _.id))));
    return messageResults.reduce((acc, message) => {
      const reads = messageReads.filter(read => read.messageId === message.id);
      if(reads.length > 0 )reads.forEach(r => acc.push({ message: message, read_message: r }));
      else acc.push({ message: message, read_message: null });
      return acc;
    }, [] as { message: Message, read_message: ReadMessage | null}[]);
  }

  private buildMessageReadsArr(input: { message: Message, read_message: ReadMessage | null }[]) {
    const messageWithReadMap = new Map<number, MessageWithRead>();
    for (const row of input) {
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

  async updateMessage(userId: number, messageId: number, content: string, deleted: boolean = false): Promise<MessageWithRead> {
    if (!deleted && content === "") throw new HttpException("Content should not be empty", HttpStatus.BAD_REQUEST);
    const now = new Date();
    const foundMessage = this.validateAndReturnMessage((await this.db.select().from(message).where(eq(message.id, messageId)).limit(1))[0] ?? null, userId, true);
    const { grpUser } = await this.groupAccessService.handleGroupAccessWithBlocked(userId, foundMessage.groupId!);
    if (grpUser.role === "invited")
      throw new HttpException("You need to accept the invitation before you can modify messages.", HttpStatus.BAD_REQUEST);

    const updatedMessage = await this.db.transaction(async (tx) => {
      const um = this.validateAndReturnMessage((await tx.update(message).set({ content: deleted ? "" : content, editedAt: now, editRevisions: foundMessage.editRevisions + 1, deleted })
        .where(eq(message.id, messageId)).returning({ id: message.id, groupId: message.groupId, userId: message.userId, content: message.content, deleted: message.deleted }))[0] as Message, userId, !deleted);
      // delete all read records
      if (deleted) await this.db.delete(readMessage).where(eq(readMessage.messageId, messageId));

      const updatedMessagesWithReads = await this.findMessagesWithReadRecords(um.groupId, tx, 1, null, [um.id]);
      const updatedMessageRead = this.buildMessageReadsArr(updatedMessagesWithReads)[0];
      if (!updatedMessageRead) throw new HttpException("Message not found!", HttpStatus.NOT_FOUND);
      return updatedMessageRead;
    });

    return updatedMessage;
  }

  // soft delete: only the content is deleted
  async deleteMessage(userId: number, messageId: number): Promise<MessageWithRead> {
    return await this.updateMessage(userId, messageId, "", true);
  }

  async setMessagesAsRead(groupId: number, userId: number, messageIds: number[]): Promise<MessageWithRead[]> {
    try {
      await this.groupAccessService.handleGroupAccessWithBlocked(userId, groupId);
      const now = new Date();
      const messages = await this.db.select().from(message).where(inArray(message.id, messageIds));
      if (messages.find(msg => msg.userId === userId)) {
        throw new HttpException("You cannot set your own messages as read.", HttpStatus.BAD_REQUEST);
      }

      await this.db.insert(readMessage).values(messageIds.map(mId => { return { readByUserId: userId, messageId: mId, readAt: now } }));

      const updatedMessages = await this.findMessagesByGroup(groupId, messageIds.length, null, messageIds);
      return updatedMessages;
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

  async findMessagesByGroup(groupId: number, limit: number, nextCursor: number | null, messageIds: number[] = []): Promise<MessageWithRead[]> {
    const messageResults = await this.findMessagesWithReadRecords(groupId, this.db, limit, nextCursor, messageIds);
    return this.buildMessageReadsArr(messageResults);
  }
}
