import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import passport from "passport";
import { User } from "../db/schema.ts";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();

    const user = await new Promise((resolve, reject) => {
      passport.authenticate('jwt', { session: false}, (err: Error, user: User | null) => {
        if(err || !user) {
          return reject(err || new UnauthorizedException());
        }
        return resolve(user);
      })(req, res, reject);
    });

    req.user = user;
    return true;
  }
}