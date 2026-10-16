import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { group, groupUser} from "../db/schema.ts";
import { eq, and } from "drizzle-orm";


@Injectable()
export class GroupAccessService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) { }

  async findGroup(groupId: number) {
    return (await this.db.select().from(group).where(eq(group.id, groupId)).limit(1))[0] ?? null;
  }
  
  async handleGroupAccess(userId: number, groupId: number) {
    const missingMsg = "Group/DM not found!";
    const grpUser = (await this.db.select().from(groupUser).where(and(eq(groupUser.userId, userId), eq(groupUser.groupId, groupId))).limit(1))[0]
    if(!grpUser) throw new HttpException(missingMsg, HttpStatus.NOT_FOUND);
    const group = await this.findGroup(groupId);
    if(!group) throw new HttpException(missingMsg, HttpStatus.NOT_FOUND);
    
    return { grpUser, group};
  }

  async findDmGroupId(userAId: number, userBId: number) {
    const grp = (await this.db.select({id: group.id}).from(group).where(eq(group.dm_key, `${Math.min(userAId, userBId)}:${Math.max(userAId, userBId)}`)).limit(1))[0] ?? null;
    return grp ? grp.id : grp;
  }
}
