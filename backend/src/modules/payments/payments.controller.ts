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
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProcessPaymentDto } from './dto/process-payment.dto';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get payment by ID' })
  async getPayment(@Param('id') id: string) {
    return this.paymentsService.getPayment(id);
  }

  @Post(':id/process')
  @ApiOperation({ summary: 'Process payment' })
  async processPayment(
    @Param('id') id: string,
    @Body() processPaymentDto: ProcessPaymentDto,
  ) {
    return this.paymentsService.processPayment(id, processPaymentDto.transactionData);
  }

  @Post(':id/refund')
  @ApiOperation({ summary: 'Process refund' })
  async processRefund(@Param('id') id: string) {
    return this.paymentsService.processRefund(id);
  }

  @Get('exchange-rate')
  @ApiOperation({ summary: 'Get exchange rate' })
  async getExchangeRate(
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    const rate = await this.paymentsService.getExchangeRate(from, to);
    return { from, to, rate };
  }
}

