import { Module } from "@nestjs/common";
import { GroupService } from "./group.service.ts";
import { UserModule } from "../users/user.module.ts";

@Module({
  imports: [UserModule],
  providers: [GroupService],
  exports: [GroupService],
})
export class GroupModule {
  constructor() {}
}