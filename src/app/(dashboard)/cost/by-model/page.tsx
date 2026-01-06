'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  Zap,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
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
import { Select } from '@/components/core';
import { useModelUsage, useDailyCosts } from '@/lib/hooks';
import { formatCurrency, formatCompact, formatDuration } from '@/lib/utils';
import styles from './page.module.css';

const timeRangeOptions = [
  { value: '7', label: 'Last 7 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

function getDateRange(days: number) {
  const now = new Date();
  const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return {
    start_time: start.toISOString(),
    end_time: now.toISOString(),
  };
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

type SortField = 'cost' | 'tokens' | 'calls' | 'latency' | 'errors';
type SortDirection = 'asc' | 'desc';

export default function CostByModelPage() {
  const [timeRange, setTimeRange] = useState('30');
  const [sortField, setSortField] = useState<SortField>('cost');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [expandedModel, setExpandedModel] = useState<string | null>(null);
  
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  const { data: modelUsage, isLoading } = useModelUsage(dateRange);
  const { data: dailyCosts } = useDailyCosts(dateRange);

  // Calculate totals
  const totals = useMemo(() => {
    if (!modelUsage) return { cost: 0, tokens: 0, calls: 0 };
    return {
      cost: modelUsage.reduce((sum, m) => sum + (m.total_cost || 0), 0),
      tokens: modelUsage.reduce((sum, m) => sum + (m.total_tokens || 0), 0),
      calls: modelUsage.reduce((sum, m) => sum + (m.total_spans || 0), 0),
    };
  }, [modelUsage]);

  // Sort and enrich model data
  const sortedModels = useMemo(() => {
    if (!modelUsage) return [];
    
    const enriched = modelUsage.map((model, index) => ({
      ...model,
      percentage: totals.cost > 0 ? (model.total_cost / totals.cost) * 100 : 0,
      color: getModelColor(model.model, index),
    }));

    return enriched.sort((a, b) => {
      let aVal: number, bVal: number;
      switch (sortField) {
        case 'cost':
          aVal = a.total_cost || 0;
          bVal = b.total_cost || 0;
          break;
        case 'tokens':
          aVal = a.total_tokens || 0;
          bVal = b.total_tokens || 0;
          break;
        case 'calls':
          aVal = a.total_spans || 0;
          bVal = b.total_spans || 0;
          break;
        case 'latency':
          aVal = a.avg_latency_ms || 0;
          bVal = b.avg_latency_ms || 0;
          break;
        case 'errors':
          aVal = a.error_rate || 0;
          bVal = b.error_rate || 0;
          break;
        default:
          aVal = a.total_cost || 0;
          bVal = b.total_cost || 0;
      }
      return sortDirection === 'desc' ? bVal - aVal : aVal - bVal;
    });
  }, [modelUsage, sortField, sortDirection, totals.cost]);

  // Chart data
  const chartData = useMemo(() => {
    return sortedModels.slice(0, 10).map((model) => ({
      name: model.model,
      cost: model.total_cost,
      color: model.color,
    }));
  }, [sortedModels]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'desc' ? <ChevronDown size={14} /> : <ChevronUp size={14} />;
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href="/cost" className={styles.backLink}>
            <ArrowLeft size={16} />
            <span>Cost Overview</span>
          </Link>
          <h1 className={styles.title}>Cost by Model</h1>
          <p className={styles.subtitle}>Detailed breakdown of spending per model</p>
        </div>
        <div className={styles.headerRight}>
          <Select
            value={timeRange}
            onValueChange={setTimeRange}
            options={timeRangeOptions}
          />
        </div>
      </div>

      {/* Summary Stats */}
      <div className={styles.summaryRow}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Total Cost</span>
          <span className={styles.summaryValue}>{formatCurrency(totals.cost)}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Total Tokens</span>
          <span className={styles.summaryValue}>{formatCompact(totals.tokens)}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Total Calls</span>
          <span className={styles.summaryValue}>{formatCompact(totals.calls)}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Models Used</span>
          <span className={styles.summaryValue}>{sortedModels.length}</span>
        </div>
      </div>

      {/* Chart */}
      <div className={styles.chartCard}>
        <div className={styles.chartHeader}>
          <h3 className={styles.chartTitle}>Cost Distribution</h3>
        </div>
        <div className={styles.chartBody}>
          {isLoading ? (
            <div className={styles.chartLoading}>Loading...</div>
          ) : chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 100, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={true} vertical={false} />
                <XAxis 
                  type="number" 
                  tickFormatter={(v) => `$${v >= 1000 ? `${(v/1000).toFixed(1)}k` : v.toFixed(0)}`}
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  tick={{ fontSize: 12, fill: 'var(--ink-primary)' }}
                  axisLine={false}
                  tickLine={false}
                  width={100}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className={styles.tooltip}>
                        <p className={styles.tooltipLabel}>{data.name}</p>
                        <p className={styles.tooltipValue}>{formatCurrency(data.cost)}</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="cost" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.chartEmpty}>No data available</div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.thModel}>Model</th>
                <th className={styles.thSortable} onClick={() => handleSort('cost')}>
                  Cost <SortIcon field="cost" />
                </th>
                <th className={styles.thSortable} onClick={() => handleSort('tokens')}>
                  Tokens <SortIcon field="tokens" />
                </th>
                <th className={styles.thSortable} onClick={() => handleSort('calls')}>
                  Calls <SortIcon field="calls" />
                </th>
                <th className={styles.thSortable} onClick={() => handleSort('latency')}>
                  Avg Latency <SortIcon field="latency" />
                </th>
                <th className={styles.thSortable} onClick={() => handleSort('errors')}>
                  Error Rate <SortIcon field="errors" />
                </th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className={styles.tableLoading}>Loading...</td>
                </tr>
              ) : sortedModels.length === 0 ? (
                <tr>
                  <td colSpan={7} className={styles.tableEmpty}>No model data available</td>
                </tr>
              ) : (
                sortedModels.map((model) => (
                  <tr 
                    key={model.model} 
                    className={expandedModel === model.model ? styles.rowExpanded : ''}
                    onClick={() => setExpandedModel(expandedModel === model.model ? null : model.model)}
                  >
                    <td className={styles.tdModel}>
                      <span className={styles.modelDot} style={{ backgroundColor: model.color }} />
                      <div className={styles.modelInfo}>
                        <span className={styles.modelName}>{model.model}</span>
                        <span className={styles.modelProvider}>{model.provider}</span>
                      </div>
                    </td>
                    <td className={styles.tdCost}>{formatCurrency(model.total_cost)}</td>
                    <td>{formatCompact(model.total_tokens)}</td>
                    <td>{formatCompact(model.total_spans || 0)}</td>
                    <td>
                      <span className={styles.latencyValue}>
                        <Clock size={12} />
                        {formatDuration(model.avg_latency_ms || 0)}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.errorRate} ${(model.error_rate || 0) > 5 ? styles.errorHigh : ''}`}>
                        {model.error_rate !== undefined ? `${model.error_rate.toFixed(1)}%` : '-'}
                      </span>
                    </td>
                    <td>
                      <div className={styles.shareCell}>
                        <div className={styles.shareBar}>
                          <div 
                            className={styles.shareBarFill} 
                            style={{ width: `${model.percentage}%`, backgroundColor: model.color }}
                          />
                        </div>
                        <span className={styles.sharePercent}>{model.percentage.toFixed(1)}%</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
