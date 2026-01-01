'use client';

import React from 'react';
import { Coins, Activity, Zap, TrendingDown, BarChart3 } from 'lucide-react';
import { MetricCard } from '@/components/data-display';
import { Select } from '@/components/core';
import { useCostSummary, useModelUsage, useLatencyStats } from '@/lib/hooks';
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
  const { data: modelUsage, isLoading: modelsLoading } = useModelUsage();
  const { data: latencyStats, isLoading: latencyLoading } = useLatencyStats();

  // Model colors
  const modelColors = [
    'var(--model-openai)',
    'var(--model-anthropic)',
    'var(--model-openai-legacy)',
    'var(--viz-cat-3)',
    'var(--viz-cat-4)',
  ];

  // Calculate percentages for models
  const modelsWithPercentage = React.useMemo(() => {
    if (!modelUsage || modelUsage.length === 0) return [];
    const totalCost = modelUsage.reduce((sum, m) => sum + (m.total_cost || 0), 0);
    return modelUsage.map((model, index) => ({
      ...model,
      percentage: totalCost > 0 ? Math.round((model.total_cost / totalCost) * 100) : 0,
      color: modelColors[index % modelColors.length],
    }));
  }, [modelUsage]);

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
          value={costSummary ? formatCurrency(costSummary.total_cost || 0) : '-'}
          icon={<Coins size={16} />}
          loading={costLoading}
        />
        <MetricCard
          title="Total Tokens"
          value={costSummary ? formatCompact(costSummary.total_tokens || 0) : '-'}
          icon={<Activity size={16} />}
          loading={costLoading}
        />
        <MetricCard
          title="LLM Calls"
          value={costSummary ? formatCompact(costSummary.llm_span_count || 0) : '-'}
          icon={<Zap size={16} />}
          loading={costLoading}
        />
        <MetricCard
          title="Avg Cost/Trace"
          value={costSummary ? formatCurrency(costSummary.avg_cost_per_trace || 0) : '-'}
          icon={<TrendingDown size={16} />}
          variant="success"
          loading={costLoading}
        />
      </div>

      {/* Charts Section */}
      <div className={styles.chartsGrid}>
        {/* Daily Cost Chart Placeholder */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Daily Cost Trend</h3>
          </div>
          <div className={styles.chartBody}>
            {costLoading ? (
              <div className={styles.chartLoading}>Loading chart data...</div>
            ) : costSummary ? (
              <div className={styles.chartPlaceholder}>
                <BarChart3 size={48} />
                <p>Total: {formatCurrency(costSummary.total_cost || 0)}</p>
                <span>Cost breakdown chart - integrate with chart library</span>
              </div>
            ) : (
              <div className={styles.chartEmpty}>
                <BarChart3 size={32} />
                <p>No cost data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Cost by Model */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Cost by Model</h3>
          </div>
          <div className={styles.chartBody}>
            {modelsLoading ? (
              <div className={styles.chartLoading}>Loading models...</div>
            ) : modelsWithPercentage.length > 0 ? (
              <div className={styles.modelList}>
                {modelsWithPercentage.map((model) => (
                  <div key={model.model} className={styles.modelItem}>
                    <div className={styles.modelInfo}>
                      <span
                        className={styles.modelDot}
                        style={{ backgroundColor: model.color }}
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
                          backgroundColor: model.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.chartEmpty}>
                <Activity size={32} />
                <p>No model usage data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Latency Stats */}
      <div className={styles.latencySection}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Latency Percentiles</h3>
        </div>
        {latencyLoading ? (
          <div className={styles.latencyLoading}>Loading latency data...</div>
        ) : latencyStats ? (
          <div className={styles.latencyGrid}>
            <div className={styles.latencyItem}>
              <span className={styles.latencyLabel}>P50</span>
              <span className={styles.latencyValue}>{formatDuration(latencyStats.p50 || 0)}</span>
            </div>
            <div className={styles.latencyItem}>
              <span className={styles.latencyLabel}>P90</span>
              <span className={styles.latencyValue}>{formatDuration(latencyStats.p90 || 0)}</span>
            </div>
            <div className={styles.latencyItem}>
              <span className={styles.latencyLabel}>P95</span>
              <span className={styles.latencyValue}>{formatDuration(latencyStats.p95 || 0)}</span>
            </div>
            <div className={styles.latencyItem}>
              <span className={styles.latencyLabel}>P99</span>
              <span className={styles.latencyValue}>{formatDuration(latencyStats.p99 || 0)}</span>
            </div>
            <div className={styles.latencyItem}>
              <span className={styles.latencyLabel}>Avg</span>
              <span className={styles.latencyValue}>{formatDuration(latencyStats.avg || 0)}</span>
            </div>
          </div>
        ) : (
          <div className={styles.latencyEmpty}>
            <p>No latency data available</p>
          </div>
        )}
      </div>
    </div>
  );
}
