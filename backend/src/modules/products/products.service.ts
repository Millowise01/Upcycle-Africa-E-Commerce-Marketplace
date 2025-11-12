import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product, ProductStatus } from '../../entities/product.entity';
import { Impact } from '../../entities/impact.entity';
import { User } from '../../entities/user.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Impact)
    private impactRepository: Repository<Impact>,
  ) {}

  async create(
    sellerId: string,
    productData: Partial<Product>,
    impactData: Partial<Impact>,
  ): Promise<Product> {
    const product = this.productRepository.create({
      ...productData,
      sellerId,
      status: ProductStatus.PENDING,
    });

    const savedProduct = await this.productRepository.save(product);

    if (impactData) {
      const impact = this.impactRepository.create({
        ...impactData,
        productId: savedProduct.id,
      });
      await this.impactRepository.save(impact);
    }

    return this.findOne(savedProduct.id);
  }

  async findAll(
    filters: {
      category?: string;
      material?: string;
      origin?: string;
      status?: ProductStatus;
      search?: string;
      minPrice?: number;
      maxPrice?: number;
      currency?: string;
    },
    page: number = 1,
    limit: number = 20,
  ): Promise<{ products: Product[]; total: number }> {
    const skip = (page - 1) * limit;

    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.seller', 'seller')
      .leftJoinAndSelect('product.impact', 'impact');

    // Apply filters
    if (filters.status) {
      queryBuilder.where('product.status = :status', { status: filters.status });
    } else {
      queryBuilder.where('product.status = :status', { status: ProductStatus.APPROVED });
    }

    if (filters.category) {
      queryBuilder.andWhere('product.category = :category', { category: filters.category });
    }

    if (filters.material) {
      queryBuilder.andWhere('product.material = :material', { material: filters.material });
    }

    if (filters.origin) {
      queryBuilder.andWhere('product.origin = :origin', { origin: filters.origin });
    }

    if (filters.currency) {
      queryBuilder.andWhere('product.currency = :currency', { currency: filters.currency });
    }

    if (filters.search) {
      queryBuilder.andWhere(
        '(product.name LIKE :search OR product.description LIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters.minPrice) {
      queryBuilder.andWhere('product.price >= :minPrice', {
        minPrice: filters.minPrice,
      });
    }

    if (filters.maxPrice) {
      queryBuilder.andWhere('product.price <= :maxPrice', {
        maxPrice: filters.maxPrice,
      });
    }

    queryBuilder.skip(skip).take(limit).orderBy('product.createdAt', 'DESC');

    const [products, total] = await queryBuilder.getManyAndCount();

    return { products, total };
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['seller', 'impact'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Increment views
    product.views += 1;
    await this.productRepository.save(product);

    return product;
  }

  async update(id: string, sellerId: string, updateData: Partial<Product>): Promise<Product> {
    const product = await this.findOne(id);

    if (product.sellerId !== sellerId) {
      throw new ForbiddenException('You can only update your own products');
    }

    if (product.status === ProductStatus.SOLD) {
      throw new BadRequestException('Cannot update sold product');
    }

    Object.assign(product, updateData);
    return this.productRepository.save(product);
  }

  async delete(id: string, sellerId: string): Promise<void> {
    const product = await this.findOne(id);

    if (product.sellerId !== sellerId) {
      throw new ForbiddenException('You can only delete your own products');
    }

    await this.productRepository.remove(product);
  }

  async approve(id: string): Promise<Product> {
    const product = await this.findOne(id);
    product.status = ProductStatus.APPROVED;
    return this.productRepository.save(product);
  }

  async reject(id: string, reason?: string): Promise<Product> {
    const product = await this.findOne(id);
    product.status = ProductStatus.REJECTED;
    if (reason) {
      const specs = product.specifications || {};
      product.specifications = { ...specs, rejectionReason: reason };
    }
    return this.productRepository.save(product);
  }

  async getSellerProducts(sellerId: string): Promise<Product[]> {
    return this.productRepository.find({
      where: { sellerId },
      relations: ['impact'],
      order: { createdAt: 'DESC' },
    });
  }
}
