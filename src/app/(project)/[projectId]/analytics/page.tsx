'use client';

import React, { useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Coins, Activity, Zap, TrendingDown, TrendingUp, Clock } from 'lucide-react';
import { MetricCard, CostTrendChart, CostBreakdownChart, LatencyChart } from '@/components/data-display';
import { Select } from '@/components/core';
import { useCostSummary, useDailyCosts, useModelUsage, useLatencyStats } from '@/lib/hooks';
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

export default function ProjectAnalyticsPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  
  const [timeRange, setTimeRange] = React.useState('30');
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => ({ 
    project_id: projectId,
    ...getDateRange(days) 
  }), [days, projectId]);

  const { data: costSummary, isLoading: costLoading } = useCostSummary(dateRange);
  const { data: dailyCosts, isLoading: dailyLoading } = useDailyCosts(dateRange);
  const { data: modelUsage, isLoading: modelsLoading } = useModelUsage(dateRange);
  const { data: latencyStats, isLoading: latencyLoading } = useLatencyStats(dateRange);

  // Calculate trend (compare to previous period)
  const costTrend = useMemo(() => {
    if (!dailyCosts || dailyCosts.length < 2) return null;
    const midpoint = Math.floor(dailyCosts.length / 2);
    const firstHalf = dailyCosts.slice(0, midpoint).reduce((sum, d) => sum + d.total_cost, 0);
    const secondHalf = dailyCosts.slice(midpoint).reduce((sum, d) => sum + d.total_cost, 0);
    if (firstHalf === 0) return null;
    const change = ((secondHalf - firstHalf) / firstHalf) * 100;
    return {
      value: Math.abs(change).toFixed(1),
      isUp: change > 0,
    };
  }, [dailyCosts]);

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
          change={costTrend ? (costTrend.isUp ? parseFloat(costTrend.value) : -parseFloat(costTrend.value)) : undefined}
          changeLabel="vs prev period"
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
        {/* Daily Cost Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Daily Cost Trend</h3>
          </div>
          <div className={styles.chartBody}>
            {dailyLoading ? (
              <div className={styles.chartLoading}>Loading chart data...</div>
            ) : dailyCosts && dailyCosts.length > 0 ? (
              <CostTrendChart data={dailyCosts} height={280} />
            ) : (
              <div className={styles.chartEmpty}>
                <Coins size={32} />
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
            ) : modelUsage && modelUsage.length > 0 ? (
              <CostBreakdownChart data={modelUsage} height={180} />
            ) : (
              <div className={styles.chartEmpty}>
                <Activity size={32} />
                <p>No model usage data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Latency Section */}
      <div className={styles.latencySection}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>
            <Clock size={16} />
            Latency Percentiles
          </h3>
        </div>
        <div className={styles.latencyContent}>
          {latencyLoading ? (
            <div className={styles.latencyLoading}>Loading latency data...</div>
          ) : latencyStats ? (
            <div className={styles.latencyLayout}>
              <div className={styles.latencyChart}>
                <LatencyChart data={latencyStats} height={200} />
              </div>
              <div className={styles.latencyStats}>
                <div className={styles.latencyStat}>
                  <span className={styles.latencyLabel}>Min</span>
                  <span className={styles.latencyValue}>{formatDuration(latencyStats.min || 0)}</span>
                </div>
                <div className={styles.latencyStat}>
                  <span className={styles.latencyLabel}>Max</span>
                  <span className={styles.latencyValue}>{formatDuration(latencyStats.max || 0)}</span>
                </div>
                <div className={styles.latencyStat}>
                  <span className={styles.latencyLabel}>Average</span>
                  <span className={styles.latencyValue}>{formatDuration(latencyStats.avg || 0)}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.latencyEmpty}>
              <p>No latency data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Model Performance Table */}
      {modelUsage && modelUsage.length > 0 && (
        <div className={styles.tableSection}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Model Performance</h3>
          </div>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Provider</th>
                  <th>Calls</th>
                  <th>Tokens</th>
                  <th>Cost</th>
                  <th>Avg Latency</th>
                  <th>Error Rate</th>
                </tr>
              </thead>
              <tbody>
                {modelUsage.map((model) => (
                  <tr key={model.model}>
                    <td className={styles.modelCell}>{model.model}</td>
                    <td>{model.provider}</td>
                    <td>{formatCompact(model.total_spans || 0)}</td>
                    <td>{formatCompact(model.total_tokens)}</td>
                    <td className={styles.costCell}>{formatCurrency(model.total_cost)}</td>
                    <td>{formatDuration(model.avg_latency_ms || 0)}</td>
                    <td className={model.error_rate && model.error_rate > 5 ? styles.errorCell : ''}>
                      {model.error_rate !== undefined ? `${model.error_rate.toFixed(1)}%` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}