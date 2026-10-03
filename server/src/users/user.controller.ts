import { Controller, Get, Req, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt.guard.ts";
import { UserService } from "./user.service.ts";
import type { Request } from "express";

@Controller('/user')
export class UserController {
  constructor(private userSerivce: UserService) { }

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
}
