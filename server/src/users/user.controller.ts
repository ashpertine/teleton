import { Controller, Get, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt.guard.ts";
import { UserService } from "./user.service.ts";
import type { Request } from "express";

@Controller('/user')
export class UserController {
  constructor(private userSerivce: UserService) { }

  @Get('/search')
  @UseGuards(JwtAuthGuard)
  async getUsers(@Req() req: Request) {
    const user = req.user!;
    const foundUsers = await this.userSerivce.findAllExcept(user.userId);
    return {
      foundUsers
    }
  }
}
