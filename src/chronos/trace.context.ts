// src/chronos/trace.context.ts
import { AsyncLocalStorage } from 'async_hooks';
import { randomUUID } from 'crypto';

export interface TraceStore {
  traceId: string;
  rootSpanId: string;
  service: string;
  operation: string;
  spanStack: string[];
   hasError?: boolean;
}
export class TraceContext {
  private static als = new AsyncLocalStorage<TraceStore>();

static run(store: Omit<TraceStore, 'spanStack'>, fn: () => void) {
  this.als.run(
    { ...store, spanStack: [store.rootSpanId] },
    fn,
  );
}

  static getStore() {
    console.log('Getting trace store',this.als);
    return this.als.getStore();
  }

  static pushSpan(spanId: string) {
    const store = this.getStore();
    if (store) store.spanStack.push(spanId);
  }

  static popSpan() {
    const store = this.getStore();
    if (store) store.spanStack.pop();
  }

static getParentSpan() {
  const store = this.getStore();
  return store?.spanStack[store.spanStack.length - 1];
}
  static getRootSpan() {
    const store = this.getStore();
    return store?.spanStack[0];
  }
}
