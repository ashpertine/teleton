import { Module } from "@nestjs/common";
import { GroupService } from "./group.service.ts";
import { GroupController } from "./group.controller.ts";
import { UserModule } from "../users/user.module.ts";

@Module({
  controllers: [GroupController],
  imports: [UserModule],
  providers: [GroupService],
  exports: [GroupService],
})
export class GroupModule {
  constructor() { }
}
