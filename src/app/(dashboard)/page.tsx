'use client';

import React from 'react';
import Link from 'next/link';
import { Activity, Coins, Hash, AlertTriangle, ChevronRight, Zap, Clock, TrendingUp } from 'lucide-react';
import { MetricCard } from '@/components/data-display';
import { TraceRow } from '@/components/trace';
import { Button, Badge } from '@/components/core';
import { useTraces, useCostSummary, useModelUsage, useLatencyStats } from '@/lib/hooks';
import { formatCompact, formatCurrency, formatPercentage, formatDuration } from '@/lib/utils';
import styles from './page.module.css';

export default function DashboardPage() {
  const { data: tracesData, isLoading: tracesLoading } = useTraces({ limit: 5 });
  const { data: costSummary, isLoading: costLoading } = useCostSummary();
  const { data: modelUsage, isLoading: modelsLoading } = useModelUsage();
  const { data: latencyStats, isLoading: latencyLoading } = useLatencyStats();

  // Calculate error rate from traces
  const errorCount = tracesData?.data?.filter(t => t.status === 'error').length || 0;
  const totalCount = tracesData?.data?.length || 0;
  const errorRate = totalCount > 0 ? (errorCount / totalCount) * 100 : 0;

  // Model colors
  const modelColors: Record<string, string> = {
    'openai': 'var(--model-openai)',
    'anthropic': 'var(--model-anthropic)',
    'google': 'var(--model-google)',
    'mistral': 'var(--model-mistral)',
  };

  const getModelColor = (provider: string, index: number) => {
    const fallbackColors = ['var(--viz-cat-1)', 'var(--viz-cat-2)', 'var(--viz-cat-3)', 'var(--viz-cat-4)'];
    return modelColors[provider?.toLowerCase()] || fallbackColors[index % fallbackColors.length];
  };

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Overview of your AI application performance</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className={styles.metricsGrid}>
        <MetricCard
          title="Total Traces"
          value={tracesData?.pagination?.total ? formatCompact(tracesData.pagination.total) : '-'}
          icon={<Activity size={16} />}
          loading={tracesLoading}
        />
        <MetricCard
          title="Total Tokens"
          value={costSummary ? formatCompact(costSummary.total_tokens || 0) : '-'}
          icon={<Hash size={16} />}
          loading={costLoading}
        />
        <MetricCard
          title="Total Cost"
          value={costSummary ? formatCurrency(costSummary.total_cost || 0) : '-'}
          icon={<Coins size={16} />}
          variant="warning"
          loading={costLoading}
        />
        <MetricCard
          title="Error Rate"
          value={formatPercentage(errorRate)}
          icon={<AlertTriangle size={16} />}
          variant={errorRate > 5 ? 'error' : 'success'}
          loading={tracesLoading}
        />
      </div>

      {/* Two Column Layout */}
      <div className={styles.columns}>
        {/* Model Usage */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Token Usage by Model</h3>
          </div>
          <div className={styles.cardContent}>
            {modelsLoading ? (
              <div className={styles.loading}>Loading models...</div>
            ) : modelUsage && modelUsage.length > 0 ? (
              <div className={styles.modelBars}>
                {modelUsage.slice(0, 5).map((model, index) => {
                  const totalTokens = modelUsage.reduce((sum, m) => sum + (m.total_tokens || 0), 0);
                  const percentage = totalTokens > 0 ? Math.round((model.total_tokens / totalTokens) * 100) : 0;
                  return (
                    <div key={model.model} className={styles.modelBar}>
                      <div className={styles.modelInfo}>
                        <span
                          className={styles.modelDot}
                          style={{ backgroundColor: getModelColor(model.provider, index) }}
                        />
                        <span className={styles.modelName}>{model.model}</span>
                        <span className={styles.modelPercentage}>{percentage}%</span>
                      </div>
                      <div className={styles.barTrack}>
                        <div
                          className={styles.barFill}
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: getModelColor(model.provider, index),
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <Activity size={24} />
                <p>No model usage data yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Quick Stats</h3>
          </div>
          <div className={styles.cardContent}>
            {latencyLoading ? (
              <div className={styles.loading}>Loading stats...</div>
            ) : latencyStats ? (
              <div className={styles.quickStats}>
                <div className={styles.quickStat}>
                  <span className={styles.quickStatIcon}>
                    <Zap size={20} />
                  </span>
                  <div className={styles.quickStatInfo}>
                    <span className={styles.quickStatValue}>{formatDuration(latencyStats.avg || 0)}</span>
                    <span className={styles.quickStatLabel}>Avg Latency</span>
                  </div>
                </div>
                <div className={styles.quickStat}>
                  <span className={styles.quickStatIcon}>
                    <Clock size={20} />
                  </span>
                  <div className={styles.quickStatInfo}>
                    <span className={styles.quickStatValue}>{formatDuration(latencyStats.p95 || 0)}</span>
                    <span className={styles.quickStatLabel}>P95 Latency</span>
                  </div>
                </div>
                <div className={styles.quickStat}>
                  <span className={styles.quickStatIcon}>
                    <TrendingUp size={20} />
                  </span>
                  <div className={styles.quickStatInfo}>
                    <span className={styles.quickStatValue}>{formatPercentage(100 - errorRate)}</span>
                    <span className={styles.quickStatLabel}>Success Rate</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <Clock size={24} />
                <p>No latency data yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Traces */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Recent Traces</h3>
          <Link href="/traces">
            <Button variant="ghost" size="sm" icon={<ChevronRight size={14} />} iconPosition="right">
              View All
            </Button>
          </Link>
        </div>
        <div className={styles.cardContent}>
          {tracesLoading ? (
            <div className={styles.loading}>Loading traces...</div>
          ) : tracesData?.data && tracesData.data.length > 0 ? (
            <div className={styles.traceList}>
              {tracesData.data.slice(0, 5).map((trace) => (
                <TraceRow key={trace.trace_id} trace={trace} />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <Activity size={32} />
              <p>No traces yet. Start sending data to see traces here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
