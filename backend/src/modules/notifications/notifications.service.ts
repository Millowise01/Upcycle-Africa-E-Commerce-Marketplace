import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  imageUrl?: string;
}

@Injectable()
export class NotificationsService {
  private firebaseApp: admin.app.App;

  constructor(private configService: ConfigService) {
    const firebaseConfig = this.configService.get('app.firebase');
    
    if (firebaseConfig?.projectId && firebaseConfig?.privateKey && firebaseConfig?.clientEmail) {
      try {
        this.firebaseApp = admin.initializeApp({
          credential: admin.credential.cert({
            projectId: firebaseConfig.projectId,
            privateKey: firebaseConfig.privateKey,
            clientEmail: firebaseConfig.clientEmail,
          }),
        });
      } catch (error) {
        console.warn('Firebase initialization failed:', error.message);
      }
    } else {
      console.log('Firebase not configured - notifications will be logged only');
    }
  }

  async sendToDevice(token: string, payload: NotificationPayload): Promise<void> {
    if (!this.firebaseApp) {
      console.log('Firebase not configured, skipping notification');
      return;
    }

    try {
      const message: admin.messaging.Message = {
        token,
        notification: {
          title: payload.title,
          body: payload.body,
          imageUrl: payload.imageUrl,
        },
        data: payload.data || {},
        android: {
          notification: {
            channelId: 'upcycle_africa_notifications',
            priority: 'high',
            defaultSound: true,
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      };

      await admin.messaging().send(message);
    } catch (error) {
      console.error('Error sending notification:', error);
      throw new Error('Failed to send notification');
    }
  }

  async sendOrderConfirmation(token: string, orderNumber: string): Promise<void> {
    await this.sendToDevice(token, {
      title: 'Order Confirmed!',
      body: `Your order #${orderNumber} has been confirmed and is being processed.`,
      data: {
        type: 'order_confirmed',
        orderNumber,
      },
    });
  }

  async sendOrderShipped(token: string, orderNumber: string, trackingNumber: string): Promise<void> {
    await this.sendToDevice(token, {
      title: 'Order Shipped!',
      body: `Your order #${orderNumber} has been shipped. Tracking: ${trackingNumber}`,
      data: {
        type: 'order_shipped',
        orderNumber,
        trackingNumber,
      },
    });
  }

  async sendPaymentReceived(token: string, amount: number, currency: string): Promise<void> {
    await this.sendToDevice(token, {
      title: 'Payment Received!',
      body: `You've received a payment of ${currency} ${amount.toFixed(2)}`,
      data: {
        type: 'payment_received',
        amount: amount.toString(),
        currency,
      },
    });
  }
}