import { Controller, Get, Req, Query, UseGuards, Param, HttpException, HttpStatus } from "@nestjs/common";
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

  @Get('/:userId')
  @UseGuards(JwtAuthGuard)
  async getUser(@Req() @Param() params: any) {
    const userId: number = params.userId;
    const user = await this.userSerivce.findUser(userId);
    if (!user) throw new HttpException("User not found!", HttpStatus.NOT_FOUND);
    return {
      user
    }
  }
}
