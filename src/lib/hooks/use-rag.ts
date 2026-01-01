// =============================================================================
// Intercept Dashboard - RAG Hooks
// =============================================================================

'use client';

import { useQuery } from '@tanstack/react-query';
import { ragApi } from '@/lib/api/rag';
import { ragAnalyticsApi, type AnalyticsParams } from '@/lib/api/rag-analytics';

export const ragKeys = {
  all: ['rag'] as const,
  stats: (traceId: string) => [...ragKeys.all, 'stats', traceId] as const,
  decisions: (spanId: string, traceId: string) => [...ragKeys.all, 'decisions', spanId, traceId] as const,
  thoughts: (spanId: string, traceId: string) => [...ragKeys.all, 'thoughts', spanId, traceId] as const,
  analytics: () => [...ragKeys.all, 'analytics'] as const,
  retrieval: (params: AnalyticsParams) => [...ragKeys.analytics(), 'retrieval', params] as const,
  cache: (params: AnalyticsParams) => [...ragKeys.analytics(), 'cache', params] as const,
  reranking: (params: AnalyticsParams) => [...ragKeys.analytics(), 'reranking', params] as const,
  vectorDb: (params: AnalyticsParams) => [...ragKeys.analytics(), 'vector-db', params] as const,
  summary: (params: AnalyticsParams) => [...ragKeys.analytics(), 'summary', params] as const,
  decisionStats: (params: AnalyticsParams) => [...ragKeys.analytics(), 'decision-stats', params] as const,
};

/**
 * Hook to fetch RAG stats for a trace
 */
export function useRAGStats(traceId: string) {
  return useQuery({
    queryKey: ragKeys.stats(traceId),
    queryFn: async () => {
      const response = await ragApi.getStats(traceId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch RAG stats');
      }
      return response.data!;
    },
    enabled: !!traceId,
  });
}

/**
 * Hook to fetch decisions for a span
 */
export function useRAGDecisions(spanId: string, traceId: string) {
  return useQuery({
    queryKey: ragKeys.decisions(spanId, traceId),
    queryFn: async () => {
      const response = await ragApi.getDecisions(spanId, traceId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch decisions');
      }
      return response.data!;
    },
    enabled: !!spanId && !!traceId,
  });
}

/**
 * Hook to fetch thoughts for a span
 */
export function useRAGThoughts(spanId: string, traceId: string) {
  return useQuery({
    queryKey: ragKeys.thoughts(spanId, traceId),
    queryFn: async () => {
      const response = await ragApi.getThoughts(spanId, traceId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch thoughts');
      }
      return response.data!;
    },
    enabled: !!spanId && !!traceId,
  });
}

// ============================================================================
// RAG Analytics Hooks
// ============================================================================

/**
 * Hook to fetch retrieval statistics
 */
export function useRetrievalStats(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: ragKeys.retrieval(params),
    queryFn: async () => {
      const response = await ragAnalyticsApi.getRetrievalStats(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch retrieval stats');
      }
      return response.data!;
    },
  });
}

/**
 * Hook to fetch cache statistics
 */
export function useCacheStats(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: ragKeys.cache(params),
    queryFn: async () => {
      const response = await ragAnalyticsApi.getCacheStats(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch cache stats');
      }
      return response.data!;
    },
  });
}

/**
 * Hook to fetch reranking statistics
 */
export function useRerankingStats(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: ragKeys.reranking(params),
    queryFn: async () => {
      const response = await ragAnalyticsApi.getRerankingStats(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch reranking stats');
      }
      return response.data!;
    },
  });
}

/**
 * Hook to fetch vector DB statistics
 */
export function useVectorDBStats(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: ragKeys.vectorDb(params),
    queryFn: async () => {
      const response = await ragAnalyticsApi.getVectorDBStats(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch vector DB stats');
      }
      return response.data!;
    },
  });
}

/**
 * Hook to fetch document summary
 */
export function useDocumentSummary(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: ragKeys.summary(params),
    queryFn: async () => {
      const response = await ragAnalyticsApi.getDocumentSummary(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch document summary');
      }
      return response.data!;
    },
  });
}

/**
 * Hook to fetch decision statistics
 */
export function useDecisionStats(params: AnalyticsParams = {}) {
  return useQuery({
    queryKey: ragKeys.decisionStats(params),
    queryFn: async () => {
      const response = await ragAnalyticsApi.getDecisionStats(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch decision stats');
      }
      return response.data!;
    },
  });
}

