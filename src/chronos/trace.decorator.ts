// src/chronos/trace.decorator.ts
import { HttpException } from '@nestjs/common';
import { emit } from './chronos.client';
import { TraceContext } from './trace.context';
import { randomUUID } from 'crypto';

interface TraceOptions {
  // future options can be added here
  expectedPayload?: any;
}

export function Trace(options?: TraceOptions) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const original = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const store = TraceContext.getStore();

      if (!store) {
        console.log('No trace store found, skipping tracing');
        return original.apply(this, args);
      }

      const spanId = randomUUID();
      const parentSpanId = TraceContext.getParentSpan();
      const operation = `${target.constructor.name}.${propertyKey}`;

      const actualPayload = args.length === 1 ? args[0] : args; // assuming first argument is the payload

      TraceContext.pushSpan(spanId);

      emit({
        trace_id: store.traceId,
        span_id: spanId,
        parent_span_id: parentSpanId,
        operation,
        type: 'start',
        payload: {
          expected: options?.expectedPayload,
          actual: actualPayload,
        },
      });

      try {
        const result = await original.apply(this, args);

        emit({
          trace_id: store.traceId,
          span_id: spanId,
          parent_span_id: parentSpanId,
          operation,
          type: 'end',
        });

        return result;
      } catch (err: any) {
        let statusCode: number | undefined;
        let errorType = err?.name ?? 'Error';
        let errorMessage = err?.message ?? 'Unknown error';

        if (err instanceof HttpException) {
          statusCode = err.getStatus();

          const response = err.getResponse();
          if (typeof response === 'object' && response !== null) {
            errorMessage = (response as any).message ?? errorMessage;
          }
        }

        emit({
          trace_id: store.traceId,
          span_id: spanId,
          parent_span_id: parentSpanId,
          operation,
          type: 'error',
          error_type: errorType,
          error_message: errorMessage,
          status_code: statusCode,
          payload: {
            expected: options?.expectedPayload,
            actual: actualPayload,
          },
        });

        throw err;
      } finally {
        TraceContext.popSpan();
      }
    };
  };
}
