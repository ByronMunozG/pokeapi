import { Logger } from '@nestjs/common';
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    credentials: true,
  },
})
export class WebsocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebsocketGateway.name);

  afterInit() {
    this.logger.log('WebSocket gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  emitFavoriteAdded(payload: unknown) {
    this.logger.log('Emitting event: favorite:added');
    this.server.emit('favorite:added', payload);
  }

  emitFavoriteRemoved(payload: unknown) {
    this.logger.log('Emitting event: favorite:removed');
    this.server.emit('favorite:removed', payload);
  }

  emitFavoriteUpdated(payload: unknown) {
    this.logger.log('Emitting event: favorite:updated');
    this.server.emit('favorite:updated', payload);
  }
}
