# Intercept Dashboard — Frontend Architecture Plan
## Phase 3: Cost & Performance Optimization UI

**Timeline:** 10 weeks (aligned with backend)  
**Team Size:** 2 Frontend Engineers + 1 Full-stack  
**Design Philosophy:** Premium, Data-Driven, Finance-Grade  
**Version:** 1.0  
**Prerequisite:** Phase 1 Complete (Tracing), Phase 2 Complete (Prompt Management)

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Visual Design System Extensions](#2-visual-design-system-extensions)
3. [Technology Stack Additions](#3-technology-stack-additions)
4. [Application Architecture](#4-application-architecture)
5. [Page & Component Specifications](#5-page--component-specifications)
6. [Data Visualization Strategy](#6-data-visualization-strategy)
7. [Real-Time & Streaming](#7-real-time--streaming)
8. [Performance Optimization](#8-performance-optimization)
9. [Sprint Breakdown](#9-sprint-breakdown)
10. [Component Library Extensions](#10-component-library-extensions)

---

## 1. Design Philosophy

### 1.1 Core Principles (Extended from Phase 1 & 2)

| Principle | Description |
|-----------|-------------|
| **Financial Precision** | Cost data displayed to the penny, updates in real-time |
| **Predictive Insights** | Forecast trends before they become problems |
| **Actionable Metrics** | Every chart leads to optimization action |
| **Multi-Dimensional Analysis** | Slice costs by team, feature, customer, time |
| **Performance-First** | Sub-second dashboard loads, smooth 60fps interactions |

### 1.2 Design Inspiration

Drawing from Datadog APM + Stripe Billing + Grafana:

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│  ┌────────┐                                                                      │
│  │  Logo  │   Cost & Performance       [ Last 30 days ▾ ]  Budget: $5.2K / $10K │
│  └────────┘                                                                      │
├──────────────┬──────────────────────────────────────────────────────────────────┤
│              │                                                                   │
│   ┌──────┐   │   ┌─────────────────────────────────────────────────────────────┐│
│   │ APM  │   │   │  COST OVERVIEW                                               ││
│   ├──────┤   │   │  ══════════════                                              ││
│   │Traces│   │   │                                                               ││
│   ├──────┤   │   │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       ││
│   │Prompts   │   │  │ MTD Spend    │  │ Forecast     │  │ Savings      │       ││
│   ├──────┤   │   │  │              │  │              │  │              │       ││
│   │ Cost │◀──│   │  │   $5,248.37  │  │   $9,840     │  │   $2,156     │       ││
│   ├──────┤   │   │  │   ▲ 23%      │  │   ⚠ Warning  │  │   ▲ Cache    │       ││
│   │Sessions  │   │  └──────────────┘  └──────────────┘  └──────────────┘       ││
│   ├──────┤   │   │                                                               ││
│   │Perf  │   │   │  ┌────────────────────────────────────────────────────────┐  ││
│   │      │   │   │  │  Cost Trend (Daily)                                     │  ││
│   └──────┘   │   │  │  ┌───────────────────────────────────────────────────┐ │  ││
│              │   │  │  │                        ╱╲                          │ │  ││
│   ─ ─ ─ ─    │   │  │  │                    ╱╲╱  ╲      ╱╲                 │ │  ││
│              │   │  │  │                ╱╲╱        ╲  ╱╲╱  ╲               │ │  ││
│   By Team    │   │  │  │             ╱╲╱            ╲╱        ╲             │ │  ││
│   By Feature │   │  │  │          ╱╲╱                          ╲            │ │  ││
│   By Model   │   │  │  │       ╱╲╱                              ╲           │ │  ││
│              │   │  │  │    ╱╲╱                                  ╲          │ │  ││
│              │   │  │  │  ╱╲                                      ╲         │ │  ││
│              │   │  │  │ ╱  ╲                                      ╲        │ │  ││
│              │   │  │  └───────────────────────────────────────────────────┘ │  ││
│              │   │  │                     GPT-4 ▬  Claude ▬  Gemini ▬       │  ││
│              │   │  └────────────────────────────────────────────────────────┘  ││
│              │   │                                                               ││
│              │   │  ┌──────────────────────────┐  ┌────────────────────────┐   ││
│              │   │  │  Top Cost Drivers        │  │  Performance           │   ││
│              │   │  │  ═════════════════        │  │  ════════════          │   ││
│              │   │  │  1. GPT-4     $2,840     │  │  p95 Latency:  1.2s    │   ││
│              │   │  │  2. Claude    $1,450     │  │  Cache Hit:    42%     │   ││
│              │   │  │  3. Gemini      $958     │  │  RPS:          156     │   ││
│              │   │  └──────────────────────────┘  └────────────────────────┘   ││
│              │   └───────────────────────────────────────────────────────────────┘│
└──────────────┴───────────────────────────────────────────────────────────────────┘
```

### 1.3 Anti-Patterns to Avoid

| ❌ Avoid | ✅ Instead |
|----------|-----------|
| Generic dashboard templates | Custom-built financial analytics UI |
| Simple line charts | Interactive, zoomable time-series with annotations |
| Static numbers | Animated counters with trend indicators |
| Hidden cost details | Always show cost-per-request breakdown |
| Delayed updates | Real-time cost tracking (< 1s latency) |
| Overwhelming data | Progressive disclosure with drill-down |

---

## 2. Visual Design System Extensions

### 2.1 New Color Tokens (Cost & Performance)

#### Cost Visualization

| Token | Hex | Usage |
|-------|-----|-------|
| `--cost-positive` | `#059669` | Under budget, cost savings |
| `--cost-neutral` | `#6B7280` | On track |
| `--cost-warning` | `#D97706` | Approaching budget limit (80%) |
| `--cost-critical` | `#DC2626` | Over budget, expensive traces |
| `--cost-forecast` | `#7C3AED` | Predicted costs |

#### Budget Status

| Token | Hex | Usage |
|-------|-----|-------|
| `--budget-safe` | `#ECFDF5` | < 50% budget used |
| `--budget-moderate` | `#FFFBEB` | 50-80% budget used |
| `--budget-high` | `#FEF2F2` | 80-100% budget used |
| `--budget-exceeded` | `#7F1D1D` | > 100% budget used |

#### Performance Indicators

| Token | Hex | Usage |
|-------|-----|-------|
| `--perf-excellent` | `#059669` | p95 < 500ms |
| `--perf-good` | `#84CC16` | p95 < 1000ms |
| `--perf-moderate` | `#D97706` | p95 < 2000ms |
| `--perf-poor` | `#DC2626` | p95 > 2000ms |

#### Cache Status

| Token | Hex | Usage |
|-------|-----|-------|
| `--cache-hit` | `#059669` | Cache hit |
| `--cache-miss` | `#DC2626` | Cache miss |
| `--cache-eviction` | `#D97706` | Cache evicted |
| `--cache-invalidation` | `#6B7280` | Cache invalidated |

### 2.2 Data Visualization Palette

#### Cost Charts

| Chart Type | Colors |
|------------|--------|
| **Cost Trend Line** | `#0D7377` (primary), `#DC2626` (forecast) |
| **Cost Breakdown** | Categorical 6-stop (from Phase 1) |
| **Budget Progress** | `#059669` → `#D97706` → `#DC2626` gradient |
| **Savings Chart** | `#059669` (savings), `#6B7280` (baseline) |

#### Performance Heatmap

| Range | Color | Description |
|-------|-------|-------------|
| 0-200ms | `#059669` | Excellent |
| 200-500ms | `#84CC16` | Good |
| 500-1000ms | `#FCD34D` | Acceptable |
| 1000-2000ms | `#F59E0B` | Slow |
| 2000ms+ | `#DC2626` | Critical |

### 2.3 Typography Extensions

#### Financial Numbers

```css
/* Large cost display */
--cost-display: 'Söhne', system-ui;
font-size: 48px;
font-weight: 600;
letter-spacing: -0.02em;
font-variant-numeric: tabular-nums;

/* Trend indicators */
--cost-trend: 'Söhne', system-ui;
font-size: 14px;
font-weight: 500;
```

#### Metric Labels

```css
/* Small labels for metrics */
--metric-label: 'Söhne', system-ui;
font-size: 11px;
font-weight: 500;
text-transform: uppercase;
letter-spacing: 0.05em;
color: var(--ink-muted);
```

---

## 3. Technology Stack Additions

### 3.1 Charting Libraries

| Library | Purpose | Rationale |
|---------|---------|-----------|
| **ECharts 5.5+** | Cost trends, multi-series charts | Better performance than Visx for complex time-series |
| **Visx** (existing) | Small sparklines, custom visualizations | Fine-grained control |
| **Recharts** | Simple bar/pie charts | Declarative, React-friendly |
| **d3-time** | Date formatting, time scales | Industry standard |
| **d3-format** | Number formatting (currency, percentiles) | Precise control |

### 3.2 Data Processing

| Library | Purpose | Rationale |
|---------|---------|-----------|
| **date-fns** | Date manipulation | Lightweight, tree-shakeable |
| **numeral.js** | Currency formatting | Support multiple currencies |
| **decimal.js** | Precise decimal calculations | Avoid floating-point errors |
| **simple-statistics** | Mean, stdDev, percentiles | Lightweight stats library |

### 3.3 State Management

| Library | Purpose | Rationale |
|---------|---------|-----------|
| **Zustand** (existing) | Global filters, date range | Simple, performant |
| **TanStack Query** (existing) | Cost/performance data fetching | Caching, polling |
| **Jotai** (existing) | Local chart state | Granular reactivity |

### 3.4 Utilities

| Library | Purpose | Rationale |
|---------|---------|-----------|
| **react-use** | Hooks for resize, intersection | Common patterns |
| **react-window** | Virtualized cost tables | Handle 10K+ rows |
| **react-error-boundary** | Error handling | Graceful degradation |

---

## 4. Application Architecture

### 4.1 Route Structure

```
/cost
  /overview              # Cost dashboard homepage
  /by-model              # Cost breakdown by model
  /by-team               # Cost attribution by team
  /by-feature            # Cost attribution by feature
  /by-customer           # Cost attribution by customer
  /forecast              # 30-day cost forecast
  /anomalies             # Cost anomaly detection
  /savings               # Savings opportunities
  
/budget
  /list                  # All budgets
  /:budgetId             # Budget detail + usage
  /alerts                # Budget alerts history
  /settings              # Budget configuration
  
/performance
  /overview              # Performance dashboard
  /latency               # Latency percentiles (p50/p95/p99)
  /throughput            # RPS, concurrent users
  /token-efficiency      # Input/output token analysis
  /slowest               # Slowest requests
  
/cache
  /overview              # Cache analytics
  /hit-rate              # Hit rate by cache type
  /roi                   # Cache ROI calculation
  /savings               # Cost savings from cache
  
/rate-limits
  /quota                 # Quota usage by provider
  /incidents             # Rate limit incidents
  /forecast              # Time until quota exhausted
```

### 4.2 Component Hierarchy

```
CostOverviewPage
├── CostSummaryCards (MTD, Forecast, Savings)
├── CostTrendChart (time-series)
├── CostBreakdownTable (by model/provider)
├── TopCostDriversPanel
└── QuickFilters (date range, model, team)

BudgetDetailPage
├── BudgetHeader (name, amount, period)
├── BudgetProgressBar (usage vs limit)
├── BudgetForecast (projected usage)
├── AlertThresholdConfig
├── SpendingTrend (actual vs forecast)
└── AlertHistory

PerformanceOverviewPage
├── LatencyPercentileChart (p50/p95/p99)
├── ThroughputChart (RPS over time)
├── TokenEfficiencyTable
├── SlowestRequestsList
└── CapacityUtilization

CacheAnalyticsPage
├── CacheHitRateChart (by type)
├── CacheSavingsCard (cost + latency)
├── CacheROITable
├── CacheRecommendations
└── CacheEventTimeline
```

### 4.3 Data Flow

```
User Action (filter, date range)
    │
    ├─> Update URL params
    │
    ├─> Update Zustand global state
    │
    ├─> Trigger TanStack Query refetch
    │
    ├─> Fetch from backend (/analytics/costs, /analytics/latency)
    │
    ├─> Transform data (format currency, calculate trends)
    │
    ├─> Update Jotai chart atoms
    │
    └─> Re-render charts (ECharts, Visx)

Real-time Updates (WebSocket)
    │
    ├─> Receive cost/performance events
    │
    ├─> Update TanStack Query cache
    │
    ├─> Increment counters, update sparklines
    │
    └─> Show toast notification (if anomaly)
```

---

## 5. Page & Component Specifications

### 5.1 Cost Overview Page

#### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  Cost Overview                    [ Last 30 days ▾ ] [Filter]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ MTD Spend    │  │ Forecast     │  │ Savings      │          │
│  │              │  │              │  │              │          │
│  │  $5,248.37   │  │   $9,840     │  │   $2,156     │          │
│  │  ▲ 23% vs LM │  │   ⚠ 98%     │  │   From cache │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Cost Trend (Daily)                                         │ │
│  │  [Interactive ECharts with zoom, annotations, model toggle]│ │
│  │                                                              │ │
│  │  • Show actual spend (solid line)                           │ │
│  │  • Show forecast (dashed line)                              │ │
│  │  • Annotate budget milestones (50%, 80%, 100%)             │ │
│  │  • Toggle models (GPT-4, Claude, Gemini)                    │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────┐  ┌─────────────────────┐   │
│  │  Top Cost Drivers              │  │  Cost by Model      │   │
│  │  ─────────────────             │  │  ──────────────     │   │
│  │  1. GPT-4         $2,840  54%  │  │  [Donut chart]      │   │
│  │  2. Claude        $1,450  28%  │  │                     │   │
│  │  3. Gemini          $958  18%  │  │  GPT-4:    54%      │   │
│  │                                │  │  Claude:   28%      │   │
│  │  [View by team ▾]              │  │  Gemini:   18%      │   │
│  └────────────────────────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

#### Key Features

- **Real-time Updates** — Cost updates every 10 seconds
- **Trend Indicators** — ▲ 23% with color coding (red if > 20%)
- **Interactive Charts** — Zoom, pan, hover tooltips
- **Quick Filters** — Date range, model, team, environment
- **Export** — CSV, PNG, PDF export options

#### API Integrations

| Endpoint | Data | Refresh |
|----------|------|---------|
| `GET /analytics/costs/summary` | MTD spend, forecast | 10s |
| `GET /analytics/costs?granularity=daily` | Daily cost trend | 10s |
| `GET /analytics/costs/breakdown` | Cost by model/provider | 30s |
| `GET /analytics/costs/by-tag?key=team` | Cost by team | 30s |
| `GET /analytics/costs/forecast?days=30` | 30-day forecast | 1m |

### 5.2 Budget Management Page

#### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  Budget: Monthly LLM Spend         [$10,000.00]  [Edit] [⚙️]    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Current Spend:  $5,248.37  (52%)     On track ✓                │
│  ┌────────────────────────────────────────────────────────┐     │
│  │ ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇░░░░░░░░░░░░░░░░░░░░░░░░░ │     │
│  │ 0                  50%                 80%           100%  │     │
│  │           You are here ▲                  Alert →        │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  Forecast:  $9,840 (98%)              ⚠️ Approaching limit      │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Spending Trend                                             │ │
│  │  ──────────────                                             │ │
│  │  [Line chart: Actual (solid) vs Budget (dashed)]           │ │
│  │                                                              │ │
│  │  • Daily actual spend                                        │ │
│  │  • Budget limit line                                         │ │
│  │  • Forecast projection                                       │ │
│  │  • Alert thresholds (50%, 80%, 100%)                        │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌─────────────────────────────┐  ┌─────────────────────────┐  │
│  │  Alert Configuration        │  │  Alert History          │  │
│  │  ────────────────            │  │  ──────────────         │  │
│  │  □ 50% ($5,000) ✓ Sent      │  │  2 days ago: 80% alert  │  │
│  │  ☑ 80% ($8,000) ⏱ Pending   │  │  5 days ago: 50% alert  │  │
│  │  □ 100% ($10,000)            │  │  12 days ago: Budget    │  │
│  │                              │  │               created   │  │
│  │  [Configure Webhooks]        │  │  [View All]             │  │
│  └─────────────────────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

#### Key Features

- **Visual Progress Bar** — Color-coded budget usage
- **Forecast Warning** — Alert when projected to exceed
- **Alert Configuration** — Set thresholds (50%, 80%, 100%)
- **Alert History** — Timeline of past alerts
- **Webhook Integration** — Slack, email, PagerDuty

#### API Integrations

| Endpoint | Data | Refresh |
|----------|------|---------|
| `GET /budgets/:id` | Budget details | Real-time |
| `GET /budgets/:id/alerts` | Alert history | 30s |
| `GET /analytics/costs/projection` | Projected spend | 1m |
| `POST /budgets/:id` | Update budget | On-demand |

### 5.3 Performance Analytics Page

#### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  Performance Analytics            [ Last 24 hours ▾ ] [Filter]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ p95 Latency  │  │ RPS          │  │ Cache Hit    │          │
│  │              │  │              │  │              │          │
│  │    1.2s      │  │     156      │  │     42%      │          │
│  │  ▼ -15%      │  │  ▲ +8%       │  │  ▲ +12%      │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Latency Percentiles Over Time                              │ │
│  │  [Multi-line chart with p50, p95, p99]                      │ │
│  │                                                              │ │
│  │  • p50 (solid green)                                         │ │
│  │  • p95 (solid orange)                                        │ │
│  │  • p99 (solid red)                                           │ │
│  │  • Toggle by model                                           │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────┐  ┌─────────────────────┐   │
│  │  Slowest Requests (Top 10)     │  │  Token Efficiency   │   │
│  │  ──────────────────────────     │  │  ────────────────   │   │
│  │  1. Trace #4521    4.8s  $0.12 │  │  Avg Input:  2,450  │   │
│  │  2. Trace #4518    3.2s  $0.08 │  │  Avg Output:   185  │   │
│  │  3. Trace #4505    2.9s  $0.15 │  │  Efficiency:  0.08  │   │
│  │                                │  │                     │   │
│  │  [View All]                    │  │  ⚠️ High waste      │   │
│  └────────────────────────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

#### Key Features

- **Percentile Charts** — p50, p95, p99 over time
- **Slowest Requests** — Direct link to trace detail
- **Token Efficiency** — Input/output ratio with waste detection
- **Throughput Monitoring** — RPS, concurrent users
- **Model Comparison** — Compare latency across models

#### API Integrations

| Endpoint | Data | Refresh |
|----------|------|---------|
| `GET /analytics/latency` | Percentiles (p50/p95/p99) | 10s |
| `GET /analytics/latency/slowest` | Top 10 slow requests | 30s |
| `GET /analytics/throughput` | RPS, concurrent users | 10s |
| `GET /analytics/token-efficiency` | Token usage analysis | 1m |
| `GET /analytics/capacity` | Capacity utilization | 1m |

### 5.4 Cache Analytics Page

#### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  Cache Analytics                  [ Last 7 days ▾ ] [Filter]    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Hit Rate     │  │ Cost Saved   │  │ ROI          │          │
│  │              │  │              │  │              │          │
│  │    42%       │  │  $2,156.40   │  │    8.5x      │          │
│  │  ▲ +12%      │  │  ▲ +18%      │  │  ▲ +2.1x     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Cache Hit Rate by Type                                      │ │
│  │  [Stacked area chart]                                        │ │
│  │                                                              │ │
│  │  • Prompt Cache (green)                                      │ │
│  │  • Embedding Cache (blue)                                    │ │
│  │  • KV Cache (purple)                                         │ │
│  │  • Semantic Cache (orange)                                   │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────┐  ┌─────────────────────┐   │
│  │  Cache ROI by Type             │  │  Recommendations    │   │
│  │  ──────────────────             │  │  ───────────────    │   │
│  │  Prompt:      12.3x  $1,845    │  │  ✓ Excellent prompt │   │
│  │  Embedding:    6.8x    $845    │  │    cache ROI        │   │
│  │  KV:           4.2x    $256    │  │                     │   │
│  │  Semantic:     2.1x    $210    │  │  → Increase embed   │   │
│  │                                │  │    cache size       │   │
│  │  [View Details]                │  │                     │   │
│  └────────────────────────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

#### Key Features

- **Cache Hit Rate** — By cache type (prompt, embedding, KV, semantic)
- **Cost Savings** — Total $ saved from cache hits
- **ROI Calculation** — Savings vs storage cost
- **Recommendations** — Actionable optimization suggestions
- **Event Timeline** — Cache hit/miss events over time

#### API Integrations

| Endpoint | Data | Refresh |
|----------|------|---------|
| `GET /analytics/cache/summary` | Hit rate, savings | 30s |
| `GET /analytics/cache/roi` | ROI by cache type | 1m |

### 5.5 Rate Limit Monitoring Page

#### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  Rate Limits & Quota              [ Last 24 hours ▾ ]           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Quota Usage by Provider                                    │ │
│  │                                                              │ │
│  │  OpenAI GPT-4                                               │ │
│  │  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇░░░░░░░░░ 68% (TPM)     │ │
│  │  Limit: 1.5M / Used: 1.02M / Remaining: 480K               │ │
│  │                                                              │ │
│  │  Anthropic Claude                                           │ │
│  │  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇░░░░░░░░░░░░░░░ 52% (RPM)     │ │
│  │  Limit: 5K / Used: 2.6K / Remaining: 2.4K                  │ │
│  │                                                              │ │
│  │  Google Gemini                                              │ │
│  │  ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇░░░░░░░░░░░░░░░░░░░░░░░ 35% (QPM)     │ │
│  │  Limit: 10K / Used: 3.5K / Remaining: 6.5K                 │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────┐  ┌─────────────────────┐   │
│  │  Rate Limit Incidents (24h)    │  │  Time to Exhaust    │   │
│  │  ──────────────────────────     │  │  ────────────────   │   │
│  │  OpenAI:    2 incidents        │  │  OpenAI:   18h      │   │
│  │  Anthropic: 0 incidents        │  │  Anthropic: 42h     │   │
│  │  Google:    1 incident         │  │  Google:    72h+    │   │
│  │                                │  │                     │   │
│  │  [View Details]                │  │  ℹ️ Based on current│   │
│  │                                │  │    usage rate       │   │
│  └────────────────────────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

#### Key Features

- **Quota Progress Bars** — Visual usage per provider
- **Time to Exhaust** — Predictive alert
- **Incident History** — Timeline of 429 errors
- **Retry Analysis** — Success rate of retries
- **Multi-Provider** — OpenAI, Anthropic, Google, Azure

#### API Integrations

| Endpoint | Data | Refresh |
|----------|------|---------|
| `GET /analytics/rate-limits/summary` | Quota by provider | 10s |
| `GET /analytics/rate-limits/incidents` | Rate limit errors | 30s |

---

## 6. Data Visualization Strategy

### 6.1 Chart Types & Use Cases

| Chart Type | Use Case | Library |
|------------|----------|---------|
| **Line Chart** | Cost trends, latency over time | ECharts |
| **Area Chart** | Stacked cost by model, cache hit rate | ECharts |
| **Bar Chart** | Cost comparison, token efficiency | Recharts |
| **Donut Chart** | Cost breakdown by model | Recharts |
| **Heatmap** | Latency by hour of day | Visx |
| **Sparkline** | Inline trends in tables | Visx |
| **Progress Bar** | Budget usage, quota usage | Custom |
| **Gauge** | Cache hit rate, efficiency score | ECharts |

### 6.2 Chart Interactions

| Interaction | Behavior | Implementation |
|-------------|----------|----------------|
| **Hover** | Show tooltip with exact values | ECharts tooltip |
| **Click** | Drill down to detail view | Custom onClick |
| **Zoom** | Zoom into time range | ECharts dataZoom |
| **Pan** | Pan across time axis | ECharts pan |
| **Legend Toggle** | Show/hide series | ECharts legend |
| **Export** | PNG, SVG, CSV export | ECharts export + custom CSV |

### 6.3 Number Formatting

```typescript
// Currency formatting
const formatCurrency = (value: number, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

// Percentage formatting
const formatPercentage = (value: number) => {
  return `${(value * 100).toFixed(1)}%`;
};

// Latency formatting
const formatLatency = (ms: number) => {
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

// Token formatting
const formatTokens = (count: number) => {
  if (count < 1000) return count.toString();
  if (count < 1000000) return `${(count / 1000).toFixed(1)}K`;
  return `${(count / 1000000).toFixed(1)}M`;
};
```

---

## 7. Real-Time & Streaming

### 7.1 WebSocket Connection

```typescript
// Cost & performance event stream
const useCostStream = (projectId: string) => {
  useEffect(() => {
    const ws = new WebSocket(`wss://api.intercept.ai/stream/costs`);
    
    ws.onmessage = (event) => {
      const { type, data } = JSON.parse(event.data);
      
      switch (type) {
        case 'cost.updated':
          updateCostMetrics(data);
          break;
        case 'budget.threshold':
          showBudgetAlert(data);
          break;
        case 'anomaly.detected':
          showAnomalyAlert(data);
          break;
        case 'cache.hit':
          incrementCacheHit(data.cache_type);
          break;
      }
    };
    
    return () => ws.close();
  }, [projectId]);
};
```

### 7.2 Polling Strategy

| Metric | Refresh Rate | Rationale |
|--------|--------------|-----------|
| MTD Spend | 10s | Real-time cost tracking |
| Cost Trend | 30s | Balance freshness & load |
| Budget Status | 10s | Critical for alerts |
| Latency Percentiles | 10s | Performance monitoring |
| Cache Hit Rate | 30s | Less time-sensitive |
| Rate Limit Quota | 10s | Prevent limit hits |
| Forecast | 5m | Computation-heavy |

### 7.3 Optimistic Updates

```typescript
// Update UI immediately, reconcile with server
const useBudgetMutation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateBudget,
    onMutate: async (newBudget) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries(['budget', newBudget.id]);
      
      // Optimistically update UI
      queryClient.setQueryData(['budget', newBudget.id], newBudget);
    },
    onError: (err, newBudget, context) => {
      // Rollback on error
      queryClient.setQueryData(['budget', newBudget.id], context.previousBudget);
    },
  });
};
```

---

## 8. Performance Optimization

### 8.1 Chart Performance

| Technique | Description | Benefit |
|-----------|-------------|---------|
| **Data Sampling** | Downsample to 1000 points for large datasets | 10x faster rendering |
| **Virtual Scrolling** | Virtualize cost tables (react-window) | Handle 10K+ rows |
| **Debounced Interactions** | Debounce zoom, pan events (300ms) | Smooth interactions |
| **Lazy Chart Loading** | Load charts on viewport intersection | Faster initial load |
| **Canvas Rendering** | Use ECharts canvas mode (not SVG) | Better performance |
| **Web Workers** | Calculate percentiles in worker thread | Don't block UI |

### 8.2 Data Caching

```typescript
// Aggressive caching for cost data
const useCostData = (filters: CostFilters) => {
  return useQuery({
    queryKey: ['costs', filters],
    queryFn: () => fetchCosts(filters),
    staleTime: 30_000, // 30s before refetch
    cacheTime: 5 * 60 * 1000, // 5min in cache
    refetchInterval: 30_000, // Poll every 30s
    refetchOnWindowFocus: true,
  });
};
```

### 8.3 Bundle Optimization

| Technique | Description | Savings |
|-----------|-------------|---------|
| **Tree Shaking** | Remove unused ECharts modules | -200KB |
| **Code Splitting** | Lazy load cost/performance pages | Initial load: -400KB |
| **Dynamic Imports** | Load heavy charts on-demand | -150KB |
| **Compression** | Gzip all assets | -60% size |

---

## 9. Sprint Breakdown

### Sprint 1-2: Cost Dashboard Foundation (Weeks 1-4)

**Week 1-2: Cost Overview Page**

**Frontend Deliverables:**
- [  ] Cost overview page layout
- [  ] Cost summary cards (MTD, forecast, savings)
- [  ] Cost trend line chart (ECharts)
- [  ] Top cost drivers panel
- [  ] Quick filters (date, model, team)
- [  ] Real-time cost updates (10s polling)

**Success Criteria:**
- ✓ Cost displayed with < 1s latency
- ✓ Charts load in < 500ms
- ✓ Handles 10K+ cost data points

**Week 3-4: Cost Attribution UI**

**Frontend Deliverables:**
- [  ] Cost by model page
- [  ] Cost by team/feature/customer pages
- [  ] Multi-dimensional pivot table
- [  ] Cost breakdown donut chart
- [  ] Attribution selector (team vs feature)
- [  ] Export to CSV

**Success Criteria:**
- ✓ Pivot table with 1000+ rows
- ✓ Smooth drill-down interactions
- ✓ CSV export functional

---

### Sprint 3-4: Budget Management UI (Weeks 5-8)

**Week 5-6: Budget Dashboard**

**Frontend Deliverables:**
- [  ] Budget list page
- [  ] Budget detail page
- [  ] Budget progress bar (visual)
- [  ] Spending trend chart
- [  ] Budget forecast overlay
- [  ] Alert threshold visualization

**Success Criteria:**
- ✓ Budget status updates in real-time
- ✓ Progress bar color-coded correctly
- ✓ Forecast accuracy visible

**Week 7-8: Budget Configuration & Alerts**

**Frontend Deliverables:**
- [  ] Budget creation form
- [  ] Alert threshold config UI
- [  ] Webhook configuration panel
- [  ] Alert history timeline
- [  ] Budget anomaly alerts
- [  ] Email/Slack notification preview

**Success Criteria:**
- ✓ Form validation works
- ✓ Alert history displays correctly
- ✓ Webhook test functional

---

### Sprint 5-6: Performance Analytics UI (Weeks 9-12)

**Week 9-10: Latency & Throughput Dashboards**

**Frontend Deliverables:**
- [  ] Performance overview page
- [  ] Latency percentile chart (p50/p95/p99)
- [  ] Throughput (RPS) chart
- [  ] Slowest requests table
- [  ] Model comparison view
- [  ] Latency heatmap (hour of day)

**Success Criteria:**
- ✓ Percentile chart updates smoothly
- ✓ Slowest requests link to traces
- ✓ Heatmap interactive

**Week 11-12: Token Efficiency UI**

**Frontend Deliverables:**
- [  ] Token efficiency page
- [  ] Input/output token chart
- [  ] Wasteful prompts table
- [  ] Efficiency score gauge
- [  ] Optimization recommendations
- [  ] Token trend sparklines

**Success Criteria:**
- ✓ Efficiency score calculated correctly
- ✓ Recommendations actionable
- ✓ Wasteful prompts highlighted

---

### Sprint 7-8: Cache & Rate Limit UI (Weeks 13-16)

**Week 13-14: Cache Analytics Dashboard**

**Frontend Deliverables:**
- [  ] Cache analytics page
- [  ] Cache hit rate chart (by type)
- [  ] Cache savings card
- [  ] Cache ROI table
- [  ] Cache recommendations panel
- [  ] Cache event timeline

**Success Criteria:**
- ✓ Hit rate updates in real-time
- ✓ ROI calculation visible
- ✓ Recommendations clear

**Week 15-16: Rate Limit Monitoring UI**

**Frontend Deliverables:**
- [  ] Rate limit overview page
- [  ] Quota usage progress bars (per provider)
- [  ] Rate limit incident timeline
- [  ] Time-to-exhaust prediction
- [  ] Retry success analysis
- [  ] Multi-provider comparison

**Success Criteria:**
- ✓ Quota updates in real-time
- ✓ Incidents display correctly
- ✓ Time-to-exhaust accurate

---

## 10. Component Library Extensions

### 10.1 New Components

#### CostCard

```tsx
<CostCard
  label="MTD Spend"
  value={5248.37}
  currency="USD"
  trend={0.23} // 23% increase
  sparkline={dailyCosts}
  onClick={() => navigate('/cost/overview')}
/>
```

#### BudgetProgressBar

```tsx
<BudgetProgressBar
  current={5248.37}
  limit={10000}
  thresholds={[0.5, 0.8, 1.0]}
  showForecast
  forecastValue={9840}
/>
```

#### LatencyChart

```tsx
<LatencyChart
  data={latencyData}
  percentiles={['p50', 'p95', 'p99']}
  groupBy="model"
  height={400}
  interactive
/>
```

#### CacheROITable

```tsx
<CacheROITable
  data={cacheMetrics}
  columns={['type', 'hitRate', 'costSaved', 'roi']}
  sortable
  onRowClick={(row) => navigate(`/cache/${row.type}`)}
/>
```

#### QuotaGauge

```tsx
<QuotaGauge
  provider="openai"
  used={1020000}
  limit={1500000}
  unit="TPM"
  alertThreshold={0.8}
/>
```

---

## Appendix

### A. API Reference

**Phase 3 Cost & Performance APIs:**

```typescript
// Cost Tracking
GET /analytics/costs/summary
GET /analytics/costs?start_time&granularity
GET /analytics/costs/breakdown?group_by=model
GET /analytics/costs/by-tag?key=team
GET /analytics/costs/forecast?days=30
GET /analytics/costs/compare
GET /analytics/costs/anomalies
GET /analytics/costs/projection

// Budget Management
POST /budgets
GET /budgets
GET /budgets/:id
PUT /budgets/:id
DELETE /budgets/:id
GET /budgets/:id/alerts
POST /budgets/check

// Performance Analytics
GET /analytics/latency
GET /analytics/latency/slowest
GET /analytics/throughput
GET /analytics/token-efficiency
GET /analytics/capacity

// Cache Analytics
GET /analytics/cache/summary
GET /analytics/cache/roi

// Rate Limits
GET /analytics/rate-limits/incidents
GET /analytics/rate-limits/summary
```

### B. Design Tokens

**Cost & Performance Color Variables:**

```css
/* Cost colors */
--cost-positive: #059669;
--cost-neutral: #6B7280;
--cost-warning: #D97706;
--cost-critical: #DC2626;

/* Performance colors */
--perf-excellent: #059669;
--perf-good: #84CC16;
--perf-moderate: #D97706;
--perf-poor: #DC2626;

/* Cache colors */
--cache-hit: #059669;
--cache-miss: #DC2626;
```

### C. Success Metrics

**Phase 3 Dashboard Goals:**

| Metric | Target |
|--------|--------|
| Time to First Meaningful Paint | < 1.5s |
| Cost Dashboard Load | < 500ms |
| Chart Render Time | < 200ms |
| Real-time Update Latency | < 1s |
| Table Scroll Performance | 60fps |
| Bundle Size Increase | < 300KB |
| User Engagement (Cost Page) | > 60% daily active users |

---

*Document Version: 1.0*  
*Last Updated: January 2026*  
*Next Review: February 2026*

