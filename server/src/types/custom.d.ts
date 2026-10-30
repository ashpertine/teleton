import { type GroupUser, type Group, type User } from "../db/schema.ts"

export type GetGroupData = {
  meta: Group,
  users: GroupUserWithUser[],
  messages: DateGroupedMessages,
}

export type GroupUserWithUser = GroupUser & {
  about: User["about"],
  username: User["username"]
}

export type MessageWithRead = {
  message: Message,
  reads: ReadMessage[]
}

// Messages grouped by dateNum
export type DateGroupedMessages = Record<number, MessageWithRead[]>
