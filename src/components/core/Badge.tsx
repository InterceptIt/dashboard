'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import styles from './Badge.module.css';

export interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'outline';
  size?: 'sm' | 'md';
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  children,
  className,
}: BadgeProps) {
  return (
    <span className={cn(styles.badge, styles[variant], styles[size], className)}>
      {dot && <span className={styles.dot} />}
      {children}
    </span>
  );
}

// Status badge specifically for trace/span status
export type StatusType = 'pending' | 'running' | 'success' | 'error' | 'timeout';

const statusVariantMap: Record<StatusType, BadgeProps['variant']> = {
  pending: 'default',
  running: 'info',
  success: 'success',
  error: 'error',
  timeout: 'warning',
};

const statusLabelMap: Record<StatusType, string> = {
  pending: 'Pending',
  running: 'Running',
  success: 'Success',
  error: 'Error',
  timeout: 'Timeout',
};

export function StatusBadge({ status, size = 'sm' }: { status: StatusType; size?: 'sm' | 'md' }) {
  return (
    <Badge variant={statusVariantMap[status]} size={size} dot>
      {statusLabelMap[status]}
    </Badge>
  );
}

