import { type GroupUser, type User } from "../db/schema.ts"

export type GetGroupData = {
  meta: Group,
  users: GroupUserWithUser[],
  messages: MessageResult[],
}

export type GroupUserWithUser = GroupUser & {
  about: User["about"],
  username: User["username"]
}
