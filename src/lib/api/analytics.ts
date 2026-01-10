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
  CostByTag,
  CostForecast,
  CostAnomaly,
  PercentileMetrics,
  ThroughputMetrics,
  TokenEfficiency,
  SlowRequest,
  CacheMetrics,
  CacheROI,
  QuotaUsage,
  RateLimitIncident,
  ModelPricing,
} from '@/types';

export interface AnalyticsParams {
  project_id?: string;
  start_time?: string;
  end_time?: string;
  granularity?: 'hour' | 'day' | 'week';
}

// Default date range: last 30 days
function getDefaultDateRange() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  return {
    start_time: thirtyDaysAgo.toISOString(),
    end_time: now.toISOString(),
  };
}

// Helper to convert params to query params
function toQueryParams(params: AnalyticsParams): Record<string, string | undefined> {
  const defaultRange = getDefaultDateRange();
  return {
    project_id: params.project_id,
    start_time: params.start_time ?? defaultRange.start_time,
    end_time: params.end_time ?? defaultRange.end_time,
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

  // =========================================================================
  // Phase 3: Cost Attribution & Analysis
  // =========================================================================

  /**
   * Get cost breakdown by tags (team, feature, customer, etc.)
   */
  async getCostsByTag(tagKey: string, params: AnalyticsParams = {}) {
    return apiClient.get<CostByTag[]>('/analytics/costs/by-tag', { 
      key: tagKey, 
      ...toQueryParams(params) 
    });
  },

  /**
   * Get 30-day cost forecast
   */
  async getCostForecast(days = 30, params: AnalyticsParams = {}) {
    return apiClient.get<CostForecast>('/analytics/costs/forecast', { 
      days: days.toString(), 
      ...toQueryParams(params) 
    });
  },

  /**
   * Get cost anomalies
   */
  async getCostAnomalies(params: AnalyticsParams = {}) {
    return apiClient.get<CostAnomaly[]>('/analytics/costs/anomalies', toQueryParams(params));
  },

  /**
   * Get cost projection for current period
   */
  async getCostProjection(params: AnalyticsParams = {}) {
    return apiClient.get<{
      current_spend: number;
      projected_spend: number;
      days_remaining: number;
      average_daily_spend: number;
    }>('/analytics/costs/projection', toQueryParams(params));
  },

  /**
   * Compare costs across multiple models
   */
  async compareModelCosts(inputTokens: number, outputTokens: number) {
    return apiClient.post<{
      input_tokens: number;
      output_tokens: number;
      comparisons: Array<{
        model: string;
        provider: string;
        cost: number;
        estimated_latency_ms: number;
      }>;
    }>('/analytics/costs/compare', { input_tokens: inputTokens, output_tokens: outputTokens });
  },

  // =========================================================================
  // Phase 3: Performance Analytics
  // =========================================================================

  /**
   * Get latency percentiles (detailed)
   */
  async getLatencyPercentiles(params: AnalyticsParams = {}) {
    return apiClient.get<PercentileMetrics & { model?: string; by_model?: PercentileMetrics[] }>(
      '/analytics/latency',
      toQueryParams(params)
    );
  },

  /**
   * Get slowest requests
   */
  async getSlowestRequests(limit = 10, params: AnalyticsParams = {}) {
    return apiClient.get<SlowRequest[]>('/analytics/latency/slowest', {
      limit: limit.toString(),
      ...toQueryParams(params),
    });
  },

  /**
   * Get throughput metrics (RPS, concurrent users)
   */
  async getThroughputMetrics(params: AnalyticsParams = {}) {
    return apiClient.get<{
      current_rps: number;
      peak_rps: number;
      avg_rps: number;
      concurrent_users: number;
      data: ThroughputMetrics[];
    }>('/analytics/throughput', toQueryParams(params));
  },

  /**
   * Get token efficiency metrics
   */
  async getTokenEfficiency(params: AnalyticsParams = {}) {
    return apiClient.get<{
      overall_efficiency: number;
      wasteful_prompts_count: number;
      by_model: TokenEfficiency[];
    }>('/analytics/tokens/efficiency', toQueryParams(params));
  },

  /**
   * Get capacity utilization
   */
  async getCapacityUtilization(params: AnalyticsParams = {}) {
    return apiClient.get<Array<{
      provider: string;
      model: string;
      usage_percentage: number;
      available_capacity: number;
    }>>('/analytics/capacity', toQueryParams(params));
  },

  // =========================================================================
  // Phase 3: Cache Analytics
  // =========================================================================

  /**
   * Get cache summary (hit rate, savings)
   */
  async getCacheSummary(params: AnalyticsParams = {}) {
    return apiClient.get<{
      overall_hit_rate: number;
      total_cost_saved: number;
      total_latency_saved_ms: number;
      by_type: CacheMetrics[];
    }>('/analytics/cache/summary', toQueryParams(params));
  },

  /**
   * Get cache ROI by type
   */
  async getCacheROI(params: AnalyticsParams = {}) {
    return apiClient.get<CacheROI[]>('/analytics/cache/roi', toQueryParams(params));
  },

  // =========================================================================
  // Phase 3: Rate Limit Monitoring
  // =========================================================================

  /**
   * Get quota usage summary
   */
  async getQuotaUsage(params: AnalyticsParams = {}) {
    return apiClient.get<{
      quotas: QuotaUsage[];
      critical_count: number;
      warning_count: number;
    }>('/analytics/rate-limits/summary', toQueryParams(params));
  },

  /**
   * Get rate limit incidents
   */
  async getRateLimitIncidents(params: AnalyticsParams = {}) {
    return apiClient.get<{
      incidents: RateLimitIncident[];
      total_incidents: number;
      retry_success_rate: number;
    }>('/analytics/rate-limits/incidents', toQueryParams(params));
  },

  /**
   * Get model pricing information
   */
  async getModelPricing() {
    return apiClient.get<ModelPricing[]>('/analytics/pricing/models');
  },
};

