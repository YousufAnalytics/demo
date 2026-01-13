import {
  Catch,
  ExceptionFilter,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { TraceContext } from './trace.context';
import { emit } from './chronos.client';

@Catch() // catch ALL exceptions
export class TraceExceptionFilter implements ExceptionFilter {
    private static seen = new WeakSet<object>();
  catch(exception: unknown, host: ArgumentsHost) {

    if (typeof exception === 'object' && exception !== null) {
      if (TraceExceptionFilter.seen.has(exception)) {
        throw exception; // already logged
      }
      TraceExceptionFilter.seen.add(exception);
    }
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    const store = TraceContext.getStore();

    // Determine HTTP status
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : 500;

    // Extract message safely
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      message =
        typeof response === 'string'
          ? response
          : (response as any)?.message?.toString() ?? exception.message;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    // 🔥 Emit tracing error event
    if (store) {

      store.hasError = true;
      emit({
        trace_id: store.traceId,
        span_id: store.rootSpanId,
        service: store.service,
        operation: store.operation,
        type: 'error',
        status_code: status,
        success: false,
        error_message: message,
      });
    }

    // IMPORTANT: rethrow so Nest sends proper response
    throw exception;
  }
}
