// =============================================================================
// Intercept Dashboard - Type Definitions
// =============================================================================

// Export Phase 2 types
export * from './prompt';

// Export Phase 3.5 MCP types
export * from './mcp';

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
export type SpanType = 'llm' | 'tool' | 'retrieval' | 'embedding' | 'reranking' | 'agent' | 'chain' | 'custom' | 'mcp' | 'mcp_tool' | 'mcp_resource' | 'mcp_prompt';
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
  // MCP-specific fields
  mcp_server_name?: string;
  mcp_server_version?: string;
  mcp_transport?: string;
  mcp_tool_name?: string;
  mcp_resource_uri?: string;
  mcp_resource_mime_type?: string;
  mcp_resource_size_bytes?: number;
  mcp_resource_cache_hit?: boolean;
  mcp_prompt_name?: string;
  mcp_error_code?: string;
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

// === Phase 3: Cost & Performance Types ===

// Cost Attribution
export interface CostByTag {
  tag_key: string;
  tag_value: string;
  total_cost: number;
  total_tokens: number;
  request_count: number;
  percentage: number;
}

export interface CostForecast {
  predicted_cost: number;
  confidence_interval: [number, number];
  trend: 'up' | 'down' | 'stable';
  seasonality_detected: boolean;
  days_ahead: number;
}

export interface CostAnomaly {
  timestamp: string;
  metric: 'cost' | 'latency' | 'throughput';
  expected_value: number;
  actual_value: number;
  deviation_percentage: number;
  severity: 'low' | 'medium' | 'high';
}

// Budget Management
export interface Budget {
  budget_id: string;
  project_id: string;
  name: string;
  scope_type: 'project' | 'tag' | 'team';
  scope_value: string;
  budget_amount: number;
  period: 'daily' | 'weekly' | 'monthly';
  alert_thresholds: number[]; // e.g., [0.5, 0.8, 1.0]
  alert_channels: string[];
  created_at: string;
  updated_at?: string;
  current_spend?: number;
  remaining?: number;
  percentage_used?: number;
}

export interface BudgetAlert {
  alert_id: string;
  budget_id: string;
  threshold: number;
  current_spend: number;
  budget_amount: number;
  triggered_at: string;
  status: 'pending' | 'sent' | 'acknowledged';
}

export interface CreateBudgetPayload {
  name: string;
  scope_type: 'project' | 'tag' | 'team';
  scope_value: string;
  budget_amount: number;
  period: 'daily' | 'weekly' | 'monthly';
  alert_thresholds: number[];
  alert_channels: string[];
}

// Performance Analytics
export interface PercentileMetrics {
  p50: number;
  p95: number;
  p99: number;
  avg: number;
  min: number;
  max: number;
}

export interface ThroughputMetrics {
  timestamp: string;
  rps: number;
  total_requests: number;
  concurrent_users: number;
}

export interface TokenEfficiency {
  prompt_id?: string;
  model: string;
  avg_input_tokens: number;
  avg_output_tokens: number;
  efficiency_ratio: number; // output / input
  waste_score: number;
  request_count: number;
}

export interface SlowRequest {
  trace_id: string;
  name: string;
  model: string;
  latency_ms: number;
  total_tokens: number;
  cost: number;
  status: TraceStatus;
  timestamp: string;
}

// Cache Analytics
export type CacheType = 'prompt' | 'embedding' | 'kv' | 'semantic';
export type CacheEventType = 'hit' | 'miss' | 'eviction' | 'invalidation';

export interface CacheMetrics {
  cache_type: CacheType;
  total_requests: number;
  cache_hits: number;
  cache_misses: number;
  hit_rate: number;
  cost_saved: number;
  latency_saved_ms: number;
}

export interface CacheROI {
  cache_type: CacheType;
  cost_saved: number;
  storage_cost: number;
  roi: number;
  recommendations?: string[];
}

export interface CacheEvent {
  event_id: string;
  timestamp: string;
  cache_type: CacheType;
  event_type: CacheEventType;
  cache_key: string;
  cost_saved?: number;
  latency_saved?: number;
}

// Rate Limit Monitoring
export type QuotaType = 'rpm' | 'tpm' | 'daily' | 'monthly';

export interface QuotaUsage {
  provider: string;
  model?: string;
  quota_type: QuotaType;
  usage: number;
  limit: number;
  percentage_used: number;
  time_to_exhaust_hours?: number;
}

export interface RateLimitIncident {
  incident_id: string;
  provider: string;
  model: string;
  timestamp: string;
  quota_type: QuotaType;
  retry_count: number;
  retry_success: boolean;
  resolved_at?: string;
}

// Model Pricing
export interface ModelPricing {
  model: string;
  provider: string;
  input_cost_per_million: number;
  output_cost_per_million: number;
  effective_from: string;
  tier_rules?: TierRule[];
  batch_discount?: number;
}

export interface TierRule {
  min_tokens: number;
  max_tokens: number | null;
  discount_percentage: number;
}

