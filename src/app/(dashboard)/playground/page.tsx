'use client';

import React, { useState, useEffect } from 'react';
import { Play, RefreshCw, Zap, DollarSign, Clock, Hash, Plus, X, Trash2 } from 'lucide-react';
import { Button, Badge, Input, Select, Textarea, Modal } from '@/components/core';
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

const SUGGESTED_MODELS: AvailableModel[] = [
  { provider: 'openai', model: 'gpt-4o', displayName: 'GPT-4o', inputCostPer1k: 0.005, outputCostPer1k: 0.015, maxTokens: 4096, supportsStreaming: true },
  { provider: 'openai', model: 'gpt-4o-mini', displayName: 'GPT-4o Mini', inputCostPer1k: 0.00015, outputCostPer1k: 0.0006, maxTokens: 4096, supportsStreaming: true },
  { provider: 'anthropic', model: 'claude-3-5-sonnet-20241022', displayName: 'Claude 3.5 Sonnet', inputCostPer1k: 0.003, outputCostPer1k: 0.015, maxTokens: 8192, supportsStreaming: true },
  { provider: 'google', model: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro', inputCostPer1k: 0.00125, outputCostPer1k: 0.005, maxTokens: 8192, supportsStreaming: true },
  { provider: 'google', model: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash', inputCostPer1k: 0.000075, outputCostPer1k: 0.0003, maxTokens: 8192, supportsStreaming: true },
  { provider: 'mistral', model: 'mistral-large-latest', displayName: 'Mistral Large', inputCostPer1k: 0.004, outputCostPer1k: 0.012, maxTokens: 4096, supportsStreaming: true },
  { provider: 'mistral', model: 'mistral-small-latest', displayName: 'Mistral Small', inputCostPer1k: 0.001, outputCostPer1k: 0.003, maxTokens: 4096, supportsStreaming: true },
  { provider: 'cohere', model: 'command-r-plus', displayName: 'Command R+', inputCostPer1k: 0.003, outputCostPer1k: 0.015, maxTokens: 4096, supportsStreaming: true },
];

const CUSTOM_MODELS_KEY = 'intercept_custom_models';

export default function PlaygroundPage() {
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [selectedModelIds, setSelectedModelIds] = useState<Set<string>>(new Set(['gpt-4-turbo', 'claude-3-sonnet-20240229']));
  const [customModels, setCustomModels] = useState<AvailableModel[]>([]);
  const [showAddModel, setShowAddModel] = useState(false);
  const [newModel, setNewModel] = useState<Partial<AvailableModel>>({
    provider: 'openai',
    model: '',
    displayName: '',
    inputCostPer1k: 0,
    outputCostPer1k: 0,
    maxTokens: 4096,
    supportsStreaming: true,
  });

  const { data: promptsData } = usePrompts({ limit: 100 });
  const { data: selectedPrompt } = usePrompt(selectedPromptId);
  const { data: availableModels } = useAvailableModels();
  const { streams, isRunning, runStream, cancel, reset } = usePlaygroundStream();

  const prompts = promptsData?.data || [];
  
  // Load custom models from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(CUSTOM_MODELS_KEY);
    if (stored) {
      try {
        setCustomModels(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse custom models:', e);
      }
    }
  }, []);

  // Combine default and custom models
  const models = [...(availableModels || DEFAULT_MODELS), ...customModels];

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

  const handleAddCustomModel = () => {
    if (!newModel.model || !newModel.displayName) return;
    
    const model: AvailableModel = {
      provider: newModel.provider || 'custom',
      model: newModel.model,
      displayName: newModel.displayName,
      inputCostPer1k: newModel.inputCostPer1k || 0,
      outputCostPer1k: newModel.outputCostPer1k || 0,
      maxTokens: newModel.maxTokens || 4096,
      supportsStreaming: newModel.supportsStreaming ?? true,
    };
    
    const updated = [...customModels, model];
    setCustomModels(updated);
    localStorage.setItem(CUSTOM_MODELS_KEY, JSON.stringify(updated));
    setShowAddModel(false);
    setNewModel({
      provider: 'openai',
      model: '',
      displayName: '',
      inputCostPer1k: 0,
      outputCostPer1k: 0,
      maxTokens: 4096,
      supportsStreaming: true,
    });
  };

  const handleAddSuggestedModel = (model: AvailableModel) => {
    // Check if already exists
    if (models.some(m => m.model === model.model)) return;
    
    const updated = [...customModels, model];
    setCustomModels(updated);
    localStorage.setItem(CUSTOM_MODELS_KEY, JSON.stringify(updated));
  };

  const handleRemoveCustomModel = (modelId: string) => {
    const updated = customModels.filter(m => m.model !== modelId);
    setCustomModels(updated);
    localStorage.setItem(CUSTOM_MODELS_KEY, JSON.stringify(updated));
    // Also remove from selection
    setSelectedModelIds(prev => {
      const next = new Set(prev);
      next.delete(modelId);
      return next;
    });
  };

  const isCustomModel = (modelId: string) => {
    return customModels.some(m => m.model === modelId);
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
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>
              Models
              <span className={styles.selectedCount}>({selectedModelIds.size} selected)</span>
            </h3>
            <Button
              variant="ghost"
              size="sm"
              icon={<Plus size={14} />}
              onClick={() => setShowAddModel(true)}
            >
              Add Model
            </Button>
          </div>
          <div className={styles.modelsGrid}>
            {models.map((model) => {
              const isSelected = selectedModelIds.has(model.model);
              const isCustom = isCustomModel(model.model);
              return (
                <div
                  key={model.model}
                  className={`${styles.modelCard} ${isSelected ? styles.selected : ''}`}
                >
                  <button
                    type="button"
                    className={styles.modelCardInner}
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
                  {isCustom && (
                    <button
                      type="button"
                      className={styles.removeModelBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveCustomModel(model.model);
                      }}
                      title="Remove model"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add Model Modal */}
      <Modal
        open={showAddModel}
        onOpenChange={setShowAddModel}
        title="Add Model"
      >
        <div className={styles.addModelForm}>
          {/* Suggested Models */}
          <div className={styles.suggestedModels}>
            <h4 className={styles.suggestedTitle}>Suggested Models</h4>
            <div className={styles.suggestedGrid}>
              {SUGGESTED_MODELS.filter(m => !models.some(existing => existing.model === m.model)).map((model) => (
                <button
                  key={model.model}
                  type="button"
                  className={styles.suggestedCard}
                  onClick={() => {
                    handleAddSuggestedModel(model);
                    setShowAddModel(false);
                  }}
                >
                  <span className={styles.suggestedName}>{model.displayName}</span>
                  <span className={styles.suggestedProvider}>{model.provider}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.divider}>
            <span>or add custom</span>
          </div>

          {/* Custom Model Form */}
          <div className={styles.formGrid}>
            <div className={styles.formField}>
              <label>Provider</label>
              <Select
                value={newModel.provider || 'openai'}
                onValueChange={(v) => setNewModel(prev => ({ ...prev, provider: v }))}
                options={[
                  { value: 'openai', label: 'OpenAI' },
                  { value: 'anthropic', label: 'Anthropic' },
                  { value: 'google', label: 'Google' },
                  { value: 'mistral', label: 'Mistral' },
                  { value: 'cohere', label: 'Cohere' },
                  { value: 'azure', label: 'Azure OpenAI' },
                  { value: 'custom', label: 'Custom' },
                ]}
              />
            </div>
            <div className={styles.formField}>
              <label>Model ID</label>
              <Input
                placeholder="e.g., gpt-4-turbo-preview"
                value={newModel.model || ''}
                onChange={(e) => setNewModel(prev => ({ ...prev, model: e.target.value }))}
              />
            </div>
            <div className={styles.formField}>
              <label>Display Name</label>
              <Input
                placeholder="e.g., GPT-4 Turbo Preview"
                value={newModel.displayName || ''}
                onChange={(e) => setNewModel(prev => ({ ...prev, displayName: e.target.value }))}
              />
            </div>
            <div className={styles.formField}>
              <label>Max Tokens</label>
              <Input
                type="number"
                placeholder="4096"
                value={newModel.maxTokens || ''}
                onChange={(e) => setNewModel(prev => ({ ...prev, maxTokens: parseInt(e.target.value) || 4096 }))}
              />
            </div>
            <div className={styles.formField}>
              <label>Input Cost (per 1K tokens)</label>
              <Input
                type="number"
                step="0.0001"
                placeholder="0.01"
                value={newModel.inputCostPer1k || ''}
                onChange={(e) => setNewModel(prev => ({ ...prev, inputCostPer1k: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className={styles.formField}>
              <label>Output Cost (per 1K tokens)</label>
              <Input
                type="number"
                step="0.0001"
                placeholder="0.03"
                value={newModel.outputCostPer1k || ''}
                onChange={(e) => setNewModel(prev => ({ ...prev, outputCostPer1k: parseFloat(e.target.value) || 0 }))}
              />
            </div>
          </div>

          <div className={styles.formActions}>
            <Button variant="ghost" onClick={() => setShowAddModel(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAddCustomModel}
              disabled={!newModel.model || !newModel.displayName}
            >
              Add Model
            </Button>
          </div>
        </div>
      </Modal>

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
