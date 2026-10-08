import { Module } from "@nestjs/common";
import { GroupModule } from "./group.module.ts";
import { GroupAccessService } from "./group-access.service.ts";

@Module({
  providers: [GroupAccessService],
  exports: [GroupAccessService]
})
export class GroupAccessModule {}