// =============================================================================
// Intercept Dashboard - Trace API
// =============================================================================

import { apiClient } from './client';
import type {
  Trace,
  CreateTracePayload,
  UpdateTracePayload,
  PaginatedResponse,
  TraceFilters,
} from '@/types';

export interface ListTracesParams extends TraceFilters {
  project_id?: string;
  limit?: number;
  offset?: number;
  sort_by?: 'start_time' | 'duration_ms' | 'total_cost' | 'total_tokens';
  sort_order?: 'asc' | 'desc';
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

export const tracesApi = {
  /**
   * List traces with optional filters
   */
  async list(params: ListTracesParams = {}) {
    const defaultRange = getDefaultDateRange();
    
    const queryParams: Record<string, string | number | boolean | undefined> = {
      project_id: params.project_id,
      limit: params.limit ?? 50,
      offset: params.offset ?? 0,
      sort_by: params.sort_by ?? 'start_time',
      sort_order: params.sort_order ?? 'desc',
      start_time: params.start_time ?? defaultRange.start_time,
      end_time: params.end_time ?? defaultRange.end_time,
    };

    if (params.status?.length) {
      queryParams.status = params.status.join(',');
    }
    if (params.models?.length) {
      queryParams.models = params.models.join(',');
    }
    if (params.tags?.length) {
      queryParams.tags = params.tags.join(',');
    }
    if (params.user_id) {
      queryParams.user_id = params.user_id;
    }
    if (params.session_id) {
      queryParams.session_id = params.session_id;
    }
    if (params.search) {
      queryParams.search = params.search;
    }

    return apiClient.get<PaginatedResponse<Trace>>('/traces', queryParams);
  },

  /**
   * Get a single trace by ID with full span tree
   */
  async get(traceId: string) {
    return apiClient.get<Trace>(`/traces/${traceId}`);
  },

  /**
   * Create a new trace
   */
  async create(payload: CreateTracePayload) {
    return apiClient.post<Trace, CreateTracePayload>('/traces', payload);
  },

  /**
   * Update a trace
   */
  async update(traceId: string, payload: UpdateTracePayload) {
    return apiClient.patch<Trace, UpdateTracePayload>(`/traces/${traceId}`, payload);
  },

  /**
   * Get trace DAG representation
   */
  async getGraph(traceId: string, format: 'json' | 'dot' | 'mermaid' = 'json') {
    return apiClient.get<unknown>(`/traces/${traceId}/graph`, { format });
  },

  /**
   * Get trace statistics
   */
  async getStats(traceId: string) {
    return apiClient.get<{
      span_count: number;
      llm_calls: number;
      tool_calls: number;
      total_tokens: number;
      total_cost: number;
      max_depth: number;
    }>(`/traces/${traceId}/stats`);
  },
};

