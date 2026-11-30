export type User = {
  id: number;
  username: string;
  about: string | null;
  createdAt: string;
};

export type UserSocial = {
  id: number;
  userId: number | null;
  link: string;
};

export type Group = {
  id: number;
  name: string | null;
  description: string | null;
  is_dm: boolean;
  dm_key: string | null;
  created_at: string;
};

export type GroupUser = {
  userId: number
  groupId: number
  role: "admin" | "member" | "invited" | "left";
  joined_at: string
};

export type GroupUserWithUser = GroupUser & {
  about: User["about"];
  username: User["username"];
};

export type GetGroupData = {
  meta: Group;
  users: GroupUserWithUser[];
  messageData: MessageData
};

export type GroupListItem = {
  group: Group,
  withUser: User | null
}

export type MessageData = {
  messages: MessageWithRead[];
  nextCursor: number,
  moreMessages: boolean
}

export type MessageWithRead = {
  message: Message,
  reads: ReadMessage[]
}

// Messages grouped by dateNum
export type DateGroupedMessages = Record<number, MessageWithRead[]>


export type Message = {
  id: number;
  createdAt: string;
  userId: number | null;
  groupId: number | null;
  content: string;
  attachmentUrl: string | null;
  editedAt: string;
  editRevisions: number;
  deleted: boolean;
};

export type ReadMessage = {
  readByUserId: number | null;
  messageId: number | null;
  readAt: string;
};

export type Friend = {
  created_at: string | null;
  fromUserId: number | null;
  toUserId: number | null;
  has_accepted: boolean | null;
};
