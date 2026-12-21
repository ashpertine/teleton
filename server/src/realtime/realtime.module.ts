import { Module } from "@nestjs/common";
import { ConnectedSocketsService } from "./connectedsockets.service.ts";
import { RealtimeGateway } from "./realtime.gateway.ts";


@Module({
  providers: [ConnectedSocketsService, RealtimeGateway],
  exports: [ConnectedSocketsService, RealtimeGateway]
})
export class RealtimeModule { }
