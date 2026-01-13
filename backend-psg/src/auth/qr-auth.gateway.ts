import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class QrAuthGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private qrSubscriptions: Map<string, Set<string>> = new Map();

  handleConnection(client: Socket) {
    console.log(`Cliente WebSocket conectado: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Cliente WebSocket desconectado: ${client.id}`);
    
    // Limpiar suscripciones del cliente
    this.qrSubscriptions.forEach((clients, qrId) => {
      clients.delete(client.id);
      if (clients.size === 0) {
        this.qrSubscriptions.delete(qrId);
      }
    });
  }

  @SubscribeMessage('subscribe-qr')
  handleSubscribeQR(client: Socket, qrId: string) {
    console.log(`Cliente ${client.id} suscrito al QR: ${qrId}`);
    
    if (!this.qrSubscriptions.has(qrId)) {
      this.qrSubscriptions.set(qrId, new Set());
    }
    
    this.qrSubscriptions.get(qrId).add(client.id);
    
    return { success: true, qrId };
  }

  @SubscribeMessage('unsubscribe-qr')
  handleUnsubscribeQR(client: Socket, qrId: string) {
    console.log(`Cliente ${client.id} desuscrito del QR: ${qrId}`);
    
    const clients = this.qrSubscriptions.get(qrId);
    if (clients) {
      clients.delete(client.id);
      if (clients.size === 0) {
        this.qrSubscriptions.delete(qrId);
      }
    }
    
    return { success: true, qrId };
  }

  notifyQRScanned(qrId: string) {
    const clients = this.qrSubscriptions.get(qrId);
    if (clients) {
      clients.forEach((clientId) => {
        this.server.to(clientId).emit('qr-scanned', { qrId });
      });
      console.log(`✅ Notificado QR escaneado: ${qrId} a ${clients.size} clientes`);
    }
  }

  notifyQRConfirmed(qrId: string, userData?: { authCode?: string; username?: string; email?: string }) {
    const clients = this.qrSubscriptions.get(qrId);
    if (clients) {
      clients.forEach((clientId) => {
        this.server.to(clientId).emit('qr-confirmed', { qrId, ...userData });
      });
      console.log(`✅ Notificado QR confirmado: ${qrId} a ${clients.size} clientes con authCode:`, userData?.authCode);
    }
  }

  notifyQRRejected(qrId: string) {
    const clients = this.qrSubscriptions.get(qrId);
    if (clients) {
      clients.forEach((clientId) => {
        this.server.to(clientId).emit('qr-rejected', { qrId });
      });
      console.log(`❌ Notificado QR rechazado: ${qrId} a ${clients.size} clientes`);
    }
  }

  notifyQRExpired(qrId: string) {
    const clients = this.qrSubscriptions.get(qrId);
    if (clients) {
      clients.forEach((clientId) => {
        this.server.to(clientId).emit('qr-expired', { qrId });
      });
      console.log(`⏰ Notificado QR expirado: ${qrId} a ${clients.size} clientes`);
      this.qrSubscriptions.delete(qrId);
    }
  }
}
