import { type GroupUser, type Group, type User, type SafeUser } from "../db/schema.ts"

export type GetGroupData = {
  meta: Group,
  users: GroupUserWithUser[],
  messageData: MessageData
}

export type MessageData = {
  messages: MessageWithRead[],
  nextCursor: number,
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