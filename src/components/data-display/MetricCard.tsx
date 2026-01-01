'use client';

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import styles from './MetricCard.module.css';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  sparklineData?: number[];
  icon?: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error';
  loading?: boolean;
}

export function MetricCard({
  title,
  value,
  change,
  changeLabel,
  sparklineData,
  icon,
  variant = 'default',
  loading = false,
}: MetricCardProps) {
  const getTrendIcon = () => {
    if (change === undefined) return null;
    if (change > 0) return <TrendingUp size={14} />;
    if (change < 0) return <TrendingDown size={14} />;
    return <Minus size={14} />;
  };

  const getTrendClass = () => {
    if (change === undefined) return '';
    if (variant === 'error') {
      // For error rate, down is good
      return change > 0 ? styles.trendNegative : styles.trendPositive;
    }
    return change > 0 ? styles.trendPositive : change < 0 ? styles.trendNegative : '';
  };

  if (loading) {
    return (
      <div className={cn(styles.card, styles.loading)}>
        <div className={styles.skeleton} style={{ width: '60%', height: 14 }} />
        <div className={styles.skeleton} style={{ width: '80%', height: 32 }} />
        <div className={styles.skeleton} style={{ width: '40%', height: 12 }} />
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        {icon && <span className={cn(styles.icon, styles[variant])}>{icon}</span>}
      </div>

      <div className={styles.content}>
        <span className={styles.value}>{value}</span>
        {sparklineData && sparklineData.length > 0 && (
          <MiniSparkline data={sparklineData} variant={variant} />
        )}
      </div>

      {change !== undefined && (
        <div className={cn(styles.change, getTrendClass())}>
          {getTrendIcon()}
          <span>{Math.abs(change).toFixed(1)}%</span>
          {changeLabel && <span className={styles.changeLabel}>{changeLabel}</span>}
        </div>
      )}
    </div>
  );
}

// Mini sparkline component
function MiniSparkline({ data, variant }: { data: number[]; variant: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const points = data
    .map((value, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = 100 - ((value - min) / range) * 100;
      return `${x},${y}`;
    })
    .join(' ');

  const colorMap: Record<string, string> = {
    default: 'var(--accent-primary)',
    success: 'var(--accent-success)',
    warning: 'var(--accent-warning)',
    error: 'var(--accent-error)',
  };

  return (
    <svg viewBox="0 0 100 40" className={styles.sparkline} preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke={colorMap[variant]}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

