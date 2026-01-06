// =============================================================================
// Intercept Dashboard - Prompt Types (Phase 2)
// =============================================================================

export interface Prompt {
  prompt_id: string;
  project_id: string;
  folder_id: string | null;
  name: string;
  display_name: string;
  description: string | null;
  current_version: number;
  tags: string[];
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  // Joined from current version
  content?: string;
  variables?: PromptVariable[];
}

export interface PromptVersion {
  version_id: string;
  prompt_id: string;
  version: number;
  content: string;
  variables: PromptVariable[];
  commit_message: string | null;
  label: string | null;
  created_at: string;
  created_by: string | null;
  // Computed
  additions?: number;
  deletions?: number;
}

export interface PromptVariable {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required: boolean;
  default?: unknown;
  description?: string;
  enum?: unknown[];
}

export interface Folder {
  folder_id: string;
  project_id: string;
  parent_folder_id: string | null;
  name: string;
  path: string;
  color: string | null;
  icon: string | null;
  prompt_count: number;
  created_at: string;
  children?: Folder[];
}

export interface PromptDiff {
  v1: number;
  v2: number;
  changes: DiffChange[];
  summary: {
    additions: number;
    deletions: number;
    modifications: number;
  };
}

export interface DiffChange {
  type: 'add' | 'remove' | 'modify';
  lineNumber: number;
  content: string;
  oldContent?: string;
}

// Deployment types
export type DeploymentEnvironment = 'production' | 'staging' | 'development' | 'canary';

export interface Deployment {
  deployment_id: string;
  prompt_id: string;
  version: number;
  environment: DeploymentEnvironment;
  traffic_percentage: number;
  is_active: boolean;
  deployed_at: string;
  deployed_by: string | null;
}

// Playground types
export interface PlaygroundModelConfig {
  provider: string;
  model: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stopSequences?: string[];
}

export interface PlaygroundRun {
  run_id: string;
  prompt_id: string;
  version: number;
  variables: Record<string, unknown>;
  results: PlaygroundResult[];
  winner_model: string | null;
  created_at: string;
  created_by: string | null;
}

export interface PlaygroundResult {
  model: string;
  provider: string;
  content: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  cost: number;
  latencyMs: number;
  finishReason: string;
  error?: string;
}

export interface CostEstimate {
  models: {
    model: string;
    provider: string;
    estimatedPromptTokens: number;
    estimatedCompletionTokens: number;
    estimatedCost: number;
  }[];
  totalEstimatedCost: number;
}

// Few-shot example types
export interface FewShotExample {
  example_id: string;
  prompt_id: string;
  name: string;
  input: Record<string, unknown>;
  output: string;
  is_active: boolean;
  order_index: number;
  created_at: string;
}

// Available models
export interface AvailableModel {
  provider: string;
  model: string;
  displayName: string;
  inputCostPer1k: number;
  outputCostPer1k: number;
  maxTokens: number;
  supportsStreaming: boolean;
}
