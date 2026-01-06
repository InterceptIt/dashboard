'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Play, RefreshCw, Zap, DollarSign, Clock, Hash } from 'lucide-react';
import { Button, Badge, Input, Select, Textarea } from '@/components/core';
import { CostEstimator, WinnerSelector } from '@/components/playground';
import { usePrompt, usePromptVersions, useAvailableModels, usePlaygroundStream } from '@/lib/hooks';
import { usePlaygroundShortcuts } from '@/lib/hooks/use-keyboard-shortcuts';
import type { PlaygroundModelConfig, AvailableModel } from '@/types';
import styles from './page.module.css';

const DEFAULT_MODELS: AvailableModel[] = [
  { provider: 'openai', model: 'gpt-4-turbo', displayName: 'GPT-4 Turbo', inputCostPer1k: 0.01, outputCostPer1k: 0.03, maxTokens: 4096, supportsStreaming: true },
  { provider: 'openai', model: 'gpt-3.5-turbo', displayName: 'GPT-3.5 Turbo', inputCostPer1k: 0.0005, outputCostPer1k: 0.0015, maxTokens: 4096, supportsStreaming: true },
  { provider: 'anthropic', model: 'claude-3-sonnet-20240229', displayName: 'Claude 3 Sonnet', inputCostPer1k: 0.003, outputCostPer1k: 0.015, maxTokens: 4096, supportsStreaming: true },
];

export default function PromptPlaygroundPage() {
  const params = useParams();
  const promptId = params.promptId as string;

  const [selectedVersion, setSelectedVersion] = useState<number>(0);
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [selectedModelIds, setSelectedModelIds] = useState<Set<string>>(new Set(['gpt-4-turbo', 'claude-3-sonnet-20240229']));
  const [showCostEstimate, setShowCostEstimate] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const { data: prompt, isLoading: promptLoading } = usePrompt(promptId);
  const { data: versions } = usePromptVersions(promptId);
  const { data: availableModels } = useAvailableModels();
  const { streams, isRunning, runStream, cancel, reset } = usePlaygroundStream();

  const models = availableModels || DEFAULT_MODELS;

  // Initialize version and variables
  useEffect(() => {
    if (prompt) {
      setSelectedVersion(prompt.current_version);
      if (prompt.variables) {
        const newVars: Record<string, string> = {};
        prompt.variables.forEach(v => {
          newVars[v.name] = variables[v.name] || (v.default as string) || '';
        });
        setVariables(newVars);
      }
    }
  }, [prompt]);

  const handleRun = () => {
    if (selectedModelIds.size === 0) return;
    
    setWinner(null);
    const selectedModels: PlaygroundModelConfig[] = models
      .filter(m => selectedModelIds.has(m.model))
      .map(m => ({
        provider: m.provider,
        model: m.model,
        temperature: 0.7,
        maxTokens: 1024,
      }));

    runStream({
      promptId,
      version: selectedVersion,
      variables,
      models: selectedModels,
    });
  };

  // Keyboard shortcuts
  usePlaygroundShortcuts({
    onRun: handleRun,
    onCancel: cancel,
    onReset: reset,
  });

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

  const handleVariableChange = (name: string, value: string) => {
    setVariables(prev => ({ ...prev, [name]: value }));
  };

  const versionOptions = versions?.map(v => ({
    value: String(v.version),
    label: `v${v.version}${v.version === prompt?.current_version ? ' (current)' : ''}`,
  })) || [];

  const selectedModels = models.filter(m => selectedModelIds.has(m.model));
  const estimatedTokens = Object.values(variables).join(' ').split(' ').length * 1.3;

  if (promptLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>Prompt not found</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href={`/prompts/${promptId}`} className={styles.backLink}>
            <ArrowLeft size={16} />
            {prompt.display_name || prompt.name}
          </Link>
        </div>
        <div className={styles.headerActions}>
          {Object.keys(streams).length > 0 && (
            <Button variant="ghost" onClick={reset}>
              <RefreshCw size={14} />
              Reset
            </Button>
          )}
          <Button
            variant="ghost"
            onClick={() => setShowCostEstimate(true)}
            disabled={selectedModelIds.size === 0}
          >
            <Zap size={14} />
            Estimate Cost
          </Button>
          {isRunning ? (
            <Button variant="secondary" onClick={cancel}>
              Cancel
            </Button>
          ) : (
            <Button
              variant="primary"
              icon={<Play size={14} />}
              onClick={handleRun}
              disabled={selectedModelIds.size === 0}
            >
              Run (⌘↵)
            </Button>
          )}
        </div>
      </div>

      <h1 className={styles.title}>Playground</h1>

      {showCostEstimate && (
        <div className={styles.costEstimateOverlay}>
          <CostEstimator
            promptTokens={Math.round(estimatedTokens)}
            selectedModels={selectedModels}
            onProceed={() => {
              setShowCostEstimate(false);
              handleRun();
            }}
            onCancel={() => setShowCostEstimate(false)}
          />
        </div>
      )}

      <div className={styles.config}>
        <div className={styles.configRow}>
          <div className={styles.configItem}>
            <label className={styles.label}>Version</label>
            <Select
              value={String(selectedVersion)}
              onValueChange={(v) => setSelectedVersion(parseInt(v, 10))}
              options={versionOptions}
            />
          </div>
        </div>

        {prompt.variables && prompt.variables.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Variables</h3>
            <div className={styles.variablesGrid}>
              {prompt.variables.map((variable) => (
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

          {!isRunning && Object.keys(streams).length > 1 && (
            <WinnerSelector
              models={Object.keys(streams)}
              selectedWinner={winner}
              onSelectWinner={setWinner}
            />
          )}
        </div>
      )}
    </div>
  );
}
