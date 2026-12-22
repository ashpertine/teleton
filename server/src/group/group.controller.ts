import { Controller, Get, Post, Req, UseGuards, Body, Param, HttpException, HttpStatus, Query, UsePipes, ParseIntPipe, DefaultValuePipe, Patch } from "@nestjs/common";
import type { GetGroupData, MessageData } from "../types/custom.js";
import { GroupService } from "./group.service.ts";
import type { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt.guard.ts";
import { modifyGroupDto, NewDmDto, newGrpDto } from "./group.dto.ts";
import { MessageService } from "../message/message.service.ts";
import { GroupAccessService } from "../access/group-access.service.ts";
import { RealtimeGateway } from "../realtime/realtime.gateway.ts";
import { TypingService } from "./typing.service.ts";
import { groupEvents } from "../gatewayEvents.ts";
import { getRoomName } from "../socketRoomName.ts";

@Controller('/group')
export class GroupController {
  constructor(private groupService: GroupService, private groupAccessService: GroupAccessService, private messageService: MessageService, private realtimeGateway: RealtimeGateway, private typingService: TypingService) { }

  @Get("/myGroups")
  @UseGuards(JwtAuthGuard)
  async getUserGroupList(@Req() req: Request) {
    const user = req.user!;
    const groups = await this.groupService.findGroupsByUser(user.userId);
    return {
      groups
    }
  }

  @Get("/:groupId")
  @UseGuards(JwtAuthGuard)
  async getGroupData(@Req() req: Request, @Param() params: any) {
    const user = req.user!;
    const groupId: number = Number(params.groupId);
    if (isNaN(groupId)) throw new HttpException("Invalid groupId provided.", HttpStatus.BAD_REQUEST);
    const groupData: GetGroupData = await this.groupService.findAllGroupData(user.userId, groupId);
    return {
      group: groupData
    };
  }

  @Get("/:groupId/messages")
  @UseGuards(JwtAuthGuard)
  async getGroupMessages(@Req() req: Request, @Query('nextCursor', new ParseIntPipe({ optional: true })) nextCursor: number | null, @Param() params: any) {
    const user = req.user!;
    const groupId: number = Number(params.groupId);
    if (isNaN(groupId)) throw new HttpException("Invalid groupId provided.", HttpStatus.BAD_REQUEST);
    await this.groupAccessService.findGroupWithAuthorize(user.userId, groupId);
    const messageData: MessageData = await this.messageService.findMessageData(groupId, nextCursor);
    return {
      messageData
    };
  }

  @Post('/new/dmChat')
  @UseGuards(JwtAuthGuard)
  async createNewDm(@Req() req: Request, @Body() newDmDto: NewDmDto) {
    const user = req.user!;
    const newDmGroup = await this.groupService.insertDm(user.userId, newDmDto.toUser, newDmDto.inviteMsg);
    const groupUserIds = (await this.groupAccessService.findGroupUserWithUser(newDmGroup.id)).map(groupUser => groupUser.userId).filter(id => id !== null);
    this.realtimeGateway.emitNewGroupListData(groupUserIds, newDmGroup.id);
    return {
      newDmGroup
    }
  }

  @Post('/new/grpChat')
  @UseGuards(JwtAuthGuard)
  async createNewGroup(@Req() req: Request, @Body() newGrpDto: newGrpDto) {
    const user = req.user!;
    const { selectedUsers, name } = newGrpDto;
    const newGroup = await this.groupService.insertGroup(user.userId, selectedUsers, name ?? null);
    const groupUserIds = (await this.groupAccessService.findGroupUserWithUser(newGroup.id)).map(groupUser => groupUser.userId).filter(id => id !== null);
    this.realtimeGateway.emitNewGroupListData(groupUserIds, newGroup.id);
    return {
      newGroup
    }
  }

  @Post('/:groupId/leave')
  @UseGuards(JwtAuthGuard)
  async leaveGroup(@Req() req: Request, @Param('groupId', ParseIntPipe) groupId: number) {
    const userId = req.user!.userId;
    const { deleted, invitedUserIds } = await this.groupService.leaveGroup(userId, groupId);

    await this.realtimeGateway.removeFromGroup(userId, groupId);
    const usersTyping = this.typingService.deleteFromMap(getRoomName(groupId), userId);

    if (deleted) {
      for (const invitedUserId of invitedUserIds) await this.realtimeGateway.removeFromGroup(invitedUserId, groupId);
    } else {
      this.realtimeGateway.server.to(getRoomName(groupId)).emit(groupEvents.typingData, { usersTyping, isTyping: false });
      const meta = (await this.groupAccessService.findGroup(groupId))!;
      const users = await this.groupAccessService.findGroupUserWithUser(groupId);
      this.realtimeGateway.emitGroupMetadata({ meta, users }, groupId);
    }

    return { groupId };
  }

  @Patch('/:groupId')
  @UseGuards(JwtAuthGuard)
  async modifyGroup(@Req() req: Request, @Body() modifyGroupDto: modifyGroupDto, @Param() params: any) {
    const user = req.user!;
    const groupId: number = Number(params.groupId);

    const modifiedGroup = await this.groupService.modifyGroup(user.userId, groupId, modifyGroupDto);
    return {
      group: modifiedGroup
    };
  }
}
