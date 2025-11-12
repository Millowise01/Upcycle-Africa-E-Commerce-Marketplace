import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { PaymentsService } from '../payments.service';

@Processor('payouts')
export class PayoutProcessor {
  constructor(private paymentsService: PaymentsService) {}

  @Process('process-payout')
  async handlePayout(job: Job) {
    const { paymentId, sellerId, amount, currency } = job.data;
    return this.paymentsService.processPayout({
      paymentId,
      sellerId,
      amount,
      currency,
    });
  }
}

