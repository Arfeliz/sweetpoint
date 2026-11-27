export interface HealthCheckResponse {
  readonly status: 'ok';
  readonly service: 'sweetpoint-backend';
  readonly timestamp: string;
}
