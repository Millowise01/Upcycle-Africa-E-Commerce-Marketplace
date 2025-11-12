import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrderStatus } from '../../entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';

@ApiTags('Orders')
@Controller('orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new order' })
  async create(@Request() req, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(
      req.user.id,
      createOrderDto.productId,
      createOrderDto.quantity,
      createOrderDto.shippingAddress,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get user orders' })
  async findAll(@Request() req, @Query('role') role?: string) {
    return this.ordersService.findAll(req.user.id, role || req.user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  async findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Put(':id/confirm')
  @ApiOperation({ summary: 'Confirm order' })
  async confirmOrder(@Param('id') id: string, @Request() req) {
    return this.ordersService.confirmOrder(id, req.user.id);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: 'Cancel order' })
  async cancelOrder(@Param('id') id: string, @Request() req) {
    return this.ordersService.cancelOrder(id, req.user.id);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update order status' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: OrderStatus },
    @Request() req,
  ) {
    return this.ordersService.updateStatus(id, body.status, req.user.id, req.user.role);
  }
}

