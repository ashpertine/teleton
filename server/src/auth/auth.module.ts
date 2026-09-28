import { Module } from '@nestjs/common';
import { UserModule } from '../users/user.module.ts';
import { AuthService } from './auth.service.ts';
import { PassportModule } from "@nestjs/passport";
import { LocalStrategy } from './local.strategy.ts';

@Module({
  imports: [UserModule, PassportModule],
  providers: [AuthService, LocalStrategy]
})
export class AuthModule {}
