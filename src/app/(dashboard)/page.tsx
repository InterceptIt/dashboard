'use client';

import React from 'react';
import Link from 'next/link';
import { Activity, Coins, Hash, AlertTriangle, ChevronRight, Zap, Clock, TrendingUp } from 'lucide-react';
import { MetricCard } from '@/components/data-display';
import { TraceRow } from '@/components/trace';
import { Button, Badge } from '@/components/core';
import { useTraces } from '@/lib/hooks';
import { formatCompact, formatCurrency, formatPercentage } from '@/lib/utils';
import styles from './page.module.css';

// Mock data for sparklines
const generateSparkline = (length: number = 12): number[] => {
  const data: number[] = [];
  let value = 50 + Math.random() * 50;
  for (let i = 0; i < length; i++) {
    value = Math.max(10, Math.min(100, value + (Math.random() - 0.5) * 20));
    data.push(value);
  }
  return data;
};

export default function DashboardPage() {
  const { data: tracesData, isLoading: tracesLoading } = useTraces({ limit: 5 });

  // Mock metrics (would come from analytics API)
  const metrics = {
    totalTraces: 12847,
    totalTokens: 2100000,
    totalCost: 847.2,
    errorRate: 1.2,
    tracesChange: 12,
    tokensChange: 8,
    costChange: 15,
    errorRateChange: -0.3,
  };

  const modelUsage = [
    { model: 'GPT-4', percentage: 65, color: 'var(--model-openai)' },
    { model: 'Claude', percentage: 25, color: 'var(--model-anthropic)' },
    { model: 'GPT-3.5', percentage: 8, color: 'var(--model-openai-legacy)' },
    { model: 'Other', percentage: 2, color: 'var(--model-custom)' },
  ];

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
          value={formatCompact(metrics.totalTraces)}
          change={metrics.tracesChange}
          changeLabel="vs prev period"
          sparklineData={generateSparkline()}
          icon={<Activity size={16} />}
        />
        <MetricCard
          title="Total Tokens"
          value={formatCompact(metrics.totalTokens)}
          change={metrics.tokensChange}
          changeLabel="vs prev period"
          sparklineData={generateSparkline()}
          icon={<Hash size={16} />}
        />
        <MetricCard
          title="Total Cost"
          value={formatCurrency(metrics.totalCost)}
          change={metrics.costChange}
          changeLabel="vs prev period"
          sparklineData={generateSparkline()}
          icon={<Coins size={16} />}
          variant="warning"
        />
        <MetricCard
          title="Error Rate"
          value={formatPercentage(metrics.errorRate)}
          change={metrics.errorRateChange}
          changeLabel="vs prev period"
          sparklineData={generateSparkline()}
          icon={<AlertTriangle size={16} />}
          variant="error"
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
            <div className={styles.modelBars}>
              {modelUsage.map((model) => (
                <div key={model.model} className={styles.modelBar}>
                  <div className={styles.modelInfo}>
                    <span
                      className={styles.modelDot}
                      style={{ backgroundColor: model.color }}
                    />
                    <span className={styles.modelName}>{model.model}</span>
                    <span className={styles.modelPercentage}>{model.percentage}%</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{
                        width: `${model.percentage}%`,
                        backgroundColor: model.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Quick Stats</h3>
          </div>
          <div className={styles.cardContent}>
            <div className={styles.quickStats}>
              <div className={styles.quickStat}>
                <span className={styles.quickStatIcon}>
                  <Zap size={20} />
                </span>
                <div className={styles.quickStatInfo}>
                  <span className={styles.quickStatValue}>1.24s</span>
                  <span className={styles.quickStatLabel}>Avg Latency</span>
                </div>
              </div>
              <div className={styles.quickStat}>
                <span className={styles.quickStatIcon}>
                  <Clock size={20} />
                </span>
                <div className={styles.quickStatInfo}>
                  <span className={styles.quickStatValue}>2.4s</span>
                  <span className={styles.quickStatLabel}>P95 Latency</span>
                </div>
              </div>
              <div className={styles.quickStat}>
                <span className={styles.quickStatIcon}>
                  <TrendingUp size={20} />
                </span>
                <div className={styles.quickStatInfo}>
                  <span className={styles.quickStatValue}>98.8%</span>
                  <span className={styles.quickStatLabel}>Success Rate</span>
                </div>
              </div>
            </div>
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

