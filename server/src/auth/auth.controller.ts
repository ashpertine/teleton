import { Controller, Request, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { type Request as ExpressRequest } from "express";

@Controller()
export class AuthController {
  @UseGuards(AuthGuard('local'))
  @Post('/auth/login')
  async login(@Request() req: ExpressRequest) {
    return req.user;
  }
}