import { BadRequestException, HttpException, HttpStatus, Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { Message, message, ReadMessage, readMessage } from "../db/schema.ts";
import { DatabaseError } from "pg";
import { DrizzleQueryError, eq, asc, and, gte, lt} from "drizzle-orm";
import { GroupAccessService } from "../group/group-access.service.ts";
import type { DateGroupedMessages, MessageWithRead } from "../types/custom.js";

@Injectable()
export class MessageService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase, private readonly groupAccessService: GroupAccessService) { }
  
  stripTimeFromDate(date: Date) {
    return new Date(date.getFullYear() ,date.getMonth(), date.getDate())
  }
  
  // returns just the date as a number (empty time value attached, 00:00)
  getDateAsNumber(date: Date) {
    return this.stripTimeFromDate(date).getTime();
  }


  async insertNewMessage(userId: number, groupId: number, content: string) {
    if (content === "") throw new HttpException("Content should not be empty", HttpStatus.BAD_REQUEST);
    try {
      const groupUserRes = await this.groupAccessService.findGroupUserByGroup(userId, groupId);
      if (!groupUserRes) throw new HttpException("You are not in this group!", HttpStatus.BAD_REQUEST);
      else if (groupUserRes.group_user.role === "invited")
        throw new HttpException("You need to accept the invitation before you can send messages.", HttpStatus.BAD_REQUEST);

      const newMessage = (await this.db.insert(message).values({ userId: userId, groupId: groupId, content: content }).returning())[0] ?? null;
      if (!newMessage) throw new InternalServerErrorException("Message could not be sent due to server error.");
      const messagesFromSameDay = await this.findMessagesByGroup(groupId, 50, newMessage.createdAt);
      const messagesFromSameDayObj: DateGroupedMessages = {
        [this.getDateAsNumber(newMessage?.createdAt)]: messagesFromSameDay
      };
      return {
        newMessage,
        messagesFromSameDayObj
      }

    } catch (error) {
      if (error instanceof DrizzleQueryError && error.cause instanceof DatabaseError && error.cause.code === "23503") {
        throw new HttpException("You cannot send messages as this user or in this group.", HttpStatus.BAD_REQUEST);
      }
      throw error;
    }
  }

  
  async findMessagesByGroup(groupId: number, limit: number, date?: Date) {
    const start = date ? this.stripTimeFromDate(date) : null;
    const end = start ? new Date(start) : null;
    end?.setHours(23, 59, 59, 999);

    const messageResults = (await this.db.select().from(message)
    .leftJoin(readMessage, eq(message.id, readMessage.messageId))
    .where(and(eq(message.groupId, groupId), date && start && end ? and(gte(message.createdAt, start), lt(message.createdAt, end)) : undefined))
    .orderBy(asc(message.createdAt))
    .limit(limit));
    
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

  async findMessagesGroupedByDate(groupId: number, limit: number): Promise<DateGroupedMessages> {
    const messageWithReadMap = await this.findMessagesByGroup(groupId, limit);
    const messageGroupedByDateMap: Map<number, MessageWithRead[]> = [...messageWithReadMap.values()].reduce((acc: Map<number, MessageWithRead[]>, currVal: MessageWithRead) => {
      const { message, reads } = currVal;
      const currDateNumber = this.getDateAsNumber(message.createdAt);
      if(acc.has(currDateNumber)) {
        acc.set(currDateNumber, [...acc.get(currDateNumber)!, currVal]);
      }else {
        acc.set(currDateNumber, [currVal]);
      }

      return acc;
    }, new Map());

    return Object.fromEntries(messageGroupedByDateMap);
  }

}
