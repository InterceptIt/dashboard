// =============================================================================
// Intercept Dashboard - MCP Type Definitions
// Phase 3.5: Model Context Protocol Visualization
// =============================================================================

/**
 * MCP Span Types
 */
export type MCPSpanType = 'mcp' | 'mcp_tool' | 'mcp_resource' | 'mcp_prompt';

/**
 * MCP Transport Types
 */
export type MCPTransport = 'stdio' | 'sse' | 'websocket';

/**
 * MCP Overview Response (from /api/v1/analytics/mcp/overview)
 */
export interface MCPOverview {
  period: {
    start: string;
    end: string;
  };
  summary: {
    total_servers: number;
    active_servers: number;
    total_tools: number;
    total_resources: number;
    total_prompts: number;
  };
  operations: {
    total: number;
    by_type: {
      mcp: number;
      mcp_tool: number;
      mcp_resource: number;
      mcp_prompt: number;
    };
  };
  health: {
    overall_success_rate: number;
    avg_latency_ms: number;
    total_errors: number;
  };
  costs: {
    total: number;
    by_type: {
      mcp_tool: number;
      mcp_resource: number;
      mcp_prompt: number;
    };
  };
}

/**
 * MCP Server Info (from /api/v1/mcp/servers)
 */
export interface MCPServer {
  server_name: string;
  version: string | null;
  transport: MCPTransport | null;
  operation_count: number;
  success_rate: number;
  avg_latency_ms: number;
  total_cost: number;
  last_seen: string;
}

/**
 * MCP Tool Analytics (from /api/v1/analytics/mcp/tools)
 */
export interface MCPTool {
  tool_name: string;
  server_name: string;
  invocation_count: number;
  success_rate: number;
  avg_latency_ms: number;
  total_cost: number;
}

/**
 * MCP Tool Detail (from /api/v1/analytics/mcp/tools/:tool_name)
 */
export interface MCPToolDetail {
  tool_name: string;
  server_name: string;
  period: {
    start: string;
    end: string;
  };
  metrics: {
    total_invocations: number;
    success_count: number;
    error_count: number;
    success_rate: number;
    total_cost: number;
    total_tokens: number;
    latency: {
      p50: number;
      p95: number;
      p99: number;
      avg: number;
    };
  };
  daily_trend: MCPDailyTrend[];
  top_errors: MCPErrorSummary[];
}

/**
 * MCP Daily Trend Data
 */
export interface MCPDailyTrend {
  date: string;
  invocations: number;
  errors: number;
  cost: number;
}

/**
 * MCP Error Summary
 */
export interface MCPErrorSummary {
  code: string;
  count: number;
  percentage: number;
}

/**
 * MCP Resource Analytics (from /api/v1/analytics/mcp/resources)
 */
export interface MCPResource {
  resource_uri: string;
  server_name: string;
  access_count: number;
  cache_hit_rate: number;
  total_bytes: number;
  avg_latency_ms: number;
}

/**
 * MCP Prompt Analytics (from /api/v1/analytics/mcp/prompts)
 */
export interface MCPPrompt {
  prompt_name: string;
  server_name: string;
  usage_count: number;
  success_rate: number;
  avg_latency_ms: number;
}

/**
 * MCP Error Analytics (from /api/v1/analytics/mcp/errors)
 */
export interface MCPError {
  server_name: string;
  tool_name: string | null;
  error_code: string;
  error_message: string;
  count: number;
  first_occurrence: string;
  last_occurrence: string;
}

/**
 * MCP Server Tool (from /api/v1/mcp/servers/:server_name/tools)
 */
export interface MCPServerTool {
  tool_name: string;
  invocation_count: number;
  success_rate: number;
  avg_latency_ms: number;
  total_cost: number;
}

/**
 * MCP Server Resource (from /api/v1/mcp/servers/:server_name/resources)
 */
export interface MCPServerResource {
  resource_uri: string;
  access_count: number;
  cache_hit_rate: number;
  total_bytes: number;
  avg_latency_ms: number;
}

/**
 * MCP Server Prompt (from /api/v1/mcp/servers/:server_name/prompts)
 */
export interface MCPServerPrompt {
  prompt_name: string;
  usage_count: number;
  success_rate: number;
  avg_latency_ms: number;
}

// === API Response Types ===

export interface MCPServersResponse {
  servers: MCPServer[];
}

export interface MCPToolsResponse {
  tools: MCPTool[];
}

export interface MCPResourcesResponse {
  resources: MCPResource[];
}

export interface MCPPromptsResponse {
  prompts: MCPPrompt[];
}

export interface MCPErrorsResponse {
  errors: MCPError[];
}

export interface MCPServerToolsResponse {
  tools: MCPServerTool[];
}

export interface MCPServerResourcesResponse {
  resources: MCPServerResource[];
}

export interface MCPServerPromptsResponse {
  prompts: MCPServerPrompt[];
}

// === Query Parameter Types ===

export interface MCPDateRangeParams {
  project_id?: string;
  start_time?: string;
  end_time?: string;
}

export interface MCPToolsParams extends MCPDateRangeParams {
  limit?: number;
}

export interface MCPToolDetailParams extends MCPDateRangeParams {
  server_name?: string;
}

export interface MCPErrorsParams extends MCPDateRangeParams {
  server_name?: string;
}
