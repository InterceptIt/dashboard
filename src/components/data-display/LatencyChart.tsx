'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { LatencyStats } from '@/types';
import styles from './LatencyChart.module.css';

interface LatencyChartProps {
  data: LatencyStats;
  height?: number;
}

const PERCENTILE_COLORS = {
  p50: '#059669',  // Excellent - green
  p90: '#84CC16',  // Good - lime
  p95: '#F59E0B',  // Warning - amber
  p99: '#DC2626',  // Critical - red
  avg: '#6B7280',  // Neutral - gray
};

export function LatencyChart({ data, height = 200 }: LatencyChartProps) {
  const chartData = [
    { name: 'P50', value: data.p50, color: PERCENTILE_COLORS.p50 },
    { name: 'P90', value: data.p90, color: PERCENTILE_COLORS.p90 },
    { name: 'P95', value: data.p95, color: PERCENTILE_COLORS.p95 },
    { name: 'P99', value: data.p99, color: PERCENTILE_COLORS.p99 },
    { name: 'Avg', value: data.avg, color: PERCENTILE_COLORS.avg },
  ];

  const formatLatency = (ms: number) => {
    if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
    return `${Math.round(ms)}ms`;
  };

  return (
    <div className={styles.container}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
            axisLine={{ stroke: 'var(--border-subtle)' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatLatency}
            tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
            axisLine={false}
            tickLine={false}
            width={50}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const data = payload[0].payload;
              return (
                <div className={styles.tooltip}>
                  <p className={styles.tooltipLabel}>{data.name}</p>
                  <p className={styles.tooltipValue}>{formatLatency(data.value)}</p>
                </div>
              );
            }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
