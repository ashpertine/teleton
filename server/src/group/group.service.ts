import { HttpException, HttpStatus, Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { group, Group, groupUser, user, GroupUser, SafeUser, groupActivityLog, GroupActivityLog, blockedUser } from "../db/schema.ts";
import type { GetGroupData, GroupListItem } from "../types/custom.js";
import { eq, and, getColumns, inArray, not, or, ne } from "drizzle-orm";
import { UserService } from "../users/user.service.ts";
import { DatabaseError } from "pg";
import { MessageService } from "../message/message.service.ts";
import { GroupAccessService } from "../access/group-access.service.ts";
import { BlockedUserService } from "../access/blockeduser.service.ts";

@Injectable()
export class GroupService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase,
    private userService: UserService,
    private blockedUserSerivce: BlockedUserService,
    private messageService: MessageService,
    private groupAccessService: GroupAccessService
  ) { }

  // only returns first x messages
  async findAllGroupData(userId: number, groupId: number) {
    const groupMetadata = await this.groupAccessService.findGroupMetadata(userId, groupId);
    const messageData = await this.messageService.findMessageData(groupId);
    return {
      meta: groupMetadata.meta,
      users: groupMetadata.users,
      messageData
    } as GetGroupData
  }

  async findGroupsByUser(userId: number): Promise<GroupListItem[]> {
    const groups: Group[] = await this.db.select(getColumns(group)).from(group).innerJoin(groupUser, eq(group.id, groupUser.groupId)).where(and(
      eq(groupUser.userId, userId),
      or(eq(group.is_dm, true), ne(groupUser.role, "left"))
    ));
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
      }) as GroupListItem[];
    }

    const x = groups.map(grp => { return { group: grp, withUser: null } });
    return x;
  }

  async insertDm(fromUserId: number, toUserId: number, inviteMsg: string | null) {
    if (fromUserId === toUserId) throw new HttpException("Cannot DM yourself!", HttpStatus.BAD_REQUEST);
    const dmKey = `${Math.min(fromUserId, toUserId)}:${Math.max(fromUserId, toUserId)}`;
    try {
      const created = await this.db.transaction(async (tx) => {
        const now = new Date();
        const created = (await tx.insert(group).values({ name: null, is_dm: true, dm_key: dmKey }).onConflictDoNothing({ target: group.dm_key }).returning())[0];
        if (!created) {
          const existing = (await tx.select().from(group).where(eq(group.dm_key, dmKey)).limit(1))[0];
          if (!existing) throw new HttpException("Group not found.", HttpStatus.NOT_FOUND);
          return existing;
        }

        await tx.insert(groupUser).values([
          { groupId: created.id, userId: fromUserId, role: "admin", joined_at: now },
          { groupId: created.id, userId: toUserId, role: "invited" }
        ]);

        await tx.insert(groupActivityLog).values([
          { groupId: created.id, actionUserId: fromUserId, targetUserId: toUserId, action: "MEMBER_INVITE", created_at: now },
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
        const values = [...toUserIds.map(id => ({ groupId: created.id, userId: id, role: "invited" })),
        { groupId: created.id, userId: fromUserId, role: "admin", joined_at: new Date() }] as GroupUser[]

        await tx.insert(groupUser).values(values);

        await tx.insert(groupActivityLog).values(toUserIds.map(id =>
          ({ groupId: created.id, actionUserId: fromUserId, targetUserId: id, action: "MEMBER_INVITE" })
        ) as GroupActivityLog[]);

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
    const actGroupUser = (await this.db.select().from(groupUser).where(and(eq(groupUser.userId, userId), eq(groupUser.groupId, groupId))).limit(1))[0];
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

  async leaveGroup(userId: number, groupId: number) {
    return await this.db.transaction(async (tx) => {
      // lock the group so two admins leaving at once can't leave it without one
      const found = (await tx.select().from(group).where(eq(group.id, groupId)).for("update"))[0];
      if (!found) throw new HttpException("Group/DM not found!", HttpStatus.NOT_FOUND);
      if (found.is_dm) throw new HttpException("You cannot leave a DM.", HttpStatus.BAD_REQUEST);

      const members = await tx.select().from(groupUser).where(eq(groupUser.groupId, groupId));
      const leaver = members.find(m => m.userId === userId);
      if (!leaver || leaver.role === "left") throw new HttpException("Group/DM not found!", HttpStatus.NOT_FOUND);
      if (leaver.role === "invited") throw new HttpException("Reject the invitation instead of leaving.", HttpStatus.BAD_REQUEST);

      const remaining = members
        .filter(m => m.userId !== userId && (m.role === "admin" || m.role === "member"))
        .sort((a, b) => (a.joined_at?.getTime() ?? 0) - (b.joined_at?.getTime() ?? 0));

      // nobody left in the chat: remove it, along with its messages and pending invites
      if (remaining.length === 0) {
        await tx.delete(group).where(eq(group.id, groupId));
        const invitedUserIds = members.filter(m => m.role === "invited").map(m => m.userId).filter(id => id !== null);
        return { deleted: true, invitedUserIds };
      }

      await tx.update(groupUser).set({ role: "left" }).where(and(eq(groupUser.userId, userId), eq(groupUser.groupId, groupId)));
      await tx.insert(groupActivityLog).values([{ groupId, actionUserId: userId, targetUserId: null, action: "MEMBER_LEAVE" }]);

      if (!remaining.some(m => m.role === "admin")) {
        const newAdminId = remaining[0]!.userId!;
        await tx.update(groupUser).set({ role: "admin" }).where(and(eq(groupUser.userId, newAdminId), eq(groupUser.groupId, groupId)));
        await tx.insert(groupActivityLog).values([{ groupId, actionUserId: userId, targetUserId: newAdminId, action: "ADMIN_SET" }]);
      }

      return { deleted: false, invitedUserIds: [] as number[] };
    });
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

  async rejectInvite(userId: number, groupId: number): Promise<number> {
    const group = await this.groupAccessService.findGroupWithAuthorize(userId, groupId);
    if (group.is_dm) return this.rejectDmInvite(userId, groupId);
    else return this.rejectGroupInvite(userId, groupId);
  }

  private async rejectDmInvite(userId: number, groupId: number) {
    const groupUserRecord = await this.groupAccessService.findGroupUserByGroup(userId, groupId);
    if (!groupUserRecord) throw new HttpException("You haven't been invited to this DM.", HttpStatus.BAD_REQUEST);
    else if (groupUserRecord.group_user.role !== "invited") throw new HttpException("You are already in the group.", HttpStatus.BAD_REQUEST);

    await this.db.transaction(async tx => {
      const otherUser = (await tx.select().from(groupUser).where(eq(groupUser.groupId, groupId))).filter(gu => gu.userId !== userId && gu.role === "admin")[0];
      if (!otherUser || !otherUser.userId) throw new HttpException("Error finding other DM creator.", HttpStatus.NOT_FOUND);

      await tx.insert(groupActivityLog).values([{ groupId, actionUserId: userId, targetUserId: null, action: "INVITE_REJECT" }]);

      // service removes sets user role as left
      await this.blockedUserSerivce.add(userId, otherUser.userId, groupId, tx);
    });

    return groupId;
  }

  private async rejectGroupInvite(userId: number, groupId: number) {
    const groupUserRecord = await this.groupAccessService.findGroupUserByGroup(userId, groupId);
    if (!groupUserRecord) throw new HttpException("You haven't been invited to this Group.", HttpStatus.BAD_REQUEST);
    else if (groupUserRecord.group_user.role !== "invited") throw new HttpException("You are already in the group.", HttpStatus.BAD_REQUEST);

    await this.db.transaction(async tx => {
      await tx.delete(groupUser).where(and(eq(groupUser.userId, userId), eq(groupUser.groupId, groupId)));
      await tx.insert(groupActivityLog).values([{ groupId, actionUserId: userId, targetUserId: null, action: "INVITE_REJECT" }]);
    });

    return groupId;
  }
}
