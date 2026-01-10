// =============================================================================
// Intercept Dashboard - Sessions API
// =============================================================================

import { apiClient } from './client';
import type { Session, Trace, PaginatedResponse } from '@/types';

export interface ListSessionsParams {
  project_id?: string;
  limit?: number;
  offset?: number;
  user_id?: string;
  status?: string;
  start_time?: string;
  end_time?: string;
  sort_by?: 'start_time' | 'last_activity' | 'turns' | 'total_cost';
  sort_order?: 'asc' | 'desc';
}

export interface CreateSessionPayload {
  name?: string;
  user_id?: string;
  metadata?: Record<string, unknown>;
}

export interface SessionMessage {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  timestamp: string;
  trace_id?: string;
  tokens?: number;
  tool_call?: {
    name: string;
    arguments: Record<string, unknown>;
    result?: unknown;
  };
}

function toQueryParams(params: ListSessionsParams): Record<string, string | number | undefined> {
  return {
    project_id: params.project_id,
    limit: params.limit ?? 50,
    offset: params.offset ?? 0,
    user_id: params.user_id,
    status: params.status,
    start_time: params.start_time,
    end_time: params.end_time,
    sort_by: params.sort_by ?? 'last_activity',
    sort_order: params.sort_order ?? 'desc',
  };
}

export const sessionsApi = {
  /**
   * List sessions with optional filters
   */
  async list(params: ListSessionsParams = {}) {
    return apiClient.get<PaginatedResponse<Session>>('/sessions', toQueryParams(params));
  },

  /**
   * Get a single session by ID
   */
  async get(sessionId: string) {
    return apiClient.get<Session>(`/sessions/${sessionId}`);
  },

  /**
   * Create a new session
   */
  async create(payload: CreateSessionPayload) {
    return apiClient.post<Session, CreateSessionPayload>('/sessions', payload);
  },

  /**
   * Get traces for a session
   */
  async getTraces(sessionId: string, params: { limit?: number; offset?: number } = {}) {
    return apiClient.get<PaginatedResponse<Trace>>(`/sessions/${sessionId}/traces`, {
      limit: params.limit ?? 50,
      offset: params.offset ?? 0,
    });
  },

  /**
   * Get conversation messages for a session
   */
  async getMessages(sessionId: string) {
    return apiClient.get<SessionMessage[]>(`/sessions/${sessionId}/messages`);
  },

  /**
   * Get session statistics
   */
  async getStats(sessionId: string) {
    return apiClient.get<{
      turns: number;
      total_tokens: number;
      total_cost: number;
      avg_response_time_ms: number;
      models_used: string[];
    }>(`/sessions/${sessionId}/stats`);
  },
};

