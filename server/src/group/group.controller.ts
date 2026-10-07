import { Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { GroupService } from "./group.service.ts";
import type { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt.guard.ts";

@Controller('/group')
export class GroupController {
  constructor(private groupService: GroupService) { }

  @Post('/new/dmChat')
  @UseGuards(JwtAuthGuard)
  async createNewDm(@Req() req: Request) {
    const user = req.user!;
    const { toUser } = req.body as { toUser: number };
    const newDmGroup = await this.groupService.insertDm(user.userId, Number(toUser));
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
