import { type GroupUser, type Group, type User } from "../db/schema.ts"

export type GetGroupData = {
  meta: Group,
  users: GroupUserWithUser[],
  messages: MessageWithRead[],
  messagePage: number,
}

export type GroupUserWithUser = GroupUser & {
  about: User["about"],
  username: User["username"]
}

export type MessageWithRead = {
  message: Message,
  reads: ReadMessage[]
}
