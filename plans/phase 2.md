# Intercept Dashboard — Frontend Architecture Plan
## Phase 2: Prompt Engineering & Management UI

**Timeline:** 12 weeks (aligned with backend)  
**Team Size:** 2 Frontend Engineers + 1 Full-stack  
**Design Philosophy:** Premium, Developer-First, Git-Inspired  
**Version:** 1.0  
**Prerequisite:** Phase 1 Complete (Tracing & Observability Visualization)

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Visual Design System Extensions](#2-visual-design-system-extensions)
3. [Technology Stack Additions](#3-technology-stack-additions)
4. [Application Architecture](#4-application-architecture)
5. [Page & Component Specifications](#5-page--component-specifications)
6. [Editor & Diff Visualization](#6-editor--diff-visualization)
7. [Playground Architecture](#7-playground-architecture)
8. [Real-Time & Streaming](#8-real-time--streaming)
9. [Performance Optimization](#9-performance-optimization)
10. [Sprint Breakdown](#10-sprint-breakdown)
11. [Component Library Extensions](#11-component-library-extensions)

---

## 1. Design Philosophy

### 1.1 Core Principles (Extended from Phase 1)

| Principle | Description |
|-----------|-------------|
| **Git-Like Experience** | Familiar version control metaphors — commits, diffs, branches |
| **IDE-Grade Editor** | Monaco-powered editing with syntax highlighting and autocomplete |
| **Side-by-Side Comparison** | Always compare — versions, models, outputs |
| **Progressive Disclosure** | Simple by default, power features revealed on demand |
| **Instant Feedback** | Real-time validation, cost estimation, preview rendering |

### 1.2 Design Inspiration

Drawing from best-in-class developer tools:

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│  ┌────────┐                                                                      │
│  │  Logo  │   Prompts / customer-support-agent              [ v5 ▾ ] [ Deploy ] │
│  └────────┘                                                                      │
├──────────────┬──────────────────────────────────────────────────────────────────┤
│              │                                                                   │
│   ┌──────┐   │   ┌─────────────────────────────────────────────────────────────┐│
│   │ APM  │   │   │  PROMPT EDITOR                                              ││
│   ├──────┤   │   │  ═══════════════                                            ││
│   │Traces│   │   │                                                              ││
│   ├──────┤   │   │  You are a helpful customer support agent for               ││
│   │Prompts◀──│   │  {{company_name}}.                                           ││
│   ├──────┤   │   │                                                              ││
│   │ Play-│   │   │  {{include:safety-guidelines}}                               ││
│   │ ground   │   │                                                              ││
│   ├──────┤   │   │  Customer: {{user_message}}                                  ││
│   │Sessions  │   │                                                              ││
│   ├──────┤   │   │  Respond helpfully and professionally.                       ││
│   │ Cost │   │   │                                                              ││
│   └──────┘   │   └─────────────────────────────────────────────────────────────┘│
│              │                                                                   │
│   ─ ─ ─ ─    │   ┌─────────────────────┐  ┌─────────────────────────────────────┐
│              │   │  VARIABLES           │  │  VERSION HISTORY                   │
│   Folders    │   │  ───────────         │  │  ───────────────                   │
│   ▸ team-a   │   │  company_name: str ✓│  │  v5  Added conciseness (current)   │
│   ▸ team-b   │   │  user_message: str ✓│  │  v4  Fixed safety guidelines       │
│   ▾ shared   │   │  context: str?      │  │  v3  Added {{include:safety}}      │
│     safety   │   │                     │  │  v2  Initial template              │
│     format   │   └─────────────────────┘  │  v1  Created prompt                │
│              │                             └─────────────────────────────────────┘
└──────────────┴───────────────────────────────────────────────────────────────────┘
```

### 1.3 Anti-Patterns to Avoid

| ❌ Avoid | ✅ Instead |
|----------|-----------|
| Generic code editors | Purpose-built prompt editor with variable highlighting |
| Simple text diff | Rich semantic diff with variable and macro awareness |
| Modal-heavy workflows | Inline editing with slide-over panels |
| Cluttered toolbars | Contextual actions that appear on hover |
| Disconnected playground | Integrated testing within prompt context |
| Manual version tracking | Automatic versioning with commit messages |

---

## 2. Visual Design System Extensions

### 2.1 New Color Tokens (Prompt-Specific)

#### Variable Highlighting

| Token | Hex | Usage |
|-------|-----|-------|
| `--syntax-variable` | `#7C3AED` | Variable placeholders `{{var}}` |
| `--syntax-macro` | `#0891B2` | Macro references `{{include:name}}` |
| `--syntax-conditional` | `#EA580C` | Conditionals `{{#if}}` |
| `--syntax-iteration` | `#DB2777` | Iteration `{{#each}}` |
| `--syntax-transform` | `#059669` | Transforms `{{var \| uppercase}}` |

#### Diff Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--diff-added-bg` | `#ECFDF5` | Added line background |
| `--diff-added-text` | `#059669` | Added text |
| `--diff-removed-bg` | `#FEF2F2` | Removed line background |
| `--diff-removed-text` | `#DC2626` | Removed text |
| `--diff-changed-bg` | `#FFFBEB` | Modified line background |
| `--diff-gutter` | `#E5E7EB` | Gutter separator |

#### Deployment Status

| Token | Hex | Usage |
|-------|-----|-------|
| `--deploy-production` | `#059669` | Production badge |
| `--deploy-staging` | `#D97706` | Staging badge |
| `--deploy-development` | `#6B7280` | Development badge |
| `--deploy-canary` | `#7C3AED` | Canary deployment |

### 2.2 New Typography

#### Editor Typography

```css
/* Monaco Editor Font Stack */
--font-editor: 'Berkeley Mono', 'JetBrains Mono', 'Fira Code', 'SF Mono', monospace;

/* Editor sizes */
--editor-font-size: 14px;
--editor-line-height: 1.6;
--editor-gutter-width: 48px;
```

### 2.3 New Component Patterns

#### Version Badge

```
┌──────────────────┐
│  v5  ● production │  ← Green dot for production
└──────────────────┘

┌──────────────────┐
│  v7  ◐ canary 10% │  ← Half-filled for canary
└──────────────────┘
```

#### Commit Message

```
┌─────────────────────────────────────────────────────────┐
│  📝 Added safety guidelines and conciseness instruction  │
│     user-4521 · 2 hours ago                              │
└─────────────────────────────────────────────────────────┘
```

#### Variable Chip

```
┌─────────────────────────────────────┐
│  company_name   string  ✓ required  │
└─────────────────────────────────────┘
```

---

## 3. Technology Stack Additions

### 3.1 Editor Stack

| Technology | Purpose |
|------------|---------|
| **Monaco Editor** | VSCode-grade code editing |
| **@monaco-editor/react** | React wrapper for Monaco |
| **monaco-textmate** | TextMate grammar for custom syntax |
| **onigasm** | Regex engine for TextMate |

### 3.2 Diff Visualization

| Technology | Purpose |
|------------|---------|
| **diff-match-patch** | Character-level diff algorithm |
| **monaco-diff-editor** | Side-by-side diff view |
| **react-diff-viewer-continued** | Inline diff display |

### 3.3 Streaming & Playground

| Technology | Purpose |
|------------|---------|
| **@microsoft/fetch-event-source** | SSE client for streaming |
| **use-sse** | React hook for SSE |
| **react-markdown** | Render LLM markdown output |
| **prism-react-renderer** | Syntax highlight in outputs |

### 3.4 Additional Dependencies

```json
{
  "dependencies": {
    "@monaco-editor/react": "^4.6.0",
    "monaco-editor": "^0.47.0",
    "diff-match-patch": "^1.0.5",
    "react-diff-viewer-continued": "^3.4.0",
    "@microsoft/fetch-event-source": "^2.0.1",
    "react-markdown": "^9.0.0",
    "remark-gfm": "^4.0.0",
    "rehype-highlight": "^7.0.0",
    "prism-react-renderer": "^2.3.0",
    "react-resizable-panels": "^2.0.0",
    "@dnd-kit/core": "^6.1.0",
    "@dnd-kit/sortable": "^8.0.0",
    "csv-parse": "^5.5.0"
  }
}
```

---

## 4. Application Architecture

### 4.1 Directory Structure (Phase 2 Additions)

```
dashboard/
├── src/
│   ├── app/
│   │   ├── (dashboard)/
│   │   │   ├── prompts/
│   │   │   │   ├── page.tsx                    # Prompt library list
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx                # Create prompt
│   │   │   │   └── [promptId]/
│   │   │   │       ├── page.tsx                # Prompt detail/editor
│   │   │   │       ├── versions/
│   │   │   │       │   └── page.tsx            # Version history
│   │   │   │       ├── diff/
│   │   │   │       │   └── page.tsx            # Version diff view
│   │   │   │       ├── playground/
│   │   │   │       │   └── page.tsx            # Prompt playground
│   │   │   │       ├── examples/
│   │   │   │       │   └── page.tsx            # Few-shot examples
│   │   │   │       └── deployments/
│   │   │   │           └── page.tsx            # Deployment history
│   │   │   │
│   │   │   ├── playground/
│   │   │   │   ├── page.tsx                    # Global playground
│   │   │   │   └── [runId]/
│   │   │   │       └── page.tsx                # Run details
│   │   │   │
│   │   │   ├── folders/
│   │   │   │   └── [folderId]/
│   │   │   │       └── page.tsx                # Folder view
│   │   │   │
│   │   │   └── settings/
│   │   │       └── api-keys/
│   │   │           └── page.tsx                # LLM API key management
│   │   │
│   │   └── api/
│   │       └── prompts/                        # BFF endpoints
│   │
│   ├── components/
│   │   ├── prompt/                             # Prompt-specific components
│   │   │   ├── PromptEditor/
│   │   │   │   ├── PromptEditor.tsx
│   │   │   │   ├── PromptEditor.css.ts
│   │   │   │   ├── VariableHighlight.tsx
│   │   │   │   ├── MacroAutocomplete.tsx
│   │   │   │   └── EditorToolbar.tsx
│   │   │   │
│   │   │   ├── PromptList/
│   │   │   │   ├── PromptList.tsx
│   │   │   │   ├── PromptCard.tsx
│   │   │   │   └── PromptFilters.tsx
│   │   │   │
│   │   │   ├── VersionControl/
│   │   │   │   ├── VersionHistory.tsx
│   │   │   │   ├── VersionDiff.tsx
│   │   │   │   ├── CommitMessage.tsx
│   │   │   │   ├── DiffViewer.tsx
│   │   │   │   └── BranchSelector.tsx
│   │   │   │
│   │   │   ├── Variables/
│   │   │   │   ├── VariablePanel.tsx
│   │   │   │   ├── VariableEditor.tsx
│   │   │   │   ├── VariableTypeSelector.tsx
│   │   │   │   └── VariableValidation.tsx
│   │   │   │
│   │   │   ├── Macros/
│   │   │   │   ├── MacroResolver.tsx
│   │   │   │   ├── DependencyGraph.tsx
│   │   │   │   └── MacroPreview.tsx
│   │   │   │
│   │   │   ├── FewShot/
│   │   │   │   ├── ExampleList.tsx
│   │   │   │   ├── ExampleEditor.tsx
│   │   │   │   └── ExampleReorder.tsx
│   │   │   │
│   │   │   └── Deployment/
│   │   │       ├── DeploymentPanel.tsx
│   │   │       ├── CanarySlider.tsx
│   │   │       ├── EnvironmentBadge.tsx
│   │   │       └── RollbackButton.tsx
│   │   │
│   │   ├── playground/                         # Playground components
│   │   │   ├── PlaygroundConsole/
│   │   │   │   ├── PlaygroundConsole.tsx
│   │   │   │   ├── ModelSelector.tsx
│   │   │   │   ├── ParameterControls.tsx
│   │   │   │   └── CostEstimator.tsx
│   │   │   │
│   │   │   ├── ModelComparison/
│   │   │   │   ├── SideBySideView.tsx
│   │   │   │   ├── ModelOutputCard.tsx
│   │   │   │   ├── OutputDiff.tsx
│   │   │   │   └── WinnerSelector.tsx
│   │   │   │
│   │   │   ├── StreamingOutput/
│   │   │   │   ├── StreamingOutput.tsx
│   │   │   │   ├── TokenCounter.tsx
│   │   │   │   └── StreamingIndicator.tsx
│   │   │   │
│   │   │   ├── BatchTesting/
│   │   │   │   ├── BatchUploader.tsx
│   │   │   │   ├── BatchProgress.tsx
│   │   │   │   ├── BatchResults.tsx
│   │   │   │   └── ColumnMapper.tsx
│   │   │   │
│   │   │   └── ChainPreview/
│   │   │       ├── ChainFlowchart.tsx
│   │   │       ├── ChainNode.tsx
│   │   │       └── ChainEdge.tsx
│   │   │
│   │   └── folders/                            # Folder components
│   │       ├── FolderTree/
│   │       │   ├── FolderTree.tsx
│   │       │   ├── FolderNode.tsx
│   │       │   └── FolderActions.tsx
│   │       │
│   │       └── FolderPicker/
│   │           └── FolderPicker.tsx
│   │
│   ├── lib/
│   │   ├── api/
│   │   │   ├── prompts.ts                      # Prompt API client
│   │   │   ├── versions.ts                     # Version API client
│   │   │   ├── playground.ts                   # Playground API client
│   │   │   ├── folders.ts                      # Folder API client
│   │   │   └── deployments.ts                  # Deployment API client
│   │   │
│   │   ├── hooks/
│   │   │   ├── usePrompts.ts
│   │   │   ├── useVersions.ts
│   │   │   ├── usePlayground.ts
│   │   │   ├── useStreaming.ts
│   │   │   ├── useDiff.ts
│   │   │   ├── useVariables.ts
│   │   │   └── useMacroResolution.ts
│   │   │
│   │   ├── editor/
│   │   │   ├── promptLanguage.ts               # Monaco language definition
│   │   │   ├── variableTokenizer.ts            # Variable syntax highlighting
│   │   │   ├── macroCompletion.ts              # Macro autocomplete
│   │   │   └── editorTheme.ts                  # Pearl White editor theme
│   │   │
│   │   └── utils/
│   │       ├── diff.ts                         # Diff utilities
│   │       ├── macroParser.ts                  # Parse macro syntax
│   │       ├── variableValidator.ts            # Variable validation
│   │       └── costCalculator.ts               # Client-side cost estimation
│   │
│   ├── stores/
│   │   ├── promptEditor.ts                     # Editor state (Zustand)
│   │   ├── playground.ts                       # Playground state
│   │   └── folders.ts                          # Folder tree state
│   │
│   └── types/
│       ├── prompt.ts
│       ├── version.ts
│       ├── variable.ts
│       ├── playground.ts
│       └── deployment.ts
│
└── ...
```

### 4.2 Backend API Reference (Phase 2)

The dashboard consumes these REST API endpoints from the backend:

#### Prompt Library Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/prompts` | Create new prompt |
| `GET` | `/prompts` | List prompts with filters |
| `GET` | `/prompts/{promptId}` | Get prompt with current version |
| `GET` | `/prompts/by-name/{name}` | Get prompt by name |
| `PATCH` | `/prompts/{promptId}` | Update prompt metadata |
| `DELETE` | `/prompts/{promptId}` | Archive prompt (soft delete) |

#### Version Management Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/prompts/{promptId}/versions` | Create new version |
| `GET` | `/prompts/{promptId}/versions` | List all versions |
| `GET` | `/prompts/{promptId}/versions/{version}` | Get specific version |
| `GET` | `/prompts/{promptId}/diff` | Compare two versions |
| `POST` | `/prompts/{promptId}/rollback` | Rollback to previous version |
| `POST` | `/prompts/{promptId}/versions/{version}/label` | Add label to version |

#### Template & Variable Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/prompts/{promptId}/render` | Render prompt with variables |
| `POST` | `/prompts/{promptId}/preview` | Preview with macro expansion |
| `GET` | `/prompts/{promptId}/variables` | Get variable schema |
| `POST` | `/prompts/{promptId}/validate` | Validate variables |
| `GET` | `/prompts/{promptId}/dependencies` | Get macro dependency graph |

#### Playground Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/playground/run` | Execute prompt across models |
| `POST` | `/playground/stream` | Stream execution (SSE) |
| `POST` | `/playground/estimate` | Estimate cost before run |
| `POST` | `/playground/batch` | Batch test (CSV input) |
| `GET` | `/playground/history` | List past runs |
| `GET` | `/playground/runs/{runId}` | Get run details |
| `POST` | `/playground/runs/{runId}/winner` | Mark winning model |
| `GET` | `/playground/models` | List available models |

#### Deployment Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/prompts/{promptId}/deploy` | Deploy version to environment |
| `GET` | `/prompts/{promptId}/deployments` | List deployments |
| `POST` | `/prompts/{promptId}/rollback` | Rollback deployment |
| `PATCH` | `/prompts/{promptId}/canary` | Update canary traffic split |

### 4.3 State Management (Phase 2)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        Phase 2 State Architecture                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                         Server State                                 │   │
│   │                       (TanStack Query)                               │   │
│   │                                                                      │   │
│   │   • Prompts, Versions, Deployments                                  │   │
│   │   • Playground runs & history                                       │   │
│   │   • Folder structure                                                │   │
│   │   • Few-shot examples                                               │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                         │
│                                    ▼                                         │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                        Streaming State                               │   │
│   │                      (SSE + React State)                             │   │
│   │                                                                      │   │
│   │   • Playground streaming tokens per model                           │   │
│   │   • Batch testing progress                                          │   │
│   │   • Real-time cost accumulation                                     │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                         │
│                                    ▼                                         │
│   ┌────────────────────────────┐      ┌─────────────────────────────────┐   │
│   │       Editor State         │      │      Playground State           │   │
│   │       (Zustand)            │      │        (Zustand)                │   │
│   │                            │      │                                  │   │
│   │   • Current content        │      │   • Selected models             │   │
│   │   • Cursor position        │      │   • Parameter values            │   │
│   │   • Unsaved changes        │      │   • Variable inputs             │   │
│   │   • Selected version       │      │   • Streaming state             │   │
│   │   • Diff mode toggle       │      │   • Winner selection            │   │
│   └────────────────────────────┘      └─────────────────────────────────┘   │
│                                                                              │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                       URL State                                      │   │
│   │                   (Next.js searchParams)                             │   │
│   │                                                                      │   │
│   │   • Current folder path                                             │   │
│   │   • Selected version for diff                                       │   │
│   │   • Playground run ID                                               │   │
│   │   • Active tab (editor/playground/versions)                         │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Page & Component Specifications

### 5.1 Prompt Library (`/prompts`)

**Purpose:** Browse, search, and organize all prompts in the library.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   Prompt Library                                          [ + New Prompt ]   │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  🔍 Search prompts...                     [ All Tags ▾ ] [ Sort ▾ ]   │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌─────────────────────────────────┬─────────────────────────────────────┐  │
│   │  FOLDERS                        │  PROMPTS                            │  │
│   │  ───────                        │  ───────                            │  │
│   │                                 │                                      │  │
│   │  ▾ 📁 All Prompts (47)         │  ┌────────────────────────────────┐ │  │
│   │    ▸ 📁 customer-support (12)  │  │  customer-support-agent        │ │  │
│   │    ▾ 📁 product (8)            │  │  ─────────────────────         │ │  │
│   │      📄 search-agent           │  │  v5 ● production                │ │  │
│   │      📄 recommend              │  │  Main prompt for support chat   │ │  │
│   │    ▸ 📁 internal (15)          │  │                                 │ │  │
│   │    ▸ 📁 shared (12)            │  │  ┌─────────┐ ┌─────────┐       │ │  │
│   │                                 │  │  │ GPT-4   │ │production│       │ │  │
│   │  ───────────────                │  │  └─────────┘ └─────────┘       │ │  │
│   │                                 │  │  Updated 2 hours ago by @john  │ │  │
│   │  [ + New Folder ]               │  └────────────────────────────────┘ │  │
│   │                                 │                                      │  │
│   │                                 │  ┌────────────────────────────────┐ │  │
│   │                                 │  │  product-search-agent          │ │  │
│   │                                 │  │  ─────────────────────         │ │  │
│   │                                 │  │  v12 ◐ canary 10%              │ │  │
│   │                                 │  │  Product recommendation AI     │ │  │
│   │                                 │  │                                 │ │  │
│   │                                 │  │  ┌─────────┐ ┌─────────┐       │ │  │
│   │                                 │  │  │ Claude  │ │ staging │       │ │  │
│   │                                 │  │  └─────────┘ └─────────┘       │ │  │
│   │                                 │  │  Updated 1 day ago by @sarah   │ │  │
│   │                                 │  └────────────────────────────────┘ │  │
│   │                                 │                                      │  │
│   └─────────────────────────────────┴─────────────────────────────────────┘  │
│                                                                               │
│   Showing 47 prompts in 4 folders                                            │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `FolderTree` — Collapsible folder navigation with drag-and-drop
- `PromptCard` — Prompt summary with version badge, deployment status
- `SearchBar` — Full-text search with suggestions
- `TagFilter` — Multi-select tag chips
- `NewPromptButton` — Opens creation dialog

---

### 5.2 Prompt Editor (`/prompts/[promptId]`)

**Purpose:** Edit prompt content with syntax highlighting and live preview.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ← Prompts / customer-support-agent                     [ Playground ▶ ]   │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │ [ Editor ]  [ Versions ]  [ Examples ]  [ Deployments ]               │  │
│   │ ══════════                                                             │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌────────────────────────────────────────┬──────────────────────────────┐  │
│   │  EDITOR                                │  VARIABLES                   │  │
│   │  ══════                                │  ═════════                   │  │
│   │  ┌──────────────────────────────────┐  │                              │  │
│   │  │ 1│ You are a helpful customer    │  │  ┌────────────────────────┐ │  │
│   │  │ 2│ support agent for             │  │  │ company_name           │ │  │
│   │  │ 3│ {{company_name}}.             │  │  │ string · required      │ │  │
│   │  │ 4│                               │  │  │ "Company name for..."  │ │  │
│   │  │ 5│ {{include:safety-guidelines}} │  │  │ [ Edit ] [ Delete ]    │ │  │
│   │  │ 6│                               │  │  └────────────────────────┘ │  │
│   │  │ 7│ {{#if has_context}}           │  │                              │  │
│   │  │ 8│   Context: {{context}}        │  │  ┌────────────────────────┐ │  │
│   │  │ 9│ {{/if}}                       │  │  │ user_message           │ │  │
│   │  │10│                               │  │  │ string · required      │ │  │
│   │  │11│ Customer: {{user_message}}    │  │  │ "The user's message"   │ │  │
│   │  │12│                               │  │  │ [ Edit ] [ Delete ]    │ │  │
│   │  │13│ Respond helpfully and         │  │  └────────────────────────┘ │  │
│   │  │14│ professionally.               │  │                              │  │
│   │  └──────────────────────────────────┘  │  ┌────────────────────────┐ │  │
│   │                                        │  │ context                │ │  │
│   │  ⚠️ Unsaved changes                    │  │ string · optional      │ │  │
│   │                                        │  │ Default: ""            │ │  │
│   └────────────────────────────────────────┴──────────────────────────────┘  │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  Commit message: Added context handling for follow-up queries         │  │
│   │                                                       [ Save v6 ]     │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `PromptEditor` — Monaco-based editor with custom language
- `VariablePanel` — Variable definitions sidebar
- `VariableEditor` — Individual variable edit form
- `MacroAutocomplete` — `{{include:` autocomplete popup
- `CommitMessageInput` — Commit message before save
- `UnsavedIndicator` — Visual unsaved changes warning

---

### 5.3 Version History (`/prompts/[promptId]/versions`)

**Purpose:** View all versions with commit history and compare.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ← customer-support-agent                                                   │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │ [ Editor ]  [ Versions ]  [ Examples ]  [ Deployments ]               │  │
│   │              ══════════                                                │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  VERSION HISTORY                                  [ Compare Selected ] │  │
│   │  ═══════════════                                                       │  │
│   │                                                                        │  │
│   │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│   │  │ ○ v6  📝 Added context handling for follow-up queries           │  │  │
│   │  │       @john · 10 minutes ago                                     │  │  │
│   │  │       +15 lines, -3 lines                                        │  │  │
│   │  └─────────────────────────────────────────────────────────────────┘  │  │
│   │                                                                        │  │
│   │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│   │  │ ● v5  📝 Added safety guidelines macro  ━━━━━━━━━ production    │  │  │
│   │  │       @john · 2 hours ago                                        │  │  │
│   │  │       +8 lines, -1 lines                                         │  │  │
│   │  │       [ View ] [ Compare with v6 ] [ Rollback ]                  │  │  │
│   │  └─────────────────────────────────────────────────────────────────┘  │  │
│   │                                                                        │  │
│   │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│   │  │ ○ v4  📝 Fixed tone to be more professional                     │  │  │
│   │  │       @sarah · 1 day ago                                         │  │  │
│   │  │       +2 lines, -2 lines                                         │  │  │
│   │  └─────────────────────────────────────────────────────────────────┘  │  │
│   │                                                                        │  │
│   │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│   │  │ ○ v3  📝 Added {{include:safety-guidelines}}                    │  │  │
│   │  │       @john · 3 days ago                                         │  │  │
│   │  │       +5 lines                                                   │  │  │
│   │  └─────────────────────────────────────────────────────────────────┘  │  │
│   │                                                                        │  │
│   │  ... (v2, v1)                                                         │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `VersionList` — Scrollable version timeline
- `VersionCard` — Version summary with actions
- `DeploymentBadge` — Production/staging indicator
- `CompareButton` — Opens diff view

---

### 5.4 Version Diff View (`/prompts/[promptId]/diff`)

**Purpose:** Side-by-side comparison of two prompt versions.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ← customer-support-agent    Comparing v4 → v5                              │
│                                                                               │
│   ┌─────────────────────────────────────────────────────────────────────┐    │
│   │  Version: [ v4 ▾ ]                    Version: [ v5 ▾ ] ● production │    │
│   │  @sarah · 1 day ago                   @john · 2 hours ago            │    │
│   └─────────────────────────────────────────────────────────────────────┘    │
│                                                                               │
│   ┌─────────────────────────────────┬───────────────────────────────────┐    │
│   │  VERSION 4                      │  VERSION 5                        │    │
│   │  ═════════                      │  ═════════                        │    │
│   │                                 │                                    │    │
│   │   1│ You are a helpful customer │   1│ You are a helpful customer  │    │
│   │   2│ support agent for          │   2│ support agent for           │    │
│   │   3│ {{company_name}}.          │   3│ {{company_name}}.           │    │
│   │   4│                            │   4│                             │    │
│   │    │                            │ + 5│ {{include:safety-guidelines}}│    │
│   │    │                            │ + 6│                             │    │
│   │   5│ Customer: {{user_message}} │   7│ Customer: {{user_message}}  │    │
│   │   6│                            │   8│                             │    │
│   │ - 7│ Respond helpfully.         │ + 9│ Respond helpfully and       │    │
│   │    │                            │ +10│ professionally.             │    │
│   │                                 │                                    │    │
│   └─────────────────────────────────┴───────────────────────────────────┘    │
│                                                                               │
│   ┌─────────────────────────────────────────────────────────────────────┐    │
│   │  Summary: +8 additions, -1 deletion, 1 macro added                   │    │
│   └─────────────────────────────────────────────────────────────────────┘    │
│                                                                               │
│   [ ← Previous Change ]              [ Restore v4 ]     [ Next Change → ]    │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `DiffViewer` — Monaco diff editor or custom side-by-side
- `VersionSelector` — Dropdown to pick versions
- `DiffSummary` — Stats on additions/deletions
- `DiffNavigation` — Jump between changes

---

### 5.5 Prompt Playground (`/prompts/[promptId]/playground` or `/playground`)

**Purpose:** Test prompts across multiple models with real-time streaming.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   Playground: customer-support-agent (v5)             [ ⚡ Estimate: $0.02 ] │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  VARIABLES                                                             │  │
│   │  ═════════                                                             │  │
│   │  ┌──────────────────────┐  ┌──────────────────────────────────────┐   │  │
│   │  │ company_name         │  │ user_message                          │   │  │
│   │  │ ┌──────────────────┐ │  │ ┌────────────────────────────────┐   │   │  │
│   │  │ │ Acme Corp        │ │  │ │ I can't login to my account    │   │   │  │
│   │  │ └──────────────────┘ │  │ └────────────────────────────────┘   │   │  │
│   │  └──────────────────────┘  └──────────────────────────────────────┘   │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  MODELS                                           [ + Add Model ]      │  │
│   │  ══════                                                                │  │
│   │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                 │  │
│   │  │ ☑ GPT-4-Turbo│  │ ☑ Claude-3   │  │ ☑ Gemini-Pro │                 │  │
│   │  │   OpenAI     │  │   Anthropic  │  │   Google     │                 │  │
│   │  │   temp: 0.7  │  │   temp: 0.7  │  │   temp: 0.7  │                 │  │
│   │  └──────────────┘  └──────────────┘  └──────────────┘                 │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│                                 [ ▶ Run All Models ]                         │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  RESULTS                                                               │  │
│   │  ═══════                                                               │  │
│   │  ┌─────────────────────┬─────────────────────┬─────────────────────┐  │  │
│   │  │ GPT-4-Turbo         │ Claude-3-Sonnet     │ Gemini-1.5-Pro      │  │  │
│   │  │ ════════════        │ ═══════════════     │ ══════════════      │  │  │
│   │  │                     │                     │                     │  │  │
│   │  │ I understand you're │ I'm sorry to hear   │ Let me help you    │  │  │
│   │  │ having trouble      │ you're having       │ with your login    │  │  │
│   │  │ logging in. Let me  │ login issues. I'd   │ issue. Could you   │  │  │
│   │  │ help you with that. │ be happy to assist  │ please verify...   │  │  │
│   │  │ First, could you... │ you. First...       │                     │  │  │
│   │  │ █ (streaming)       │ ✓ Complete          │ ✓ Complete          │  │  │
│   │  │                     │                     │                     │  │  │
│   │  │ ─────────────────── │ ─────────────────── │ ─────────────────── │  │  │
│   │  │ 📊 235 tokens       │ 📊 242 tokens       │ 📊 198 tokens       │  │  │
│   │  │ 💰 $0.0071          │ 💰 $0.0036          │ 💰 $0.0020          │  │  │
│   │  │ ⏱️ 1.2s             │ ⏱️ 0.98s            │ ⏱️ 0.85s            │  │  │
│   │  │                     │                     │                     │  │  │
│   │  │ [ 👍 Select Winner ]│ [ 👍 ]              │ [ 👍 ]              │  │  │
│   │  └─────────────────────┴─────────────────────┴─────────────────────┘  │  │
│   │                                                                        │  │
│   │  Total: 675 tokens · $0.0127 · 1.2s (slowest)                         │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `VariableInputs` — Dynamic form for prompt variables
- `ModelSelector` — Multi-select model picker with presets
- `ParameterControls` — Temperature, max_tokens sliders
- `CostEstimator` — Pre-run cost prediction
- `SideBySideResults` — Resizable columns for model outputs
- `StreamingOutput` — Token-by-token rendering
- `MetricsBar` — Tokens, cost, latency per model
- `WinnerSelector` — Thumbs up/down for comparison

---

### 5.6 Batch Testing (`/playground/batch`)

**Purpose:** Test prompts against CSV datasets for systematic evaluation.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   Batch Testing                                         [ Upload CSV ]       │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  CONFIGURATION                                                         │  │
│   │  ═════════════                                                         │  │
│   │                                                                        │  │
│   │  Prompt: [ customer-support-agent ▾ ]     Version: [ v5 ▾ ]           │  │
│   │  Models: [ GPT-4-Turbo ] [ Claude-3 ] [ + ]                           │  │
│   │                                                                        │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  COLUMN MAPPING                                                        │  │
│   │  ══════════════                                                        │  │
│   │                                                                        │  │
│   │  CSV Column              →    Variable                                 │  │
│   │  ───────────────────────────────────────                              │  │
│   │  customer_message        →    [ user_message ▾ ]                      │  │
│   │  company                 →    [ company_name ▾ ]                      │  │
│   │  expected_response       →    [ (evaluation only) ▾ ]                 │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  PROGRESS                                                    [Cancel] │  │
│   │  ════════                                                              │  │
│   │                                                                        │  │
│   │  ████████████████████████░░░░░░░░░░  67/100 rows complete              │  │
│   │                                                                        │  │
│   │  Estimated: 2 min remaining · $1.45 spent                             │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  RESULTS                                           [ Export CSV ]      │  │
│   │  ═══════                                                               │  │
│   │                                                                        │  │
│   │  │ Input              │ GPT-4        │ Claude       │ Match          │ │  │
│   │  ├────────────────────┼──────────────┼──────────────┼────────────────┤ │  │
│   │  │ "Can't login..."   │ "I'll help"  │ "Sorry to"   │ ✓ ✓            │ │  │
│   │  │ "Refund please"    │ "I can..."   │ "Sure, I"    │ ✓ ✓            │ │  │
│   │  │ "Cancel order"     │ "Let me..."  │ "I'd be..."  │ ✓ ✓            │ │  │
│   │  │ ...                │ ...          │ ...          │ ...            │ │  │
│   │  └────────────────────┴──────────────┴──────────────┴────────────────┘ │  │
│   │                                                                        │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `CSVUploader` — Drag-and-drop file upload
- `ColumnMapper` — Map CSV columns to variables
- `BatchProgress` — Progress bar with ETA and cost
- `BatchResults` — Virtualized results table
- `ExportButton` — Download results as CSV

---

### 5.7 Few-Shot Examples (`/prompts/[promptId]/examples`)

**Purpose:** Manage few-shot examples for the prompt.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ← customer-support-agent                                                   │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │ [ Editor ]  [ Versions ]  [ Examples ]  [ Deployments ]               │  │
│   │                            ══════════                                  │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  FEW-SHOT EXAMPLES                                  [ + Add Example ] │  │
│   │  ═════════════════                                                     │  │
│   │                                                                        │  │
│   │  Drag to reorder • 3 examples active                                  │  │
│   │                                                                        │  │
│   │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│   │  │ ⋮⋮  #1  Password Reset Example                        ☑ Active  │  │  │
│   │  │     ─────────────────────                                        │  │  │
│   │  │     INPUT                                                        │  │  │
│   │  │     { "user_message": "I forgot my password" }                   │  │  │
│   │  │                                                                  │  │  │
│   │  │     OUTPUT                                                       │  │  │
│   │  │     "I can help you reset your password. Please click the       │  │  │
│   │  │      'Forgot Password' link on the login page..."               │  │  │
│   │  │                                                                  │  │  │
│   │  │     [ Edit ] [ Duplicate ] [ Delete ]                            │  │  │
│   │  └─────────────────────────────────────────────────────────────────┘  │  │
│   │                                                                        │  │
│   │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│   │  │ ⋮⋮  #2  Refund Request Example                        ☑ Active  │  │  │
│   │  │     ─────────────────────                                        │  │  │
│   │  │     INPUT                                                        │  │  │
│   │  │     { "user_message": "I want a refund for order #123" }         │  │  │
│   │  │                                                                  │  │  │
│   │  │     OUTPUT                                                       │  │  │
│   │  │     "I understand you'd like a refund. I can help process..."   │  │  │
│   │  │                                                                  │  │  │
│   │  │     [ Edit ] [ Duplicate ] [ Delete ]                            │  │  │
│   │  └─────────────────────────────────────────────────────────────────┘  │  │
│   │                                                                        │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `ExampleList` — Sortable list with drag handles
- `ExampleCard` — Collapsible example with input/output
- `ExampleEditor` — Modal or inline editor for examples
- `ActiveToggle` — Enable/disable example in prompt

---

### 5.8 Deployment Panel (`/prompts/[promptId]/deployments`)

**Purpose:** Manage production deployments and canary rollouts.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                               │
│   ← customer-support-agent                                                   │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │ [ Editor ]  [ Versions ]  [ Examples ]  [ Deployments ]               │  │
│   │                                          ═════════════                 │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  ACTIVE DEPLOYMENTS                                                    │  │
│   │  ═════════════════                                                     │  │
│   │                                                                        │  │
│   │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│   │  │  ● PRODUCTION                                                    │  │  │
│   │  │    ────────────                                                  │  │  │
│   │  │    v5  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  90%  │  │  │
│   │  │    v6  ━━━━━━━━━━░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  10%  │  │  │
│   │  │         ◐ Canary rollout in progress                             │  │  │
│   │  │                                                                  │  │  │
│   │  │    Traffic Split: [ ━━━━━━━━━●━━ ] 10% v6                       │  │  │
│   │  │                                                                  │  │  │
│   │  │    [ Promote v6 to 100% ] [ Rollback to v5 ]                    │  │  │
│   │  └─────────────────────────────────────────────────────────────────┘  │  │
│   │                                                                        │  │
│   │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│   │  │  ◐ STAGING                                                       │  │  │
│   │  │    ───────                                                       │  │  │
│   │  │    v6  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100%  │  │  │
│   │  │                                                                  │  │  │
│   │  │    Deployed by @john · 30 minutes ago                           │  │  │
│   │  │                                                                  │  │  │
│   │  │    [ Promote to Production ]                                    │  │  │
│   │  └─────────────────────────────────────────────────────────────────┘  │  │
│   │                                                                        │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│   ┌───────────────────────────────────────────────────────────────────────┐  │
│   │  DEPLOYMENT HISTORY                                                    │  │
│   │  ═════════════════                                                     │  │
│   │                                                                        │  │
│   │  │ Timestamp            │ Environment │ Version │ Action │ User     │ │  │
│   │  ├──────────────────────┼─────────────┼─────────┼────────┼──────────┤ │  │
│   │  │ 30 min ago           │ Staging     │ v6      │ Deploy │ @john    │ │  │
│   │  │ 2 hours ago          │ Production  │ v5      │ Deploy │ @john    │ │  │
│   │  │ 1 day ago            │ Staging     │ v5      │ Deploy │ @sarah   │ │  │
│   │  │ 2 days ago           │ Production  │ v4      │ Rollback│ @john   │ │  │
│   │  └──────────────────────┴─────────────┴─────────┴────────┴──────────┘ │  │
│   │                                                                        │  │
│   └───────────────────────────────────────────────────────────────────────┘  │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Components:**
- `DeploymentCard` — Environment status with traffic split
- `CanarySlider` — Drag to adjust traffic percentage
- `PromoteButton` — Promote to next environment
- `RollbackButton` — Rollback with confirmation
- `DeploymentHistory` — Table of past deployments

---

## 6. Editor & Diff Visualization

### 6.1 Monaco Editor Configuration

```typescript
// Custom language definition for Intercept Prompt
const PROMPT_LANGUAGE = {
  id: 'intercept-prompt',
  extensions: ['.prompt'],
  aliases: ['Prompt', 'prompt'],
  mimetypes: ['text/x-prompt'],
  tokenizer: {
    root: [
      // Variables: {{variable_name}}
      [/\{\{[a-zA-Z_][a-zA-Z0-9_]*\}\}/, 'variable'],
      
      // Macros: {{include:prompt-name}}
      [/\{\{include:[a-zA-Z_\-][a-zA-Z0-9_\-]*\}\}/, 'macro'],
      [/\{\{include:[a-zA-Z_\-][a-zA-Z0-9_\-]*:v\d+\}\}/, 'macro.versioned'],
      
      // Conditionals: {{#if}}, {{/if}}, {{else}}
      [/\{\{#(if|each|unless)\s+[a-zA-Z_][a-zA-Z0-9_]*\}\}/, 'conditional'],
      [/\{\{\/?(if|each|unless)\}\}/, 'conditional'],
      [/\{\{else\}\}/, 'conditional'],
      
      // Transforms: {{var | uppercase}}
      [/\{\{[a-zA-Z_][a-zA-Z0-9_]*\s*\|\s*[a-zA-Z_]+[^}]*\}\}/, 'transform'],
      
      // Default values: {{var | default:"value"}}
      [/\{\{[a-zA-Z_][a-zA-Z0-9_]*\s*\|\s*default:"[^"]*"\}\}/, 'default'],
    ],
  },
};
```

### 6.2 Editor Theme (Pearl White)

```typescript
const PEARL_WHITE_THEME = {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'variable', foreground: '7C3AED', fontStyle: 'bold' },
    { token: 'macro', foreground: '0891B2', fontStyle: 'bold' },
    { token: 'macro.versioned', foreground: '0891B2', fontStyle: 'bold italic' },
    { token: 'conditional', foreground: 'EA580C' },
    { token: 'transform', foreground: '059669' },
    { token: 'default', foreground: '6B7280' },
  ],
  colors: {
    'editor.background': '#FAFAF8',
    'editor.foreground': '#1A1A1A',
    'editor.lineHighlightBackground': '#F4F4F2',
    'editor.selectionBackground': '#E5E7EB',
    'editorLineNumber.foreground': '#9CA3AF',
    'editorCursor.foreground': '#1E3A5F',
    'editor.inactiveSelectionBackground': '#F4F4F2',
  },
};
```

### 6.3 Diff Display Patterns

#### Inline Diff

```
┌─────────────────────────────────────────────────────────────────┐
│  Line 7:                                                         │
│  - Respond helpfully.                                           │
│  + Respond helpfully and professionally.                        │
└─────────────────────────────────────────────────────────────────┘
```

#### Side-by-Side Diff

```
┌─────────────────────────────┬─────────────────────────────────┐
│  Before                     │  After                           │
│  ───────                    │  ─────                           │
│  Respond helpfully.         │  Respond helpfully and           │
│                             │  professionally.                  │
└─────────────────────────────┴─────────────────────────────────┘
```

### 6.4 Macro Autocomplete

```
User types: {{include:

┌───────────────────────────────────────┐
│  Available Macros                      │
│  ════════════════                      │
│  ▸ safety-guidelines     (shared)      │
│  ▸ output-format         (shared)      │
│  ▸ customer-greeting     (team-a)      │
│  ▸ product-disclaimer    (product)     │
│                                        │
│  Type to search...                     │
└───────────────────────────────────────┘
```

---

## 7. Playground Architecture

### 7.1 Streaming Flow

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                          PLAYGROUND STREAMING FLOW                            │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│   User clicks "Run All Models"                                               │
│         │                                                                     │
│         ▼                                                                     │
│   ┌─────────────────────────────────────────────────────────────────────┐    │
│   │                    POST /playground/stream                           │    │
│   │              (Server-Sent Events connection)                         │    │
│   └─────────────────────────────────────────────────────────────────────┘    │
│         │                                                                     │
│         ▼                                                                     │
│   ┌─────────────────────────────────────────────────────────────────────┐    │
│   │                    SSE Event Stream                                  │    │
│   │                                                                      │    │
│   │   event: model_start                                                 │    │
│   │   data: {"model": "gpt-4-turbo", "provider": "openai"}              │    │
│   │                                                                      │    │
│   │   event: token                                                       │    │
│   │   data: {"model": "gpt-4-turbo", "content": "I "}                   │    │
│   │                                                                      │    │
│   │   event: token                                                       │    │
│   │   data: {"model": "gpt-4-turbo", "content": "understand "}          │    │
│   │                                                                      │    │
│   │   event: model_complete                                              │    │
│   │   data: {"model": "gpt-4-turbo", "tokens": 235, "cost": 0.007}      │    │
│   │                                                                      │    │
│   │   event: run_complete                                                │    │
│   │   data: {"run_id": "uuid", "total_cost": 0.012}                     │    │
│   └─────────────────────────────────────────────────────────────────────┘    │
│         │                                                                     │
│         ▼                                                                     │
│   ┌─────────────────────────────────────────────────────────────────────┐    │
│   │                    React State Updates                               │    │
│   │                                                                      │    │
│   │   streamingState[model] = {                                         │    │
│   │     content: accumulated tokens,                                    │    │
│   │     isStreaming: true/false,                                        │    │
│   │     metrics: { tokens, cost, latency }                              │    │
│   │   }                                                                 │    │
│   └─────────────────────────────────────────────────────────────────────┘    │
│         │                                                                     │
│         ▼                                                                     │
│   ┌─────────────────────────────────────────────────────────────────────┐    │
│   │                    UI Re-render                                      │    │
│   │                                                                      │    │
│   │   • Token-by-token text update per model column                     │    │
│   │   • Streaming cursor animation                                      │    │
│   │   • Real-time cost accumulation                                     │    │
│   │   • Completion checkmarks                                           │    │
│   └─────────────────────────────────────────────────────────────────────┘    │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 7.2 SSE Hook Implementation

```typescript
function usePlaygroundStream() {
  const [streams, setStreams] = useState<Record<string, ModelStream>>({});
  const [isRunning, setIsRunning] = useState(false);
  
  const runPlayground = useCallback(async (request: PlaygroundRequest) => {
    setIsRunning(true);
    setStreams({});
    
    const eventSource = fetchEventSource('/api/v1/playground/stream', {
      method: 'POST',
      body: JSON.stringify(request),
      headers: { 'Content-Type': 'application/json' },
      
      onopen(response) {
        if (!response.ok) throw new Error('Failed to connect');
      },
      
      onmessage(event) {
        const data = JSON.parse(event.data);
        
        switch (event.event) {
          case 'model_start':
            setStreams(prev => ({
              ...prev,
              [data.model]: { content: '', isStreaming: true, metrics: null }
            }));
            break;
            
          case 'token':
            setStreams(prev => ({
              ...prev,
              [data.model]: {
                ...prev[data.model],
                content: prev[data.model].content + data.content
              }
            }));
            break;
            
          case 'model_complete':
            setStreams(prev => ({
              ...prev,
              [data.model]: {
                ...prev[data.model],
                isStreaming: false,
                metrics: { tokens: data.tokens, cost: data.cost, latency: data.latency_ms }
              }
            }));
            break;
            
          case 'run_complete':
            setIsRunning(false);
            break;
        }
      },
      
      onerror(error) {
        setIsRunning(false);
        throw error;
      }
    });
    
    return () => eventSource.close();
  }, []);
  
  return { streams, isRunning, runPlayground };
}
```

### 7.3 Cost Estimation UI

```
┌───────────────────────────────────────────────────────────────────┐
│  COST ESTIMATE                                                     │
│  ═════════════                                                     │
│                                                                    │
│  Based on ~150 prompt tokens                                      │
│                                                                    │
│  │ Model              │ Est. Cost  │ Est. Completion │            │
│  ├────────────────────┼────────────┼─────────────────┤            │
│  │ GPT-4-Turbo        │ $0.005     │ ~100 tokens     │            │
│  │ Claude-3-Sonnet    │ $0.002     │ ~100 tokens     │            │
│  │ Gemini-1.5-Pro     │ $0.002     │ ~100 tokens     │            │
│  ├────────────────────┼────────────┼─────────────────┤            │
│  │ TOTAL              │ $0.009     │                 │            │
│  └────────────────────┴────────────┴─────────────────┘            │
│                                                                    │
│  ⚠️ Actual costs may vary based on completion length              │
│                                                                    │
│                                    [ Proceed ] [ Cancel ]          │
└───────────────────────────────────────────────────────────────────┘
```

---

## 8. Real-Time & Streaming

### 8.1 Streaming Event Types

| Event | Description | UI Update |
|-------|-------------|-----------|
| `model_start` | Model begins generating | Show spinning indicator |
| `token` | Token received | Append to output |
| `model_complete` | Model finished | Show metrics, checkmark |
| `run_complete` | All models done | Enable actions |
| `error` | Model failed | Show error state |

### 8.2 Connection Management

```typescript
const PLAYGROUND_STREAMING_CONFIG = {
  // Reconnection
  maxRetries: 3,
  retryDelay: 1000, // ms
  
  // Timeouts
  connectionTimeout: 30000, // 30s
  responseTimeout: 120000, // 2 min per model
  
  // Buffering
  tokenBufferSize: 10, // Batch UI updates
  tokenBufferDelay: 50, // ms
};
```

### 8.3 UI States

| State | Visual |
|-------|--------|
| **Idle** | "Run" button enabled |
| **Running** | Spinner, "Running..." text |
| **Streaming** | Blinking cursor after text |
| **Complete** | Checkmark, metrics visible |
| **Error** | Red border, error message |
| **Cancelled** | "Cancelled" badge |

---

## 9. Performance Optimization

### 9.1 Editor Performance

| Technique | Implementation |
|-----------|----------------|
| **Virtual scrolling** | Monaco handles this |
| **Syntax highlight debounce** | 100ms debounce on typing |
| **Lazy macro resolution** | Resolve only visible macros |
| **Worker thread** | Off-main-thread validation |

### 9.2 Diff Performance

| Technique | Implementation |
|-----------|----------------|
| **Lazy diff computation** | Compute on tab switch |
| **Line-level virtualization** | Only render visible diff lines |
| **Cached diffs** | Cache recent comparisons |
| **Progressive loading** | Show summary first, then full diff |

### 9.3 Playground Performance

| Technique | Implementation |
|-----------|----------------|
| **Token batching** | Batch UI updates every 50ms |
| **Memoized outputs** | React.memo on StreamingOutput |
| **Incremental rendering** | Don't re-render entire output on each token |
| **Cancel on unmount** | Abort SSE connection on navigation |

### 9.4 Bundle Optimization

| Technique | Implementation |
|-----------|----------------|
| **Monaco lazy load** | Dynamic import on editor mount |
| **Diff lib lazy load** | Load diff-match-patch on first comparison |
| **Tree shaking** | Only import used Monaco languages |

---

## 10. Sprint Breakdown

### Sprint 1-2: Prompt Library Foundation (Weeks 1-4)

#### Week 1-2: Core Infrastructure

**Deliverables:**
- [x] Prompt library page with list view ✅
- [x] PromptCard component ✅
- [x] FolderTree component with navigation ✅
- [x] Create prompt dialog ✅
- [x] Prompt API client hooks ✅
- [x] Basic search and filtering ✅

#### Week 3-4: Monaco Editor Integration

**Deliverables:**
- [x] Monaco editor setup with custom theme ✅
- [x] Custom prompt language definition ✅
- [x] Variable syntax highlighting ✅
- [x] Macro syntax highlighting ✅
- [x] VariablePanel sidebar ✅
- [x] Save with version creation ✅

**Success Criteria:**
- ✅ Create and edit prompts with syntax highlighting
- ✅ Variables highlighted in purple
- ✅ Macros highlighted in teal

---

### Sprint 3-4: Version Control & Diff (Weeks 5-8)

#### Week 5-6: Version History

**Deliverables:**
- [x] Version history timeline ✅
- [x] VersionCard with commit messages ✅
- [x] Deployment badges (production/staging) ✅
- [x] Rollback functionality ✅
- [x] Version labels ✅

#### Week 7-8: Diff Visualization

**Deliverables:**
- [x] Side-by-side diff viewer ✅
- [x] Inline diff mode ✅
- [x] Character-level diff highlighting ✅
- [x] Diff navigation (previous/next change) ✅
- [x] Variable-aware diff (highlight variable changes) ✅

**Success Criteria:**
- ✅ Compare any two versions visually
- ✅ See additions in green, deletions in red
- ✅ Navigate between changes easily

---

### Sprint 5-6: Playground (Weeks 9-10)

#### Week 9-10: Side-by-Side Testing

**Deliverables:**
- [x] Playground console layout ✅
- [x] ModelSelector with presets ✅
- [x] VariableInputs form ✅
- [x] SSE streaming implementation ✅
- [x] StreamingOutput component ✅
- [x] Token-by-token rendering ✅
- [x] MetricsBar (tokens, cost, latency) ✅
- [x] WinnerSelector ✅

**Success Criteria:**
- ✅ Stream tokens from 3+ models simultaneously
- ✅ Real-time cost and token counting
- ✅ Responsive side-by-side columns

---

### Sprint 7: Advanced Playground (Week 11)

**Deliverables:**
- [x] CostEstimator pre-run ✅
- [x] BatchUploader with CSV parsing ✅
- [x] ColumnMapper interface ✅
- [x] BatchProgress component ✅
- [x] BatchResults table ✅
- [x] Export functionality ✅

**Success Criteria:**
- ✅ Estimate costs before running
- ✅ Upload CSV and run batch tests
- ✅ View results in sortable table

---

### Sprint 8: Deployment & Polish (Week 12)

**Deliverables:**
- [x] DeploymentPanel with environment cards ✅
- [x] CanarySlider for traffic splitting ✅
- [x] PromoteButton workflow ✅
- [x] RollbackButton with confirmation ✅
- [x] DeploymentHistory table ✅
- [x] Few-shot ExampleList with drag reorder ✅
- [x] ExampleEditor dialog ✅
- [x] Keyboard shortcuts ✅

**Success Criteria:**
- ✅ Deploy prompts to production with one click
- ✅ Adjust canary traffic with slider
- ✅ Manage few-shot examples with drag-and-drop

---

## 11. Component Library Extensions

### 11.1 Editor Components

| Component | Status | Priority |
|-----------|--------|----------|
| `PromptEditor` | ✅ Done | P0 |
| `VariableHighlight` | ✅ Done (in PromptEditor) | P0 |
| `MacroAutocomplete` | ✅ Done | P0 |
| `EditorToolbar` | ✅ Done | P1 |
| `CommitMessageInput` | ✅ Done | P1 |

### 11.2 Version Control Components

| Component | Status | Priority |
|-----------|--------|----------|
| `VersionHistory` | ✅ Done | P0 |
| `VersionCard` | ✅ Done | P0 |
| `DiffViewer` | ✅ Done | P0 |
| `DiffNavigation` | ✅ Done (in DiffViewer) | P1 |
| `BranchSelector` | Required | P2 |

### 11.3 Playground Components

| Component | Status | Priority |
|-----------|--------|----------|
| `PlaygroundConsole` | ✅ Done | P0 |
| `ModelSelector` | ✅ Done | P0 |
| `ParameterControls` | ✅ Done | P0 |
| `StreamingOutput` | ✅ Done | P0 |
| `SideBySideView` | ✅ Done | P0 |
| `CostEstimator` | ✅ Done | P1 |
| `BatchUploader` | ✅ Done | P1 |
| `BatchResults` | ✅ Done | P1 |
| `WinnerSelector` | ✅ Done | P1 |

### 11.4 Deployment Components

| Component | Status | Priority |
|-----------|--------|----------|
| `DeploymentPanel` | ✅ Done | P0 |
| `EnvironmentBadge` | ✅ Done | P0 |
| `CanarySlider` | ✅ Done | P1 |
| `RollbackButton` | ✅ Done | P1 |
| `DeploymentHistory` | ✅ Done | P1 |
| `PromoteButton` | ✅ Done | P1 |

### 11.5 Example Components

| Component | Status | Priority |
|-----------|--------|----------|
| `ExampleList` | ✅ Done | P1 |
| `ExampleCard` | ✅ Done | P1 |
| `ExampleEditor` | ✅ Done | P1 |
| `ExampleReorder` | ✅ Done (in ExampleList) | P2 |

---

## Appendix

### A. Keyboard Shortcuts (Phase 2)

| Shortcut | Action |
|----------|--------|
| `⌘ S` | Save current version |
| `⌘ Shift S` | Save with commit message |
| `⌘ Enter` | Run playground |
| `⌘ Shift Enter` | Run with cost estimate |
| `⌘ D` | Toggle diff view |
| `⌘ [` | Previous version |
| `⌘ ]` | Next version |
| `⌘ Shift D` | Deploy current version |
| `Esc` | Cancel streaming |

### B. Monaco Editor Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘ /` | Toggle comment |
| `⌘ F` | Find |
| `⌘ Shift F` | Find and replace |
| `⌘ G` | Go to line |
| `⌘ Shift K` | Delete line |
| `Alt ↑` | Move line up |
| `Alt ↓` | Move line down |

### C. Error States

| Scenario | UI Treatment |
|----------|--------------|
| **API error** | Red banner with retry button |
| **Validation error** | Inline red text below input |
| **Streaming error** | Red border on model column |
| **Rate limit** | Warning toast with wait time |
| **Network offline** | Persistent banner, disable actions |

### D. Empty States

| Screen | Empty State |
|--------|-------------|
| **Prompt Library** | "Create your first prompt" CTA |
| **Version History** | "No versions yet" (shouldn't happen) |
| **Playground Results** | "Run a test to see results" |
| **Batch Results** | "Upload a CSV to get started" |
| **Few-shot Examples** | "Add examples to improve..." |

---

*Document Version: 1.0*  
*Last Updated: January 2025*  
*Design System: Pearl White Edition (Extended)*

