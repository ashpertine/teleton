import { primaryKey } from "drizzle-orm/cockroach-core";
import { boolean, integer, pgTable, pgEnum, timestamp, varchar, foreignKey } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum('role', ['admin', 'member', 'invited', 'left']);
export type Role = (typeof roleEnum.enumValues)[number];

export const user = pgTable("user", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  username: varchar({ length: 30 }).notNull().unique(),
  password: varchar().notNull(),
  about: varchar({ length: 255 }),
  createdAt: timestamp().notNull().defaultNow()
});

export type User = typeof user.$inferSelect;
export type SafeUser = Omit<User, "password">
export type NewUser = typeof user.$inferInsert;

export const userSocial = pgTable("user_social", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer().references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade'}),
  link: varchar().notNull()
});

export type UserSocial = typeof userSocial.$inferSelect;

export const group = pgTable("group", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 60 }),
  description: varchar({length: 1000 }),
  is_dm: boolean().notNull().default(true),
  dm_key: varchar().unique(),
  created_at: timestamp().notNull().defaultNow()
});

export type Group = typeof group.$inferSelect;
export type NewGroup = typeof group.$inferInsert;

export const groupUser = pgTable("group_user", {
  userId: integer().references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  groupId: integer().references(() => group.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  role: roleEnum().default("invited").notNull(),
  joined_at: timestamp(),
}, (table) => [
  primaryKey({columns: [table.userId, table.groupId]})
]);

export type GroupUser = typeof groupUser.$inferSelect;

export const friend = pgTable("friend", {
  fromUserId: integer().references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  toUserId: integer().references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  has_accepted: boolean().default(false),
  created_at: timestamp().defaultNow(),
}, (table) => [ primaryKey({ columns: [table.fromUserId, table.toUserId]}) ]);

export type Friend = typeof friend.$inferSelect;

export const message = pgTable("message", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer().references(() => user.id, { onDelete: 'set null', onUpdate: 'cascade' }),
  groupId: integer().references(() => group.id, { onDelete: "cascade", onUpdate: "cascade"}),
  content: varchar().notNull(),
  attachmentUrl: varchar(),
  createdAt: timestamp().defaultNow().notNull(),
  editedAt: timestamp().defaultNow().notNull(),
  editRevisions: integer().notNull().default(0)
}, (table) => [
  foreignKey({columns: [table.userId, table.groupId], foreignColumns: [groupUser.userId, groupUser.groupId], name: "message_group_fk"})
]);

export type Message = typeof message.$inferSelect;

export const readMessage = pgTable("read_message", {
  readByUserId: integer().references(() => user.id, { onDelete: "set null", onUpdate: "cascade"}), // user that read the message
  messageId: integer().references(() => message.id, {onDelete: 'cascade', onUpdate: 'cascade'}),
  hasRead: boolean().notNull().default(false),
  readAt: timestamp()
}, (table) => [
  primaryKey({columns: [table.readByUserId, table.messageId]})
]);

export type ReadMessage = typeof readMessage.$inferSelect;
