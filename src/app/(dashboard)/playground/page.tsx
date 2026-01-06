'use client';

import React, { useState } from 'react';
import { Play, RefreshCw, Zap, DollarSign, Clock, Hash } from 'lucide-react';
import { Button, Badge, Input, Select } from '@/components/core';
import { usePrompts, useAvailableModels, usePlaygroundStream } from '@/lib/hooks';
import type { PlaygroundModelConfig } from '@/types';
import styles from './page.module.css';

const DEFAULT_MODELS: PlaygroundModelConfig[] = [
  { provider: 'openai', model: 'gpt-4-turbo', temperature: 0.7, maxTokens: 1024 },
  { provider: 'anthropic', model: 'claude-3-sonnet-20240229', temperature: 0.7, maxTokens: 1024 },
];

export default function PlaygroundPage() {
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [selectedModels, setSelectedModels] = useState<PlaygroundModelConfig[]>(DEFAULT_MODELS);

  const { data: promptsData } = usePrompts({ limit: 100 });
  const { data: availableModels } = useAvailableModels();
  const { streams, isRunning, runStream, cancel, reset } = usePlaygroundStream();

  const prompts = promptsData?.data || [];
  const selectedPrompt = prompts.find(p => p.prompt_id === selectedPromptId);

  const handleRun = () => {
    if (!selectedPromptId) return;
    
    runStream({
      promptId: selectedPromptId,
      variables,
      models: selectedModels,
    });
  };

  const handleVariableChange = (name: string, value: string) => {
    setVariables(prev => ({ ...prev, [name]: value }));
  };

  const toggleModel = (model: PlaygroundModelConfig) => {
    setSelectedModels(prev => {
      const exists = prev.some(m => m.model === model.model);
      if (exists) {
        return prev.filter(m => m.model !== model.model);
      }
      return [...prev, model];
    });
  };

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
          {isRunning ? (
            <Button variant="secondary" onClick={cancel}>
              Cancel
            </Button>
          ) : (
            <Button
              variant="primary"
              icon={<Play size={14} />}
              onClick={handleRun}
              disabled={!selectedPromptId || selectedModels.length === 0}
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
          <Select
            value={selectedPromptId}
            onChange={(e) => setSelectedPromptId(e.target.value)}
            options={[
              { value: '', label: 'Select a prompt...' },
              ...prompts.map(p => ({
                value: p.prompt_id,
                label: `${p.display_name || p.name} (v${p.current_version})`,
              })),
            ]}
          />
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
                  <Input
                    placeholder={variable.description || `Enter ${variable.name}`}
                    value={variables[variable.name] || ''}
                    onChange={(e) => handleVariableChange(variable.name, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Model Selection */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Models</h3>
          <div className={styles.modelsGrid}>
            {(availableModels || DEFAULT_MODELS.map(m => ({
              provider: m.provider,
              model: m.model,
              displayName: m.model,
              inputCostPer1k: 0.01,
              outputCostPer1k: 0.03,
              maxTokens: 4096,
              supportsStreaming: true,
            }))).map((model) => {
              const isSelected = selectedModels.some(m => m.model === model.model);
              return (
                <button
                  key={model.model}
                  className={`${styles.modelCard} ${isSelected ? styles.selected : ''}`}
                  onClick={() => toggleModel({
                    provider: model.provider,
                    model: model.model,
                    temperature: 0.7,
                    maxTokens: 1024,
                  })}
                >
                  <span className={styles.modelName}>{model.displayName || model.model}</span>
                  <span className={styles.modelProvider}>{model.provider}</span>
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
                      {stream.content}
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
