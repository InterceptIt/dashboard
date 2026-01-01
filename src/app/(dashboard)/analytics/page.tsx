'use client';

import React from 'react';
import { TrendingUp, TrendingDown, Coins, Activity, Clock, Zap } from 'lucide-react';
import { MetricCard } from '@/components/data-display';
import { Select } from '@/components/core';
import { useCostSummary, useDailyCosts, useModelUsage, useLatencyStats } from '@/lib/hooks';
import { formatCurrency, formatCompact, formatDuration } from '@/lib/utils';
import styles from './page.module.css';

const timeRangeOptions = [
  { value: '7d', label: 'Last 7 days' },
  { value: '14d', label: 'Last 14 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
];

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = React.useState('30d');

  const { data: costSummary, isLoading: costLoading } = useCostSummary();
  const { data: dailyCosts } = useDailyCosts();
  const { data: modelUsage } = useModelUsage();
  const { data: latencyStats } = useLatencyStats();

  // Generate mock sparkline data
  const generateSparkline = (length: number = 12): number[] => {
    const data: number[] = [];
    let value = 50 + Math.random() * 50;
    for (let i = 0; i < length; i++) {
      value = Math.max(10, Math.min(100, value + (Math.random() - 0.5) * 20));
      data.push(value);
    }
    return data;
  };

  // Mock data
  const mockCostSummary = {
    total_cost: 12847.20,
    total_tokens: 45200000,
    total_traces: 128470,
    avg_cost_per_trace: 0.10,
  };

  const mockModelUsage = [
    { model: 'gpt-4-turbo', provider: 'openai', total_cost: 8350.68, percentage: 65 },
    { model: 'claude-3-opus', provider: 'anthropic', total_cost: 2826.38, percentage: 22 },
    { model: 'gpt-3.5-turbo', provider: 'openai', total_cost: 1027.78, percentage: 8 },
    { model: 'text-embedding-ada-002', provider: 'openai', total_cost: 642.36, percentage: 5 },
  ];

  const mockLatencyStats = {
    p50: 820,
    p90: 1450,
    p95: 2100,
    p99: 3200,
    avg: 940,
  };

  const data = costSummary || mockCostSummary;
  const models = modelUsage || mockModelUsage;
  const latency = latencyStats || mockLatencyStats;

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Analytics</h1>
          <p className={styles.subtitle}>Cost, usage, and performance metrics</p>
        </div>
        <div className={styles.headerActions}>
          <Select
            value={timeRange}
            onValueChange={setTimeRange}
            options={timeRangeOptions}
          />
        </div>
      </div>

      {/* Top Metrics */}
      <div className={styles.metricsGrid}>
        <MetricCard
          title="Total Spend"
          value={formatCurrency(data.total_cost)}
          change={12.5}
          changeLabel="vs prev period"
          sparklineData={generateSparkline()}
          icon={<Coins size={16} />}
          loading={costLoading}
        />
        <MetricCard
          title="Total Tokens"
          value={formatCompact(data.total_tokens)}
          change={8.3}
          changeLabel="vs prev period"
          sparklineData={generateSparkline()}
          icon={<Activity size={16} />}
          loading={costLoading}
        />
        <MetricCard
          title="Total Traces"
          value={formatCompact(data.total_traces)}
          change={15.2}
          changeLabel="vs prev period"
          sparklineData={generateSparkline()}
          icon={<Zap size={16} />}
          loading={costLoading}
        />
        <MetricCard
          title="Avg Cost/Trace"
          value={formatCurrency(data.avg_cost_per_trace)}
          change={-2.1}
          changeLabel="vs prev period"
          sparklineData={generateSparkline()}
          icon={<TrendingDown size={16} />}
          variant="success"
          loading={costLoading}
        />
      </div>

      {/* Charts Section */}
      <div className={styles.chartsGrid}>
        {/* Daily Cost Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Daily Cost Trend</h3>
          </div>
          <div className={styles.chartBody}>
            <div className={styles.mockChart}>
              <svg viewBox="0 0 400 200" className={styles.chartSvg}>
                <defs>
                  <linearGradient id="costGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Mock area chart */}
                <path
                  d="M0 150 Q50 120 100 130 T200 100 T300 80 T400 60 L400 200 L0 200 Z"
                  fill="url(#costGradient)"
                />
                <path
                  d="M0 150 Q50 120 100 130 T200 100 T300 80 T400 60"
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth="2"
                />
              </svg>
              <div className={styles.chartLabels}>
                <span>Dec 1</span>
                <span>Dec 8</span>
                <span>Dec 15</span>
                <span>Dec 22</span>
                <span>Dec 29</span>
              </div>
            </div>
          </div>
        </div>

        {/* Cost by Model */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Cost by Model</h3>
          </div>
          <div className={styles.chartBody}>
            <div className={styles.modelList}>
              {models.map((model, index) => {
                const colors = [
                  'var(--model-openai)',
                  'var(--model-anthropic)',
                  'var(--model-openai-legacy)',
                  'var(--viz-cat-3)',
                ];
                return (
                  <div key={model.model} className={styles.modelItem}>
                    <div className={styles.modelInfo}>
                      <span
                        className={styles.modelDot}
                        style={{ backgroundColor: colors[index % colors.length] }}
                      />
                      <span className={styles.modelName}>{model.model}</span>
                    </div>
                    <div className={styles.modelStats}>
                      <span className={styles.modelCost}>{formatCurrency(model.total_cost)}</span>
                      <span className={styles.modelPercentage}>{model.percentage}%</span>
                    </div>
                    <div className={styles.modelBar}>
                      <div
                        className={styles.modelBarFill}
                        style={{
                          width: `${model.percentage}%`,
                          backgroundColor: colors[index % colors.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Latency Stats */}
      <div className={styles.latencySection}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Latency Percentiles</h3>
        </div>
        <div className={styles.latencyGrid}>
          <div className={styles.latencyItem}>
            <span className={styles.latencyLabel}>P50</span>
            <span className={styles.latencyValue}>{formatDuration(latency.p50)}</span>
          </div>
          <div className={styles.latencyItem}>
            <span className={styles.latencyLabel}>P90</span>
            <span className={styles.latencyValue}>{formatDuration(latency.p90)}</span>
          </div>
          <div className={styles.latencyItem}>
            <span className={styles.latencyLabel}>P95</span>
            <span className={styles.latencyValue}>{formatDuration(latency.p95)}</span>
          </div>
          <div className={styles.latencyItem}>
            <span className={styles.latencyLabel}>P99</span>
            <span className={styles.latencyValue}>{formatDuration(latency.p99)}</span>
          </div>
          <div className={styles.latencyItem}>
            <span className={styles.latencyLabel}>Avg</span>
            <span className={styles.latencyValue}>{formatDuration(latency.avg)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

