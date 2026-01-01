'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import styles from './LoadingSkeleton.module.css';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  variant?: 'text' | 'circular' | 'rectangular';
  className?: string;
}

export function Skeleton({
  width,
  height,
  variant = 'text',
  className,
}: SkeletonProps) {
  return (
    <div
      className={cn(styles.skeleton, styles[variant], className)}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
      }}
    />
  );
}

// Pre-built skeleton components
export function CardSkeleton() {
  return (
    <div className={styles.card}>
      <Skeleton width="40%" height={14} />
      <Skeleton width="60%" height={28} />
      <Skeleton width="30%" height={12} />
    </div>
  );
}

export function TraceRowSkeleton() {
  return (
    <div className={styles.traceRow}>
      <div className={styles.traceRowMain}>
        <Skeleton width={60} height={20} />
        <Skeleton width="50%" height={16} />
      </div>
      <Skeleton width={80} height={16} />
      <div className={styles.traceRowStats}>
        <Skeleton width={50} height={16} />
        <Skeleton width={50} height={16} />
        <Skeleton width={50} height={16} />
      </div>
    </div>
  );
}

export function TraceListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className={styles.traceList}>
      {Array.from({ length: count }).map((_, i) => (
        <TraceRowSkeleton key={i} />
      ))}
    </div>
  );
}

export function MetricCardSkeleton() {
  return <CardSkeleton />;
}

export function ChartSkeleton() {
  return (
    <div className={styles.chart}>
      <Skeleton width="30%" height={16} />
      <Skeleton width="100%" height={200} variant="rectangular" />
    </div>
  );
}

