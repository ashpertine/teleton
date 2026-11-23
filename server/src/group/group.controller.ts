import { Controller, Get, Post, Req, UseGuards, Body, Param, HttpException, HttpStatus, Query, UsePipes, ParseIntPipe, DefaultValuePipe } from "@nestjs/common";
import type { GetGroupData, MessageData } from "../types/custom.js";
import { GroupService } from "./group.service.ts";
import type { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt.guard.ts";
import { NewDmDto } from "./group.dto.ts";
import { MessageService } from "../message/message.service.ts";

@Controller('/group')
export class GroupController {
  constructor(private groupService: GroupService, private messageService: MessageService) { }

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
  async getGroupData(@Req() req: Request, @Query('pageMsgOffset', new DefaultValuePipe(0), ParseIntPipe) pageMessageOffset: number, @Param() params: any) {
    const user = req.user!;
    const groupId: number = Number(params.groupId);
    if (isNaN(groupId)) throw new HttpException("Invalid groupId provided.", HttpStatus.BAD_REQUEST);
    const groupData: GetGroupData = await this.groupService.findAllGroupData(user.userId, groupId, pageMessageOffset);
    return {
      group: groupData
    };
  }

  @Get("/:groupId/messages")
  @UseGuards(JwtAuthGuard)
  async getGroupMessages(@Req() req: Request, @Query('pageMsgOffset', new DefaultValuePipe(0), ParseIntPipe) pageMessageOffset: number, @Param() params: any) {
    const user = req.user!;
    const groupId: number = Number(params.groupId);
    if (isNaN(groupId)) throw new HttpException("Invalid groupId provided.", HttpStatus.BAD_REQUEST);
    await this.groupService.findGroupWithAuthorize(user.userId, groupId);
    const messageData: MessageData = await this.messageService.findMessageData(groupId, pageMessageOffset);
    return {
      messageData
    };
  }

  @Post('/new/dmChat')
  @UseGuards(JwtAuthGuard)
  async createNewDm(@Req() req: Request, @Body() newDmDto: NewDmDto) {
    const user = req.user!;
    const newDmGroup = await this.groupService.insertDm(user.userId, newDmDto.toUser, newDmDto.inviteMsg);
    return {
      newDmGroup
    }
  }

  @Post('/new/grpChat')
  @UseGuards(JwtAuthGuard)
  async createNewGroup(@Req() req: Request) {
    const user = req.user!;
    const { toUsers, name } = req.body as { toUsers: number[], name?: string };
    const newGroup = await this.groupService.insertGroup(user.userId, toUsers, name ?? null);
    return {
      newGroup
    }
  }

}
