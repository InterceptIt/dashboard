// =============================================================================
// Intercept Dashboard - LLM Utilities API
// =============================================================================

import { apiClient } from './client';

export interface ParseLLMResponse {
  provider: string;
  model: string;
  content: string;
  role: string;
  finish_reason?: string;
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  tool_calls?: Array<{
    id: string;
    name: string;
    arguments: Record<string, unknown>;
  }>;
}

export interface TokenCountRequest {
  text?: string;
  messages?: Array<{
    role: string;
    content: string;
  }>;
  model?: string;
}

export interface TokenCountResponse {
  token_count: number;
  model: string;
  encoding: string;
}

export interface CostCalculationRequest {
  model: string;
  provider?: string;
  input_tokens: number;
  output_tokens: number;
}

export interface CostCalculationResponse {
  model: string;
  provider: string;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  input_cost: number;
  output_cost: number;
  total_cost: number;
  currency: string;
}

export interface ProviderDetectionResponse {
  provider: string;
  confidence: number;
  indicators: string[];
}

export const llmApi = {
  /**
   * Parse a raw LLM response (auto-detects provider)
   */
  async parse(rawResponse: unknown) {
    return apiClient.post<ParseLLMResponse>('/llm/parse', { response: rawResponse });
  },

  /**
   * Count tokens for text or messages
   */
  async countTokens(payload: TokenCountRequest) {
    return apiClient.post<TokenCountResponse, TokenCountRequest>('/llm/tokens', payload);
  },

  /**
   * Calculate cost for token usage
   */
  async calculateCost(payload: CostCalculationRequest) {
    return apiClient.post<CostCalculationResponse, CostCalculationRequest>('/llm/cost', payload);
  },

  /**
   * Detect LLM provider from response
   */
  async detectProvider(rawResponse: unknown) {
    return apiClient.post<ProviderDetectionResponse>('/llm/detect', { response: rawResponse });
  },

  /**
   * Get supported models and their configurations
   */
  async getModels() {
    return apiClient.get<Array<{
      model: string;
      provider: string;
      max_tokens: number;
      supports_functions: boolean;
      supports_vision: boolean;
    }>>('/llm/models');
  },
};

