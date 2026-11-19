import { HttpException, HttpStatus, Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { group, Group, groupUser, user, GroupUser, SafeUser } from "../db/schema.ts";
import type { GetGroupData } from "../types/custom.js";
import { eq, and, getColumns, inArray, not } from "drizzle-orm";
import { UserService } from "../users/user.service.ts";
import { DatabaseError } from "pg";
import { MessageService } from "../message/message.service.ts";
import { GroupAccessService } from "./group-access.service.ts";


@Injectable()
export class GroupService {
  constructor(@InjectDrizzle()
  private readonly db: NodePgDatabase,
    private userService: UserService,
    private messageService: MessageService,
    private groupAccessService: GroupAccessService
  ) { }

  async findGroupWithAuthorize(userId: number, groupId: number) {
    const { group } = await this.groupAccessService.handleGroupAccess(userId, groupId);
    return group;
  }

  async findAllGroupData(userId: number, groupId: number, pageMessageOffset: number = 0) {
    const group = await this.findGroupWithAuthorize(userId, groupId);
    const messageOffset = pageMessageOffset * 10;
    const grpUsers = await this.groupAccessService.findGroupUserWithUser(eq(groupUser.groupId, groupId))
    const messages = await this.messageService.findMessagesByGroup(groupId, 5, messageOffset);
    return {
      meta: group,
      users: grpUsers,
      messages: messages,
      messagePage: pageMessageOffset
    } as GetGroupData
  }

  async findGroupsByUser(userId: number): Promise<{ group: Group, withUser: SafeUser | null }[]> {
    const groups = await this.db.select(getColumns(group)).from(group).innerJoin(groupUser, eq(group.id, groupUser.groupId)).where(eq(groupUser.userId, userId));
    const dmGroups = groups.filter(grp => grp.is_dm === true).map(grp => grp.id);
    if (dmGroups.length > 0) {
      const { password, ...safeUserColumns } = getColumns(user);
      const otherUsers = (await this.db.select({ ...getColumns(groupUser), safeUserColumns }).from(groupUser).leftJoin(user, eq(user.id, groupUser.userId))
        .where(and(inArray(groupUser.groupId, dmGroups), not(eq(user.id, userId)))));

      return groups.map(grp => {
        if (!grp.is_dm) return { group: grp, withUser: null };

        const otherUser = otherUsers.find(x => x.groupId === grp.id)
        return {
          group: grp,
          withUser: otherUser ? otherUser.safeUserColumns : null as SafeUser | null
        }
      })
    }

    return groups.map(grp => { return { group: grp, withUser: null } });
  }

  async insertDm(fromUserId: number, toUserId: number, inviteMsg: string | null) {
    if (fromUserId === toUserId) throw new HttpException("Cannot DM yourself!", HttpStatus.BAD_REQUEST);
    const dmKey = `${Math.min(fromUserId, toUserId)}:${Math.max(fromUserId, toUserId)}`;

    try {
      const created = await this.db.transaction(async (tx) => {
        const created = (await tx.insert(group).values({ name: null, is_dm: true, dm_key: dmKey }).onConflictDoNothing({ target: group.dm_key }).returning())[0];
        if (!created) {
          const existing = (await tx.select().from(group).where(eq(group.dm_key, dmKey)).limit(1))[0];
          if (!existing) throw new HttpException("Group not found.", HttpStatus.NOT_FOUND);
          return existing;
        }

        await tx.insert(groupUser).values([
          { groupId: created.id, userId: fromUserId, role: "admin", joined_at: new Date() },
          { groupId: created.id, userId: toUserId, role: "invited" }
        ]);

        return created;
      });

      if (inviteMsg) {
        await this.messageService.insertNewMessage(fromUserId, created.id, inviteMsg);
      }

      return created;
    } catch (error) {
      if (error instanceof DatabaseError && error.code === "23503") {
        throw new HttpException("One or more users not found.", HttpStatus.BAD_REQUEST);
      }

      throw error;
    }
  }

  async insertGroup(fromUserId: number, toUserIds: number[], name: string | null) {
    if (toUserIds.includes(fromUserId)) throw new HttpException("Cannot add yourself to a group twice.", HttpStatus.BAD_REQUEST);
    const user = await this.userService.findUser(fromUserId);
    if (!user) {
      throw new HttpException("Group creator not found.", HttpStatus.NOT_FOUND);
    }

    if (!name) {
      name = `${user.username}'s Group`;
    }

    try {
      return await this.db.transaction(async (tx) => {
        const created = (await tx.insert(group).values(
          {
            name: name,
            description: `Created by ${user.username} on ${(new Date()).toDateString()}`,
            is_dm: false
          }).returning())[0];

        if (!created) throw new InternalServerErrorException("Error while creating group.");
        const values = [...toUserIds.map(_ => { return { groupId: created.id, userId: _, role: "invited" } as GroupUser }),
        { groupId: created.id, userId: fromUserId, role: "admin" } as GroupUser]

        await tx.insert(groupUser).values(values);

        return created;
      })
    } catch (error) {
      if (error instanceof DatabaseError && error.code === "23503") {
        throw new HttpException("One or more users not found.", HttpStatus.BAD_REQUEST);
      }

      throw error;
    }
  }

  async modifyGroup(userId: number, groupId: number, data: { name?: string, description?: string }) {
    const actGroupUser = (await this.db.select().from(groupUser).where(eq(groupUser.userId, userId)).limit(1))[0];
    if (!actGroupUser) throw new HttpException("User not found.", HttpStatus.NOT_FOUND);

    const isAdmin = actGroupUser.role === "admin";
    if (!isAdmin) throw new HttpException("Cannot modify group information: No admin privileges.", HttpStatus.FORBIDDEN);
    const updated = (await this.db.update(group).set({
      ...{ name: data.name ?? null },
      ...{ description: data.description ?? null }
    }).where(eq(group.id, groupId)).returning())[0];

    if (!updated) throw new HttpException("Group not found.", HttpStatus.NOT_FOUND);

    return updated;
  }

  async acceptGroupInvite(userId: number, groupId: number) {
    const groupUserRecord = await this.groupAccessService.findGroupUserByGroup(userId, groupId);
    if (!groupUserRecord || groupUserRecord.group_user.role !== "invited") throw new HttpException("You cannot accept the invitation.", HttpStatus.BAD_REQUEST);

    const joinedMember = (await this.db.update(groupUser).set({ role: groupUserRecord.group!.is_dm ? "admin" : "member", joined_at: new Date() })
      .where(and(eq(groupUser.userId, userId), eq(groupUser.groupId, groupId)))
      .returning())[0];

    if (!joinedMember) throw new HttpException("User not found.", HttpStatus.BAD_REQUEST);

    return joinedMember;
  }
}
