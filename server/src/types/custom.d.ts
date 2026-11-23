import { type GroupUser, type Group, type User } from "../db/schema.ts"

export type GetGroupData = {
  meta: Group,
  users: GroupUserWithUser[],
  messageData: MessageData
}

export type MessageData = {
  messages: MessageWithRead[],
  messagePage: number,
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
