import { Controller, Req, Post, Get, UseGuards, HttpException, HttpStatus, Body } from "@nestjs/common";
import { type Request } from "express";
import { AuthService } from "./auth.service.ts";
import { UserService } from "../users/user.service.ts";
import { LocalAuthGuard } from "./local.guard.ts";
import { JwtAuthGuard } from "./jwt.guard.ts";
import { CreateUserDto } from "../users/user.dto.ts";

@Controller('/auth')
export class AuthController {
  constructor(private authService: AuthService, private userService: UserService) {}

  @Post('/login')
  @UseGuards(LocalAuthGuard)
  async login(@Req() req: Request) {
    return this.authService.loginUser(req.user!);
  }

  @Get('/profile')
  @UseGuards(JwtAuthGuard)
  async profile(@Req() req: Request) {
    const user = await this.userService.findUser(req.user!.userId);
    return {
      profile: user
    }
  }

  @Post('/signup')
  async signup(@Req() req: Request, @Body() createUserDto: CreateUserDto ) {
    const { username, password, confirmPassword } = req.body as CreateUserDto;
    if(password !== confirmPassword) throw new HttpException("Passwords do not match!", HttpStatus.BAD_REQUEST);
    
    const userObj = await this.authService.signupUser(username, password);
    return {
      message: ["User created."],
      newUser: userObj
    }
  }
}