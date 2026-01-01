// =============================================================================
// Intercept Dashboard - RAG Analytics API
// =============================================================================

import { apiClient } from './client';

export interface AnalyticsParams {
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

function toQueryParams(params: AnalyticsParams): Record<string, string | undefined> {
  const defaultRange = getDefaultDateRange();
  return {
    start_time: params.start_time ?? defaultRange.start_time,
    end_time: params.end_time ?? defaultRange.end_time,
    granularity: params.granularity,
  };
}

// ============================================================================
// Response Types
// ============================================================================

export interface RetrievalStats {
  total_retrievals: number;
  avg_latency_ms: number;
  avg_documents_per_query: number;
  avg_relevance_score: number;
  latency_percentiles: {
    p50: number;
    p90: number;
    p95: number;
    p99: number;
  };
  by_vector_db: Array<{
    vector_db: string;
    count: number;
    avg_latency_ms: number;
  }>;
}

export interface CacheStats {
  total_requests: number;
  cache_hits: number;
  cache_misses: number;
  hit_rate: number;
  avg_hit_latency_ms: number;
  avg_miss_latency_ms: number;
  latency_savings_ms: number;
  by_collection: Array<{
    collection: string;
    hit_rate: number;
    total_requests: number;
  }>;
}

export interface RerankingStats {
  total_rerankings: number;
  avg_latency_ms: number;
  avg_documents_reranked: number;
  avg_position_change: number;
  by_model: Array<{
    model: string;
    count: number;
    avg_latency_ms: number;
  }>;
}

export interface VectorDBStats {
  total_queries: number;
  avg_query_latency_ms: number;
  avg_index_latency_ms: number;
  total_vectors_indexed: number;
  by_database: Array<{
    database: string;
    query_count: number;
    avg_latency_ms: number;
    index_count: number;
  }>;
  by_collection: Array<{
    collection: string;
    database: string;
    vector_count: number;
    query_count: number;
  }>;
}

export interface DocumentSummary {
  total_documents_retrieved: number;
  unique_documents: number;
  avg_relevance_score: number;
  top_documents: Array<{
    document_id: string;
    retrieval_count: number;
    avg_relevance_score: number;
  }>;
  by_source: Array<{
    source: string;
    document_count: number;
    avg_relevance_score: number;
  }>;
}

export interface DecisionStats {
  total_decisions: number;
  total_thoughts: number;
  avg_thoughts_per_trace: number;
  decision_types: Array<{
    type: string;
    count: number;
    avg_options_count: number;
  }>;
  thought_types: Array<{
    type: string;
    count: number;
  }>;
}

// ============================================================================
// RAG Analytics API
// ============================================================================

export const ragAnalyticsApi = {
  /**
   * Get retrieval statistics
   */
  async getRetrievalStats(params: AnalyticsParams = {}) {
    return apiClient.get<RetrievalStats>('/rag/analytics/retrieval', toQueryParams(params));
  },

  /**
   * Get cache hit/miss statistics
   */
  async getCacheStats(params: AnalyticsParams = {}) {
    return apiClient.get<CacheStats>('/rag/analytics/cache', toQueryParams(params));
  },

  /**
   * Get reranking statistics
   */
  async getRerankingStats(params: AnalyticsParams = {}) {
    return apiClient.get<RerankingStats>('/rag/analytics/reranking', toQueryParams(params));
  },

  /**
   * Get vector database performance statistics
   */
  async getVectorDBStats(params: AnalyticsParams = {}) {
    return apiClient.get<VectorDBStats>('/rag/analytics/vector-db', toQueryParams(params));
  },

  /**
   * Get document retrieval summary
   */
  async getDocumentSummary(params: AnalyticsParams = {}) {
    return apiClient.get<DocumentSummary>('/rag/analytics/summary', toQueryParams(params));
  },

  /**
   * Get decision and thought statistics
   */
  async getDecisionStats(params: AnalyticsParams = {}) {
    return apiClient.get<DecisionStats>('/rag/analytics/decisions', toQueryParams(params));
  },

  /**
   * Get overall RAG pipeline health
   */
  async getPipelineHealth(params: AnalyticsParams = {}) {
    return apiClient.get<{
      overall_health: 'healthy' | 'degraded' | 'critical';
      retrieval_health: 'healthy' | 'degraded' | 'critical';
      cache_health: 'healthy' | 'degraded' | 'critical';
      latency_health: 'healthy' | 'degraded' | 'critical';
      issues: Array<{
        component: string;
        severity: 'warning' | 'error';
        message: string;
      }>;
    }>('/rag/analytics/health', toQueryParams(params));
  },
};

