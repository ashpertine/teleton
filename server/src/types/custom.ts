import type { GroupUser, Group, User, SafeUser, Message, ReadMessage } from "../db/schema.ts"
import type { NodePgDatabase, NodePgQueryResultHKT } from "drizzle-orm/node-postgres"
import type { PgAsyncDatabase } from "drizzle-orm/pg-core"

export type GetGroupData = {
  meta: Group,
  users: GroupUserWithUser[],
  messageData: MessageData
}

export type MessageData = {
  messages: MessageWithRead[],
  nextCursor: number | null,
  moreMessages: boolean,
}

export type GroupUserWithUser = GroupUser & {
  about: User["about"],
  username: User["username"]
}

export type MessageWithRead = {
  message: Message,
  reads: ReadMessage[]
}

export type GroupListItem = { 
  group: Group, 
  withUser: SafeUser | null 
}

export type DB = NodePgDatabase<any>;
export type DbOrTx = PgAsyncDatabase<NodePgQueryResultHKT, any>;