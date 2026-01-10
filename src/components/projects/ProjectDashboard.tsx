'use client';

import React from 'react';
import Link from 'next/link';
import { Activity, Coins, Hash, AlertTriangle, ChevronRight, Zap, Clock, TrendingUp, Users } from 'lucide-react';
import { MetricCard } from '@/components/data-display';
import { TraceRow } from '@/components/trace';
import { Button, Badge } from '@/components/core';
import { useTraces, useCostSummary, useModelUsage, useLatencyStats } from '@/lib/hooks';
import { useProject } from '@/contexts/ProjectContext';
import { formatCompact, formatCurrency, formatPercentage, formatDuration } from '@/lib/utils';
import styles from './ProjectDashboard.module.css';

interface ProjectDashboardProps {
  projectId: string;
}

export function ProjectDashboard({ projectId }: ProjectDashboardProps) {
  const { currentProject } = useProject();
  
  // Use project-scoped data hooks
  const { data: tracesData, isLoading: tracesLoading } = useTraces({ 
    project_id: projectId,
    limit: 5 
  });
  const { data: costSummary, isLoading: costLoading } = useCostSummary({ 
    project_id: projectId 
  });
  const { data: modelUsage, isLoading: modelsLoading } = useModelUsage({ 
    project_id: projectId 
  });
  const { data: latencyStats, isLoading: latencyLoading } = useLatencyStats({ 
    project_id: projectId 
  });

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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className={styles.page}>
      {/* Project Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.projectInfo}>
            <h1 className={styles.title}>Project Overview</h1>
            <p className={styles.subtitle}>
              Monitor your AI application's performance and usage
            </p>
          </div>
          
          {currentProject && (
            <div className={styles.projectMeta}>
              <div className={styles.metaItem}>
                <Users size={16} />
                <span>{currentProject.team_members?.length || 0} members</span>
              </div>
              <div className={styles.metaItem}>
                <Clock size={16} />
                <span>Created {formatDate(currentProject.created_at)}</span>
              </div>
              <Badge
                variant={currentProject.status === 'active' ? 'success' : 'warning'}
                size="sm"
              >
                {currentProject.status}
              </Badge>
            </div>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className={styles.metricsGrid}>
        <MetricCard
          title="Total Traces"
          value={formatCompact(currentProject?.stats?.trace_count || 0)}
          icon={<Activity size={20} />}
          loading={tracesLoading}
          trend={
            currentProject?.stats?.trace_count && currentProject.stats.trace_count > 0
              ? { value: '12%', isUp: true }
              : undefined
          }
        />
        <MetricCard
          title="Total Cost"
          value={formatCurrency(costSummary?.total_cost || currentProject?.stats?.total_cost || 0)}
          icon={<Coins size={20} />}
          loading={costLoading}
          trend={
            costSummary?.total_cost && costSummary.total_cost > 0
              ? { value: '8%', isUp: true }
              : undefined
          }
        />
        <MetricCard
          title="Sessions"
          value={formatCompact(currentProject?.stats?.session_count || 0)}
          icon={<Hash size={20} />}
          loading={tracesLoading}
        />
        <MetricCard
          title="Error Rate"
          value={formatPercentage(errorRate)}
          icon={<AlertTriangle size={20} />}
          loading={tracesLoading}
          variant={errorRate > 5 ? 'error' : errorRate > 2 ? 'warning' : 'success'}
        />
      </div>

      {/* Content Grid */}
      <div className={styles.contentGrid}>
        {/* Recent Traces */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Recent Traces</h2>
            <Link href={`/${projectId}/traces`}>
              <Button variant="ghost" size="sm">
                View All
                <ChevronRight size={16} />
              </Button>
            </Link>
          </div>
          <div className={styles.sectionContent}>
            {tracesLoading ? (
              <div className={styles.loading}>
                <div className={styles.skeleton}></div>
                <div className={styles.skeleton}></div>
                <div className={styles.skeleton}></div>
              </div>
            ) : tracesData?.data && tracesData.data.length > 0 ? (
              <div className={styles.traceList}>
                {tracesData.data.slice(0, 5).map((trace) => (
                  <TraceRow
                    key={trace.trace_id}
                    trace={trace}
                    href={`/${projectId}/traces/${trace.trace_id}`}
                  />
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <Activity size={32} />
                <p>No traces yet</p>
                <span>Traces will appear here once you start sending data</span>
              </div>
            )}
          </div>
        </div>

        {/* Model Usage */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Model Usage</h2>
            <Link href={`/${projectId}/analytics`}>
              <Button variant="ghost" size="sm">
                View Analytics
                <ChevronRight size={16} />
              </Button>
            </Link>
          </div>
          <div className={styles.sectionContent}>
            {modelsLoading ? (
              <div className={styles.loading}>
                <div className={styles.skeleton}></div>
                <div className={styles.skeleton}></div>
              </div>
            ) : modelUsage && modelUsage.length > 0 ? (
              <div className={styles.modelList}>
                {modelUsage.slice(0, 4).map((model, index) => (
                  <div key={model.model} className={styles.modelItem}>
                    <div className={styles.modelInfo}>
                      <div
                        className={styles.modelColor}
                        style={{ backgroundColor: getModelColor(model.provider, index) }}
                      />
                      <div className={styles.modelDetails}>
                        <span className={styles.modelName}>{model.model}</span>
                        <span className={styles.modelProvider}>{model.provider}</span>
                      </div>
                    </div>
                    <div className={styles.modelStats}>
                      <span className={styles.modelCost}>
                        {formatCurrency(model.total_cost)}
                      </span>
                      <span className={styles.modelCount}>
                        {formatCompact(model.request_count)} requests
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <Zap size={32} />
                <p>No model usage data</p>
                <span>Model statistics will appear here</span>
              </div>
            )}
          </div>
        </div>

        {/* Performance Stats */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Performance</h2>
            <Link href={`/${projectId}/performance`}>
              <Button variant="ghost" size="sm">
                View Details
                <ChevronRight size={16} />
              </Button>
            </Link>
          </div>
          <div className={styles.sectionContent}>
            {latencyLoading ? (
              <div className={styles.loading}>
                <div className={styles.skeleton}></div>
                <div className={styles.skeleton}></div>
              </div>
            ) : latencyStats ? (
              <div className={styles.performanceGrid}>
                <div className={styles.performanceItem}>
                  <span className={styles.performanceLabel}>Avg Latency</span>
                  <span className={styles.performanceValue}>
                    {formatDuration(latencyStats.avg_latency)}
                  </span>
                </div>
                <div className={styles.performanceItem}>
                  <span className={styles.performanceLabel}>P95 Latency</span>
                  <span className={styles.performanceValue}>
                    {formatDuration(latencyStats.p95_latency)}
                  </span>
                </div>
                <div className={styles.performanceItem}>
                  <span className={styles.performanceLabel}>Throughput</span>
                  <span className={styles.performanceValue}>
                    {formatCompact(latencyStats.request_count)} req/day
                  </span>
                </div>
                <div className={styles.performanceItem}>
                  <span className={styles.performanceLabel}>Success Rate</span>
                  <span className={styles.performanceValue}>
                    {formatPercentage(100 - errorRate)}
                  </span>
                </div>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <TrendingUp size={32} />
                <p>No performance data</p>
                <span>Performance metrics will appear here</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Quick Actions</h2>
          </div>
          <div className={styles.sectionContent}>
            <div className={styles.actionGrid}>
              <Link href={`/${projectId}/traces`} className={styles.actionCard}>
                <Activity size={24} />
                <span>View Traces</span>
              </Link>
              <Link href={`/${projectId}/sessions`} className={styles.actionCard}>
                <Hash size={24} />
                <span>Manage Sessions</span>
              </Link>
              <Link href={`/${projectId}/analytics`} className={styles.actionCard}>
                <TrendingUp size={24} />
                <span>Analytics</span>
              </Link>
              <Link href={`/${projectId}/cost`} className={styles.actionCard}>
                <Coins size={24} />
                <span>Cost Analysis</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}