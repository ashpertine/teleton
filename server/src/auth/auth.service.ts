import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { UserService } from '../users/user.service.ts';
import { JwtService } from '@nestjs/jwt';
import bcrypt from "bcryptjs";
import { NewUser, User } from '../db/schema.ts';

@Injectable()
export class AuthService {
  constructor(private userService: UserService, private jwtService: JwtService) {}

  async validateUser(username: string, password: string): Promise<User | null> {
    const user = await this.userService.findUserByNameReturnAll(username);
    if(user && await bcrypt.compare(password,  user.password)) return user;

    return null;
  }

  async loginUser(user: Express.User) {
    const payload = { user: user.username, sub: user.userId };
    return {
      access_token: this.jwtService.sign(payload)
    };
  }

  async signupUser(username: string, password: string): Promise<Omit<NewUser, "password">> {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const newUser = await this.userService.insertUser({username, password: passwordHash});
    if(!newUser) throw new HttpException('User already exists.', HttpStatus.CONFLICT);
    const { password: userPasswordHash, ...userObj } = newUser;

    return userObj;
  }
}
