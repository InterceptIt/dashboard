'use client';

import React from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import { TraceRow } from './TraceRow';
import { Button } from '@/components/core';
import type { Trace } from '@/types';
import styles from './TraceList.module.css';

interface TraceListProps {
  traces: Trace[];
  loading?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;
}

export function TraceList({
  traces,
  loading = false,
  onLoadMore,
  hasMore = false,
  loadingMore = false,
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

      {hasMore && (
        <div className={styles.loadMore}>
          <Button
            variant="secondary"
            onClick={onLoadMore}
            loading={loadingMore}
            icon={<RefreshCw size={14} />}
          >
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}

