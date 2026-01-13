import { IsNumber, IsString, Min } from 'class-validator';

export class PaymentDto {
  @IsString()
  userId: string;

  @IsNumber()
  @Min(1)
  amount: number;
}
