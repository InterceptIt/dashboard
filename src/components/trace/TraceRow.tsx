'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Clock, Coins, Hash } from 'lucide-react';
import { StatusBadge } from '@/components/core';
import { ModelBadge } from '@/components/data-display';
import { formatDuration, formatCurrency, formatRelativeTime, formatCompact, truncate } from '@/lib/utils';
import type { Trace } from '@/types';
import styles from './TraceRow.module.css';

interface TraceRowProps {
  trace: Trace;
}

export function TraceRow({ trace }: TraceRowProps) {
  // Extract the dominant model from the trace (we'd normally get this from spans)
  const model = trace.metadata?.model as string || 'Unknown';
  
  return (
    <Link href={`/traces/${trace.trace_id}`} className={styles.row}>
      <div className={styles.main}>
        <div className={styles.header}>
          <StatusBadge status={trace.status} size="sm" />
          <span className={styles.name}>{truncate(trace.name, 40)}</span>
        </div>
        <div className={styles.meta}>
          {trace.user_id && (
            <span className={styles.metaItem}>
              <Hash size={12} />
              {trace.user_id}
            </span>
          )}
          <span className={styles.metaItem}>
            <Clock size={12} />
            {formatRelativeTime(trace.start_time)}
          </span>
        </div>
      </div>

      <div className={styles.model}>
        <ModelBadge model={model} size="sm" />
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Duration</span>
          <span className={styles.statValue}>{formatDuration(trace.duration_ms)}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Tokens</span>
          <span className={styles.statValue}>{formatCompact(trace.total_tokens || 0)}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Cost</span>
          <span className={styles.statValue}>{formatCurrency(trace.total_cost || 0)}</span>
        </div>
      </div>

      <div className={styles.arrow}>
        <ChevronRight size={16} />
      </div>
    </Link>
  );
}

