'use client';

import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { ModelUsage } from '@/types';
import styles from './CostBreakdownChart.module.css';

interface CostBreakdownChartProps {
  data: ModelUsage[];
  height?: number;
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

export function CostBreakdownChart({ data, height = 200 }: CostBreakdownChartProps) {
  const chartData = useMemo(() => {
    const totalCost = data.reduce((sum, m) => sum + (m.total_cost || 0), 0);
    return data
      .filter(m => m.total_cost > 0)
      .map((model, index) => ({
        name: model.model,
        value: model.total_cost,
        percentage: totalCost > 0 ? Math.round((model.total_cost / totalCost) * 100) : 0,
        color: getModelColor(model.model, index),
      }))
      .sort((a, b) => b.value - a.value);
  }, [data]);

  const totalCost = useMemo(() => {
    return data.reduce((sum, m) => sum + (m.total_cost || 0), 0);
  }, [data]);

  const formatCurrency = (value: number) => {
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}k`;
    if (value >= 1) return `$${value.toFixed(2)}`;
    return `$${value.toFixed(4)}`;
  };

  if (chartData.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No cost data available</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const data = payload[0].payload;
                return (
                  <div className={styles.tooltip}>
                    <p className={styles.tooltipModel}>{data.name}</p>
                    <p className={styles.tooltipValue}>{formatCurrency(data.value)}</p>
                    <p className={styles.tooltipPercent}>{data.percentage}% of total</p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className={styles.centerLabel}>
          <span className={styles.centerValue}>{formatCurrency(totalCost)}</span>
          <span className={styles.centerText}>Total</span>
        </div>
      </div>
      
      <div className={styles.legend}>
        {chartData.map((item) => (
          <div key={item.name} className={styles.legendItem}>
            <span className={styles.legendDot} style={{ backgroundColor: item.color }} />
            <span className={styles.legendLabel}>{item.name}</span>
            <span className={styles.legendValue}>{item.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
