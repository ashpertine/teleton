import { Module } from "@nestjs/common";
import { GroupAccessService } from "../access/group-access.service.ts";
import { BlockedUserService } from "./blockeduser.service.ts";

@Module({
  providers: [GroupAccessService, BlockedUserService],
  exports: [GroupAccessService, BlockedUserService]
})
export class GroupAccessModule {}