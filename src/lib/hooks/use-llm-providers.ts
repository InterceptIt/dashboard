// =============================================================================
// Intercept Dashboard - LLM Providers Hook
// =============================================================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { llmProvidersApi } from '@/lib/api/llm-providers';

export interface ModelConfig {
  id: string;
  displayName: string;
  inputCostPer1k: number;
  outputCostPer1k: number;
  maxTokens: number;
  isCustom?: boolean;
  baseUrl?: string;
}

export interface LLMProviderConfig {
  provider: string;
  displayName: string;
  apiKey: string;
  enabled: boolean;
  models: ModelConfig[];
  baseUrl?: string;
}

const STORAGE_KEY = 'intercept_llm_providers_v2';

// Default provider configurations with models
export const DEFAULT_PROVIDERS: LLMProviderConfig[] = [
  {
    provider: 'openai',
    displayName: 'OpenAI',
    apiKey: '',
    enabled: false,
    models: [
      { id: 'gpt-4-turbo', displayName: 'GPT-4 Turbo', inputCostPer1k: 0.01, outputCostPer1k: 0.03, maxTokens: 4096 },
      { id: 'gpt-4o', displayName: 'GPT-4o', inputCostPer1k: 0.005, outputCostPer1k: 0.015, maxTokens: 4096 },
      { id: 'gpt-4o-mini', displayName: 'GPT-4o Mini', inputCostPer1k: 0.00015, outputCostPer1k: 0.0006, maxTokens: 4096 },
      { id: 'gpt-4', displayName: 'GPT-4', inputCostPer1k: 0.03, outputCostPer1k: 0.06, maxTokens: 4096 },
      { id: 'gpt-3.5-turbo', displayName: 'GPT-3.5 Turbo', inputCostPer1k: 0.0005, outputCostPer1k: 0.0015, maxTokens: 4096 },
    ],
  },
  {
    provider: 'anthropic',
    displayName: 'Anthropic',
    apiKey: '',
    enabled: false,
    models: [
      { id: 'claude-3-5-sonnet-20241022', displayName: 'Claude 3.5 Sonnet', inputCostPer1k: 0.003, outputCostPer1k: 0.015, maxTokens: 8192 },
      { id: 'claude-3-opus-20240229', displayName: 'Claude 3 Opus', inputCostPer1k: 0.015, outputCostPer1k: 0.075, maxTokens: 4096 },
      { id: 'claude-3-sonnet-20240229', displayName: 'Claude 3 Sonnet', inputCostPer1k: 0.003, outputCostPer1k: 0.015, maxTokens: 4096 },
      { id: 'claude-3-haiku-20240307', displayName: 'Claude 3 Haiku', inputCostPer1k: 0.00025, outputCostPer1k: 0.00125, maxTokens: 4096 },
    ],
  },
  {
    provider: 'google',
    displayName: 'Google AI',
    apiKey: '',
    enabled: false,
    models: [
      { id: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro', inputCostPer1k: 0.00125, outputCostPer1k: 0.005, maxTokens: 8192 },
      { id: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash', inputCostPer1k: 0.000075, outputCostPer1k: 0.0003, maxTokens: 8192 },
    ],
  },
  {
    provider: 'mistral',
    displayName: 'Mistral AI',
    apiKey: '',
    enabled: false,
    models: [
      { id: 'mistral-large-latest', displayName: 'Mistral Large', inputCostPer1k: 0.004, outputCostPer1k: 0.012, maxTokens: 4096 },
      { id: 'mistral-small-latest', displayName: 'Mistral Small', inputCostPer1k: 0.001, outputCostPer1k: 0.003, maxTokens: 4096 },
    ],
  },
  {
    provider: 'cohere',
    displayName: 'Cohere',
    apiKey: '',
    enabled: false,
    models: [
      { id: 'command-r-plus', displayName: 'Command R+', inputCostPer1k: 0.003, outputCostPer1k: 0.015, maxTokens: 4096 },
      { id: 'command-r', displayName: 'Command R', inputCostPer1k: 0.0005, outputCostPer1k: 0.0015, maxTokens: 4096 },
    ],
  },
];

export interface UseLLMProvidersReturn {
  providers: LLMProviderConfig[];
  configuredProviders: LLMProviderConfig[];
  allConfiguredModels: Array<ModelConfig & { provider: string; providerDisplayName: string }>;
  updateProviderApiKey: (provider: string, apiKey: string) => void;
  addModelToProvider: (provider: string, model: ModelConfig) => void;
  removeModelFromProvider: (provider: string, modelId: string) => void;
  toggleModelEnabled: (provider: string, modelId: string, enabled: boolean) => void;
  getProviderApiKey: (provider: string) => string;
  isProviderConfigured: (provider: string) => boolean;
}

export function useLLMProviders(): UseLLMProvidersReturn {
  const queryClient = useQueryClient();

  // Fetch providers from backend
  const { data: providers = DEFAULT_PROVIDERS, isLoading } = useQuery({
    queryKey: ['llm-providers'],
    queryFn: async () => {
      try {
        return await llmProvidersApi.list();
      } catch (error) {
        console.error('Failed to fetch LLM providers, using defaults:', error);
        return DEFAULT_PROVIDERS;
      }
    },
    staleTime: 30 * 1000, // Cache for 30 seconds
  });

  // Update provider API key mutation
  const updateProviderMutation = useMutation({
    mutationFn: async ({ provider, apiKey }: { provider: string; apiKey: string }) => {
      return await llmProvidersApi.updateProvider(provider, {
        apiKey,
        enabled: apiKey.length > 0,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
    },
    onError: (error) => {
      console.error('Failed to update provider API key:', error);
    },
  });

  // Add model mutation
  const addModelMutation = useMutation({
    mutationFn: async ({ provider, model }: { provider: string; model: ModelConfig }) => {
      return await llmProvidersApi.addModel(provider, model);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
    },
  });

  // Remove model mutation
  const removeModelMutation = useMutation({
    mutationFn: async ({ provider, modelId }: { provider: string; modelId: string }) => {
      return await llmProvidersApi.removeModel(provider, modelId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
    },
  });

  // Update provider API key
  const updateProviderApiKey = useCallback((provider: string, apiKey: string) => {
    updateProviderMutation.mutate({ provider, apiKey });
  }, [updateProviderMutation]);

  // Add custom model to provider
  const addModelToProvider = useCallback((provider: string, model: ModelConfig) => {
    addModelMutation.mutate({ provider, model });
  }, [addModelMutation]);

  // Remove model from provider
  const removeModelFromProvider = useCallback((provider: string, modelId: string) => {
    removeModelMutation.mutate({ provider, modelId });
  }, [removeModelMutation]);

  // Toggle model enabled state (for future use)
  const toggleModelEnabled = useCallback((provider: string, modelId: string, enabled: boolean) => {
    // For now, all models in a configured provider are enabled
    // This can be extended later
  }, []);

  // Get API key for a provider
  const getProviderApiKey = useCallback((provider: string): string => {
    return providers.find(p => p.provider === provider)?.apiKey || '';
  }, [providers]);

  // Check if provider is configured
  const isProviderConfigured = useCallback((provider: string): boolean => {
    const p = providers.find(pr => pr.provider === provider);
    return !!(p?.enabled && p?.apiKey);
  }, [providers]);

  // Get only configured providers
  const configuredProviders = providers.filter(p => p.enabled && p.apiKey);

  // Get all models from configured providers (flat list for playground)
  const allConfiguredModels = configuredProviders.flatMap(p =>
    p.models.map(m => ({
      ...m,
      provider: p.provider,
      providerDisplayName: p.displayName,
    }))
  );

  return {
    providers,
    configuredProviders,
    allConfiguredModels,
    updateProviderApiKey,
    addModelToProvider,
    removeModelFromProvider,
    toggleModelEnabled,
    getProviderApiKey,
    isProviderConfigured,
  };
}

// Merge stored config with defaults to handle new providers/models
function mergeWithDefaults(
  stored: LLMProviderConfig[],
  defaults: LLMProviderConfig[]
): LLMProviderConfig[] {
  const result: LLMProviderConfig[] = [];

  for (const defaultProvider of defaults) {
    const storedProvider = stored.find(p => p.provider === defaultProvider.provider);
    
    if (storedProvider) {
      // Merge models - keep custom models, add any new default models
      const storedModelIds = new Set(storedProvider.models.map(m => m.id));
      const newDefaultModels = defaultProvider.models.filter(m => !storedModelIds.has(m.id));
      
      result.push({
        ...storedProvider,
        displayName: defaultProvider.displayName, // Use latest display name
        models: [...storedProvider.models, ...newDefaultModels],
      });
    } else {
      result.push(defaultProvider);
    }
  }

  // Add any custom providers from stored that aren't in defaults
  const defaultProviderIds = new Set(defaults.map(p => p.provider));
  for (const storedProvider of stored) {
    if (!defaultProviderIds.has(storedProvider.provider)) {
      result.push(storedProvider);
    }
  }

  return result;
}
