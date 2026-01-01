// =============================================================================
// Intercept Dashboard - Health API
// =============================================================================

import { apiClient } from './client';
import type { HealthStatus } from '@/types';

export const healthApi = {
  /**
   * Basic health check
   */
  async check() {
    return apiClient.get<HealthStatus>('/health');
  },

  /**
   * Readiness check (includes DB, buffer, RabbitMQ)
   */
  async ready() {
    return apiClient.get<{
      status: string;
      checks: {
        database: boolean;
        buffer: boolean;
        rabbitmq: boolean;
      };
    }>('/ready');
  },

  /**
   * Server statistics
   */
  async stats() {
    return apiClient.get<{
      buffer_size: number;
      cache_hit_rate: number;
      rabbitmq_connected: boolean;
      uptime_seconds: number;
    }>('/stats');
  },
};

