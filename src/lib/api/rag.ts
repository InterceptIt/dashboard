// =============================================================================
// Intercept Dashboard - RAG Pipeline API
// =============================================================================

import { apiClient } from './client';
import type { Span } from '@/types';

// ============================================================================
// Retrieval Types
// ============================================================================

export interface CreateRetrievalPayload {
  trace_id: string;
  parent_span_id?: string;
  query: string;
  vector_db?: string;
  collection?: string;
  top_k?: number;
  metadata?: Record<string, unknown>;
}

export interface CompleteRetrievalPayload {
  documents: Array<{
    id: string;
    content: string;
    score: number;
    metadata?: Record<string, unknown>;
  }>;
  latency_ms?: number;
  cache_hit?: boolean;
}

// ============================================================================
// Reranking Types
// ============================================================================

export interface CreateRerankingPayload {
  trace_id: string;
  parent_span_id?: string;
  query: string;
  documents: Array<{
    id: string;
    content: string;
    score: number;
  }>;
  model?: string;
  metadata?: Record<string, unknown>;
}

export interface CompleteRerankingPayload {
  reranked_documents: Array<{
    id: string;
    original_rank: number;
    new_rank: number;
    new_score: number;
  }>;
  latency_ms?: number;
}

// ============================================================================
// Embedding Types
// ============================================================================

export interface CreateEmbeddingPayload {
  trace_id: string;
  parent_span_id?: string;
  texts: string[];
  model?: string;
  metadata?: Record<string, unknown>;
}

export interface CompleteEmbeddingPayload {
  embeddings: number[][];
  dimensions: number;
  total_tokens?: number;
  latency_ms?: number;
}

// ============================================================================
// Decision & Thought Types
// ============================================================================

export interface LogDecisionPayload {
  trace_id: string;
  span_id: string;
  decision_type: string;
  options: Array<{
    id: string;
    description: string;
    score?: number;
  }>;
  chosen_option: string;
  reasoning?: string;
  metadata?: Record<string, unknown>;
}

export interface LogThoughtPayload {
  trace_id: string;
  span_id: string;
  thought: string;
  step_number?: number;
  metadata?: Record<string, unknown>;
}

export interface ChainOfThoughtPayload {
  trace_id: string;
  span_id: string;
  thoughts: Array<{
    step: number;
    content: string;
    type?: 'observation' | 'reasoning' | 'action' | 'reflection';
  }>;
  final_answer?: string;
}

// ============================================================================
// RAG Stats Types
// ============================================================================

export interface RAGStats {
  retrieval_count: number;
  avg_retrieval_latency_ms: number;
  avg_documents_retrieved: number;
  reranking_count: number;
  avg_reranking_latency_ms: number;
  embedding_count: number;
  avg_embedding_latency_ms: number;
  total_tokens_used: number;
  cache_hit_rate: number;
}

// ============================================================================
// RAG API
// ============================================================================

export const ragApi = {
  // ========== Retrieval ==========
  
  /**
   * Create a retrieval span
   */
  async createRetrieval(payload: CreateRetrievalPayload) {
    return apiClient.post<Span, CreateRetrievalPayload>('/rag/retrieval', payload);
  },

  /**
   * Complete a retrieval span with results
   */
  async completeRetrieval(spanId: string, traceId: string, payload: CompleteRetrievalPayload) {
    return apiClient.patch<Span, CompleteRetrievalPayload>(
      `/rag/retrieval/${spanId}`,
      payload,
      { trace_id: traceId }
    );
  },

  // ========== Reranking ==========

  /**
   * Create a reranking span
   */
  async createReranking(payload: CreateRerankingPayload) {
    return apiClient.post<Span, CreateRerankingPayload>('/rag/reranking', payload);
  },

  /**
   * Complete a reranking span with results
   */
  async completeReranking(spanId: string, traceId: string, payload: CompleteRerankingPayload) {
    return apiClient.patch<Span, CompleteRerankingPayload>(
      `/rag/reranking/${spanId}`,
      payload,
      { trace_id: traceId }
    );
  },

  // ========== Embedding ==========

  /**
   * Create an embedding span
   */
  async createEmbedding(payload: CreateEmbeddingPayload) {
    return apiClient.post<Span, CreateEmbeddingPayload>('/rag/embedding', payload);
  },

  /**
   * Complete an embedding span
   */
  async completeEmbedding(spanId: string, traceId: string, payload: CompleteEmbeddingPayload) {
    return apiClient.patch<Span, CompleteEmbeddingPayload>(
      `/rag/embedding/${spanId}`,
      payload,
      { trace_id: traceId }
    );
  },

  // ========== Decision & Thought ==========

  /**
   * Log a decision point
   */
  async logDecision(payload: LogDecisionPayload) {
    return apiClient.post<{ id: string; created_at: string }, LogDecisionPayload>('/rag/decision', payload);
  },

  /**
   * Log a thought/reasoning step
   */
  async logThought(payload: LogThoughtPayload) {
    return apiClient.post<{ id: string; created_at: string }, LogThoughtPayload>('/rag/thought', payload);
  },

  /**
   * Log a complete chain of thought
   */
  async logChainOfThought(payload: ChainOfThoughtPayload) {
    return apiClient.post<{ id: string; thought_count: number }, ChainOfThoughtPayload>('/rag/chain-of-thought', payload);
  },

  // ========== Stats ==========

  /**
   * Get RAG pipeline statistics for a trace
   */
  async getStats(traceId: string) {
    return apiClient.get<RAGStats>(`/rag/stats/${traceId}`);
  },

  /**
   * Get decisions for a span
   */
  async getDecisions(spanId: string, traceId: string) {
    return apiClient.get<Array<{
      id: string;
      decision_type: string;
      chosen_option: string;
      reasoning?: string;
      created_at: string;
    }>>(`/rag/decisions/${spanId}`, { trace_id: traceId });
  },

  /**
   * Get thoughts for a span
   */
  async getThoughts(spanId: string, traceId: string) {
    return apiClient.get<Array<{
      id: string;
      thought: string;
      step_number: number;
      created_at: string;
    }>>(`/rag/thoughts/${spanId}`, { trace_id: traceId });
  },
};

