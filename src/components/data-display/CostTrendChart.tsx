'use client';

import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import type { DailyCost } from '@/types';
import styles from './CostTrendChart.module.css';

interface CostTrendChartProps {
  data: DailyCost[];
  height?: number;
  showLegend?: boolean;
}

const MODEL_COLORS: Record<string, string> = {
  'gpt-4': '#10A37F',
  'gpt-4-turbo': '#10A37F',
  'gpt-4o': '#10A37F',
  'gpt-3.5-turbo': '#74AA9C',
  'claude-3-opus': '#D4A574',
  'claude-3-sonnet': '#D4A574',
  'claude-3-haiku': '#D4A574',
  'claude-3-5-sonnet': '#D4A574',
  'gemini-pro': '#4285F4',
  'gemini-1.5-pro': '#4285F4',
};

const DEFAULT_COLORS = ['#0D7377', '#7C3AED', '#DB2777', '#EA580C', '#059669', '#6B7280'];

function getModelColor(model: string, index: number): string {
  const normalizedModel = model.toLowerCase();
  for (const [key, color] of Object.entries(MODEL_COLORS)) {
    if (normalizedModel.includes(key.toLowerCase())) {
      return color;
    }
  }
  return DEFAULT_COLORS[index % DEFAULT_COLORS.length];
}

export function CostTrendChart({ data, height = 300, showLegend = true }: CostTrendChartProps) {
  // Extract unique models from breakdown
  const models = useMemo(() => {
    const modelSet = new Set<string>();
    data.forEach(day => {
      if (day.breakdown_by_model) {
        Object.keys(day.breakdown_by_model).forEach(m => modelSet.add(m));
      }
    });
    return Array.from(modelSet);
  }, [data]);

  // Transform data for stacked area chart
  const chartData = useMemo(() => {
    return data.map(day => ({
      date: day.date,
      total: day.total_cost,
      ...day.breakdown_by_model,
    }));
  }, [data]);

  const formatCurrency = (value: number) => {
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}k`;
    if (value >= 1) return `$${value.toFixed(2)}`;
    return `$${value.toFixed(4)}`;
  };

  const formatDate = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), 'MMM d');
    } catch {
      return dateStr;
    }
  };

  if (data.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No cost data available</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            {models.map((model, index) => (
              <linearGradient key={model} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={getModelColor(model, index)} stopOpacity={0.3} />
                <stop offset="95%" stopColor={getModelColor(model, index)} stopOpacity={0.05} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
            axisLine={{ stroke: 'var(--border-subtle)' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatCurrency}
            tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              return (
                <div className={styles.tooltip}>
                  <p className={styles.tooltipDate}>{formatDate(label)}</p>
                  {payload.map((entry, index) => (
                    <div key={index} className={styles.tooltipRow}>
                      <span
                        className={styles.tooltipDot}
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className={styles.tooltipLabel}>{entry.name}</span>
                      <span className={styles.tooltipValue}>
                        {formatCurrency(entry.value as number)}
                      </span>
                    </div>
                  ))}
                </div>
              );
            }}
          />
          {showLegend && (
            <Legend
              verticalAlign="top"
              height={36}
              formatter={(value) => (
                <span style={{ color: 'var(--ink-muted)', fontSize: 12 }}>{value}</span>
              )}
            />
          )}
          {models.map((model, index) => (
            <Area
              key={model}
              type="monotone"
              dataKey={model}
              name={model}
              stackId="1"
              stroke={getModelColor(model, index)}
              fill={`url(#gradient-${index})`}
              strokeWidth={2}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
