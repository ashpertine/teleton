import { Module } from '@nestjs/common';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { AppController } from './app.controller.ts';
import { AppService } from './app.service.ts';
import { AuthModule } from './auth/auth.module.ts';
import { GroupModule } from './group/group.module.ts';
import { AppGateway } from './app.gateway.ts';
import { MessageModule } from './message/message.module.ts';
import { GroupAccessModule } from './access/group-access.module.ts';
import { RealtimeModule } from './realtime/realtime.module.ts';

@Module({
  imports: [
    DrizzleModule.forRoot({
      drizzle,
      connection: process.env.DATABASE_URL!
    }),
    AuthModule,
    GroupModule,
    GroupAccessModule,
    MessageModule,
    RealtimeModule
  ],
  controllers: [AppController],
  providers: [AppService, AppGateway],
})
export class AppModule { }
