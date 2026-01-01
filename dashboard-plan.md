# Intercept Dashboard — Frontend Architecture Plan
## Phase 1: Tracing & Observability Visualization

**Timeline:** 16 weeks (aligned with backend)  
**Team Size:** 2 Frontend Engineers  
**Design Philosophy:** Premium, Data-Dense, Datadog-Inspired  
**Version:** 1.0

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Visual Design System](#2-visual-design-system)
3. [Technology Stack](#3-technology-stack)
4. [Application Architecture](#4-application-architecture)
5. [Page & Component Specifications](#5-page--component-specifications)
6. [Data Visualization Strategy](#6-data-visualization-strategy)
7. [Real-Time & Streaming](#7-real-time--streaming)
8. [Performance Optimization](#8-performance-optimization)
9. [Sprint Breakdown](#9-sprint-breakdown)
10. [Component Library](#10-component-library)

---

## 1. Design Philosophy

### 1.1 Core Principles

| Principle | Description |
|-----------|-------------|
| **Information Density** | Every pixel earns its place. Display maximum data without clutter. |
| **Operational Clarity** | Engineers should understand system state at a glance. |
| **Premium Materiality** | Subtle depth, refined shadows, considered whitespace. |
| **Contextual Navigation** | Never more than 2 clicks from any trace or span. |
| **Zero Chrome Waste** | Minimize decorative UI; maximize functional surface. |

### 1.2 Datadog-Inspired Patterns

Drawing from Datadog's excellence in observability UX:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ┌────────┐                                                                 │
│  │  Logo  │   Global Search ━━━━━━━━━━━━━━━━━━━━━━━━━━━━   [ Env ▾ ] [ ? ]  │
│  └────────┘                                                                 │
├──────────────┬──────────────────────────────────────────────────────────────┤
│              │                                                              │
│   ┌──────┐   │   ┌─────────────────────────────────────────────────────┐   │
│   │ APM  │   │   │  Time Range Selector    [ Last 15 min ▾ ] [ Live ] │   │
│   ├──────┤   │   └─────────────────────────────────────────────────────┘   │
│   │Traces│◀──│                                                              │
│   ├──────┤   │   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│   │ Logs │   │   │   Traces    │  │   Tokens    │  │    Cost     │        │
│   ├──────┤   │   │   12.4K     │  │   2.1M      │  │   $847.20   │        │
│   │Metrics   │   │   ▁▂▃▅▇█▆▄▂ │  │   ▂▄▆█▆▄▂▁ │  │   ▁▃▅▇█▆▃▂ │        │
│   ├──────┤   │   └─────────────┘  └─────────────┘  └─────────────┘        │
│   │Sessions  │                                                              │
│   ├──────┤   │   ┌──────────────────────────────────────────────────────┐  │
│   │ Cost │   │   │  Faceted Filters                                      │  │
│   └──────┘   │   │  Status: ● All  ○ Success  ○ Error  ○ Pending        │  │
│              │   │  Model:  □ GPT-4  □ Claude  □ Gemini                  │  │
│   ─ ─ ─ ─    │   │  Tags:   [ production ] [ customer-support ] [ + ]   │  │
│              │   └──────────────────────────────────────────────────────┘  │
│   Settings   │                                                              │
│   Docs       │   ┌──────────────────────────────────────────────────────┐  │
│              │   │  Trace List (Virtualized)                             │  │
│              │   ├──────────────────────────────────────────────────────┤  │
│              │   │  ▶ Customer Query #4521      GPT-4    1.2s    $0.08  │  │
│              │   │  ▶ Product Search Agent      Claude   0.8s    $0.12  │  │
│              │   │  ▶ RAG Pipeline Execution    GPT-4    2.1s    $0.15  │  │
│              │   │  ▶ Tool Orchestration        GPT-4    0.4s    $0.03  │  │
│              │   └──────────────────────────────────────────────────────┘  │
│              │                                                              │
└──────────────┴──────────────────────────────────────────────────────────────┘
```

### 1.3 Anti-Patterns to Avoid

| ❌ Avoid | ✅ Instead |
|----------|-----------|
| Rounded corners everywhere | Precise 2-4px radii, squared data tables |
| Gradient backgrounds | Flat Pearl White with elevation shadows |
| Animated illustrations | Static, professional iconography |
| Excessive whitespace | Dense, organized information grids |
| Generic card layouts | Purpose-built data containers |
| Rainbow color schemes | Restrained palette with semantic colors |
| Floating action buttons | Contextual inline actions |
| Modal overload | Slide-out panels and inline expansion |

---

## 2. Visual Design System

### 2.1 Color Palette — Pearl White Foundation

#### Primary Surfaces

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--surface-base` | `#FAFAF8` | 250, 250, 248 | Page background |
| `--surface-elevated` | `#FFFFFF` | 255, 255, 255 | Cards, panels |
| `--surface-sunken` | `#F4F4F2` | 244, 244, 242 | Input fields, code blocks |
| `--surface-overlay` | `#FFFFFE` | 255, 255, 254 | Modals, dropdowns |
| `--surface-pearl` | `#F8F7F4` | 248, 247, 244 | Pearl white sheen areas |

#### Ink Colors (Text)

| Token | Hex | Usage |
|-------|-----|-------|
| `--ink-base` | `#1A1A1A` | Primary text |
| `--ink-muted` | `#6B6B6B` | Secondary text |
| `--ink-subtle` | `#9CA3AF` | Tertiary, placeholders |
| `--ink-disabled` | `#D1D5DB` | Disabled states |
| `--ink-inverse` | `#FFFFFF` | Text on dark backgrounds |

#### Accent Palette (Semantic)

| Token | Hex | Name | Usage |
|-------|-----|------|-------|
| `--accent-primary` | `#1E3A5F` | Deep Navy | Primary actions, links |
| `--accent-secondary` | `#0D7377` | Dark Teal | Secondary actions |
| `--accent-success` | `#059669` | Emerald | Success states, positive metrics |
| `--accent-warning` | `#D97706` | Amber | Warnings, caution |
| `--accent-error` | `#DC2626` | Crimson | Errors, critical alerts |
| `--accent-info` | `#2563EB` | Royal Blue | Informational |

#### Data Visualization Palette

| Category | Colors (6-stop gradient) |
|----------|--------------------------|
| **Sequential** | `#E8F4F8` → `#0D7377` (Teal ramp) |
| **Diverging** | `#DC2626` ← `#F4F4F2` → `#059669` (Error to Success) |
| **Categorical** | `#1E3A5F`, `#0D7377`, `#7C3AED`, `#DB2777`, `#EA580C`, `#059669` |

#### Model-Specific Colors

| Model | Color | Token |
|-------|-------|-------|
| OpenAI GPT-4 | `#10A37F` | `--model-openai` |
| OpenAI GPT-3.5 | `#74AA9C` | `--model-openai-legacy` |
| Anthropic Claude | `#D4A574` | `--model-anthropic` |
| Google Gemini | `#4285F4` | `--model-google` |
| Azure OpenAI | `#0078D4` | `--model-azure` |
| Custom/Other | `#6B7280` | `--model-custom` |

### 2.2 Typography

#### Font Stack

```css
/* Primary: Premium geometric sans */
--font-primary: 'Söhne', 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif;

/* Monospace: For code, traces, and technical data */
--font-mono: 'Berkeley Mono', 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;

/* Display: For large headings and hero numbers */
--font-display: 'Söhne Breit', 'SF Pro Display', sans-serif;
```

#### Type Scale

| Token | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| `--text-xs` | 11px | 400 | 1.4 | Labels, timestamps |
| `--text-sm` | 13px | 400 | 1.5 | Secondary content |
| `--text-base` | 14px | 400 | 1.6 | Body text |
| `--text-md` | 15px | 500 | 1.5 | Emphasis |
| `--text-lg` | 18px | 600 | 1.4 | Section headers |
| `--text-xl` | 24px | 600 | 1.3 | Page titles |
| `--text-2xl` | 32px | 700 | 1.2 | Dashboard heroes |
| `--text-metric` | 36px | 700 | 1.0 | Large metric values |

#### Monospace Scale (Data Tables)

| Token | Size | Usage |
|-------|------|-------|
| `--mono-xs` | 10px | Compact tables |
| `--mono-sm` | 11px | Standard table cells |
| `--mono-base` | 12px | Code blocks, trace IDs |
| `--mono-lg` | 14px | Emphasized code |

### 2.3 Elevation & Shadows

| Level | Shadow | Usage |
|-------|--------|-------|
| `--elevation-0` | none | Flat surfaces |
| `--elevation-1` | `0 1px 2px rgba(0,0,0,0.04)` | Cards, subtle lift |
| `--elevation-2` | `0 2px 8px rgba(0,0,0,0.06)` | Hover states |
| `--elevation-3` | `0 4px 16px rgba(0,0,0,0.08)` | Dropdowns, popovers |
| `--elevation-4` | `0 8px 32px rgba(0,0,0,0.12)` | Modals, slide-overs |
| `--elevation-focus` | `0 0 0 2px var(--accent-primary)` | Focus rings |

### 2.4 Spacing System

8px base unit with refined scale:

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 4px | Tight inline spacing |
| `--space-2` | 8px | Default gap |
| `--space-3` | 12px | Related items |
| `--space-4` | 16px | Section padding |
| `--space-5` | 24px | Card padding |
| `--space-6` | 32px | Section separation |
| `--space-8` | 48px | Major sections |
| `--space-10` | 64px | Page margins |

### 2.5 Border & Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--border-subtle` | `1px solid #E5E5E3` | Dividers |
| `--border-default` | `1px solid #D4D4D2` | Inputs, cards |
| `--border-strong` | `1px solid #A3A3A1` | Emphasis |
| `--radius-sm` | 2px | Badges, chips |
| `--radius-md` | 4px | Buttons, inputs |
| `--radius-lg` | 6px | Cards |
| `--radius-xl` | 8px | Modals |

---

## 3. Technology Stack

### 3.1 Core Framework

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Framework** | React 18+ with RSC | Latest concurrent features, streaming SSR |
| **Meta-Framework** | Next.js 14+ (App Router) | File-based routing, server components, edge runtime |
| **Language** | TypeScript 5.x (strict) | Full type safety, enhanced DX |

### 3.2 Styling Architecture

**NO TAILWIND** — Using premium, scalable CSS-in-JS:

| Technology | Purpose |
|------------|---------|
| **vanilla-extract** | Zero-runtime CSS-in-JS with type-safe tokens |
| **Sprinkles** | Atomic CSS utilities (vanilla-extract addon) |
| **CSS Layers** | Cascade management (@layer base, components, utilities) |
| **CSS Custom Properties** | Runtime theming, dynamic values |

**Why vanilla-extract over alternatives:**
- Zero runtime cost (extracted at build time)
- Full TypeScript integration
- First-class design token support
- No class name conflicts
- Works with RSC (no client-side style injection)

### 3.3 Component Primitives

| Library | Purpose |
|---------|---------|
| **Radix UI Primitives** | Unstyled, accessible components (Dialog, Dropdown, Tabs) |
| **Ariakit** | Additional complex primitives (Command palette, Combobox) |
| **cmdk** | Command palette (⌘K) with fuzzy search |

**Why not a full component library:**
- Premium products need custom design language
- Avoid "MUI/Chakra/Ant Design look"
- Full control over every pixel
- Accessibility from primitives, styling from scratch

### 3.4 Data Visualization

| Library | Purpose |
|---------|---------|
| **Visx** (Airbnb) | Low-level D3 primitives for React — Sparklines, area charts |
| **ECharts** (Apache) | Complex charts — Heatmaps, sankey diagrams, large datasets |
| **ReactFlow** | DAG visualization — Agent execution graphs |
| **Rough Notation** | Highlight annotations for onboarding |

**Why these over Recharts/Chart.js:**
- Visx: D3 power with React composability
- ECharts: Handles 100K+ data points, premium aesthetics
- ReactFlow: Best-in-class node graph interactions

### 3.5 Data Layer

| Technology | Purpose |
|------------|---------|
| **TanStack Query v5** | Server state, caching, background refresh |
| **Zustand** | Minimal client state (UI state, preferences) |
| **Jotai** | Atomic state for complex filter combinations |
| **TanStack Virtual** | Virtualized lists (10K+ traces) |
| **TanStack Table** | Headless data tables with sorting, filtering |

### 3.6 Forms & Validation

| Technology | Purpose |
|------------|---------|
| **React Hook Form** | Performant forms with minimal re-renders |
| **Zod** | Schema validation, TypeScript inference |
| **@hookform/resolvers** | Zod integration |

### 3.7 Real-Time & Streaming

| Technology | Purpose |
|------------|---------|
| **RabbitMQ + WebSocket** | Real-time event streaming via STOMP over WebSocket |
| **@stomp/stompjs** | STOMP client for WebSocket communication with RabbitMQ |
| **React Suspense** | Streaming UI with loading states |

**RabbitMQ Event Types (from server):**
| Event | Description |
|-------|-------------|
| `trace.created` | New trace started |
| `trace.updated` | Trace metadata updated |
| `trace.completed` | Trace finished (success/error) |
| `span.created` | New span started |
| `span.updated` | Span metadata updated |
| `span.completed` | Span finished |
| `event.logged` | Decision/thought logged |

### 3.8 Developer Experience

| Technology | Purpose |
|------------|---------|
| **Storybook 8** | Component documentation, visual testing |
| **Playwright** | E2E testing |
| **Vitest** | Unit testing |
| **MSW** | API mocking for development |
| **Chromatic** | Visual regression testing |

### 3.9 Animation & Interaction

| Technology | Purpose |
|------------|---------|
| **Framer Motion** | Complex animations, layout transitions |
| **Motion One** | Lightweight micro-interactions |
| **use-gesture** | Drag, pan, zoom gestures |

### 3.10 Package Summary

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "next": "^14.2.0",
    "@vanilla-extract/css": "^1.14.0",
    "@vanilla-extract/recipes": "^0.5.0",
    "@vanilla-extract/sprinkles": "^1.6.0",
    "@radix-ui/react-dialog": "^1.0.0",
    "@radix-ui/react-dropdown-menu": "^2.0.0",
    "@radix-ui/react-tabs": "^1.0.0",
    "@radix-ui/react-tooltip": "^1.0.0",
    "@radix-ui/react-popover": "^1.0.0",
    "@ariakit/react": "^0.4.0",
    "cmdk": "^1.0.0",
    "@visx/visx": "^3.5.0",
    "echarts": "^5.5.0",
    "echarts-for-react": "^3.0.0",
    "reactflow": "^11.10.0",
    "@tanstack/react-query": "^5.20.0",
    "@tanstack/react-table": "^8.13.0",
    "@tanstack/react-virtual": "^3.1.0",
    "zustand": "^4.5.0",
    "jotai": "^2.6.0",
    "react-hook-form": "^7.50.0",
    "zod": "^3.22.0",
    "@hookform/resolvers": "^3.3.0",
    "framer-motion": "^11.0.0",
    "date-fns": "^3.3.0",
    "lucide-react": "^0.330.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@vanilla-extract/next-plugin": "^2.4.0",
    "storybook": "^8.0.0",
    "@storybook/react-vite": "^8.0.0",
    "vitest": "^1.3.0",
    "playwright": "^1.41.0",
    "msw": "^2.2.0"
  }
}
```

---

## 4. Application Architecture

### 4.1 Directory Structure

```
dashboard/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (auth)/                   # Auth layout group
│   │   │   ├── login/
│   │   │   └── signup/
│   │   ├── (dashboard)/              # Main dashboard layout
│   │   │   ├── layout.tsx            # Sidebar + header
│   │   │   ├── page.tsx              # Dashboard overview
│   │   │   ├── traces/
│   │   │   │   ├── page.tsx          # Trace list
│   │   │   │   └── [traceId]/
│   │   │   │       ├── page.tsx      # Trace detail
│   │   │   │       ├── graph/        # DAG view
│   │   │   │       └── timeline/     # Waterfall view
│   │   │   ├── sessions/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [sessionId]/
│   │   │   ├── analytics/
│   │   │   │   ├── costs/
│   │   │   │   ├── usage/
│   │   │   │   └── performance/
│   │   │   └── settings/
│   │   ├── api/                      # API routes (BFF)
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── core/                     # Design system primitives
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   ├── Select/
│   │   │   ├── Dialog/
│   │   │   ├── Dropdown/
│   │   │   ├── Tabs/
│   │   │   ├── Badge/
│   │   │   ├── Avatar/
│   │   │   ├── Tooltip/
│   │   │   └── ...
│   │   │
│   │   ├── data-display/             # Data visualization
│   │   │   ├── MetricCard/
│   │   │   ├── SparklineChart/
│   │   │   ├── AreaChart/
│   │   │   ├── HeatmapCalendar/
│   │   │   ├── CostBreakdownChart/
│   │   │   └── ModelDistributionPie/
│   │   │
│   │   ├── trace/                    # Trace-specific components
│   │   │   ├── TraceList/
│   │   │   ├── TraceRow/
│   │   │   ├── TraceDetail/
│   │   │   ├── SpanTree/
│   │   │   ├── SpanNode/
│   │   │   ├── SpanDetail/
│   │   │   ├── TimelineWaterfall/
│   │   │   ├── ExecutionGraph/
│   │   │   └── TraceFilters/
│   │   │
│   │   ├── session/                  # Session components
│   │   │   ├── SessionList/
│   │   │   ├── ConversationReplay/
│   │   │   └── ContextUsageChart/
│   │   │
│   │   ├── layout/                   # Layout components
│   │   │   ├── Sidebar/
│   │   │   ├── Header/
│   │   │   ├── CommandPalette/
│   │   │   ├── TimeRangeSelector/
│   │   │   └── EnvironmentSwitcher/
│   │   │
│   │   └── shared/                   # Shared utilities
│   │       ├── CodeBlock/
│   │       ├── JsonViewer/
│   │       ├── CopyButton/
│   │       ├── EmptyState/
│   │       └── LoadingStates/
│   │
│   ├── styles/                       # vanilla-extract styles
│   │   ├── tokens.css.ts             # Design tokens
│   │   ├── sprinkles.css.ts          # Atomic utilities
│   │   ├── layers.css.ts             # CSS layers
│   │   ├── themes/
│   │   │   ├── light.css.ts          # Pearl White theme
│   │   │   └── dark.css.ts           # Future dark mode
│   │   └── recipes/                  # Component recipes
│   │       ├── button.css.ts
│   │       ├── input.css.ts
│   │       └── ...
│   │
│   ├── lib/                          # Utilities
│   │   ├── api/                      # API client
│   │   │   ├── client.ts
│   │   │   ├── traces.ts
│   │   │   ├── sessions.ts
│   │   │   └── analytics.ts
│   │   ├── hooks/                    # Custom hooks
│   │   │   ├── useTraces.ts
│   │   │   ├── useWebSocket.ts       # RabbitMQ STOMP WebSocket connection
│   │   │   ├── useRealTimeEvents.ts  # Subscribe to RabbitMQ events
│   │   │   ├── useTimeRange.ts
│   │   │   └── useFilters.ts
│   │   ├── utils/                    # Pure utilities
│   │   │   ├── formatters.ts
│   │   │   ├── date.ts
│   │   │   ├── tokens.ts
│   │   │   └── cost.ts
│   │   └── constants/
│   │       ├── models.ts
│   │       └── routes.ts
│   │
│   ├── stores/                       # Client state
│   │   ├── ui.ts                     # UI state (Zustand)
│   │   ├── filters.ts                # Filter state (Jotai)
│   │   └── preferences.ts            # User preferences
│   │
│   └── types/                        # TypeScript types
│       ├── trace.ts
│       ├── span.ts
│       ├── session.ts
│       └── api.ts
│
├── public/
│   ├── fonts/                        # Self-hosted fonts
│   └── icons/
│
├── .storybook/
├── tests/
│   ├── e2e/
│   └── unit/
│
├── next.config.mjs
├── tsconfig.json
├── package.json
└── README.md
```

### 4.2 Backend API Reference (from Server Swagger)

The dashboard consumes the following REST API endpoints from the backend:

#### Trace Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/traces` | Create a new trace |
| `GET` | `/traces` | List traces with filters (status, time range, tags, user, session) |
| `GET` | `/traces/{traceId}` | Get single trace with spans tree |
| `PATCH` | `/traces/{traceId}` | Update trace status/output/metadata |
| `GET` | `/traces/{traceId}/graph` | Get DAG representation (JSON, DOT, Mermaid) |
| `GET` | `/traces/{traceId}/stats` | Get span statistics for trace |
| `GET` | `/traces/{traceId}/validate` | Validate trace hierarchy |
| `GET` | `/traces/{traceId}/spans` | Get paginated spans |

#### Span Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/traces/{traceId}/spans` | Create span within trace |
| `PATCH` | `/spans/{spanId}?trace_id=` | Update span (status, output, tokens, cost) |
| `GET` | `/spans/{spanId}/children?trace_id=` | Get child spans |
| `POST` | `/spans/{spanId}/events` | Add event to span |

#### LLM Utility Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/llm/parse` | Parse raw LLM response (auto-detect provider) |
| `POST` | `/llm/tokens` | Count tokens for text or messages |
| `POST` | `/llm/cost` | Calculate cost for token usage |
| `POST` | `/llm/detect` | Detect LLM provider from response |

#### Analytics Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/analytics/costs` | Daily cost breakdown by model |
| `GET` | `/analytics/costs/summary` | Total cost summary for period |
| `GET` | `/analytics/costs/breakdown` | Cost grouped by model or provider |
| `GET` | `/analytics/tokens` | Token usage over time (hour/day) |
| `GET` | `/analytics/models` | Model usage statistics |
| `GET` | `/analytics/latency` | Latency percentiles (p50, p90, p95, p99) |
| `GET` | `/analytics/tools` | Tool call statistics |
| `GET` | `/analytics/pricing` | All available model pricing |

#### RAG Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/rag/retrieval` | Create retrieval span |
| `PATCH` | `/rag/retrieval/{spanId}?trace_id=` | Complete retrieval with results |
| `POST` | `/rag/reranking` | Create reranking span |
| `PATCH` | `/rag/reranking/{spanId}?trace_id=` | Complete reranking with results |
| `POST` | `/rag/embedding` | Create embedding span |
| `PATCH` | `/rag/embedding/{spanId}?trace_id=` | Complete embedding span |
| `POST` | `/rag/decision` | Log decision point |
| `POST` | `/rag/thought` | Log thought/reasoning step |
| `POST` | `/rag/chain-of-thought` | Log complete chain of thought |
| `GET` | `/rag/stats/{traceId}` | Get RAG pipeline statistics |
| `GET` | `/rag/decisions/{spanId}?trace_id=` | Get decisions for span |
| `GET` | `/rag/thoughts/{spanId}?trace_id=` | Get thoughts for span |

#### RAG Analytics Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/rag/analytics/retrieval` | Retrieval statistics |
| `GET` | `/rag/analytics/cache` | Cache hit/miss statistics |
| `GET` | `/rag/analytics/reranking` | Reranking statistics |
| `GET` | `/rag/analytics/vector-db` | Vector database performance |
| `GET` | `/rag/analytics/summary` | Document retrieval summary |
| `GET` | `/rag/analytics/decisions` | Decision/thought statistics |

#### Health Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Basic health check |
| `GET` | `/ready` | Readiness check (DB, buffer, RabbitMQ) |
| `GET` | `/stats` | Server statistics (buffer, cache, RabbitMQ) |

### 4.3 State Management Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              State Architecture                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                         Server State                                 │   │
│   │                       (TanStack Query)                               │   │
│   │                                                                      │   │
│   │   • Traces, Spans, Sessions, Analytics                              │   │
│   │   • Automatic caching & background refresh                          │   │
│   │   • Optimistic updates                                              │   │
│   │   • Pagination & infinite scroll                                    │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                         │
│                                    ▼                                         │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                        Streaming State                               │   │
│   │                  (RabbitMQ WebSocket + React State)                  │   │
│   │                                                                      │   │
│   │   • Live trace updates (trace.created/updated/completed)            │   │
│   │   • Real-time span completion (span.created/updated/completed)      │   │
│   │   • Event logging (event.logged)                                    │   │
│   │   • Connection status                                               │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                         │
│                                    ▼                                         │
│   ┌────────────────────────────┐      ┌─────────────────────────────────┐   │
│   │       UI State             │      │        Filter State             │   │
│   │       (Zustand)            │      │         (Jotai)                 │   │
│   │                            │      │                                  │   │
│   │   • Sidebar collapsed      │      │   • Time range                  │   │
│   │   • Active tab             │      │   • Status filters              │   │
│   │   • Modal open state       │      │   • Model filters               │   │
│   │   • Panel sizes            │      │   • Tag combinations            │   │
│   └────────────────────────────┘      │   • Search query                │   │
│                                        │   • Sort order                  │   │
│                                        └─────────────────────────────────┘   │
│                                                                              │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                       URL State                                      │   │
│   │                   (Next.js searchParams)                             │   │
│   │                                                                      │   │
│   │   • Shareable filter states                                         │   │
│   │   • Deep links to specific traces                                   │   │
│   │   • Browser back/forward support                                    │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.4 Data Fetching Patterns

#### Server Components (Default)

```
Page Request
     │
     ▼
┌─────────────────┐
│ Server Component│  ← Fetch data on server
│   (async)       │  ← No client bundle cost
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Client Islands │  ← Interactive parts only
│  (use client)   │
└─────────────────┘
```

#### Real-Time Data Flow

```
┌──────────────────────────────────────────────────────────────────────────┐
│                                                                           │
│   Initial Load                 Streaming Updates                          │
│   ────────────                 ─────────────────                          │
│                                                                           │
│   ┌─────────────┐              ┌─────────────┐                           │
│   │  useQuery   │              │  WebSocket  │                           │
│   │ (TanStack)  │              │   (STOMP)   │                           │
│   └──────┬──────┘              └──────┬──────┘                           │
│          │                            │                                   │
│          │ Initial data               │ RabbitMQ events                   │
│          ▼                            ▼                                   │
│   ┌─────────────────────────────────────────────────────────────────┐    │
│   │                      Query Cache                                 │    │
│   │                                                                  │    │
│   │   traces: [...] ◄─────────── Merge new traces                   │    │
│   │   spans: {...}  ◄─────────── Update span data                   │    │
│   └─────────────────────────────────────────────────────────────────┘    │
│          │                                                                │
│          ▼                                                                │
│   ┌─────────────────────────────────────────────────────────────────┐    │
│   │                         UI Update                                │    │
│   │              (React re-render with new data)                     │    │
│   └─────────────────────────────────────────────────────────────────┘    │
│                                                                           │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Page & Component Specifications

### 5.1 Dashboard Overview (`/`)

**Purpose:** High-level system health and key metrics at a glance.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  Time Range: [ Last 1 hour ▾ ]    Environment: [ Production ▾ ]       │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌────────┐ │
│   │  Total Traces   │  │  Total Tokens   │  │   Total Cost    │  │ Errors │ │
│   │                 │  │                 │  │                 │  │        │ │
│   │    12,847       │  │     2.1M        │  │    $847.20      │  │  1.2%  │ │
│   │   ▁▂▃▄▅▆▇█▇▆▅▄  │  │   ▂▃▄▅▆▇█▇▆▅▄▃  │  │   ▁▂▃▄▅▆▇█▇▆▅▄  │  │  ▇▅▃▂▁ │ │
│   │   +12% vs prev  │  │   +8% vs prev   │  │   +15% vs prev  │  │  -0.3% │ │
│   └─────────────────┘  └─────────────────┘  └─────────────────┘  └────────┘ │
│                                                                               │
│   ┌─────────────────────────────────────┐  ┌─────────────────────────────┐  │
│   │  Token Usage by Model               │  │  Cost Distribution          │  │
│   │  ─────────────────────────          │  │  ────────────────           │  │
│   │                                     │  │                             │  │
│   │  ████████████████░░░░  GPT-4  65%   │  │       ┌─────────┐          │  │
│   │  ████████░░░░░░░░░░░░  Claude 25%   │  │      ╱    GPT-4  ╲         │  │
│   │  ████░░░░░░░░░░░░░░░░  GPT-3.5 8%   │  │     │   $551.68   │        │  │
│   │  ██░░░░░░░░░░░░░░░░░░  Other   2%   │  │      ╲  (65.1%)  ╱         │  │
│   │                                     │  │       └─────────┘          │  │
│   └─────────────────────────────────────┘  └─────────────────────────────┘  │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  Recent Traces                                               View All → │  │
│   ├───────────────────────────────────────────────────────────────────────┤  │
│   │  ● Customer Support Query          GPT-4    1.2s    $0.08    2s ago   │  │
│   │  ● Product Search Agent            Claude   0.8s    $0.12   15s ago   │  │
│   │  ○ RAG Pipeline (running)          GPT-4    —       —       30s ago   │  │
│   │  ● Code Review Assistant           GPT-4    2.1s    $0.15    1m ago   │  │
│   │  ✕ Failed Embedding Call           Ada      0.1s    $0.001   2m ago   │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `MetricCard` — Hero metric with sparkline and comparison
- `ModelUsageBar` — Stacked horizontal bar chart
- `CostPieChart` — Donut chart with center stat
- `RecentTracesList` — Compact trace list with live updates

---

### 5.2 Trace List (`/traces`)

**Purpose:** Browse, search, and filter all traces with real-time updates.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  🔍 Search traces...                     [ Last 1 hour ▾ ] [ Live 🔴 ] │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌─────────────────────────────────────────┬─────────────────────────────┐  │
│   │  FILTERS                                │                             │  │
│   │  ───────                                │                             │  │
│   │                                         │                             │  │
│   │  Status                                 │  ┌─────────────────────────┐│  │
│   │  ○ All (12,847)                        │  │ TRACE                   ││  │
│   │  ○ Success (12,542)                    │  ├─────────────────────────┤│  │
│   │  ○ Error (189)                         │  │ ▸ Customer Support...   ││  │
│   │  ○ Running (116)                       │  │   GPT-4 · 1.2s · $0.08  ││  │
│   │                                         │  │   user-4521 · 2s ago    ││  │
│   │  Model                                  │  ├─────────────────────────┤│  │
│   │  ☑ GPT-4 (8,234)                       │  │ ▸ Product Search Agent  ││  │
│   │  ☑ Claude-3 (2,891)                    │  │   Claude · 0.8s · $0.12 ││  │
│   │  ☐ GPT-3.5 (1,456)                     │  │   user-8832 · 15s ago   ││  │
│   │  ☐ Gemini (266)                        │  ├─────────────────────────┤│  │
│   │                                         │  │ ○ RAG Pipeline          ││  │
│   │  Latency                                │  │   GPT-4 · running...    ││  │
│   │  ━━━━━●━━━━━━━━━━━━                    │  │   user-2211 · 30s ago   ││  │
│   │  0ms            5000ms                  │  ├─────────────────────────┤│  │
│   │                                         │  │ ▸ Code Review Assistant ││  │
│   │  Tags                                   │  │   GPT-4 · 2.1s · $0.15  ││  │
│   │  [ production ] [ × ]                   │  │   user-9912 · 1m ago    ││  │
│   │  [ customer-support ] [ × ]             │  ├─────────────────────────┤│  │
│   │  [ + Add tag filter ]                   │  │ ✕ Failed Embedding      ││  │
│   │                                         │  │   Ada · 0.1s · ERROR    ││  │
│   │  ───────────────                        │  │   user-1122 · 2m ago    ││  │
│   │  [ Clear all filters ]                  │  ├─────────────────────────┤│  │
│   │                                         │  │         ...             ││  │
│   │                                         │  │   (virtualized list)    ││  │
│   └─────────────────────────────────────────┴─────────────────────────────┘  │
│                                                                               │
│   Showing 1-50 of 12,847 traces                               [ ← 1 2 3 → ]  │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `TraceFilters` — Faceted filter sidebar
- `TraceList` — Virtualized list with real-time updates
- `TraceRow` — Compact trace summary with status, model, latency, cost
- `TagFilter` — Multi-select tag chips
- `LatencySlider` — Range slider for latency filtering
- `LiveIndicator` — Pulsing indicator when streaming is active

---

### 5.3 Trace Detail (`/traces/[traceId]`)

**Purpose:** Deep dive into a single trace with full span tree and details.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ← Back to Traces    Customer Support Query #4521                           │
│                                                                               │
│   ┌─────────────────────────────────────────────────────────────────────────┐│
│   │ Status: ● Success   Duration: 1.24s   Tokens: 2,847   Cost: $0.085      ││
│   │ User: user-4521     Session: sess-abc123     Started: 2 minutes ago     ││
│   └─────────────────────────────────────────────────────────────────────────┘│
│                                                                               │
│   [ Span Tree ]  [ Timeline ]  [ Graph ]  [ Raw JSON ]                       │
│   ════════════                                                                │
│                                                                               │
│   ┌────────────────────────────────────┬──────────────────────────────────┐  │
│   │  SPAN TREE                         │  SPAN DETAILS                    │  │
│   │  ─────────                         │  ────────────                    │  │
│   │                                    │                                  │  │
│   │  ▼ agent-executor         1.24s   │  gpt-4-completion                │  │
│   │    │                              │  ══════════════════              │  │
│   │    ├─ ▼ llm: gpt-4        0.82s   │                                  │  │
│   │    │    └─ token-count    0.01s   │  Type:      LLM                  │  │
│   │    │                              │  Model:     gpt-4-turbo          │  │
│   │    ├─ ▼ tool: search      0.31s   │  Provider:  OpenAI               │  │
│   │    │    ├─ embedding      0.12s   │  Duration:  820ms                │  │
│   │    │    └─ vector-query   0.19s   │                                  │  │
│   │    │                              │  ─────────────────────────────   │  │
│   │    └─ ▸ llm: gpt-4 ◀──────0.11s   │                                  │  │
│   │                     (selected)    │  Tokens                          │  │
│   │                                    │  ┌────────┬────────┬──────────┐ │  │
│   │                                    │  │ Prompt │ Compl. │  Total   │ │  │
│   │                                    │  │  1,247 │   412  │  1,659   │ │  │
│   │                                    │  └────────┴────────┴──────────┘ │  │
│   │                                    │                                  │  │
│   │                                    │  Cost: $0.0498                   │  │
│   │                                    │                                  │  │
│   │                                    │  ─────────────────────────────   │  │
│   │                                    │                                  │  │
│   │                                    │  INPUT                           │  │
│   │                                    │  ┌──────────────────────────┐   │  │
│   │                                    │  │ {                        │   │  │
│   │                                    │  │   "messages": [          │   │  │
│   │                                    │  │     {"role": "system"... │   │  │
│   │                                    │  └──────────────────────────┘   │  │
│   │                                    │                                  │  │
│   │                                    │  OUTPUT                          │  │
│   │                                    │  ┌──────────────────────────┐   │  │
│   │                                    │  │ "I'll help you with..."  │   │  │
│   │                                    │  └──────────────────────────┘   │  │
│   └────────────────────────────────────┴──────────────────────────────────┘  │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `TraceHeader` — Summary stats, metadata
- `SpanTree` — Collapsible tree with timing bars
- `SpanNode` — Individual span with type icon and duration
- `SpanDetail` — Full span information panel
- `InputOutputViewer` — Formatted JSON/text with syntax highlighting
- `TokenBreakdown` — Table showing prompt/completion/total tokens

---

### 5.4 Timeline View (`/traces/[traceId]/timeline`)

**Purpose:** Waterfall visualization showing execution sequence and bottlenecks.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ← Back    Customer Support Query #4521    [ Span Tree ] [ Timeline ]       │
│                                                           ════════════       │
│                                                                               │
│   ┌─────────────────────────────────────────────────────────────────────────┐│
│   │  0ms        200ms        400ms        600ms        800ms       1000ms   ││
│   │  │           │            │            │            │            │      ││
│   │  ▼           ▼            ▼            ▼            ▼            ▼      ││
│   ├─────────────────────────────────────────────────────────────────────────┤│
│   │                                                                          ││
│   │  agent-executor ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ││
│   │                                                                          ││
│   │    llm: gpt-4   ████████████████████████████████████████░░░░░░░░░░░░░░░ ││
│   │                 0ms                                    820ms             ││
│   │                                                                          ││
│   │    tool: search                                 ░░░░░░░████████████░░░░░ ││
│   │                                                 820ms           1130ms   ││
│   │                                                                          ││
│   │      embedding                                  ░░░░░░░████░░░░░░░░░░░░░ ││
│   │                                                                          ││
│   │      vector-query                               ░░░░░░░░░░░████████░░░░░ ││
│   │                                                                          ││
│   │    llm: gpt-4                                                    ░░░████ ││
│   │                                                                 1130ms   ││
│   │                                                                          ││
│   ├─────────────────────────────────────────────────────────────────────────┤│
│   │  Legend:  ████ LLM   ████ Tool   ████ Retrieval   ████ Embedding        ││
│   └─────────────────────────────────────────────────────────────────────────┘│
│                                                                               │
│   Click on any span to view details                                          │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `TimelineWaterfall` — Gantt-style chart using Visx
- `TimelineRow` — Individual span bar with hover details
- `TimeAxis` — Time scale with zoom controls
- `TimelineLegend` — Color-coded span type legend

---

### 5.5 Execution Graph (`/traces/[traceId]/graph`)

**Purpose:** DAG visualization showing agent decision flow and data dependencies.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ← Back    Customer Support Query    [ Span Tree ] [ Timeline ] [ Graph ]   │
│                                                                  ═════════   │
│                                                                               │
│   ┌─────────────────────────────────────────────────────────────────────────┐│
│   │  [ Zoom + ]  [ Zoom - ]  [ Fit ]  [ Fullscreen ]                        ││
│   ├─────────────────────────────────────────────────────────────────────────┤│
│   │                                                                          ││
│   │                      ┌─────────────────┐                                ││
│   │                      │  agent-executor │                                ││
│   │                      │      ●────      │                                ││
│   │                      └────────┬────────┘                                ││
│   │                               │                                          ││
│   │               ┌───────────────┼───────────────┐                         ││
│   │               │               │               │                         ││
│   │               ▼               ▼               ▼                         ││
│   │       ┌───────────────┐ ┌───────────┐ ┌───────────────┐                 ││
│   │       │   LLM Call    │ │   Tool    │ │   LLM Call    │                 ││
│   │       │   gpt-4       │ │  search   │ │   gpt-4       │                 ││
│   │       │   820ms       │ │  310ms    │ │   110ms       │                 ││
│   │       └───────────────┘ └─────┬─────┘ └───────────────┘                 ││
│   │                               │                                          ││
│   │                   ┌───────────┴───────────┐                             ││
│   │                   │                       │                             ││
│   │                   ▼                       ▼                             ││
│   │           ┌───────────────┐       ┌───────────────┐                     ││
│   │           │   embedding   │       │ vector-query  │                     ││
│   │           │    Ada-002    │       │   Pinecone    │                     ││
│   │           │    120ms      │       │    190ms      │                     ││
│   │           └───────────────┘       └───────────────┘                     ││
│   │                                                                          ││
│   │  ┌──────────────────────────────────────────────────────────────────┐   ││
│   │  │ Minimap                                                           │   ││
│   │  │  ┌─────┐                                                         │   ││
│   │  │  │ ▓▓▓ │ ← You are here                                          │   ││
│   │  │  └─────┘                                                         │   ││
│   │  └──────────────────────────────────────────────────────────────────┘   ││
│   └─────────────────────────────────────────────────────────────────────────┘│
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `ExecutionGraph` — ReactFlow-based DAG
- `GraphNode` — Custom node with span info
- `GraphEdge` — Animated edge with data flow
- `GraphMinimap` — Navigation overview
- `GraphControls` — Zoom, fit, fullscreen

---

### 5.6 Sessions View (`/sessions`)

**Purpose:** Browse multi-turn conversations and user journeys.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   Sessions                                              [ Last 24 hours ▾ ]  │
│                                                                               │
│   ┌─────────────────────────────────────────────────────────────────────────┐│
│   │  SESSION                      USER         TURNS    TOKENS    DURATION  ││
│   ├─────────────────────────────────────────────────────────────────────────┤│
│   │                                                                          ││
│   │  ▸ Customer Support Chat      user-4521      12     14,521    4m 32s    ││
│   │    sess-abc123                                                           ││
│   │    Started 5 minutes ago · Last activity 30s ago                        ││
│   │                                                                          ││
│   │  ▸ Product Research Agent     user-8832       8      8,234    2m 15s    ││
│   │    sess-def456                                                           ││
│   │    Started 15 minutes ago · Completed                                    ││
│   │                                                                          ││
│   │  ▸ Code Assistant Session     user-2211      24     31,847    12m 08s   ││
│   │    sess-ghi789                                                           ││
│   │    Started 1 hour ago · Last activity 45m ago                           ││
│   │                                                                          ││
│   └─────────────────────────────────────────────────────────────────────────┘│
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

### 5.7 Session Detail (`/sessions/[sessionId]`)

**Purpose:** Conversation replay with context window monitoring.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ← Sessions    Customer Support Chat                                        │
│                 sess-abc123 · user-4521                                      │
│                                                                               │
│   ┌─────────────────────────────────────────────────────────────────────────┐│
│   │  Duration: 4m 32s   Turns: 12   Total Tokens: 14,521   Cost: $0.436     ││
│   └─────────────────────────────────────────────────────────────────────────┘│
│                                                                               │
│   ┌───────────────────────────────────────┬─────────────────────────────────┐│
│   │  CONVERSATION REPLAY                  │  CONTEXT USAGE                  ││
│   │  ────────────────────                 │  ─────────────                  ││
│   │                                       │                                  ││
│   │  ◀ ▶ ⏸  Turn 7 of 12                 │  ┌────────────────────────────┐ ││
│   │                                       │  │ ████████████████░░░░░░░░ │ ││
│   │  ┌─────────────────────────────────┐ │  │ 12,847 / 16,000 tokens    │ ││
│   │  │ 👤 User                          │ │  │ 80.3% context used        │ ││
│   │  │                                  │ │  └────────────────────────────┘ ││
│   │  │ "I need help with my order      │ │                                  ││
│   │  │  #12345. It hasn't arrived."    │ │  Token usage per turn:          ││
│   │  └─────────────────────────────────┘ │  ┌────────────────────────────┐ ││
│   │                     │                 │  │                            │ ││
│   │                     ▼                 │  │     ▁▂▃▄▅▆▇█              │ ││
│   │  ┌─────────────────────────────────┐ │  │     1 2 3 4 5 6 7          │ ││
│   │  │ 🤖 Assistant                     │ │  │           Turn            │ ││
│   │  │                                  │ │  └────────────────────────────┘ ││
│   │  │ "I'll look up order #12345 for │ │                                  ││
│   │  │  you. One moment please..."     │ │  ⚠️ Context overflow warning   ││
│   │  │                                  │ │  at turn 10                    ││
│   │  │  → Tool Call: lookup_order      │ │                                  ││
│   │  │    { "order_id": "12345" }      │ │                                  ││
│   │  └─────────────────────────────────┘ │                                  ││
│   │                                       │                                  ││
│   └───────────────────────────────────────┴─────────────────────────────────┘│
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `ConversationReplay` — Turn-by-turn playback
- `ConversationTurn` — Message bubble with metadata
- `ContextUsageChart` — Area chart showing token growth
- `ContextMeter` — Visual gauge of context window usage
- `ReplayControls` — Playback navigation

---

### 5.8 Analytics — Cost Dashboard (`/analytics/costs`)

**Purpose:** Cost breakdown and spending trends.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   Cost Analytics                                        [ Last 30 days ▾ ]   │
│                                                                               │
│   ┌─────────────────────────────────────────────────────────────────────────┐│
│   │                                                                          ││
│   │  Total Spend              Daily Average            Projected Monthly     ││
│   │                                                                          ││
│   │   $12,847.20               $428.24                   $12,847.20         ││
│   │   ▁▂▃▄▅▆▇█▇▆▅▄▃           +12% vs prev               Within budget     ││
│   │                                                                          ││
│   └─────────────────────────────────────────────────────────────────────────┘│
│                                                                               │
│   ┌──────────────────────────────────────────────────────────────────────┐   │
│   │  Daily Cost Trend                                                     │   │
│   │  ─────────────────                                                    │   │
│   │                                                                       │   │
│   │   $600 │                           ╭────╮                             │   │
│   │        │                      ╭────╯    ╰───╮                        │   │
│   │   $400 │      ╭───╮     ╭────╯              ╰───╮                    │   │
│   │        │  ╭───╯   ╰─────╯                       ╰────╮               │   │
│   │   $200 │──╯                                          ╰───            │   │
│   │        │                                                              │   │
│   │     $0 └──────────────────────────────────────────────────────────   │   │
│   │          Dec 1        Dec 8        Dec 15       Dec 22       Dec 29  │   │
│   │                                                                       │   │
│   │   Legend:  ━━ GPT-4   ━━ Claude   ━━ GPT-3.5   ━━ Embeddings         │   │
│   └──────────────────────────────────────────────────────────────────────┘   │
│                                                                               │
│   ┌────────────────────────────────┐  ┌────────────────────────────────────┐ │
│   │  Cost by Model                 │  │  Cost by Feature                   │ │
│   │  ─────────────                 │  │  ───────────────                   │ │
│   │                                │  │                                    │ │
│   │  GPT-4-Turbo    ████████ 65%  │  │  Customer Support  ████████ 42%   │ │
│   │  Claude-3       ████░░░░ 22%  │  │  Product Search    █████░░░ 28%   │ │
│   │  GPT-3.5        ██░░░░░░  8%  │  │  Code Assistant    ███░░░░░ 18%   │ │
│   │  Ada-002        █░░░░░░░  5%  │  │  Other             ██░░░░░░ 12%   │ │
│   │                                │  │                                    │ │
│   └────────────────────────────────┘  └────────────────────────────────────┘ │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `CostTrendChart` — Multi-series area chart (ECharts)
- `CostByModelChart` — Horizontal bar chart
- `CostByFeatureChart` — Horizontal bar chart
- `SpendMetricCard` — Hero metric with trend

---

## 6. Data Visualization Strategy

### 6.1 Chart Library Selection

| Chart Type | Library | Rationale |
|------------|---------|-----------|
| **Sparklines** | Visx | Lightweight, inline, no axis needed |
| **Area/Line Charts** | ECharts | Handles 100K+ points, zoom, tooltips |
| **Bar Charts** | Visx | Full control over aesthetics |
| **Pie/Donut** | Visx | Animated, accessible |
| **Heatmaps** | ECharts | Calendar heatmaps, matrix views |
| **Waterfall/Gantt** | Visx | Timeline visualization |
| **DAG Graphs** | ReactFlow | Interactive node graphs |

### 6.2 Chart Design Principles

| Principle | Implementation |
|-----------|----------------|
| **No 3D effects** | Flat 2D charts only |
| **Subtle gridlines** | `--border-subtle` color, dashed |
| **Clear axis labels** | Monospace font, formatted numbers |
| **Hover states** | Elevated tooltip with details |
| **Consistent colors** | Use semantic color tokens |
| **Responsive** | SVG-based, resize gracefully |
| **Accessible** | Patterns for colorblind users |

### 6.3 Number Formatting

| Type | Format | Example |
|------|--------|---------|
| Token counts | Compact notation | `2.1M`, `14.5K` |
| Cost | USD with precision | `$847.20`, `$0.0498` |
| Duration | Adaptive units | `1.2s`, `820ms`, `2m 15s` |
| Percentages | One decimal | `65.3%` |
| Timestamps | Relative + absolute | `2 min ago (14:32:15)` |

---

## 7. Real-Time & Streaming

### 7.1 RabbitMQ WebSocket Connection Management

The backend publishes real-time events to RabbitMQ. The dashboard connects via a WebSocket gateway (STOMP over WebSocket) to subscribe to these events for live updates.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                     Real-Time Update Flow (RabbitMQ)                          │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│   ┌───────────────┐     ┌───────────────┐     ┌───────────────────────────┐  │
│   │  WebSocket    │────▶│  Event Buffer │────▶│  TanStack Query Cache     │  │
│   │  (STOMP)      │     │  (debounced)  │     │  (merge updates)          │  │
│   └───────────────┘     └───────────────┘     └───────────────────────────┘  │
│          │                                                │                   │
│          │ RabbitMQ Events:                               │                   │
│          │ • trace.created/updated/completed              ▼                   │
│          │ • span.created/updated/completed      ┌───────────────────────┐   │
│          │ • event.logged                        │  React Re-render      │   │
│          ▼                                       │  (optimized)          │   │
│   ┌───────────────┐                              └───────────────────────┘   │
│   │  Connection   │                                                          │
│   │  Status UI    │                                                          │
│   └───────────────┘                                                          │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

#### RabbitMQ Event Message Envelope

All events from RabbitMQ follow this envelope structure:

```typescript
interface EventMessage<T = unknown> {
  id: string;           // Unique event ID (UUID)
  type: EventType;      // Event type (e.g., 'trace.created')
  timestamp: string;    // ISO 8601 timestamp
  projectId: string;    // Project ID for filtering
  data: T;              // Event payload (Trace, Span, etc.)
}

type EventType =
  | 'trace.created'
  | 'trace.updated'
  | 'trace.completed'
  | 'span.created'
  | 'span.updated'
  | 'span.completed'
  | 'event.logged';
```

#### RabbitMQ Configuration

| Setting | Value | Description |
|---------|-------|-------------|
| Exchange | `intercept.events` | Topic exchange for all events |
| Routing Key | Event type (e.g., `trace.created`) | Used for topic filtering |
| Dead Letter Exchange | `intercept.dlx` | Failed message handling |
| Message TTL | 24 hours | Dead letter queue retention |

### 7.2 Update Strategies

| Scenario | Strategy |
|----------|----------|
| **Trace list** | Prepend new traces, limit visible to 100 |
| **Single trace view** | Merge span updates, animate changes |
| **Dashboard metrics** | Debounce updates (500ms), animate counters |
| **Session replay** | Queue turns, show "new messages" indicator |

### 7.3 Connection States

| State | UI Treatment |
|-------|--------------|
| **Connected** | Green dot, "Live" badge |
| **Connecting** | Pulsing yellow dot |
| **Disconnected** | Red dot, "Reconnecting..." |
| **Error** | Red dot, error message, retry button |

---

## 8. Performance Optimization

### 8.1 Virtualization Strategy

| Component | Technique |
|-----------|-----------|
| **Trace List** | TanStack Virtual with 50 overscan |
| **Span Tree** | Lazy expand, virtualize >50 children |
| **Session List** | TanStack Virtual |
| **Log Viewer** | TanStack Virtual with line anchoring |

### 8.2 Data Loading Patterns

| Pattern | Usage |
|---------|-------|
| **Pagination** | Trace list (50 per page) |
| **Infinite Scroll** | Session traces |
| **Prefetch** | Next page on hover |
| **Stale-While-Revalidate** | Dashboard metrics |
| **Lazy Load** | Large span payloads |

### 8.3 Bundle Optimization

| Technique | Implementation |
|-----------|----------------|
| **Code Splitting** | Per-route chunks |
| **Dynamic Imports** | Charts, graph libraries |
| **Tree Shaking** | ES modules, sideEffects: false |
| **Font Subsetting** | Only used characters |
| **Image Optimization** | Next.js Image, WebP |

### 8.4 Render Optimization

| Technique | Implementation |
|-----------|----------------|
| **React.memo** | All list items |
| **useMemo** | Expensive computations |
| **useCallback** | Event handlers |
| **Suspense Boundaries** | Per-section loading |
| **Transitions** | useTransition for filters |

---

## 9. Sprint Breakdown

### Sprint 1-2: Foundation (Weeks 1-4)

#### Week 1-2: Core Setup

**Deliverables:**
- [x] Next.js 14 project initialization
- [x] vanilla-extract configuration (using CSS Modules instead for simpler setup)
- [x] Design token system (`globals.css` with CSS custom properties)
- [x] Base component primitives (Button, Input, Select)
- [x] Layout shell (Sidebar, Header)
- [x] TanStack Query setup
- [x] API client scaffold
- [ ] Storybook configuration

#### Week 3-4: Trace List MVP

**Deliverables:**
- [x] Trace list page with mock data
- [x] TraceRow component
- [x] Basic filtering (status, time range)
- [x] RabbitMQ WebSocket connection hook (STOMP)
- [x] Real-time trace updates via RabbitMQ events
- [x] Pagination

**Success Criteria:**
- ✅ Traces appear in list within 100ms of creation
- ✅ Filter by status works
- ✅ Live indicator shows connection status

---

### Sprint 3-4: Trace Detail (Weeks 5-8)

#### Week 5-6: Span Tree

**Deliverables:**
- [x] Trace detail page
- [x] SpanTree component (collapsible)
- [x] SpanNode with type icons
- [x] SpanDetail panel
- [x] Input/Output JSON viewer
- [x] Token breakdown table

#### Week 7-8: Timeline & Graph

**Deliverables:**
- [x] TimelineWaterfall (Visx)
- [x] Timeline row interactions
- [x] ExecutionGraph (ReactFlow)
- [x] Graph node styling
- [x] Minimap and controls
- [x] Tab navigation between views

**Success Criteria:**
- ✅ 1000-span trace renders in <500ms
- ✅ Timeline shows accurate durations
- ✅ Graph is zoomable and pannable

---

### Sprint 5-6: LLM Insights & Analytics (Weeks 9-12)

#### Week 9-10: LLM-Specific UI

**Deliverables:**
- [x] LLM span detail view (model, tokens, cost)
- [x] Token breakdown visualization
- [x] Cost calculation display
- [x] Tool call timeline
- [x] Prompt/completion syntax highlighting

#### Week 11-12: Analytics Dashboard

**Deliverables:**
- [x] Dashboard overview page
- [x] MetricCard with sparklines
- [x] CostTrendChart (Recharts - using SVG)
- [x] Model distribution charts
- [x] Cost analytics page
- [x] Usage analytics page

**Success Criteria:**
- ✅ Dashboard loads in <1s
- ✅ Charts handle 30 days of data smoothly
- ✅ Real-time metric updates

---

### Sprint 7-8: Sessions & Polish (Weeks 13-16)

#### Week 13-14: Session Management

**Deliverables:**
- [x] Session list page
- [x] Session detail page
- [x] ConversationReplay component
- [x] ContextUsageChart
- [x] Turn-by-turn navigation

#### Week 15-16: Polish & SDK Docs

**Deliverables:**
- [x] Command palette (⌘K)
- [x] Global search
- [x] Keyboard shortcuts
- [x] Empty states
- [x] Error states
- [x] Loading skeletons
- [x] SDK integration guide UI
- [x] Setup wizard

**Success Criteria:**
- ✅ Full keyboard navigation
- ✅ All empty/error states designed
- ✅ SDK setup takes <5 minutes

---

## 10. Component Library

### 10.1 Core Components

| Component | Status | Priority |
|-----------|--------|----------|
| `Button` | Required | P0 |
| `Input` | Required | P0 |
| `Select` | Required | P0 |
| `Checkbox` | Required | P0 |
| `RadioGroup` | Required | P0 |
| `Switch` | Required | P1 |
| `Textarea` | Required | P1 |
| `Slider` | Required | P1 |

### 10.2 Feedback Components

| Component | Status | Priority |
|-----------|--------|----------|
| `Badge` | Required | P0 |
| `Tooltip` | Required | P0 |
| `Toast` | Required | P0 |
| `Dialog` | Required | P0 |
| `Popover` | Required | P1 |
| `Alert` | Required | P1 |
| `Progress` | Required | P1 |

### 10.3 Navigation Components

| Component | Status | Priority |
|-----------|--------|----------|
| `Tabs` | Required | P0 |
| `Dropdown` | Required | P0 |
| `Breadcrumb` | Required | P1 |
| `Pagination` | Required | P1 |
| `CommandPalette` | Required | P1 |

### 10.4 Data Display Components

| Component | Status | Priority |
|-----------|--------|----------|
| `Table` | Required | P0 |
| `DataGrid` | Required | P0 |
| `VirtualList` | Required | P0 |
| `JsonViewer` | Required | P0 |
| `CodeBlock` | Required | P0 |
| `MetricCard` | Required | P0 |
| `SparklineChart` | Required | P0 |
| `AreaChart` | Required | P1 |
| `BarChart` | Required | P1 |
| `PieChart` | Required | P1 |

### 10.5 Trace-Specific Components

| Component | Status | Priority |
|-----------|--------|----------|
| `TraceList` | Required | P0 |
| `TraceRow` | Required | P0 |
| `SpanTree` | Required | P0 |
| `SpanNode` | Required | P0 |
| `SpanDetail` | Required | P0 |
| `TimelineWaterfall` | Required | P1 |
| `ExecutionGraph` | Required | P1 |
| `ConversationReplay` | Required | P2 |

---

## Appendix

### A. Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘ K` | Open command palette |
| `⌘ /` | Focus search |
| `⌘ 1-5` | Navigate main sections |
| `↑ ↓` | Navigate list items |
| `Enter` | Open selected item |
| `Esc` | Close modal/panel |
| `⌘ .` | Toggle live updates |
| `⌘ E` | Toggle environment |
| `?` | Show shortcuts |

### B. Browser Support

| Browser | Version |
|---------|---------|
| Chrome | Last 2 versions |
| Firefox | Last 2 versions |
| Safari | Last 2 versions |
| Edge | Last 2 versions |

### C. Accessibility Requirements

| Requirement | Implementation |
|-------------|----------------|
| WCAG 2.1 AA | Minimum compliance |
| Keyboard Navigation | Full support |
| Screen Readers | ARIA labels, roles |
| Color Contrast | 4.5:1 minimum |
| Focus Indicators | Visible focus rings |
| Motion Reduction | respect prefers-reduced-motion |

### D. Design File Structure

```
design/
├── figma/
│   ├── Intercept-DesignSystem.fig
│   ├── Intercept-Components.fig
│   └── Intercept-Pages.fig
├── tokens/
│   └── tokens.json (exported from Figma)
└── assets/
    ├── icons/
    └── illustrations/
```

---

*Document Version: 1.0*  
*Last Updated: December 2024*  
*Design System: Pearl White Edition*


