'use client';

import React from 'react';
import { Loader2, DollarSign, Clock, XCircle } from 'lucide-react';
import { Button } from '@/components/core';
import styles from './BatchProgress.module.css';

interface BatchProgressProps {
  current: number;
  total: number;
  costSpent: number;
  estimatedTimeRemaining?: number;
  onCancel: () => void;
}

export function BatchProgress({
  current,
  total,
  costSpent,
  estimatedTimeRemaining,
  onCancel,
}: BatchProgressProps) {
  const progress = total > 0 ? (current / total) * 100 : 0;

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${minutes}m ${secs}s`;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <Loader2 size={18} className={styles.spinner} />
          <h3 className={styles.title}>Processing Batch</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <XCircle size={14} />
          Cancel
        </Button>
      </div>

      <div className={styles.progressBar}>
        <div 
          className={styles.progressFill} 
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className={styles.stats}>
        <span className={styles.count}>
          {current}/{total} rows complete
        </span>
        <div className={styles.metrics}>
          <span className={styles.metric}>
            <DollarSign size={12} />
            ${costSpent.toFixed(4)} spent
          </span>
          {estimatedTimeRemaining !== undefined && estimatedTimeRemaining > 0 && (
            <span className={styles.metric}>
              <Clock size={12} />
              ~{formatTime(estimatedTimeRemaining)} remaining
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
