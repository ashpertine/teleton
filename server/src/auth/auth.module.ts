import { Module } from '@nestjs/common';
import { UserModule } from '../users/user.module.ts';
import { AuthService } from './auth.service.ts';
import { AuthController } from './auth.controller.ts';
import { LocalStrategy } from './local.strategy.ts';
import { JwtModule } from "@nestjs/jwt";
import { JwtStrategy } from './jwt.strategy.ts';
import { jwtConstants } from './jwt.constants.ts';

@Module({
  imports: [UserModule, JwtModule.register({
    secret: jwtConstants.secret,
    signOptions: { expiresIn: '1d' }
  })],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtStrategy],
  exports: [AuthService]
})
export class AuthModule { }
