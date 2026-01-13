// src/payments/payments.controller.ts
import { BadRequestException, Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { Trace } from 'src/chronos/trace.decorator';
import { PaymentsService } from './payments.service';
import { PaymentDto } from './dto/payment.dto';

@Controller('payments')
export class PaymentsController {
  constructor(private service: PaymentsService) {}


  @Post()
  create(@Body() dto: PaymentDto) {
    return this.service.processPayment(dto);
  }

  @Get(':paymentId')
  async getPaymentStatus(
    @Param('paymentId') paymentId: string,
    @Query('includeUser') includeUser?: string,
  ) {
    if (!paymentId || paymentId.length < 5) {
      throw new BadRequestException('Invalid paymentId');
    }

    return this.service.getPaymentStatus(
      paymentId,
      includeUser === 'true',
    );
  }
}
