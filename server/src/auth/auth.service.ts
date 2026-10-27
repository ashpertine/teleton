import { HttpException, HttpStatus, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../users/user.service.ts';
import { JwtService } from '@nestjs/jwt';
import jwt from 'jsonwebtoken'
import bcrypt from "bcryptjs";
import { NewUser, User } from '../db/schema.ts';
import { jwtConstants } from './jwt.constants.ts';
import { JwtPayload } from './jwt.strategy.ts';

@Injectable()
export class AuthService {
  constructor(private userService: UserService, private jwtService: JwtService) { }

  async validateFromToken(token?: string): Promise<Omit<User, "password"> | null> {
    if (!token) throw new UnauthorizedException();
    const split = token.split(' ')
    const tokenExtracted = split.length > 1 ? split[1]! : token;
    try {
      const decoded = jwt.verify(tokenExtracted, jwtConstants.secret);
      if (typeof decoded === 'string') throw new Error("Invalid token payload");
      const user = await this.userService.findUser(Number(decoded.sub));
      return user;
    } catch (error) {
      throw new HttpException((error as Error).message, HttpStatus.BAD_REQUEST);
    }
  }

  async validateUser(username: string, password: string): Promise<User | null> {
    const user = await this.userService.findUserByNameReturnAll(username);
    if (user && await bcrypt.compare(password, user.password)) return user;

    return null;
  }

  async loginUser(user: Express.User) {
    const payload = { user: user.username, sub: user.userId };
    return {
      accessToken: this.jwtService.sign(payload)
    };
  }

  async signupUser(username: string, password: string): Promise<Omit<NewUser, "password">> {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const newUser = await this.userService.insertUser({ username, password: passwordHash });
    if (!newUser) throw new HttpException('User already exists.', HttpStatus.CONFLICT);
    const { password: userPasswordHash, ...userObj } = newUser;

    return userObj;
  }
}
