import { Module } from "@nestjs/common";
import { UserService } from "./user.service.ts";
import { UserController } from "./user.controller.ts";
import { GroupAccessModule } from "../group/group-access.module.ts";

@Module({
  imports: [GroupAccessModule],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService]
})
export class UserModule {}