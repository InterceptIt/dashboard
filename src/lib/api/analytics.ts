// =============================================================================
// Intercept Dashboard - Analytics API
// =============================================================================

import { apiClient } from './client';
import type {
  CostSummary,
  DailyCost,
  ModelUsage,
  LatencyStats,
  TokenUsage,
} from '@/types';

export interface AnalyticsParams {
  start_time?: string;
  end_time?: string;
  granularity?: 'hour' | 'day' | 'week';
}

// Helper to convert params to query params
function toQueryParams(params: AnalyticsParams): Record<string, string | undefined> {
  return {
    start_time: params.start_time,
    end_time: params.end_time,
    granularity: params.granularity,
  };
}

export const analyticsApi = {
  /**
   * Get cost summary for a period
   */
  async getCostSummary(params: AnalyticsParams = {}) {
    return apiClient.get<CostSummary>('/analytics/costs/summary', toQueryParams(params));
  },

  /**
   * Get daily cost breakdown
   */
  async getDailyCosts(params: AnalyticsParams = {}) {
    return apiClient.get<DailyCost[]>('/analytics/costs', toQueryParams(params));
  },

  /**
   * Get cost breakdown by model or provider
   */
  async getCostBreakdown(groupBy: 'model' | 'provider' = 'model', params: AnalyticsParams = {}) {
    return apiClient.get<{ group: string; total_cost: number; percentage: number }[]>(
      '/analytics/costs/breakdown',
      { group_by: groupBy, ...toQueryParams(params) }
    );
  },

  /**
   * Get token usage over time
   */
  async getTokenUsage(params: AnalyticsParams = {}) {
    return apiClient.get<TokenUsage[]>('/analytics/tokens', toQueryParams(params));
  },

  /**
   * Get model usage statistics
   */
  async getModelUsage(params: AnalyticsParams = {}) {
    return apiClient.get<ModelUsage[]>('/analytics/models', toQueryParams(params));
  },

  /**
   * Get latency statistics
   */
  async getLatencyStats(params: AnalyticsParams = {}) {
    return apiClient.get<LatencyStats>('/analytics/latency', toQueryParams(params));
  },

  /**
   * Get tool call statistics
   */
  async getToolStats(params: AnalyticsParams = {}) {
    return apiClient.get<{ tool: string; call_count: number; avg_duration_ms: number; success_rate: number }[]>(
      '/analytics/tools',
      toQueryParams(params)
    );
  },

  /**
   * Get all available model pricing
   */
  async getPricing() {
    return apiClient.get<{ model: string; provider: string; input_cost_per_1k: number; output_cost_per_1k: number }[]>(
      '/analytics/pricing'
    );
  },
};

