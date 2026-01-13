import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { TraceContext } from './trace.context';
import { emit } from './chronos.client';

@Injectable()
export class TraceMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const traceId = randomUUID();
    const rootSpanId = randomUUID();
    const operation = `${req.method} ${req.originalUrl}`;

    TraceContext.run(
      {
        traceId,
        rootSpanId,
        service: 'payment-service',
        operation,
      },
      () => {
        // START root span
        emit({
          trace_id: traceId,
          span_id: rootSpanId,
          operation,
          type: 'start',
        });

        res.on('finish', () => {
          const store = TraceContext.getStore();

          if (!store || store.hasError) {
            // error already handled by ExceptionFilter
            return;
          }
          emit({
            trace_id: traceId,
            span_id: rootSpanId,
            operation,
            type: 'end',
            status_code: res.statusCode,
            success: res.statusCode < 400,
          });
        });

        next();
      },
    );
  }
}
