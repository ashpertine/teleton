import { Controller, Request, Post, Get, UseGuards, HttpException, HttpStatus, Body } from "@nestjs/common";
import { type Request as ExpressRequest } from "express";
import { AuthService } from "./auth.service.ts";
import { UserService } from "../users/user.service.ts";
import { LocalAuthGuard } from "./local.guard.ts";
import { JwtAuthGuard } from "./jwt.guard.ts";
import { CreateUserDto } from "../users/user.dto.ts";

@Controller()
export class AuthController {
  constructor(private authService: AuthService, private userService: UserService) {}

  @Post('/auth/login')
  @UseGuards(LocalAuthGuard)
  async login(@Request() req: ExpressRequest) {
    return this.authService.loginUser(req.user!);
  }

  @Get('/profile')
  @UseGuards(JwtAuthGuard)
  async profile(@Request() req: ExpressRequest) {
    return this.userService.findUser(req.user!.id);
  }

  @Post('/auth/signup')
  async signup(@Request() req: ExpressRequest, @Body() createUserDto: CreateUserDto ) {
    const { username, password, confirmPassword } = req.body as CreateUserDto;
    if(password !== confirmPassword) throw new HttpException("Passwords do not match!", HttpStatus.BAD_REQUEST);
    
    const userObj = await this.authService.signupUser(username, password);
    return {
      message: ["User created."],
      newUser: userObj
    }
  }
}