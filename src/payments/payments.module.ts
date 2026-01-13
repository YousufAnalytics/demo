import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { UserModule } from 'src/users/user.module';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService],
  imports: [UserModule],
})
export class PaymentsModule {}
