'use client';

import React, { useMemo } from 'react';
import { DollarSign, AlertCircle, Zap } from 'lucide-react';
import { Button } from '@/components/core';
import type { AvailableModel } from '@/types';
import styles from './CostEstimator.module.css';

interface CostEstimatorProps {
  promptTokens: number;
  selectedModels: AvailableModel[];
  estimatedCompletionTokens?: number;
  onProceed: () => void;
  onCancel: () => void;
}

export function CostEstimator({
  promptTokens,
  selectedModels,
  estimatedCompletionTokens = 100,
  onProceed,
  onCancel,
}: CostEstimatorProps) {
  const estimates = useMemo(() => {
    return selectedModels.map(model => {
      const inputCost = (promptTokens / 1000) * model.inputCostPer1k;
      const outputCost = (estimatedCompletionTokens / 1000) * model.outputCostPer1k;
      return {
        model: model.displayName || model.model,
        provider: model.provider,
        inputCost,
        outputCost,
        totalCost: inputCost + outputCost,
        estimatedTokens: estimatedCompletionTokens,
      };
    });
  }, [promptTokens, selectedModels, estimatedCompletionTokens]);

  const totalCost = estimates.reduce((sum, e) => sum + e.totalCost, 0);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Zap size={20} className={styles.icon} />
        <h3 className={styles.title}>Cost Estimate</h3>
      </div>

      <p className={styles.subtitle}>
        Based on ~{promptTokens.toLocaleString()} prompt tokens
      </p>

      <div className={styles.table}>
        <div className={styles.tableHeader}>
          <span>Model</span>
          <span>Est. Cost</span>
          <span>Est. Completion</span>
        </div>
        {estimates.map((estimate) => (
          <div key={estimate.model} className={styles.tableRow}>
            <div className={styles.modelCell}>
              <span className={styles.modelName}>{estimate.model}</span>
              <span className={styles.modelProvider}>{estimate.provider}</span>
            </div>
            <span className={styles.costCell}>
              ${estimate.totalCost.toFixed(4)}
            </span>
            <span className={styles.tokensCell}>
              ~{estimate.estimatedTokens} tokens
            </span>
          </div>
        ))}
        <div className={styles.tableFooter}>
          <span className={styles.totalLabel}>TOTAL</span>
          <span className={styles.totalCost}>${totalCost.toFixed(4)}</span>
          <span></span>
        </div>
      </div>

      <div className={styles.warning}>
        <AlertCircle size={14} />
        <span>Actual costs may vary based on completion length</span>
      </div>

      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" onClick={onProceed}>
          <DollarSign size={14} />
          Proceed
        </Button>
      </div>
    </div>
  );
}
