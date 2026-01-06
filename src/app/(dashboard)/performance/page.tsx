'use client';

import React, { useMemo, useState } from 'react';
import { 
  Clock, 
  Zap, 
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  BarChart3,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { Select } from '@/components/core';
import { useLatencyStats, useModelUsage, useDailyCosts } from '@/lib/hooks';
import { formatDuration, formatCompact } from '@/lib/utils';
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

function getLatencyStatus(p95: number): { label: string; color: string; icon: React.ReactNode } {
  if (p95 < 500) return { label: 'Excellent', color: '#059669', icon: <CheckCircle size={14} /> };
  if (p95 < 1000) return { label: 'Good', color: '#84CC16', icon: <CheckCircle size={14} /> };
  if (p95 < 2000) return { label: 'Moderate', color: '#D97706', icon: <AlertTriangle size={14} /> };
  return { label: 'Poor', color: '#DC2626', icon: <AlertTriangle size={14} /> };
}

export default function PerformancePage() {
  const [timeRange, setTimeRange] = useState('30');
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  const { data: latencyStats, isLoading: latencyLoading } = useLatencyStats(dateRange);
  const { data: modelUsage, isLoading: modelsLoading } = useModelUsage(dateRange);
  const { data: dailyCosts } = useDailyCosts(dateRange);

  // Calculate total calls and tokens
  const totals = useMemo(() => {
    if (!modelUsage) return { calls: 0, tokens: 0, errors: 0 };
    return {
      calls: modelUsage.reduce((sum, m) => sum + (m.total_spans || 0), 0),
      tokens: modelUsage.reduce((sum, m) => sum + (m.total_tokens || 0), 0),
      errors: modelUsage.reduce((sum, m) => sum + (m.error_count || 0), 0),
    };
  }, [modelUsage]);

  // Calculate error rate
  const errorRate = useMemo(() => {
    if (totals.calls === 0) return 0;
    return (totals.errors / totals.calls) * 100;
  }, [totals]);

  // Latency status
  const latencyStatus = useMemo(() => {
    if (!latencyStats) return null;
    return getLatencyStatus(latencyStats.p95);
  }, [latencyStats]);

  // Mock throughput data (would come from real API)
  const throughputData = useMemo(() => {
    if (!dailyCosts) return [];
    return dailyCosts.map(day => ({
      date: day.date,
      rps: Math.floor(Math.random() * 100) + 50, // Mock RPS
      calls: day.trace_count,
    }));
  }, [dailyCosts]);

  // Slowest models
  const slowestModels = useMemo(() => {
    if (!modelUsage) return [];
    return [...modelUsage]
      .filter(m => m.avg_latency_ms && m.avg_latency_ms > 0)
      .sort((a, b) => (b.avg_latency_ms || 0) - (a.avg_latency_ms || 0))
      .slice(0, 5);
  }, [modelUsage]);

  // Token efficiency by model
  const tokenEfficiency = useMemo(() => {
    if (!modelUsage) return [];
    return modelUsage
      .filter(m => m.total_spans && m.total_spans > 0)
      .map(m => ({
        model: m.model,
        avgTokens: Math.round((m.total_tokens || 0) / (m.total_spans || 1)),
        totalTokens: m.total_tokens || 0,
        calls: m.total_spans || 0,
      }))
      .sort((a, b) => b.avgTokens - a.avgTokens)
      .slice(0, 5);
  }, [modelUsage]);

  const formatDate = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), 'MMM d');
    } catch {
      return dateStr;
    }
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Performance</h1>
          <p className={styles.subtitle}>Latency, throughput, and efficiency metrics</p>
        </div>
        <div className={styles.headerRight}>
          <Select
            value={timeRange}
            onValueChange={setTimeRange}
            options={timeRangeOptions}
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className={styles.summaryCards}>
        {/* P95 Latency */}
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="primary">
            <Clock size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>P95 Latency</span>
            <span className={styles.cardValue}>
              {latencyLoading ? '...' : formatDuration(latencyStats?.p95 || 0)}
            </span>
            {latencyStatus && (
              <div className={styles.cardStatus} style={{ color: latencyStatus.color }}>
                {latencyStatus.icon}
                <span>{latencyStatus.label}</span>
              </div>
            )}
          </div>
        </div>

        {/* Total Calls */}
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="info">
            <Zap size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Total Calls</span>
            <span className={styles.cardValue}>
              {modelsLoading ? '...' : formatCompact(totals.calls)}
            </span>
            <div className={styles.cardSubtext}>
              <span>LLM requests</span>
            </div>
          </div>
        </div>

        {/* Error Rate */}
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant={errorRate > 5 ? 'error' : 'success'}>
            {errorRate > 5 ? <AlertTriangle size={20} /> : <CheckCircle size={20} />}
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Error Rate</span>
            <span className={styles.cardValue}>
              {modelsLoading ? '...' : `${errorRate.toFixed(2)}%`}
            </span>
            <div className={styles.cardSubtext}>
              <span>{formatCompact(totals.errors)} errors</span>
            </div>
          </div>
        </div>

        {/* Avg Latency */}
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="warning">
            <Activity size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Avg Latency</span>
            <span className={styles.cardValue}>
              {latencyLoading ? '...' : formatDuration(latencyStats?.avg || 0)}
            </span>
            <div className={styles.cardSubtext}>
              <span>Mean response time</span>
            </div>
          </div>
        </div>
      </div>

      {/* Latency Percentiles */}
      <div className={styles.chartCard}>
        <div className={styles.chartHeader}>
          <h3 className={styles.chartTitle}>Latency Percentiles</h3>
          <span className={styles.chartSubtitle}>Response time distribution</span>
        </div>
        <div className={styles.chartBody}>
          {latencyLoading ? (
            <div className={styles.chartLoading}>Loading...</div>
          ) : latencyStats ? (
            <div className={styles.percentilesGrid}>
              <div className={styles.percentileCard}>
                <span className={styles.percentileLabel}>P50</span>
                <span className={styles.percentileValue}>{formatDuration(latencyStats.p50)}</span>
                <span className={styles.percentileDesc}>Median</span>
              </div>
              <div className={styles.percentileCard}>
                <span className={styles.percentileLabel}>P90</span>
                <span className={styles.percentileValue}>{formatDuration(latencyStats.p90)}</span>
                <span className={styles.percentileDesc}>90th percentile</span>
              </div>
              <div className={styles.percentileCard} data-highlight="true">
                <span className={styles.percentileLabel}>P95</span>
                <span className={styles.percentileValue}>{formatDuration(latencyStats.p95)}</span>
                <span className={styles.percentileDesc}>95th percentile</span>
              </div>
              <div className={styles.percentileCard}>
                <span className={styles.percentileLabel}>P99</span>
                <span className={styles.percentileValue}>{formatDuration(latencyStats.p99)}</span>
                <span className={styles.percentileDesc}>99th percentile</span>
              </div>
              <div className={styles.percentileCard}>
                <span className={styles.percentileLabel}>Min</span>
                <span className={styles.percentileValue}>{formatDuration(latencyStats.min)}</span>
                <span className={styles.percentileDesc}>Fastest</span>
              </div>
              <div className={styles.percentileCard}>
                <span className={styles.percentileLabel}>Max</span>
                <span className={styles.percentileValue}>{formatDuration(latencyStats.max)}</span>
                <span className={styles.percentileDesc}>Slowest</span>
              </div>
            </div>
          ) : (
            <div className={styles.chartEmpty}>No latency data available</div>
          )}
        </div>
      </div>

      {/* Bottom Grid */}
      <div className={styles.bottomGrid}>
        {/* Slowest Models */}
        <div className={styles.listCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Slowest Models</h3>
          </div>
          <div className={styles.listContent}>
            {modelsLoading ? (
              <div className={styles.listLoading}>Loading...</div>
            ) : slowestModels.length > 0 ? (
              <div className={styles.modelList}>
                {slowestModels.map((model, index) => (
                  <div key={model.model} className={styles.modelItem}>
                    <span className={styles.modelRank}>{index + 1}</span>
                    <div className={styles.modelInfo}>
                      <span className={styles.modelName}>{model.model}</span>
                      <span className={styles.modelProvider}>{model.provider}</span>
                    </div>
                    <div className={styles.modelLatency}>
                      <Clock size={12} />
                      <span>{formatDuration(model.avg_latency_ms || 0)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.listEmpty}>No data available</div>
            )}
          </div>
        </div>

        {/* Token Efficiency */}
        <div className={styles.listCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Token Usage by Model</h3>
          </div>
          <div className={styles.listContent}>
            {modelsLoading ? (
              <div className={styles.listLoading}>Loading...</div>
            ) : tokenEfficiency.length > 0 ? (
              <div className={styles.tokenList}>
                {tokenEfficiency.map((item) => (
                  <div key={item.model} className={styles.tokenItem}>
                    <div className={styles.tokenModel}>
                      <span className={styles.tokenModelName}>{item.model}</span>
                      <span className={styles.tokenCalls}>{formatCompact(item.calls)} calls</span>
                    </div>
                    <div className={styles.tokenStats}>
                      <span className={styles.tokenAvg}>{formatCompact(item.avgTokens)} avg</span>
                      <span className={styles.tokenTotal}>{formatCompact(item.totalTokens)} total</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.listEmpty}>No data available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
