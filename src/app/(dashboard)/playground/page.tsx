'use client';

import React, { useState, useEffect } from 'react';
import { Play, RefreshCw, Zap, DollarSign, Clock, Hash } from 'lucide-react';
import { Button, Badge, Input, Select, Textarea } from '@/components/core';
import { usePrompts, usePrompt, useAvailableModels, usePlaygroundStream } from '@/lib/hooks';
import type { PlaygroundModelConfig, AvailableModel } from '@/types';
import styles from './page.module.css';

const DEFAULT_MODELS: AvailableModel[] = [
  { provider: 'openai', model: 'gpt-4-turbo', displayName: 'GPT-4 Turbo', inputCostPer1k: 0.01, outputCostPer1k: 0.03, maxTokens: 4096, supportsStreaming: true },
  { provider: 'openai', model: 'gpt-4', displayName: 'GPT-4', inputCostPer1k: 0.03, outputCostPer1k: 0.06, maxTokens: 4096, supportsStreaming: true },
  { provider: 'openai', model: 'gpt-3.5-turbo', displayName: 'GPT-3.5 Turbo', inputCostPer1k: 0.0005, outputCostPer1k: 0.0015, maxTokens: 4096, supportsStreaming: true },
  { provider: 'anthropic', model: 'claude-3-opus-20240229', displayName: 'Claude 3 Opus', inputCostPer1k: 0.015, outputCostPer1k: 0.075, maxTokens: 4096, supportsStreaming: true },
  { provider: 'anthropic', model: 'claude-3-sonnet-20240229', displayName: 'Claude 3 Sonnet', inputCostPer1k: 0.003, outputCostPer1k: 0.015, maxTokens: 4096, supportsStreaming: true },
  { provider: 'anthropic', model: 'claude-3-haiku-20240307', displayName: 'Claude 3 Haiku', inputCostPer1k: 0.00025, outputCostPer1k: 0.00125, maxTokens: 4096, supportsStreaming: true },
];

export default function PlaygroundPage() {
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [selectedModelIds, setSelectedModelIds] = useState<Set<string>>(new Set(['gpt-4-turbo', 'claude-3-sonnet-20240229']));

  const { data: promptsData } = usePrompts({ limit: 100 });
  const { data: selectedPrompt } = usePrompt(selectedPromptId);
  const { data: availableModels } = useAvailableModels();
  const { streams, isRunning, runStream, cancel, reset } = usePlaygroundStream();

  const prompts = promptsData?.data || [];
  const models = availableModels || DEFAULT_MODELS;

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
    
    const selectedModels: PlaygroundModelConfig[] = models
      .filter(m => selectedModelIds.has(m.model))
      .map(m => ({
        provider: m.provider,
        model: m.model,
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

  const promptOptions = prompts.map(p => ({
    value: p.prompt_id,
    label: `${p.display_name || p.name} (v${p.current_version})`,
  }));

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Playground</h1>
          <p className={styles.subtitle}>
            Test prompts across multiple models
          </p>
        </div>
        <div className={styles.headerActions}>
          {Object.keys(streams).length > 0 && (
            <Button variant="ghost" onClick={reset}>
              <RefreshCw size={14} />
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
              disabled={!selectedPromptId || selectedModelIds.size === 0}
            >
              Run All Models
            </Button>
          )}
        </div>
      </div>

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
            <p className={styles.emptyMessage}>No prompts available. Create one first.</p>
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
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            Models
            <span className={styles.selectedCount}>({selectedModelIds.size} selected)</span>
          </h3>
          <div className={styles.modelsGrid}>
            {models.map((model) => {
              const isSelected = selectedModelIds.has(model.model);
              return (
                <button
                  key={model.model}
                  type="button"
                  className={`${styles.modelCard} ${isSelected ? styles.selected : ''}`}
                  onClick={() => toggleModel(model.model)}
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
                    <span className={styles.modelName}>{model.displayName || model.model}</span>
                    <span className={styles.modelProvider}>{model.provider}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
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
