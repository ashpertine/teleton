import { Controller, Get, Req, Query, UseGuards, Param, HttpException, HttpStatus } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt.guard.ts";
import { UserService } from "./user.service.ts";
import type { Request } from "express";
import { GroupAccessService } from "../access/group-access.service.ts";
import { BlockedUserService } from "../access/blockeduser.service.ts";

@Controller('/user')
export class UserController {
  constructor(private userSerivce: UserService, private groupAccessService: GroupAccessService, private blockedUserService: BlockedUserService) { }

  @Get('/search')
  @UseGuards(JwtAuthGuard)
  async getUsers(@Req() req: Request, @Query('q') value: string) {
    value = value.replaceAll(' ', '');
    const user = req.user!;
    const foundUsers = await this.userSerivce.findAllExcept(user.userId, value);
    return {
      foundUsers
    }
  }

  @Get('/:userId')
  @UseGuards(JwtAuthGuard)
  async getUser(@Req() req: Request, @Param() params: any) {
    const ownUserId = req.user!.userId;
    const userId: number = params.userId;
    const user = await this.userSerivce.findUser(userId);
    const existingDmId = await this.groupAccessService.findDmGroupId(ownUserId, userId);
    if (!user) throw new HttpException("User not found!", HttpStatus.NOT_FOUND);
    return {
      user,
      dm: existingDmId
    }
  }

  @Get('/blockedUsers')
  @UseGuards(JwtAuthGuard)
  async getBlockedUserse(@Req() req: Request) {
    const ownUserId = req.user!.userId;
    const users = await this.blockedUserService.getBlockedUsers(ownUserId);

    return {
      users
    }
  }
}
