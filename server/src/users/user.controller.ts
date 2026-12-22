import { Controller, Get, Req, Query, UseGuards, Param, HttpException, HttpStatus, Post } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt.guard.ts";
import { UserService } from "./user.service.ts";
import type { Request } from "express";
import { GroupAccessService } from "../access/group-access.service.ts";
import { BlockedUserService } from "../access/blockeduser.service.ts";
import { RealtimeGateway } from "../realtime/realtime.gateway.ts";

@Controller('/user')
export class UserController {
  constructor(private userService: UserService, private groupAccessService: GroupAccessService, private blockedUserService: BlockedUserService, private realtimeGateway: RealtimeGateway) { }

  @Get('/search')
  @UseGuards(JwtAuthGuard)
  async getUsers(@Req() req: Request, @Query('q') value: string) {
    value = value.replaceAll(' ', '');
    const user = req.user!;
    const foundUsers = await this.userService.findAllExcept(user.userId, value);
    return {
      foundUsers
    }
  }

  @Get('/blockedUsers')
  @UseGuards(JwtAuthGuard)
  async getBlockedUsers(@Req() req: Request) {
    const ownUserId = req.user!.userId;
    const users = await this.blockedUserService.getBlockedUsers(ownUserId);
    return {
      users
    }
  }

  @Get('/:userId')
  @UseGuards(JwtAuthGuard)
  async getUser(@Req() req: Request, @Param() params: any) {
    const ownUserId = req.user!.userId;
    const userId: number = Number(params.userId);
    const user = await this.userService.findUser(userId);
    const existingDmId = await this.groupAccessService.findDmGroupId(ownUserId, userId);
    if (!user) throw new HttpException("User not found!", HttpStatus.NOT_FOUND);
    return {
      user,
      dm: existingDmId
    }
  }

  @Post('/:userId/block')
  @UseGuards(JwtAuthGuard)
  async blockUser(@Req() req: Request, @Param() params: any) {
    const fromUserId = req.user!.userId;
    const toUserId: number = Number(params.userId);

    const existingDm = await this.groupAccessService.findDmGroupId(fromUserId, toUserId);
    const blocked = await this.blockedUserService.add(fromUserId, toUserId, existingDm);
    if (blocked && blocked.dmId) {
      const dmId = blocked.dmId;
      const groupMetadata = await this.groupAccessService.findGroupMetadata(fromUserId, dmId);
      this.realtimeGateway.emitGroupMetadata(groupMetadata, dmId);
    }

    return { blocked };
  }

  @Post('/:userId/unblock')
  @UseGuards(JwtAuthGuard)
  async unblockUser(@Req() req: Request, @Param() params: any) {
    const fromUserId = req.user!.userId;
    const toUserId: number = Number(params.userId);

    const blocked = await this.blockedUserService.unblockUser(fromUserId, toUserId);
    if (blocked && blocked.dmId) {
      const dmId = blocked.dmId;
      const groupMetadata = await this.groupAccessService.findGroupMetadata(fromUserId, dmId);
      this.realtimeGateway.emitGroupMetadata(groupMetadata, dmId);
    }
    return { blocked };
  }
}
