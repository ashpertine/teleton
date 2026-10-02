import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import passport from "passport";
import { User } from "../db/schema.ts";

@Injectable()
export class LocalAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean>{
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();
    
    const user: User = await new Promise((resolve, reject) => {
      passport.authenticate("local", (err: Error, user: User | null) => {
        if(err || !user) {
          return reject(err || new UnauthorizedException());
        }

        resolve(user);
      })(req, res, reject);
    });

    req.user = { username: user.username, userId: user.id};
    return true;
  }
}