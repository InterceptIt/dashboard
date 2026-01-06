// =============================================================================
// Intercept Dashboard - LLM Providers Hook
// =============================================================================

'use client';

import { useState, useEffect, useCallback } from 'react';

export interface ModelConfig {
  id: string;
  displayName: string;
  inputCostPer1k: number;
  outputCostPer1k: number;
  maxTokens: number;
  isCustom?: boolean;
}

export interface LLMProviderConfig {
  provider: string;
  displayName: string;
  apiKey: string;
  enabled: boolean;
  models: ModelConfig[];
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
  const [providers, setProviders] = useState<LLMProviderConfig[]>(DEFAULT_PROVIDERS);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Merge with defaults to ensure new providers/models are included
        const merged = mergeWithDefaults(parsed, DEFAULT_PROVIDERS);
        setProviders(merged);
      } catch (e) {
        console.error('Failed to parse LLM providers:', e);
      }
    }
  }, []);

  // Save to localStorage
  const saveProviders = useCallback((newProviders: LLMProviderConfig[]) => {
    setProviders(newProviders);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProviders));
  }, []);

  // Update provider API key
  const updateProviderApiKey = useCallback((provider: string, apiKey: string) => {
    setProviders(prev => {
      const updated = prev.map(p =>
        p.provider === provider
          ? { ...p, apiKey, enabled: apiKey.length > 0 }
          : p
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Add custom model to provider
  const addModelToProvider = useCallback((provider: string, model: ModelConfig) => {
    setProviders(prev => {
      const updated = prev.map(p =>
        p.provider === provider
          ? { ...p, models: [...p.models, { ...model, isCustom: true }] }
          : p
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Remove model from provider
  const removeModelFromProvider = useCallback((provider: string, modelId: string) => {
    setProviders(prev => {
      const updated = prev.map(p =>
        p.provider === provider
          ? { ...p, models: p.models.filter(m => m.id !== modelId) }
          : p
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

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
