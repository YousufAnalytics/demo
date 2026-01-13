// src/payments/payments.service.ts
import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Trace } from 'src/chronos/trace.decorator';
import { PaymentDto } from './dto/payment.dto';
import { UserService } from 'src/users/users.service';

type User = {
  userId: string;
  name: string;
  tier: string;
};


@Injectable()
export class PaymentsService {

  constructor(
    private readonly userService: UserService, // 👈 INSTANCE
  ) {}

@Trace()
  async processPayment(dto: PaymentDto) {
    await this.validate(dto);
    await this.chargeGateway(dto.amount);

    return { status: 'success' };
  }

  @Trace()
  private async validate(dto: PaymentDto) {
    if (dto.amount > 10000) {
      throw new Error('Limit exceeded');
    }
  }

  @Trace()
  private async chargeGateway(amount: number) {
    await new Promise(res => setTimeout(res, 100));
  }


  @Trace()
  async getPaymentStatus(paymentId: string, includeUser: boolean) {
    const payment = await this.fetchPayment(paymentId);

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status === 'FAILED') {
      throw new ConflictException('Payment failed earlier');
    }

   type User = {
  userId: string;
  name: string;
  tier: string;
};
    let user: User | null = null;
    if (includeUser) {
      user = await this.userService.getUser(payment.userId);
    }

    return {
      paymentId,
      status: payment.status,
      amount: payment.amount,
      user,
    };
  }

  @Trace()
  private async fetchPayment(paymentId: string) {
    await sleep(60);

    if (paymentId.startsWith('err')) {
      throw new InternalServerErrorException(
        'Payment service timeout',
      );
    }

    return {
      paymentId,
      userId: 'u123',
      amount: 1200,
      status: paymentId.endsWith('9') ? 'FAILED' : 'SUCCESS',
    };
  }
}
export function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


