import { Injectable } from '@nestjs/common';
import { UserService } from '../users/user.service.ts';
import bcrypt from "bcryptjs";

@Injectable()
export class AuthService {
  constructor(private userService: UserService) {}

  async validateUser(username: string, password: string) {
    const user = await this.userService.findUserByName(username);
    if(user && await bcrypt.compare(password,  user.password)) {
      const { password, ...result } = user;
      return result;
    }

    return null;
  }

  

}
