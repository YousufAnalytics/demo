// user.module.ts
import { UserService } from "./users.service";

import { Module } from '@nestjs/common';

@Module({
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
