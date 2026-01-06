'use client';

import React, { useState, useCallback } from 'react';
import { Play, FileSpreadsheet } from 'lucide-react';
import { Button, Select } from '@/components/core';
import { BatchUploader, ColumnMapper, BatchProgress, BatchResults } from '@/components/playground';
import { usePrompts, usePrompt, useAvailableModels } from '@/lib/hooks';
import type { AvailableModel, PromptVariable } from '@/types';
import styles from './page.module.css';

interface ParsedCSV {
  headers: string[];
  rows: Record<string, string>[];
}

interface BatchResult {
  rowIndex: number;
  input: Record<string, string>;
  outputs: Record<string, {
    content: string;
    tokens: number;
    cost: number;
    latencyMs: number;
    error?: string;
  }>;
}

const DEFAULT_MODELS: AvailableModel[] = [
  { provider: 'openai', model: 'gpt-4-turbo', displayName: 'GPT-4 Turbo', inputCostPer1k: 0.01, outputCostPer1k: 0.03, maxTokens: 4096, supportsStreaming: true },
  { provider: 'openai', model: 'gpt-3.5-turbo', displayName: 'GPT-3.5 Turbo', inputCostPer1k: 0.0005, outputCostPer1k: 0.0015, maxTokens: 4096, supportsStreaming: true },
  { provider: 'anthropic', model: 'claude-3-sonnet-20240229', displayName: 'Claude 3 Sonnet', inputCostPer1k: 0.003, outputCostPer1k: 0.015, maxTokens: 4096, supportsStreaming: true },
];

export default function BatchTestingPage() {
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  const [selectedVersion, setSelectedVersion] = useState<string>('');
  const [selectedModelIds, setSelectedModelIds] = useState<Set<string>>(new Set(['gpt-4-turbo']));
  const [csvData, setCsvData] = useState<ParsedCSV | null>(null);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, costSpent: 0 });
  const [results, setResults] = useState<BatchResult[]>([]);

  const { data: promptsData } = usePrompts({ limit: 100 });
  const { data: selectedPrompt } = usePrompt(selectedPromptId);
  const { data: availableModels } = useAvailableModels();

  const prompts = promptsData?.data || [];
  const models = availableModels || DEFAULT_MODELS;
  const variables: PromptVariable[] = selectedPrompt?.variables || [];

  const promptOptions = prompts.map(p => ({
    value: p.prompt_id,
    label: `${p.display_name || p.name} (v${p.current_version})`,
  }));

  const handleUpload = useCallback((data: ParsedCSV) => {
    setCsvData(data);
    // Auto-map columns with matching names
    const autoMapping: Record<string, string> = {};
    data.headers.forEach(header => {
      const matchingVar = variables.find(v => 
        v.name.toLowerCase() === header.toLowerCase() ||
        v.name.toLowerCase().replace(/_/g, '') === header.toLowerCase().replace(/_/g, '')
      );
      if (matchingVar) {
        autoMapping[header] = matchingVar.name;
      }
    });
    setColumnMapping(autoMapping);
  }, [variables]);

  const handleClear = useCallback(() => {
    setCsvData(null);
    setColumnMapping({});
    setResults([]);
  }, []);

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

  const handleRun = async () => {
    if (!csvData || !selectedPromptId || selectedModelIds.size === 0) return;

    setIsRunning(true);
    setProgress({ current: 0, total: csvData.rows.length, costSpent: 0 });
    setResults([]);

    const selectedModels = models.filter(m => selectedModelIds.has(m.model));
    const batchResults: BatchResult[] = [];

    // Simulate batch processing (in real implementation, this would call the API)
    for (let i = 0; i < csvData.rows.length; i++) {
      const row = csvData.rows[i];
      const input: Record<string, string> = {};
      
      // Map CSV columns to variables
      Object.entries(columnMapping).forEach(([csvCol, varName]) => {
        if (varName && varName !== '__evaluation__') {
          input[varName] = row[csvCol] || '';
        }
      });

      const outputs: BatchResult['outputs'] = {};
      let rowCost = 0;

      for (const model of selectedModels) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const tokens = Math.floor(Math.random() * 200) + 50;
        const cost = (tokens / 1000) * model.outputCostPer1k;
        rowCost += cost;

        outputs[model.model] = {
          content: `Sample response for "${Object.values(input)[0]?.substring(0, 30)}..." from ${model.displayName}`,
          tokens,
          cost,
          latencyMs: Math.floor(Math.random() * 2000) + 500,
        };
      }

      batchResults.push({
        rowIndex: i,
        input,
        outputs,
      });

      setProgress(prev => ({
        current: i + 1,
        total: csvData.rows.length,
        costSpent: prev.costSpent + rowCost,
      }));
      setResults([...batchResults]);
    }

    setIsRunning(false);
  };

  const handleCancel = () => {
    setIsRunning(false);
  };

  const handleExport = () => {
    if (results.length === 0) return;

    const selectedModels = models.filter(m => selectedModelIds.has(m.model));
    const headers = ['Row', ...Object.keys(results[0].input), ...selectedModels.map(m => m.model)];
    
    const csvRows = results.map(r => [
      r.rowIndex + 1,
      ...Object.values(r.input),
      ...selectedModels.map(m => r.outputs[m.model]?.content || ''),
    ]);

    const csvContent = [
      headers.join(','),
      ...csvRows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `batch-results-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const canRun = selectedPromptId && csvData && selectedModelIds.size > 0 && 
    variables.filter(v => v.required).every(v => 
      Object.values(columnMapping).includes(v.name)
    );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Batch Testing</h1>
        <p className={styles.subtitle}>
          Test prompts against CSV datasets for systematic evaluation
        </p>
      </div>

      <div className={styles.content}>
        <div className={styles.configSection}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Configuration</h3>
            
            <div className={styles.formGroup}>
              <label className={styles.label}>Prompt</label>
              {promptOptions.length > 0 ? (
                <Select
                  value={selectedPromptId}
                  onValueChange={setSelectedPromptId}
                  options={promptOptions}
                  placeholder="Select a prompt..."
                />
              ) : (
                <p className={styles.emptyState}>No prompts available</p>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Models</label>
              <div className={styles.modelsGrid}>
                {models.map(model => (
                  <label
                    key={model.model}
                    className={`${styles.modelChip} ${selectedModelIds.has(model.model) ? styles.selected : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedModelIds.has(model.model)}
                      onChange={() => toggleModel(model.model)}
                    />
                    {model.displayName || model.model}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <BatchUploader onUpload={handleUpload} onClear={handleClear} />
        </div>

        {csvData && variables.length > 0 && (
          <ColumnMapper
            csvColumns={csvData.headers}
            variables={variables}
            mapping={columnMapping}
            onMappingChange={setColumnMapping}
          />
        )}

        {isRunning && (
          <BatchProgress
            current={progress.current}
            total={progress.total}
            costSpent={progress.costSpent}
            estimatedTimeRemaining={(progress.total - progress.current) * 0.5}
            onCancel={handleCancel}
          />
        )}

        {results.length > 0 && !isRunning && (
          <BatchResults
            results={results}
            models={models.filter(m => selectedModelIds.has(m.model)).map(m => m.model)}
            onExport={handleExport}
          />
        )}

        {!isRunning && results.length === 0 && csvData && (
          <div className={styles.actions}>
            <Button
              variant="primary"
              icon={<Play size={14} />}
              onClick={handleRun}
              disabled={!canRun}
            >
              Run Batch Test
            </Button>
          </div>
        )}

        {!csvData && (
          <div className={styles.emptyState}>
            <FileSpreadsheet size={48} />
            <p>Upload a CSV file to get started with batch testing</p>
          </div>
        )}
      </div>
    </div>
  );
}
