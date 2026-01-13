import { Injectable, NotFoundException } from "@nestjs/common";
import { Trace } from "src/chronos/trace.decorator";
import { sleep } from "src/payments/payments.service";

@Injectable()
export class UserService {
  @Trace()
  async getUser(userId: string) {
    await sleep(40);

    if (userId === 'u000') {
      throw new NotFoundException('User not found');
    }

    return {
      userId,
      name: 'Yousuf Khan',
      tier: 'PREMIUM',
    };
  }
}
