// =============================================================================
// Intercept Dashboard - Spans API
// =============================================================================

import { apiClient } from './client';
import type { Span, SpanEvent } from '@/types';

export interface CreateSpanPayload {
  name: string;
  type: 'llm' | 'tool' | 'retrieval' | 'embedding' | 'reranking' | 'agent' | 'chain' | 'custom';
  parent_span_id?: string;
  input?: unknown;
  metadata?: Record<string, unknown>;
}

export interface UpdateSpanPayload {
  status?: 'pending' | 'running' | 'success' | 'error';
  output?: unknown;
  error?: string;
  model?: string;
  provider?: string;
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  cost?: number;
  metadata?: Record<string, unknown>;
}

export interface CreateEventPayload {
  name: string;
  level: 'debug' | 'info' | 'warning' | 'error';
  message?: string;
  metadata?: Record<string, unknown>;
}

export const spansApi = {
  /**
   * Create a new span within a trace
   */
  async create(traceId: string, payload: CreateSpanPayload) {
    return apiClient.post<Span, CreateSpanPayload>(`/traces/${traceId}/spans`, payload);
  },

  /**
   * Update an existing span
   */
  async update(spanId: string, traceId: string, payload: UpdateSpanPayload) {
    return apiClient.patch<Span, UpdateSpanPayload>(`/spans/${spanId}`, payload, { trace_id: traceId });
  },

  /**
   * Get child spans of a span
   */
  async getChildren(spanId: string, traceId: string) {
    return apiClient.get<Span[]>(`/spans/${spanId}/children`, { trace_id: traceId });
  },

  /**
   * Add an event to a span
   */
  async addEvent(spanId: string, traceId: string, payload: CreateEventPayload) {
    return apiClient.post<SpanEvent, CreateEventPayload>(`/spans/${spanId}/events`, payload, { trace_id: traceId });
  },

  /**
   * Get events for a span
   */
  async getEvents(spanId: string, traceId: string) {
    return apiClient.get<SpanEvent[]>(`/spans/${spanId}/events`, { trace_id: traceId });
  },
};

