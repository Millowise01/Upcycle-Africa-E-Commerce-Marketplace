import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Order, OrderStatus } from '../../entities/order.entity';
import { Product, ProductStatus } from '../../entities/product.entity';
import { PaymentMethod } from '../../entities/payment.entity';
import { PaymentsService } from '../payments/payments.service';
import { LogisticsService } from '../logistics/logistics.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private paymentsService: PaymentsService,
    private logisticsService: LogisticsService,
  ) {}

  async create(
    buyerId: string,
    productId: string,
    quantity: number,
    shippingAddress: any,
  ): Promise<Order> {
    const product = await this.productRepository.findOne({
      where: { id: productId },
      relations: ['seller'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.status !== ProductStatus.APPROVED) {
      throw new BadRequestException('Product is not available for purchase');
    }

    if (product.stock < quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    if (product.sellerId === buyerId) {
      throw new BadRequestException('You cannot buy your own product');
    }

    const unitPrice = product.price;
    const total = unitPrice * quantity;
    const orderNumber = `ORD-${Date.now()}-${uuidv4().substring(0, 8).toUpperCase()}`;

    const order = this.orderRepository.create({
      orderNumber,
      buyerId,
      sellerId: product.sellerId,
      productId,
      quantity,
      unitPrice,
      total,
      currency: product.currency,
      status: OrderStatus.PENDING,
      shippingAddress,
    });

    // Update product stock
    product.stock -= quantity;
    await this.productRepository.save(product);

    const savedOrder = await this.orderRepository.save(order);

    // Initialize payment
    await this.paymentsService.createPayment(savedOrder.id, {
      amount: total,
      currency: product.currency,
      method: PaymentMethod.MPESA, // Default, can be changed
    });

    return this.findOne(savedOrder.id);
  }

  async findAll(userId: string, role: string): Promise<Order[]> {
    const where: any = {};
    if (role === 'buyer') {
      where.buyerId = userId;
    } else if (role === 'seller') {
      where.sellerId = userId;
    }

    return this.orderRepository.find({
      where,
      relations: ['product', 'buyer', 'seller', 'payment'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['product', 'buyer', 'seller', 'payment'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateStatus(
    id: string,
    status: OrderStatus,
    userId: string,
    role: string,
  ): Promise<Order> {
    const order = await this.findOne(id);

    // Check permissions
    if (role === 'buyer' && order.buyerId !== userId) {
      throw new ForbiddenException('You can only update your own orders');
    }

    if (role === 'seller' && order.sellerId !== userId) {
      throw new ForbiddenException('You can only update your own orders');
    }

    // Validate status transitions
    if (status === OrderStatus.SHIPPED && order.status !== OrderStatus.PROCESSING) {
      throw new BadRequestException('Order must be in processing status before shipping');
    }

    if (status === OrderStatus.DELIVERED && order.status !== OrderStatus.SHIPPED) {
      throw new BadRequestException('Order must be shipped before delivery');
    }

    order.status = status;

    // If shipping, generate tracking number
    if (status === OrderStatus.SHIPPED && !order.trackingNumber) {
      const tracking = await this.logisticsService.createShipment(order);
      order.trackingNumber = tracking.trackingNumber;
    }

    return this.orderRepository.save(order);
  }

  async confirmOrder(id: string, userId: string): Promise<Order> {
    const order = await this.findOne(id);

    if (order.buyerId !== userId) {
      throw new ForbiddenException('You can only confirm your own orders');
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Order is already confirmed');
    }

    order.status = OrderStatus.CONFIRMED;
    return this.orderRepository.save(order);
  }

  async cancelOrder(id: string, userId: string): Promise<Order> {
    const order = await this.findOne(id);

    if (order.buyerId !== userId && order.sellerId !== userId) {
      throw new ForbiddenException('You can only cancel your own orders');
    }

    if ([OrderStatus.DELIVERED, OrderStatus.CANCELLED, OrderStatus.REFUNDED].includes(order.status)) {
      throw new BadRequestException('Cannot cancel order in current status');
    }

    order.status = OrderStatus.CANCELLED;

    // Restore product stock
    const product = await this.productRepository.findOne({
      where: { id: order.productId },
    });
    if (product) {
      product.stock += order.quantity;
      await this.productRepository.save(product);
    }

    // Process refund if payment was completed
    if (order.payment && order.payment.status === 'completed') {
      await this.paymentsService.processRefund(order.payment.id);
    }

    return this.orderRepository.save(order);
  }
}

