import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { Payment } from '../../entities/payment.entity';
import { Order } from '../../entities/order.entity';
import { Payout } from '../../entities/payout.entity';
import { BullModule } from '@nestjs/bull';
import { PayoutProcessor } from './processors/payout.processor';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, Order, Payout]),
    HttpModule.register({
      timeout: 5000, // optional: request timeout in ms
      maxRedirects: 5,
    }),
    BullModule.registerQueue({
      name: 'payouts',
    }),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService, PayoutProcessor],
  exports: [PaymentsService],
})
export class PaymentsModule {}
