# Intercept Dashboard — Frontend Architecture Plan
## Phase 3.5: MCP (Model Context Protocol) Visualization UI

**Timeline:** 4 weeks  
**Team Size:** 1-2 Frontend Engineers  
**Design Philosophy:** Premium, Protocol-Aware, Developer-First  
**Version:** 1.0  
**Last Updated:** January 2026  
**Prerequisite:** Phase 1 Complete (Tracing), Phase 2 Complete (Prompt Management), Phase 3 Complete (Cost & Performance)

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Visual Design System Extensions](#2-visual-design-system-extensions)
3. [Application Architecture](#3-application-architecture)
4. [Page & Component Specifications](#4-page--component-specifications)
5. [Data Visualization Strategy](#5-data-visualization-strategy)
6. [Real-Time & Streaming](#6-real-time--streaming)
7. [Sprint Breakdown](#7-sprint-breakdown)
8. [Component Library Extensions](#8-component-library-extensions)

---

## 1. Executive Summary

### 1.1 Vision

Phase 3.5 extends the Intercept Dashboard to visualize MCP (Model Context Protocol) operations. This phase adds dedicated UI for monitoring MCP servers, tools, resources, and prompts with integrated analytics that complement existing tracing and cost tracking features.

### 1.2 Core Objectives

| Objective | Description |
|-----------|-------------|
| **MCP Overview Dashboard** | Unified view of all MCP operations, servers, and health |
| **Server Monitoring** | Track MCP server connections, status, and capabilities |
| **Tool Analytics** | Visualize tool invocations, success rates, and latency |
| **Resource Tracking** | Monitor resource access patterns and cache efficiency |
| **Prompt Usage** | Track MCP prompt retrieval and usage patterns |
| **Error Analysis** | Dedicated error tracking for MCP operations |

### 1.3 Design Principles

1. **Protocol-Aware** — UI reflects MCP protocol structure (tools, resources, prompts)
2. **Integration First** — MCP data integrates with existing traces, costs, and latency views
3. **Server-Centric** — MCP servers are the primary organizational unit
4. **Actionable Insights** — Every metric leads to optimization opportunities

### 1.4 Scope

**In Scope:**
- MCP Overview dashboard page
- MCP Server list and detail views
- Tool analytics and detail pages
- Resource access analytics
- Prompt usage analytics
- MCP error tracking
- Integration with existing trace detail view

**Out of Scope:**
- MCP server configuration/management
- Real-time MCP server health checks (future phase)
- MCP protocol debugging tools (future phase)

---

## 2. Visual Design System Extensions

### 2.1 MCP-Specific Color Tokens

#### MCP Operation Types

| Token | Hex | Usage |
|-------|-----|-------|
| `--mcp-server` | `#6366F1` | MCP server operations (indigo) |
| `--mcp-tool` | `#8B5CF6` | Tool invocations (violet) |
| `--mcp-resource` | `#06B6D4` | Resource access (cyan) |
| `--mcp-prompt` | `#F59E0B` | Prompt retrieval (amber) |

#### MCP Status Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--mcp-active` | `#059669` | Active/healthy server |
| `--mcp-inactive` | `#6B7280` | Inactive server |
| `--mcp-error` | `#DC2626` | Error state |
| `--mcp-warning` | `#D97706` | Warning/degraded |

#### Transport Type Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--transport-stdio` | `#3B82F6` | stdio transport |
| `--transport-sse` | `#10B981` | SSE transport |
| `--transport-websocket` | `#8B5CF6` | WebSocket transport |

### 2.2 MCP Icons

```
MCP Server:     ⬡ (hexagon)
MCP Tool:       ⚙ (gear)
MCP Resource:   📄 (document)
MCP Prompt:     💬 (speech bubble)
Transport:      ⇄ (bidirectional arrow)
```

### 2.3 MCP Badge Patterns

```
┌─────────────────────────────────────┐
│  ⬡ api-server  ● active  stdio     │  ← Server badge with status
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  ⚙ search  156 calls  98.5%        │  ← Tool badge with stats
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  📄 file://docs  42% cache hit     │  ← Re

### 2.2 MCP Icons

```
MCP Server:     ⬡ (hexagon)
MCP Tool:       ⚙ (gear)
MCP Resource:   📄 (document)
MCP Prompt:     💬 (speech bubble)
Transport:      ⇄ (bidirectional arrow)
```

### 2.3 MCP Badge Patterns

```
┌─────────────────────────────────────┐
│  ⬡ api-server  ● active  stdio     │  ← Server badge with status
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  ⚙ search  156 calls  98.5%        │  ← Tool badge with stats
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  📄 file://docs  42% cache hit     │  ← Resource badge with cache
└─────────────────────────────────────┘
```

---

## 3. Application Architecture

### 3.1 Route Structure

```
/mcp
  /overview              # MCP dashboard homepage
  /servers               # MCP servers list
  /servers/:serverName   # Server detail with tools/resources/prompts
  /tools                 # All tools analytics
  /tools/:toolName       # Specific tool detail
  /resources             # Resource access analytics
  /prompts               # Prompt usage analytics
  /errors                # MCP error analytics
```

### 3.2 Directory Structure (Phase 3.5 Additions)

```
dashboard/
├── src/
│   ├── app/
│   │   ├── (dashboard)/
│   │   │   ├── mcp/
│   │   │   │   ├── page.tsx                    # MCP overview dashboard
│   │   │   │   ├── servers/
│   │   │   │   │   ├── page.tsx                # Servers list
│   │   │   │   │   └── [serverName]/
│   │   │   │   │       └── page.tsx            # Server detail
│   │   │   │   ├── tools/
│   │   │   │   │   ├── page.tsx                # Tools analytics
│   │   │   │   │   └── [toolName]/
│   │   │   │   │       └── page.tsx            # Tool detail
│   │   │   │   ├── resources/
│   │   │   │   │   └── page.tsx                # Resources analytics
│   │   │   │   ├── prompts/
│   │   │   │   │   └── page.tsx                # Prompts analytics
│   │   │   │   └── errors/
│   │   │   │       └── page.tsx                # Error analytics
│   │
│   ├── components/
│   │   ├── mcp/
│   │   │   ├── MCPOverview/
│   │   │   │   ├── MCPOverview.tsx
│   │   │   │   ├── MCPSummaryCards.tsx
│   │   │   │   ├── MCPOperationsChart.tsx
│   │   │   │   └── MCPHealthIndicator.tsx
│   │   │   │
│   │   │   ├── MCPServers/
│   │   │   │   ├── ServerList.tsx
│   │   │   │   ├── ServerCard.tsx
│   │   │   │   ├── ServerDetail.tsx
│   │   │   │   └── ServerStatusBadge.tsx
│   │   │   │
│   │   │   ├── MCPTools/
│   │   │   │   ├── ToolList.tsx
│   │   │   │   ├── ToolCard.tsx
│   │   │   │   ├── ToolDetail.tsx
│   │   │   │   ├── ToolTrendChart.tsx
│   │   │   │   └── ToolErrorsTable.tsx
│   │   │   │
│   │   │   ├── MCPResources/
│   │   │   │   ├── ResourceList.tsx
│   │   │   │   ├── ResourceCard.tsx
│   │   │   │   └── CacheHitRateChart.tsx
│   │   │   │
│   │   │   ├── MCPPrompts/
│   │   │   │   ├── PromptList.tsx
│   │   │   │   └── PromptUsageChart.tsx
│   │   │   │
│   │   │   ├── MCPErrors/
│   │   │   │   ├── ErrorList.tsx
│   │   │   │   ├── ErrorCard.tsx
│   │   │   │   └── ErrorTrendChart.tsx
│   │   │   │
│   │   │   └── MCPSpanDetail/
│   │   │       ├── MCPSpanDetail.tsx
│   │   │       ├── ToolInvocationDetail.tsx
│   │   │       ├── ResourceAccessDetail.tsx
│   │   │       └── PromptRetrievalDetail.tsx
│   │
│   ├── lib/
│   │   ├── api/
│   │   │   └── mcp.ts                          # MCP API client
│   │   │
│   │   └── hooks/
│   │       ├── useMCPOverview.ts
│   │       ├── useMCPServers.ts
│   │       ├── useMCPTools.ts
│   │       ├── useMCPResources.ts
│   │       ├── useMCPPrompts.ts
│   │       └── useMCPErrors.ts
│   │
│   └── types/
│       └── mcp.ts                              # MCP type definitions
```

### 3.3 Type Definitions

```typescript
// types/mcp.ts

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
  transport: 'stdio' | 'sse' | 'websocket' | null;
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
  daily_trend: Array<{
    date: string;
    invocations: number;
    errors: number;
    cost: number;
  }>;
  top_errors: Array<{
    code: string;
    count: number;
    percentage: number;
  }>;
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
 * MCP Span Types
 */
export type MCPSpanType = 'mcp' | 'mcp_tool' | 'mcp_resource' | 'mcp_prompt';
```

### 3.4 API Client

```typescript
// lib/api/mcp.ts

import { apiClient } from './client';
import type {
  MCPOverview,
  MCPServer,
  MCPTool,
  MCPToolDetail,
  MCPResource,
  MCPPrompt,
  MCPError,
} from '@/types/mcp';

interface DateRangeParams {
  start_time?: string;
  end_time?: string;
}

/**
 * Get MCP overview analytics
 */
export async function getMCPOverview(params?: DateRangeParams): Promise<MCPOverview> {
  return apiClient.get('/analytics/mcp/overview', { params });
}

/**
 * Get MCP servers list
 */
export async function getMCPServers(params?: DateRangeParams): Promise<{ servers: MCPServer[] }> {
  return apiClient.get('/mcp/servers', { params });
}

/**
 * Get MCP tools list
 */
export async function getMCPTools(params?: DateRangeParams & { limit?: number }): Promise<{ tools: MCPTool[] }> {
  return apiClient.get('/analytics/mcp/tools', { params });
}

/**
 * Get specific tool analytics
 */
export async function getMCPToolDetail(
  toolName: string,
  params?: DateRangeParams & { server_name?: string }
): Promise<MCPToolDetail> {
  return apiClient.get(`/analytics/mcp/tools/${encodeURIComponent(toolName)}`, { params });
}

/**
 * Get MCP resources analytics
 */
export async function getMCPResources(params?: DateRangeParams & { limit?: number }): Promise<{ resources: MCPResource[] }> {
  return apiClient.get('/analytics/mcp/resources', { params });
}

/**
 * Get MCP prompts analytics
 */
export async function getMCPPrompts(params?: DateRangeParams & { limit?: number }): Promise<{ prompts: MCPPrompt[] }> {
  return apiClient.get('/analytics/mcp/prompts', { params });
}

/**
 * Get MCP errors analytics
 */
export async function getMCPErrors(params?: DateRangeParams & { server_name?: string }): Promise<{ errors: MCPError[] }> {
  return apiClient.get('/analytics/mcp/errors', { params });
}

/**
 * Get tools for a specific server
 */
export async function getServerTools(
  serverName: string,
  params?: DateRangeParams
): Promise<{ tools: MCPTool[] }> {
  return apiClient.get(`/mcp/servers/${encodeURIComponent(serverName)}/tools`, { params });
}

/**
 * Get resources for a specific server
 */
export async function getServerResources(
  serverName: string,
  params?: DateRangeParams
): Promise<{ resources: MCPResource[] }> {
  return apiClient.get(`/mcp/servers/${encodeURIComponent(serverName)}/resources`, { params });
}

/**
 * Get prompts for a specific server
 */
export async function getServerPrompts(
  serverName: string,
  params?: DateRangeParams
): Promise<{ prompts: MCPPrompt[] }> {
  return apiClient.get(`/mcp/servers/${encodeURIComponent(serverName)}/prompts`, { params });
}
```

---

## 4. Page & Component Specifications

### 4.1 MCP Overview Page (`/mcp/overview`)

#### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  MCP Overview                     [ Last 7 days ▾ ] [Refresh]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Servers      │  │ Operations   │  │ Success Rate │          │
│  │              │  │              │  │              │          │
│  │   7 / 8      │  │   125,420    │  │    97.2%     │          │
│  │   active     │  │   ▲ 15%      │  │   ▲ 2.1%    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Avg Latency  │  │ Total Cost   │  │ Errors       │          │
│  │              │  │              │  │              │          │
│  │    52ms      │  │   $245.50    │  │    3,750     │          │
│  │   ▼ -8%      │  │   ▲ 12%      │  │   ▼ -15%    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Operations by Type (Daily)                                 │ │
│  │  [Stacked area chart: mcp_tool, mcp_resource, mcp_prompt]  │ │
│  │                                                              │ │
│  │  ████████████████████████████████████████████████████████  │ │
│  │  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │ │
│  │  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │ │
│  │                                                              │ │
│  │  ⚙ Tools ▬  📄 Resources ▬  💬 Prompts ▬                   │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────┐  ┌─────────────────────┐   │
│  │  Top MCP Servers               │  │  Cost by Type       │   │
│  │  ─────────────────             │  │  ──────────────     │   │
│  │  1. api-server     45,200 ops  │  │  [Donut chart]      │   │
│  │  2. file-server    32,100 ops  │  │                     │   │
│  │  3. db-server      28,400 ops  │  │  Tools:    73%      │   │
│  │                                │  │  Resources: 18%     │   │
│  │  [View All Servers →]          │  │  Prompts:   9%      │   │
│  └────────────────────────────────┘  └─────────────────────┘   │
│                                                                  │
│  ┌────────────────────────────────┐  ┌─────────────────────┐   │
│  │  Top Tools                     │  │  Recent Errors      │   │
│  │  ──────────                    │  │  ──────────────     │   │
│  │  1. search        15,420 calls │  │  TIMEOUT     180    │   │
│  │  2. get_file      12,300 calls │  │  RATE_LIMIT   95    │   │
│  │  3. query_db       8,900 calls │  │  NOT_FOUND    42    │   │
│  │                                │  │                     │   │
│  │  [View All Tools →]            │  │  [View All →]       │   │
│  └────────────────────────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

#### Key Features

- **Summary Cards** — Key metrics with trend indicators
- **Operations Chart** — Stacked area chart by operation type
- **Top Servers** — Quick access to most active servers
- **Top Tools** — Most invoked tools with success rates
- **Cost Breakdown** — Donut chart by operation type
- **Recent Errors** — Quick error overview

#### API Integrations

| Endpoint | Data | Refresh |
|----------|------|---------|
| `GET /analytics/mcp/overview` | Summary metrics | 30s |
| `GET /mcp/servers` | Server list | 30s |
| `GET /analytics/mcp/tools?limit=5` | Top tools | 30s |
| `GET /analytics/mcp/errors` | Recent errors | 30s |

### 4.2 MCP Servers Page (`/mcp/servers`)

#### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  MCP Servers                      [ Last 7 days ▾ ] [Refresh]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  🔍 Search servers...              [ All Status ▾ ]       │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  SERVER          TRANSPORT  OPS      SUCCESS  LATENCY COST│  │
│  │  ─────────────────────────────────────────────────────────│  │
│  │                                                            │  │
│  │  ⬡ api-server    stdio     45,200   98.5%    45ms   $180 │  │
│  │    ● active · v1.2.0 · Last seen: 2 min ago               │  │
│  │                                                            │  │
│  │  ⬡ file-server   sse       32,100   97.2%    62ms    $45 │  │
│  │    ● active · v2.0.1 · Last seen: 5 min ago               │  │
│  │                                                            │  │
│  │  ⬡ db-server     websocket 28,400   99.1%    38ms    $20 │  │
│  │    ● active · v1.0.0 · Last seen: 1 min ago               │  │
│  │                                                            │  │
│  │  ⬡ legacy-api    stdio      8,200   85.4%   125ms     $5 │  │
│  │    ○ inactive · v0.9.0 · Last seen: 2 hours ago           │  │
│  │                                                            │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Showing 8 servers                                               │
└─────────────────────────────────────────────────────────────────┘
```

#### Key Features

- **Server List** — All MCP servers with key metrics
- **Status Indicators** — Active/inactive visual status
- **Transport Badge** — stdio, SSE, WebSocket
- **Quick Metrics** — Operations, success rate, latency, cost
- **Search & Filter** — Filter by name, status, transport

### 4.3 Server Detail Page (`/mcp/servers/:serverName`)

#### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  ← MCP Servers / api-server                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  ⬡ api-server                                              │  │
│  │  ● active · v1.2.0 · stdio                                 │  │
│  │  Last seen: 2 minutes ago                                  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Operations   │  │ Success Rate │  │ Avg Latency  │          │
│  │   45,200     │  │    98.5%     │  │     45ms     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ [ Tools (12) ]  [ Resources (8) ]  [ Prompts (3) ]        │  │
│  │   ═══════════                                              │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  TOOLS                                                     │  │
│  │  ─────                                                     │  │
│  │                                                            │  │
│  │  ⚙ search           15,420 calls   98.2%   52ms    $85   │  │
│  │  ⚙ get_user          8,200 calls   99.5%   28ms    $42   │  │
│  │  ⚙ update_record     5,100 calls   97.8%   65ms    $28   │  │
│  │  ⚙ delete_item       2,400 calls   99.1%   35ms    $12   │  │
│  │                                                            │  │
│  │  [View All Tools →]                                        │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

#### Key Features

- **Server Header** — Name, status, version, transport
- **Summary Metrics** — Operations, success rate, latency
- **Tabbed Content** — Tools, Resources, Prompts tabs
- **Tool List** — Tools provided by this server
- **Resource List** — Resources available from this server
- **Prompt List** — Prompts available from this server

### 4.4 Tool Detail Page (`/mcp/tools/:toolName`)

#### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  ← MCP Tools / search                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  ⚙ search                                                  │  │
│  │  Server: api-server · 15,420 invocations                   │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Invocations  │  │ Success Rate │  │ Total Cost   │          │
│  │   15,420     │  │    98.2%     │  │    $85.50    │          │
│  │   ▲ 12%      │  │   ▲ 1.5%     │  │   ▲ 8%       │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ p50 Latency  │  │ p95 Latency  │  │ p99 Latency  │          │
│  │     23ms     │  │     89ms     │  │    245ms     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Invocations Over Time (Daily)                              │ │
│  │  [Line chart with invocations and errors]                   │ │
│  │                                                              │ │
│  │  ────────────────────────────────────────────────────────  │ │
│  │  ▬ Invocations  ▬ Errors                                    │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────┐  ┌─────────────────────┐   │
│  │  Top Errors                    │  │  Recent Traces      │   │
│  │  ──────────                    │  │  ──────────────     │   │
│  │  TIMEOUT        180   56%      │  │  trace-4521  1.2s   │   │
│  │  RATE_LIMIT      95   30%      │  │  trace-4518  0.8s   │   │
│  │  INVALID_ARG     45   14%      │  │  trace-4505  0.5s   │   │
│  │                                │  │                     │   │
│  │                                │  │  [View All →]       │   │
│  └────────────────────────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

#### Key Features

- **Tool Header** — Name, server, total invocations
- **Metrics Cards** — Invocations, success rate, cost, latency percentiles
- **Trend Chart** — Daily invocations with error overlay
- **Top Errors** — Most common error codes with percentages
- **Recent Traces** — Link to traces containing this tool

### 4.5 MCP Span Detail (Integration with Trace View)

When viewing a trace that contains MCP spans, the span detail panel shows MCP-specific information:

```
┌─────────────────────────────────────────────────────────────────┐
│  MCP Tool: search                                    52ms       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Server:     api-server                                         │
│  Transport:  stdio                                              │
│  Operation:  tools/call                                         │
│  Status:     ● success                                          │
│                                                                  │
│  ─────────────────────────────────────────────────────────────  │
│                                                                  │
│  ARGUMENTS                                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ {                                                        │   │
│  │   "query": "user authentication",                        │   │
│  │   "limit": 10,                                           │   │
│  │   "filters": { "type": "docs" }                          │   │
│  │ }                                                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  RESULT                                                          │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ {                                                        │   │
│  │   "results": [...],                                      │   │
│  │   "total": 42                                            │   │
│  │ }                                                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. Data Visualization Strategy

### 5.1 Chart Types & Use Cases

| Chart Type | Use Case | Library |
|------------|----------|---------|
| **Stacked Area** | Operations by type over time | ECharts |
| **Line Chart** | Tool invocations trend | ECharts |
| **Donut Chart** | Cost breakdown by type | Recharts |
| **Bar Chart** | Server comparison | Recharts |
| **Sparkline** | Inline trends in tables | Visx |
| **Progress Bar** | Success rate, cache hit rate | Custom |

### 5.2 Number Formatting

```typescript
// MCP-specific formatters

const formatOperations = (count: number) => {
  if (count < 1000) return count.toString();
  if (count < 1000000) return `${(count / 1000).toFixed(1)}K`;
  return `${(count / 1000000).toFixed(1)}M`;
};

const formatSuccessRate = (rate: number) => {
  return `${(rate * 100).toFixed(1)}%`;
};

const formatLatency = (ms: number) => {
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
};
```

---

## 6. Real-Time & Streaming

### 6.1 Polling Strategy

| Metric | Refresh Rate | Rationale |
|--------|--------------|-----------|
| MCP Overview | 30s | Balance freshness & load |
| Server List | 30s | Server status changes infrequently |
| Tool Analytics | 30s | Moderate update frequency |
| Error Analytics | 30s | Important for alerting |
| Tool Detail | 10s | When viewing specific tool |

### 6.2 React Query Configuration

```typescript
// hooks/useMCPOverview.ts

import { useQuery } from '@tanstack/react-query';
import { getMCPOverview } from '@/lib/api/mcp';

export function useMCPOverview(startTime?: string, endTime?: string) {
  return useQuery({
    queryKey: ['mcp', 'overview', startTime, endTime],
    queryFn: () => getMCPOverview({ start_time: startTime, end_time: endTime }),
    refetchInterval: 30000, // 30 seconds
    staleTime: 15000, // 15 seconds
  });
}
```

---

## 7. Sprint Breakdown

### Sprint 1: Foundation (Week 1)

- [x] Create MCP type definitions (`types/mcp.ts`)
- [x] Implement MCP API client (`lib/api/mcp.ts`)
- [x] Create React Query hooks for MCP data
- [x] Add MCP color tokens to design system
- [x] Create MCP icon components
- [x] Set up MCP route structure

### Sprint 2: Overview & Servers (Week 2)

- [x] Implement MCP Overview page
- [x] Create MCPSummaryCards component
- [x] Create MCPOperationsChart (stacked area)
- [x] Implement MCP Servers list page
- [x] Create ServerCard component
- [x] Create ServerStatusBadge component

### Sprint 3: Server Detail & Tools (Week 3)

- [x] Implement Server Detail page
- [x] Create tabbed content (Tools/Resources/Prompts)
- [x] Implement MCP Tools list page
- [x] Create ToolCard component
- [x] Implement Tool Detail page
- [x] Create ToolTrendChart component
- [x] Create ToolErrorsTable component

### Sprint 4: Resources, Prompts & Integration (Week 4)

- [x] Implement MCP Resources page
- [x] Create ResourceCard component
- [x] Create CacheHitRateChart component
- [x] Implement MCP Prompts page
- [x] Implement MCP Errors page
- [x] Integrate MCP span detail into trace view
- [x] Add MCP navigation to sidebar
- [x] Design system alignment (CSS tokens updated)
- [x] MCP seed data script created
- [x] MCP API test script created

---

## 8. Component Library Extensions

### 8.1 New Components

| Component | Description |
|-----------|-------------|
| `MCPServerBadge` | Server name with status indicator |
| `MCPToolBadge` | Tool name with invocation count |
| `MCPResourceBadge` | Resource URI with cache hit rate |
| `MCPTransportBadge` | Transport type (stdio/sse/websocket) |
| `MCPOperationTypeIcon` | Icon for mcp/mcp_tool/mcp_resource/mcp_prompt |
| `MCPSuccessRateBar` | Progress bar showing success rate |
| `MCPLatencyIndicator` | Latency with color coding |

### 8.2 Component Examples

```tsx
// MCPServerBadge
<MCPServerBadge 
  name="api-server" 
  status="active" 
  transport="stdio" 
/>

// MCPToolBadge
<MCPToolBadge 
  name="search" 
  invocations={15420} 
  successRate={0.982} 
/>

// MCPSuccessRateBar
<MCPSuccessRateBar 
  rate={0.982} 
  showLabel 
/>

// MCPLatencyIndicator
<MCPLatencyIndicator 
  p50={23} 
  p95={89} 
  p99={245} 
/>
```

---

## 9. Navigation Integration

### 9.1 Sidebar Addition

Add MCP section to the dashboard sidebar:

```
┌──────────────────┐
│  APM             │
├──────────────────┤
│  Traces          │
│  Prompts         │
│  Cost            │
│  Performance     │
├──────────────────┤
│  MCP             │  ← New section
│    Overview      │
│    Servers       │
│    Tools         │
│    Resources     │
│    Errors        │
├──────────────────┤
│  Settings        │
└──────────────────┘
```

### 9.2 Cross-Linking

- Trace detail → MCP span detail (when span is MCP type)
- MCP tool detail → Related traces
- MCP server detail → Cost breakdown for server
- MCP errors → Related traces with errors

---

## 10. Success Criteria

| Metric | Target |
|--------|--------|
| Page Load Time | < 1s for overview |
| Data Freshness | < 30s for all metrics |
| Chart Interactivity | 60fps animations |
| Mobile Responsive | Usable on tablet |
| Accessibility | WCAG 2.1 AA compliant |
