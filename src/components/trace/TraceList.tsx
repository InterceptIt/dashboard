'use client';

import React from 'react';
import { Activity, AlertCircle, RefreshCw } from 'lucide-react';
import { TraceRow } from './TraceRow';
import { Button } from '@/components/core';
import type { Trace } from '@/types';
import styles from './TraceList.module.css';

interface TraceListProps {
  traces: Trace[];
  loading?: boolean;
  hasMore?: boolean;
  loadingMore?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}

export function TraceList({
  traces,
  loading = false,
  error,
  onRetry,
}: TraceListProps) {
  if (loading) {
    return (
      <div className={styles.list}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={styles.skeleton}>
            <div className={styles.skeletonBar} style={{ width: '60%' }} />
            <div className={styles.skeletonBar} style={{ width: '30%' }} />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error}>
        <AlertCircle size={48} />
        <h3 className={styles.errorTitle}>Failed to load traces</h3>
        <p className={styles.errorText}>
          {error.message.includes('ClickHouse') || error.message.includes('Authentication')
            ? 'Unable to connect to the database. Please check that the server is running and configured correctly.'
            : error.message}
        </p>
        {onRetry && (
          <Button variant="secondary" icon={<RefreshCw size={14} />} onClick={onRetry}>
            Retry
          </Button>
        )}
      </div>
    );
  }

  if (traces.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>
          <Activity size={48} />
        </div>
        <h3 className={styles.emptyTitle}>No traces found</h3>
        <p className={styles.emptyText}>
          Traces will appear here once your application starts sending data.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.list}>
        {traces.map((trace) => (
          <TraceRow key={trace.trace_id} trace={trace} />
        ))}
      </div>
    </div>
  );
}

