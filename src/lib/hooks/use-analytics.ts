// =============================================================================
// Intercept Dashboard - Analytics Hooks
// =============================================================================

'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsApi, type AnalyticsParams } from '@/lib/api/analytics';

export const analyticsKeys = {
  all: ['analytics'] as const,
  costSummary: (params: AnalyticsParams) => [...analyticsKeys.all, 'costSummary', params] as const,
  dailyCosts: (params: AnalyticsParams) => [...analyticsKeys.all, 'dailyCosts', params] as const,
  costBreakdown: (groupBy: string, params: AnalyticsParams) => [...analyticsKeys.all, 'costBreakdown', groupBy, params] as const,
  tokenUsage: (params: AnalyticsParams) => [...analyticsKeys.all, 'tokenUsage', params] as const,
  modelUsage: (params: AnalyticsParams) => [...analyticsKeys.all, 'modelUsage', params] as const,
  latencyStats: (params: AnalyticsParams) => [...analyticsKeys.all, 'latencyStats', params] as const,
  pricing: () => [...analyticsKeys.all, 'pricing'] as const,
};

/**
 * Hook to fetch cost summary
 */
export function useCostSummary(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: analyticsKeys.costSummary(params),
    queryFn: async () => {
      const response = await analyticsApi.getCostSummary(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch cost summary');
      }
      return response.data!;
    },
    enabled: !!params.project_id, // Only fetch if project_id is provided
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

/**
 * Hook to fetch daily costs
 */
export function useDailyCosts(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: analyticsKeys.dailyCosts(params),
    queryFn: async () => {
      const response = await analyticsApi.getDailyCosts(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch daily costs');
      }
      return response.data!;
    },
    refetchInterval: 60000, // Refresh every minute
  });
}

/**
 * Hook to fetch cost breakdown
 */
export function useCostBreakdown(groupBy: 'model' | 'provider' = 'model', params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: analyticsKeys.costBreakdown(groupBy, params),
    queryFn: async () => {
      const response = await analyticsApi.getCostBreakdown(groupBy, params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch cost breakdown');
      }
      return response.data!;
    },
    refetchInterval: 60000,
  });
}

/**
 * Hook to fetch token usage
 */
export function useTokenUsage(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: analyticsKeys.tokenUsage(params),
    queryFn: async () => {
      const response = await analyticsApi.getTokenUsage(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch token usage');
      }
      return response.data!;
    },
    refetchInterval: 30000,
  });
}

/**
 * Hook to fetch model usage
 */
export function useModelUsage(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: analyticsKeys.modelUsage(params),
    queryFn: async () => {
      const response = await analyticsApi.getModelUsage(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch model usage');
      }
      return response.data!;
    },
    enabled: !!params.project_id, // Only fetch if project_id is provided
    refetchInterval: 60000,
  });
}

/**
 * Hook to fetch latency statistics
 */
export function useLatencyStats(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: analyticsKeys.latencyStats(params),
    queryFn: async () => {
      const response = await analyticsApi.getLatencyStats(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch latency stats');
      }
      return response.data!;
    },
    enabled: !!params.project_id, // Only fetch if project_id is provided
    refetchInterval: 30000,
  });
}

/**
 * Hook to fetch model pricing
 */
export function useModelPricing() {
  return useQuery({
    queryKey: analyticsKeys.pricing(),
    queryFn: async () => {
      const response = await analyticsApi.getPricing();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch pricing');
      }
      return response.data!;
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
  });
}

