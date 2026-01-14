// =============================================================================
// Intercept Dashboard - LLM Providers API Client
// =============================================================================

import { apiClient } from './client';
import type { ModelConfig, LLMProviderConfig } from '@/lib/hooks/use-llm-providers';

export const llmProvidersApi = {
  async list(): Promise<LLMProviderConfig[]> {
    const response = await apiClient.get<LLMProviderConfig[] | { data: LLMProviderConfig[] }>('/llm-providers');
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to fetch LLM providers');
    }
    const data = response.data!;
    // Handle both response formats
    if (Array.isArray(data)) {
      return data;
    }
    return (data as { data: LLMProviderConfig[] }).data;
  },

  async createProvider(provider: LLMProviderConfig): Promise<LLMProviderConfig> {
    const response = await apiClient.post<LLMProviderConfig | { data: LLMProviderConfig }>(
      '/llm-providers',
      provider as unknown as Record<string, unknown>
    );
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to create provider');
    }
    const data = response.data!;
    // Handle both response formats
    if ('provider' in data && 'displayName' in data) {
      return data as LLMProviderConfig;
    }
    return (data as { data: LLMProviderConfig }).data;
  },

  async updateProvider(provider: string, data: {
    apiKey?: string;
    enabled?: boolean;
    baseUrl?: string;
  }): Promise<LLMProviderConfig> {
    const response = await apiClient.patch<LLMProviderConfig>(
      `/llm-providers/${provider}`,
      data
    );
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to update provider');
    }
    return response.data!;
  },

  async addModel(provider: string, model: ModelConfig): Promise<LLMProviderConfig> {
    const response = await apiClient.post<LLMProviderConfig>(
      `/llm-providers/${provider}/models`,
      { model }
    );
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to add model');
    }
    return response.data!;
  },

  async removeModel(provider: string, modelId: string): Promise<void> {
    const response = await apiClient.delete(`/llm-providers/${provider}/models/${modelId}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to remove model');
    }
  },

  async updateModel(provider: string, modelId: string, data: {
    baseUrl?: string;
    displayName?: string;
    inputCostPer1k?: number;
    outputCostPer1k?: number;
    maxTokens?: number;
  }): Promise<ModelConfig> {
    const response = await apiClient.patch<ModelConfig>(
      `/llm-providers/${provider}/models/${modelId}`,
      data
    );
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to update model');
    }
    return response.data!;
  },
};
