// src/chronos/chronos.client.ts
import axios from 'axios';

const CHRONOS_URL = process.env.TIMELINE_RECORDER;
const SERVICE = 'payment-service';

export function emit(event: any) {
  if (!CHRONOS_URL) return;

  axios.post(CHRONOS_URL, {
    service: SERVICE,
    timestamp: new Date().toISOString(),
    ...event,
  }).catch(() => {});
}
