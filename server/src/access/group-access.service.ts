import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { group, groupUser, user } from "../db/schema.ts";
import { eq, and, type SQL } from "drizzle-orm";
import { GroupUserWithUser } from "../types/custom.ts";
import { BlockedUserService } from "./blockeduser.service.ts";


@Injectable()
export class GroupAccessService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase, private readonly blockedUserService: BlockedUserService) { }

  async findGroup(groupId: number) {
    return (await this.db.select().from(group).where(eq(group.id, groupId)).limit(1))[0] ?? null;
  }

  async findGroupUserWithUser(groupId: number): Promise<GroupUserWithUser[]> {
    return (await this.db.select().from(groupUser).where(eq(groupUser.groupId, groupId)).leftJoin(user, eq(groupUser.userId, user.id))).map(x => {
      if (!x.user) {
        throw new HttpException("User record that matches groupUser record is not found", HttpStatus.INTERNAL_SERVER_ERROR);
      }
      return {
        ...x.group_user,
        username: x.user.username,
        about: x.user.about
      }
    });
  }

  async findGroupUserByGroup(userId: number, groupId: number) {
    return (await this.db.select().from(groupUser).leftJoin(group, eq(groupUser.groupId, group.id)).where(and(
      eq(groupUser.userId, userId),
      eq(groupUser.groupId, groupId)
    )).limit(1))[0] ?? null;
  }

  async findGroupMetadata(userId: number, groupId: number) {
    const group = await this.findGroupWithAuthorize(userId, groupId);
    const grpUsers = await this.findGroupUserWithUser(groupId);
    return {
      meta: group,
      users: grpUsers,
    };
  }

  async findGroupWithAuthorize(userId: number, groupId: number) {
    const { group } = await this.handleGroupAccess(userId, groupId);
    return group;
  }

  async handleGroupAccess(userId: number, groupId: number) {
    const missingMsg = "Group/DM not found!";
    const grpUser = (await this.db.select().from(groupUser).where(and(eq(groupUser.userId, userId), eq(groupUser.groupId, groupId))).limit(1))[0]
    if (!grpUser) throw new HttpException(missingMsg, HttpStatus.NOT_FOUND);
    const group = await this.findGroup(groupId);
    if (!group) throw new HttpException(missingMsg, HttpStatus.NOT_FOUND);
    // a "left" DM stays visible (blocking uses it), a left group chat does not
    if (!group.is_dm && grpUser.role === "left") throw new HttpException(missingMsg, HttpStatus.NOT_FOUND);

    return { grpUser, group };
  }

  async handleGroupAccessWithBlocked(userId: number, groupId: number) {
    const { grpUser, group } = await this.handleGroupAccess(userId, groupId);
    if (!group.is_dm) return { grpUser, group };
    // two users blocked; can't send messages to each other.
    const blocked = await this.blockedUserService.hasBlockedDm(userId, groupId);
    if (blocked) {
      // the other user blocked this person.
      const blockedByOtherUser = blocked.toUserId === userId;
      throw new HttpException(blockedByOtherUser ? "You cannot interact with this user." : "You cannot interact with this user. Please review your blocked user list.", HttpStatus.BAD_REQUEST);
    }

    return { grpUser, group };
  }

  async findDmGroupId(userAId: number, userBId: number) {
    const grp = (await this.db.select({ id: group.id }).from(group).where(eq(group.dm_key, `${Math.min(userAId, userBId)}:${Math.max(userAId, userBId)}`)).limit(1))[0] ?? null;
    return grp ? grp.id : grp;
  }
}
