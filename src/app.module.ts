import {
  MiddlewareConsumer,
  Module,
  NestModule,
} from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PaymentsModule } from './payments/payments.module';

import { TraceMiddleware } from './chronos/trace.middleware';
import { TraceInterceptor } from './chronos/trace.interceptor';
import { TraceExceptionFilter } from './chronos/trace-exception.filter';

@Module({
  imports: [PaymentsModule],
  controllers: [AppController],
  providers: [
    AppService,

    // Interceptor (optional, for response timing, etc.)
    {
      provide: APP_INTERCEPTOR,
      useClass: TraceInterceptor,
    },

    // ✅ Exception filter (THIS is what you want)
    {
      provide: APP_FILTER,
      useClass: TraceExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TraceMiddleware).forRoutes('*');
  }
}
