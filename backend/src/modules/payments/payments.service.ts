import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { Payment, PaymentMethod, PaymentStatus } from '../../entities/payment.entity';
import { Order, OrderStatus } from '../../entities/order.entity';
import { Payout, PayoutStatus } from '../../entities/payout.entity';

@Injectable()
export class PaymentsService {
  private readonly commissionRate: number;

  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Payout)
    private payoutRepository: Repository<Payout>,
    @InjectQueue('payouts') private payoutQueue: Queue,
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    this.commissionRate = parseFloat(
      this.configService.get<string>('COMMISSION_RATE', '0.15'),
    );
  }

  async createPayment(
    orderId: string,
    paymentData: {
      amount: number;
      currency: string;
      method: PaymentMethod;
    },
  ): Promise<Payment> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['seller'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const paymentReference = `PAY-${Date.now()}-${uuidv4().substring(0, 8).toUpperCase()}`;
    const commission = order.total * this.commissionRate;
    const sellerAmount = order.total - commission;

    const payment = this.paymentRepository.create({
      paymentReference,
      orderId,
      amount: paymentData.amount,
      currency: paymentData.currency,
      method: paymentData.method,
      status: PaymentStatus.PENDING,
      commission,
      sellerAmount,
    });

    return this.paymentRepository.save(payment);
  }

  async processPayment(
    paymentId: string,
    transactionData: any,
  ): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id: paymentId },
      relations: ['order'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    let paymentResult;
    
    switch (payment.method) {
      case PaymentMethod.MPESA:
        paymentResult = await this.processMpesaPayment(payment, transactionData);
        break;
      case PaymentMethod.MOBILE_MONEY:
        paymentResult = await this.processMomoPayment(payment, transactionData);
        break;
      case PaymentMethod.PAYSTACK:
        paymentResult = await this.processPaystackPayment(payment, transactionData);
        break;
      default:
        throw new BadRequestException('Unsupported payment method');
    }

    payment.status = paymentResult.success ? PaymentStatus.COMPLETED : PaymentStatus.FAILED;
    payment.transactionId = paymentResult.transactionId;
    payment.transactionData = paymentResult.data;
    payment.completedAt = new Date();

    const savedPayment = await this.paymentRepository.save(payment);

    if (paymentResult.success) {
      const order = await this.orderRepository.findOne({
        where: { id: payment.orderId },
      });
      if (order) {
        order.status = OrderStatus.CONFIRMED;
        await this.orderRepository.save(order);
        
        await this.payoutQueue.add('process-payout', {
          paymentId: savedPayment.id,
          sellerId: order.sellerId,
          amount: savedPayment.sellerAmount,
          currency: savedPayment.currency,
        });
      }
    }

    return savedPayment;
  }

  private async processMpesaPayment(payment: Payment, data: any) {
    const config = this.configService.get('app.payments.mpesa');
    
    try {
      const response = await this.httpService.post(
        'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
        {
          BusinessShortCode: config.shortcode,
          Password: Buffer.from(`${config.shortcode}${config.passkey}${new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14)}`).toString('base64'),
          Timestamp: new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14),
          TransactionType: 'CustomerPayBillOnline',
          Amount: payment.amount,
          PartyA: data.phoneNumber,
          PartyB: config.shortcode,
          PhoneNumber: data.phoneNumber,
          CallBackURL: `${process.env.BASE_URL}/api/payments/mpesa/callback`,
          AccountReference: payment.paymentReference,
          TransactionDesc: `Payment for order ${payment.orderId}`,
        },
        {
          headers: {
            Authorization: `Bearer ${await this.getMpesaAccessToken()}`,
            'Content-Type': 'application/json',
          },
        },
      ).toPromise();

      return {
        success: true,
        transactionId: response.data.CheckoutRequestID,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        transactionId: null,
        data: error.response?.data || error.message,
      };
    }
  }

  private async processMomoPayment(payment: Payment, data: any) {
    const config = this.configService.get('app.payments.momo');
    
    try {
      const response = await this.httpService.post(
        'https://sandbox.momodeveloper.mtn.com/collection/v1_0/requesttopay',
        {
          amount: payment.amount.toString(),
          currency: payment.currency,
          externalId: payment.paymentReference,
          payer: {
            partyIdType: 'MSISDN',
            partyId: data.phoneNumber,
          },
          payerMessage: `Payment for order ${payment.orderId}`,
          payeeNote: 'Upcycle Africa payment',
        },
        {
          headers: {
            'X-Reference-Id': uuidv4(),
            'X-Target-Environment': config.environment,
            'Ocp-Apim-Subscription-Key': config.apiKey,
            Authorization: `Bearer ${await this.getMomoAccessToken()}`,
            'Content-Type': 'application/json',
          },
        },
      ).toPromise();

      return {
        success: true,
        transactionId: response.headers['x-reference-id'],
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        transactionId: null,
        data: error.response?.data || error.message,
      };
    }
  }

  private async processPaystackPayment(payment: Payment, data: any) {
    const config = this.configService.get('app.payments.paystack');
    
    try {
      const response = await this.httpService.post(
        'https://api.paystack.co/transaction/initialize',
        {
          amount: payment.amount * 100, // Paystack expects amount in kobo
          email: data.email,
          reference: payment.paymentReference,
          currency: payment.currency,
          callback_url: `${process.env.BASE_URL}/api/payments/paystack/callback`,
        },
        {
          headers: {
            Authorization: `Bearer ${config.secretKey}`,
            'Content-Type': 'application/json',
          },
        },
      ).toPromise();

      return {
        success: true,
        transactionId: response.data.data.reference,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        transactionId: null,
        data: error.response?.data || error.message,
      };
    }
  }

  private async getMpesaAccessToken(): Promise<string> {
    const config = this.configService.get('app.payments.mpesa');
    const auth = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`).toString('base64');
    
    const response = await this.httpService.get(
      'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      },
    ).toPromise();
    
    return response.data.access_token;
  }

  private async getMomoAccessToken(): Promise<string> {
    const config = this.configService.get('app.payments.momo');
    
    const response = await this.httpService.post(
      'https://sandbox.momodeveloper.mtn.com/collection/token/',
      {},
      {
        headers: {
          'Ocp-Apim-Subscription-Key': config.apiKey,
          Authorization: `Basic ${Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString('base64')}`,
        },
      },
    ).toPromise();
    
    return response.data.access_token;
  }

  async processRefund(paymentId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id: paymentId },
      relations: ['order'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new BadRequestException('Payment is not completed');
    }

    // TODO: Integrate with payment gateway to process refund
    payment.status = PaymentStatus.REFUNDED;

    // Update order status
    const order = await this.orderRepository.findOne({
      where: { id: payment.orderId },
    });
    if (order) {
      order.status = OrderStatus.REFUNDED;
      await this.orderRepository.save(order);
    }

    return this.paymentRepository.save(payment);
  }

  async getPayment(paymentId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id: paymentId },
      relations: ['order'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async processPayout(payoutData: {
    paymentId: string;
    sellerId: string;
    amount: number;
    currency: string;
  }): Promise<Payout> {
    const payoutReference = `PO-${Date.now()}-${uuidv4().substring(0, 8).toUpperCase()}`;

    const payout = this.payoutRepository.create({
      payoutReference,
      sellerId: payoutData.sellerId,
      paymentId: payoutData.paymentId,
      amount: payoutData.amount,
      currency: payoutData.currency,
      status: PayoutStatus.PENDING,
    });

    const savedPayout = await this.payoutRepository.save(payout);

    // TODO: Integrate with payment gateway to process payout
    // For now, simulate payout processing
    savedPayout.status = PayoutStatus.COMPLETED;
    savedPayout.completedAt = new Date();
    savedPayout.transactionId = uuidv4();

    return this.payoutRepository.save(savedPayout);
  }

  async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<number> {
    // TODO: Integrate with exchange rate API
    // For now, return a mock rate
    if (fromCurrency === toCurrency) {
      return 1;
    }

    // Mock rates (should be fetched from API)
    const rates: Record<string, Record<string, number>> = {
      KES: { RWF: 12.5 },
      RWF: { KES: 0.08 },
    };

    return rates[fromCurrency]?.[toCurrency] || 1;
  }
}

