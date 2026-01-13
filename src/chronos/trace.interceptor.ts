// src/chronos/trace.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { tap, catchError } from 'rxjs/operators';
import { emit } from './chronos.client';
import { TraceContext } from './trace.context';

@Injectable()
export class TraceInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const store = TraceContext.getStore();
    if (!store) return next.handle();

    const res = context.switchToHttp().getResponse();
    const spanId = TraceContext.getParentSpan(); // root span

    return next.handle().pipe(
      tap(() => {
        emit({
          trace_id: store.traceId,
          span_id: spanId,
          service: store.service,
          operation: store.operation, // ✅ FIX
          type: 'end',
          status_code: res.statusCode,
          success: res.statusCode,
        });
      }),
    
    );
  }
}
