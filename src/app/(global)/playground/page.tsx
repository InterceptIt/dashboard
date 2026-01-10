'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, RefreshCw, DollarSign, Clock, Hash, Settings, AlertCircle } from 'lucide-react';
import { Button, Badge, Input, Select, Textarea } from '@/components/core';
import { usePrompts, usePrompt, usePlaygroundStream, useLLMProviders } from '@/lib/hooks';
import type { PlaygroundModelConfig } from '@/types';
import styles from './page.module.css';

// Provider logo initials
const PROVIDER_INITIALS: Record<string, string> = {
  openai: 'O',
  anthropic: 'A',
  google: 'G',
  mistral: 'M',
  cohere: 'C',
};

export default function GlobalPlaygroundPage() {
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [selectedModelIds, setSelectedModelIds] = useState<Set<string>>(new Set());

  const { data: promptsData } = usePrompts({ limit: 100 });
  const { data: selectedPrompt } = usePrompt(selectedPromptId);
  const { streams, isRunning, runStream, cancel, reset } = usePlaygroundStream();
  const { allConfiguredModels, configuredProviders } = useLLMProviders();

  const prompts = promptsData?.data || [];

  // Auto-select first two models when providers are configured
  useEffect(() => {
    if (allConfiguredModels.length > 0 && selectedModelIds.size === 0) {
      const initialSelection = new Set(
        allConfiguredModels.slice(0, 2).map(m => m.id)
      );
      setSelectedModelIds(initialSelection);
    }
  }, [allConfiguredModels]);

  // Update variables when prompt changes
  useEffect(() => {
    if (selectedPrompt?.variables) {
      const newVars: Record<string, string> = {};
      selectedPrompt.variables.forEach(v => {
        newVars[v.name] = variables[v.name] || (v.default as string) || '';
      });
      setVariables(newVars);
    }
  }, [selectedPrompt]);

  const handleRun = () => {
    if (!selectedPromptId || selectedModelIds.size === 0) return;
    
    const selectedModels: PlaygroundModelConfig[] = allConfiguredModels
      .filter(m => selectedModelIds.has(m.id))
      .map(m => ({
        provider: m.provider,
        model: m.id,
        temperature: 0.7,
        maxTokens: 1024,
      }));

    runStream({
      promptId: selectedPromptId,
      variables,
      models: selectedModels,
    });
  };

  const handleVariableChange = (name: string, value: string) => {
    setVariables(prev => ({ ...prev, [name]: value }));
  };

  const toggleModel = (modelId: string) => {
    setSelectedModelIds(prev => {
      const next = new Set(prev);
      if (next.has(modelId)) {
        next.delete(modelId);
      } else {
        next.add(modelId);
      }
      return next;
    });
  };

  const selectAllInProvider = (providerModels: typeof allConfiguredModels) => {
    const allSelected = providerModels.every(m => selectedModelIds.has(m.id));
    setSelectedModelIds(prev => {
      const next = new Set(prev);
      providerModels.forEach(m => {
        if (allSelected) {
          next.delete(m.id);
        } else {
          next.add(m.id);
        }
      });
      return next;
    });
  };

  const promptOptions = prompts.map(p => ({
    value: p.prompt_id,
    label: `${p.display_name || p.name} (v${p.current_version})`,
  }));

  // Group models by provider for display
  const modelsByProvider = configuredProviders.map(provider => ({
    provider: provider.provider,
    displayName: provider.displayName,
    models: allConfiguredModels.filter(m => m.provider === provider.provider),
  }));

  const hasConfiguredProviders = configuredProviders.length > 0;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Global Playground</h1>
          <p className={styles.subtitle}>
            Test prompts across multiple models side by side - independent of projects
          </p>
        </div>
        <div className={styles.headerActions}>
          {Object.keys(streams).length > 0 && (
            <Button variant="ghost" onClick={reset} icon={<RefreshCw size={14} />}>
              Reset
            </Button>
          )}
          {isRunning ? (
            <Button variant="secondary" onClick={cancel}>
              Cancel
            </Button>
          ) : (
            <Button
              variant="primary"
              icon={<Play size={14} />}
              onClick={handleRun}
              disabled={!selectedPromptId || selectedModelIds.size === 0 || !hasConfiguredProviders}
            >
              Run {selectedModelIds.size > 0 ? `(${selectedModelIds.size})` : ''}
            </Button>
          )}
        </div>
      </div>

      {/* No Providers Warning */}
      {!hasConfiguredProviders && (
        <div className={styles.warningBanner}>
          <AlertCircle size={20} />
          <div className={styles.warningContent}>
            <h3>No LLM Providers Configured</h3>
            <p>Configure at least one LLM provider with an API key to use the Playground.</p>
          </div>
          <Link href="/settings">
            <Button variant="primary" size="sm" icon={<Settings size={14} />}>
              Configure Providers
            </Button>
          </Link>
        </div>
      )}

      {/* Configuration */}
      <div className={styles.config}>
        {/* Prompt Selection */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Prompt</h3>
          {promptOptions.length > 0 ? (
            <Select
              value={selectedPromptId}
              onValueChange={setSelectedPromptId}
              options={promptOptions}
              placeholder="Select a prompt..."
            />
          ) : (
            <p className={styles.emptyMessage}>
              No prompts available. <Link href="/global/prompts/new">Create one first</Link>.
            </p>
          )}
        </div>

        {/* Variables */}
        {selectedPrompt?.variables && selectedPrompt.variables.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Variables</h3>
            <div className={styles.variablesGrid}>
              {selectedPrompt.variables.map((variable) => (
                <div key={variable.name} className={styles.variableInput}>
                  <label className={styles.variableLabel}>
                    {variable.name}
                    {variable.required && <span className={styles.required}>*</span>}
                  </label>
                  {variable.type === 'string' && variable.name.includes('message') ? (
                    <Textarea
                      placeholder={variable.description || `Enter ${variable.name}`}
                      value={variables[variable.name] || ''}
                      onChange={(e) => handleVariableChange(variable.name, e.target.value)}
                      rows={3}
                    />
                  ) : (
                    <Input
                      placeholder={variable.description || `Enter ${variable.name}`}
                      value={variables[variable.name] || ''}
                      onChange={(e) => handleVariableChange(variable.name, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Model Selection */}
        {hasConfiguredProviders && (
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>
                Models
                <span className={styles.selectedCount}>{selectedModelIds.size} selected</span>
              </h3>
              <Link href="/settings" className={styles.manageLink}>
                <Settings size={12} />
                Manage
              </Link>
            </div>
            
            <div className={styles.modelsContainer}>
              {modelsByProvider.map(({ provider, displayName, models }) => {
                const selectedInProvider = models.filter(m => selectedModelIds.has(m.id)).length;
                const allSelected = selectedInProvider === models.length;
                
                return (
                  <div key={provider} className={styles.providerGroup}>
                    <div className={styles.providerHeader}>
                      <div className={styles.providerInfo}>
                        <div className={`${styles.providerLogo} ${styles[provider]}`}>
                          {PROVIDER_INITIALS[provider] || provider[0].toUpperCase()}
                        </div>
                        <h4 className={styles.providerLabel}>{displayName}</h4>
                        <span className={styles.providerCount}>
                          {selectedInProvider}/{models.length}
                        </span>
                      </div>
                      <button 
                        type="button" 
                        className={styles.selectAllBtn}
                        onClick={() => selectAllInProvider(models)}
                      >
                        {allSelected ? 'Deselect All' : 'Select All'}
                      </button>
                    </div>
                    <div className={styles.modelsGrid}>
                      {models.map((model) => {
                        const isSelected = selectedModelIds.has(model.id);
                        return (
                          <button
                            key={model.id}
                            type="button"
                            className={`${styles.modelCard} ${isSelected ? styles.selected : ''}`}
                            onClick={() => toggleModel(model.id)}
                          >
                            <div className={styles.modelCheckbox}>
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                tabIndex={-1}
                              />
                            </div>
                            <div className={styles.modelInfo}>
                              <span className={styles.modelName}>{model.displayName}</span>
                              <div className={styles.modelMeta}>
                                <span className={styles.modelCost}>
                                  ${model.inputCostPer1k.toFixed(4)} / ${model.outputCostPer1k.toFixed(4)}
                                </span>
                                {model.isCustom && (
                                  <span className={styles.modelCustomBadge}>Custom</span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {Object.keys(streams).length > 0 && (
        <div className={styles.results}>
          <h3 className={styles.sectionTitle}>Results</h3>
          <div className={styles.resultsGrid}>
            {Object.entries(streams).map(([model, stream]) => (
              <div key={model} className={styles.resultCard}>
                <div className={styles.resultHeader}>
                  <span className={styles.resultModel}>{model}</span>
                  {stream.isStreaming ? (
                    <Badge variant="info" size="sm">Streaming...</Badge>
                  ) : stream.error ? (
                    <Badge variant="error" size="sm">Error</Badge>
                  ) : (
                    <Badge variant="success" size="sm">Complete</Badge>
                  )}
                </div>
                
                <div className={styles.resultContent}>
                  {stream.error ? (
                    <p className={styles.error}>{stream.error}</p>
                  ) : (
                    <p className={styles.output}>
                      {stream.content || (stream.isStreaming ? 'Waiting for response...' : 'No content')}
                      {stream.isStreaming && <span className={styles.cursor}>▊</span>}
                    </p>
                  )}
                </div>

                {stream.metrics && (
                  <div className={styles.resultMetrics}>
                    <span className={styles.metric}>
                      <Hash size={12} />
                      {stream.metrics.tokens} tokens
                    </span>
                    <span className={styles.metric}>
                      <DollarSign size={12} />
                      ${stream.metrics.cost.toFixed(4)}
                    </span>
                    <span className={styles.metric}>
                      <Clock size={12} />
                      {(stream.metrics.latencyMs / 1000).toFixed(2)}s
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}