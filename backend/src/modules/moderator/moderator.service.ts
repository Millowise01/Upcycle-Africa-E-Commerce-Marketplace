import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../../entities/user.entity';
import { Product, ProductStatus } from '../../entities/product.entity';
import { Order, OrderStatus } from '../../entities/order.entity';

@Injectable()
export class ModeratorService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async verifySeller(sellerId: string): Promise<User> {
    const seller = await this.userRepository.findOne({ where: { id: sellerId } });

    if (!seller) {
      throw new NotFoundException('Seller not found');
    }

    if (seller.role !== UserRole.SELLER) {
      throw new ForbiddenException('User is not a seller');
    }

    seller.isSellerVerified = true;
    return this.userRepository.save(seller);
  }

  async rejectSeller(sellerId: string, reason: string): Promise<User> {
    const seller = await this.userRepository.findOne({ where: { id: sellerId } });

    if (!seller) {
      throw new NotFoundException('Seller not found');
    }

    seller.isSellerVerified = false;
    // TODO: Store rejection reason
    return this.userRepository.save(seller);
  }

  async getPendingProducts(): Promise<Product[]> {
    return this.productRepository.find({
      where: { status: ProductStatus.PENDING },
      relations: ['seller', 'impact'],
      order: { createdAt: 'DESC' },
    });
  }

  async getPendingSellers(): Promise<User[]> {
    return this.userRepository.find({
      where: { role: UserRole.SELLER, isSellerVerified: false },
      order: { createdAt: 'DESC' },
    });
  }

  async getDisputes(): Promise<Order[]> {
    // TODO: Implement dispute tracking
    // For now, return cancelled/returned orders
    return this.orderRepository.find({
      where: [
        { status: OrderStatus.CANCELLED },
        { status: OrderStatus.RETURNED },
      ],
      relations: ['buyer', 'seller', 'product'],
      order: { updatedAt: 'DESC' },
    });
  }

  async resolveDispute(orderId: string, resolution: {
    decision: string;
    notes: string;
  }): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['buyer', 'seller'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // TODO: Implement dispute resolution logic
    order.metadata = {
      ...order.metadata,
      disputeResolution: resolution,
      resolvedAt: new Date(),
    };

    return this.orderRepository.save(order);
  }

  async getAnalytics(): Promise<any> {
    const totalUsers = await this.userRepository.count();
    const totalSellers = await this.userRepository.count({
      where: { role: UserRole.SELLER },
    });
    const totalProducts = await this.productRepository.count();
    const totalOrders = await this.orderRepository.count();
    const pendingProducts = await this.productRepository.count({
      where: { status: ProductStatus.PENDING },
    });
    const pendingSellers = await this.userRepository.count({
      where: { role: UserRole.SELLER, isSellerVerified: false },
    });

    return {
      totalUsers,
      totalSellers,
      totalProducts,
      totalOrders,
      pendingProducts,
      pendingSellers,
    };
  }
}

