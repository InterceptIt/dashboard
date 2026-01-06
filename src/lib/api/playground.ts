// =============================================================================
// Intercept Dashboard - Playground API Client
// =============================================================================

import { apiClient } from './client';
import type {
  PlaygroundModelConfig,
  PlaygroundRun,
  PlaygroundResult,
  CostEstimate,
  AvailableModel,
} from '@/types';

export interface PlaygroundRunPayload {
  promptId: string;
  version?: number;
  variables?: Record<string, unknown>;
  models: PlaygroundModelConfig[];
}

export interface BatchTestCase {
  name?: string;
  variables: Record<string, unknown>;
  expectedOutput?: string;
}

export interface BatchTestPayload {
  promptId: string;
  version?: number;
  model: PlaygroundModelConfig;
  testCases: BatchTestCase[];
}

export interface BatchTestResult {
  name: string;
  variables: Record<string, unknown>;
  expectedOutput?: string;
  actualOutput: string | null;
  match: boolean | null;
  tokens: number;
  cost: number;
  latencyMs: number;
  success: boolean;
  error?: string;
}

export interface BatchTestResponse {
  promptId: string;
  version: number;
  model: PlaygroundModelConfig;
  results: BatchTestResult[];
  summary: {
    totalTests: number;
    passed: number;
    failed: number;
    errors: number;
    totalCost: number;
    totalTokens: number;
    avgLatencyMs: number;
  };
}

export const playgroundApi = {
  async run(payload: PlaygroundRunPayload) {
    return apiClient.post<{
      run_id: string;
      prompt_id: string;
      version: number;
      results: PlaygroundResult[];
      total_cost: number;
      total_tokens: number;
    }, PlaygroundRunPayload>('/playground/run', payload);
  },

  async estimate(payload: PlaygroundRunPayload) {
    return apiClient.post<CostEstimate, PlaygroundRunPayload>('/playground/estimate', payload);
  },

  async listModels() {
    return apiClient.get<AvailableModel[]>('/playground/models');
  },

  async getHistory(promptId?: string, limit: number = 50) {
    const params: Record<string, string | number> = { limit };
    if (promptId) params.promptId = promptId;
    return apiClient.get<PlaygroundRun[]>('/playground/history', params);
  },

  async getRun(runId: string) {
    return apiClient.get<PlaygroundRun>(`/playground/runs/${runId}`);
  },

  async setWinner(runId: string, winnerModel: string, notes?: string) {
    return apiClient.post(`/playground/runs/${runId}/winner`, { winnerModel, notes });
  },

  async batch(payload: BatchTestPayload) {
    return apiClient.post<BatchTestResponse, BatchTestPayload>('/playground/batch', payload);
  },

  // SSE streaming - returns URL for EventSource
  getStreamUrl() {
    return `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/api/v1/playground/stream`;
  },
};
