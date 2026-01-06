// =============================================================================
// Intercept Dashboard - Type Definitions
// =============================================================================

// Export Phase 2 types
export * from './prompt';

// === Trace Types ===
export type TraceStatus = 'pending' | 'running' | 'success' | 'error' | 'timeout';

export interface Trace {
  trace_id: string;
  project_id: string;
  name: string;
  status: TraceStatus;
  start_time: string;
  end_time?: string;
  duration_ms?: number;
  total_tokens?: number;
  total_cost?: number;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  tags?: string[];
  user_id?: string;
  session_id?: string;
  spans?: Span[];
}

export interface CreateTracePayload {
  name: string;
  input?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  tags?: string[];
  user_id?: string;
  session_id?: string;
}

export interface UpdateTracePayload {
  status?: TraceStatus;
  end_time?: string;
  output?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  tags?: string[];
}

// === Span Types ===
export type SpanType = 'llm' | 'tool' | 'retrieval' | 'embedding' | 'reranking' | 'agent' | 'chain' | 'custom';
export type SpanStatus = 'pending' | 'running' | 'success' | 'error';

export interface Span {
  span_id: string;
  trace_id: string;
  parent_span_id?: string;
  name: string;
  type: SpanType;
  status: SpanStatus;
  start_time: string;
  end_time?: string;
  duration_ms?: number;
  level: number;
  model?: string;
  provider?: string;
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  cost?: number;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  children?: Span[];
}

export interface CreateSpanPayload {
  name: string;
  type: SpanType;
  parent_span_id?: string;
  input?: Record<string, unknown>;
  model?: string;
  provider?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateSpanPayload {
  status?: SpanStatus;
  end_time?: string;
  output?: Record<string, unknown>;
  prompt_tokens?: number;
  completion_tokens?: number;
  cost?: number;
  metadata?: Record<string, unknown>;
}

// === Span Event Types ===
export type EventLevel = 'debug' | 'info' | 'warning' | 'error';

export interface SpanEvent {
  id: string;
  span_id: string;
  trace_id: string;
  name: string;
  level: EventLevel;
  message?: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

// === Session Types ===
export type SessionStatus = 'active' | 'completed' | 'expired';

export interface Session {
  session_id: string;
  project_id: string;
  user_id?: string | null;
  name?: string | null;
  started_at: string;
  last_activity_at: string;
  trace_count: number;
  total_tokens: number;
  total_cost: number;
  context_tokens?: number;
  metadata?: Record<string, unknown>;
  created_at?: string;
}

export interface CreateSessionPayload {
  name?: string;
  user_id?: string;
  metadata?: Record<string, unknown>;
}

// === Analytics Types ===
export interface CostSummary {
  total_cost: number;
  total_tokens: number;
  prompt_tokens?: number;
  completion_tokens?: number;
  llm_span_count?: number;
  unique_models?: number;
  avg_cost_per_trace?: number;
}

export interface DailyCost {
  date: string;
  total_cost: number;
  total_tokens: number;
  trace_count: number;
  breakdown_by_model: Record<string, number>;
}

export interface ModelUsage {
  model: string;
  provider: string;
  total_tokens: number;
  total_cost: number;
  total_spans?: number;
  avg_tokens_per_span?: number;
  avg_cost_per_span?: number;
  avg_latency_ms?: number;
  error_count?: number;
  error_rate?: number;
}

export interface LatencyStats {
  p50: number;
  p90: number;
  p95: number;
  p99: number;
  avg: number;
  min: number;
  max: number;
}

export interface TokenUsage {
  timestamp: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

// === API Response Types ===
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    has_more: boolean;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// === Filter Types ===
export interface TraceFilters {
  status?: TraceStatus[];
  models?: string[];
  tags?: string[];
  user_id?: string;
  session_id?: string;
  start_time?: string;
  end_time?: string;
  min_duration?: number;
  max_duration?: number;
  min_cost?: number;
  max_cost?: number;
  search?: string;
}

// === WebSocket Event Types ===
export type EventType =
  | 'trace.created'
  | 'trace.updated'
  | 'trace.completed'
  | 'span.created'
  | 'span.updated'
  | 'span.completed'
  | 'event.logged';

export interface EventMessage<T = unknown> {
  id: string;
  type: EventType;
  timestamp: string;
  projectId: string;
  data: T;
}

// === UI State Types ===
export interface TimeRange {
  label: string;
  value: string;
  startTime: () => Date;
  endTime: () => Date;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  version?: string;
  uptime?: number;
}

// === Dashboard Metrics ===
export interface DashboardMetrics {
  totalTraces: number;
  totalTokens: number;
  totalCost: number;
  errorRate: number;
  avgLatency: number;
  tracesChange?: number;
  tokensChange?: number;
  costChange?: number;
  errorRateChange?: number;
}

