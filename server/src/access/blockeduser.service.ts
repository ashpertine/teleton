import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { BlockedUser, blockedUser, groupUser, user } from "../db/schema.ts";
import { type DbOrTx } from "../types/custom.ts";
import { and, eq, inArray, or } from "drizzle-orm";

@Injectable()
export class BlockedUserService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) { }

  async add(fromUserId: number, toUserId: number, dmId: number | null, executor: DbOrTx = this.db) {

    await executor.insert(blockedUser).values([{ fromUserId, toUserId, dmId }]);
  }

  async hasBlocked(firstUserId: number, secondUserId: number, executor: DbOrTx = this.db) {
    return !!((await executor.select().from(blockedUser).where(
      and(eq(blockedUser.fromUserId, firstUserId), eq(blockedUser.toUserId, secondUserId))
    ).limit(1))[0] ?? null);
  }

  async hasBlockedDm(userId: number, groupId: number, executor: DbOrTx = this.db) {
    return (await executor.select().from(blockedUser).where(
      or(
        and(eq(blockedUser.fromUserId, userId), eq(blockedUser.dmId, groupId)),
        and(eq(blockedUser.toUserId, userId), eq(blockedUser.dmId, groupId))
      )
    ).limit(1))[0] ?? null;
  }

  async hasBlockedBetween(firstUserId: number, secondUserId: number, executor: DbOrTx = this.db) {
    return !!((await executor.select().from(blockedUser).where(
      or(and(eq(blockedUser.fromUserId, firstUserId), eq(blockedUser.toUserId, secondUserId)),
        and(eq(blockedUser.fromUserId, secondUserId), eq(blockedUser.toUserId, firstUserId))
      )
    ).limit(1))[0] ?? null);
  }

  async getBlockedUsers(userId: number, executor: DbOrTx = this.db) {
    const blockedUserIds = (await executor.select().from(blockedUser).where(eq(blockedUser.fromUserId, userId))).map(bu => bu.toUserId).filter(id => id !== null);
    const blockedUsers = await executor.select().from(user).where(inArray(user.id, blockedUserIds));

    return blockedUsers;
  }

  async unblockUser(fromUserId: number, toUserId: number): Promise<BlockedUser | null> {
    const blocked = this.db.transaction(async (tx) => {
      const blocked = (await tx.delete(blockedUser).where(and(eq(blockedUser.fromUserId, fromUserId), eq(blockedUser.toUserId, toUserId))).returning())[0] ?? null;
      if (blocked && blocked.dmId) {
        await tx.update(groupUser).set({ role: "member", joined_at: new Date() }).where(and(eq(groupUser.groupId, blocked.dmId), eq(groupUser.userId, toUserId), eq(groupUser.role, "left")));
      }
      return blocked;
    });

    return blocked;
  }
}
