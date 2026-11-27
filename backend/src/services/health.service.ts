import type { HealthCheckResponse } from '../types/health.js';

export function getHealthStatus(): HealthCheckResponse {
  return {
    status: 'ok',
    service: 'sweetpoint-backend',
    timestamp: new Date().toISOString(),
  };
}
