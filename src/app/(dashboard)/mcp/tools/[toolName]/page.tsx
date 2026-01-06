'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, Settings, RefreshCw, AlertTriangle } from 'lucide-react';
import { Button, Badge } from '@/components/core';
import { MetricCard } from '@/components/data-display';
import { useMCPToolDetail } from '@/lib/hooks/use-mcp';
import {
  formatCompact,
  formatCurrency,
  formatPercentage,
  formatDuration,
} from '@/lib/utils';
import styles from './page.module.css';

export default function ToolDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const toolName = decodeURIComponent(params.toolName as string);
  const serverName = searchParams.get('server') || undefined;

  const { data: toolDetail, isLoading, refetch } = useMCPToolDetail(toolName, {
    server_name: serverName,
  });

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Loading tool details...</div>
      </div>
    );
  }

  if (!toolDetail) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>
          <Settings size={48} />
          <h2>Tool not found</h2>
          <p>The tool "{toolName}" could not be found.</p>
          <Link href="/mcp/tools">
            <Button variant="secondary">Back to Tools</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <Link href="/mcp/tools" className={styles.backLink}>
          <ArrowLeft size={16} />
          <span>MCP Tools</span>
        </Link>
      </div>

      {/* Tool Header */}
      <div className={styles.header}>
        <div className={styles.toolInfo}>
          <div className={styles.toolTitle}>
            <span className={styles.toolIcon}>
              <Settings size={20} />
            </span>
            <h1 className={styles.title}>{toolDetail.tool_name}</h1>
          </div>
          <div className={styles.toolMeta}>
            <span className={styles.serverLabel}>Server:</span>
            <Link
              href={`/mcp/servers/${encodeURIComponent(toolDetail.server_name)}`}
              className={styles.serverLink}
            >
              {toolDetail.server_name}
            </Link>
          </div>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="secondary"
            icon={<RefreshCw size={14} />}
            onClick={() => refetch()}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className={styles.metricsGrid}>
        <MetricCard
          title="Total Invocations"
          value={formatCompact(toolDetail.metrics.total_invocations)}
          icon={<Settings size={16} />}
        />
        <MetricCard
          title="Success Rate"
          value={formatPercentage(toolDetail.metrics.success_rate * 100)}
          variant={toolDetail.metrics.success_rate < 0.95 ? 'warning' : 'success'}
        />
        <MetricCard
          title="Total Cost"
          value={formatCurrency(toolDetail.metrics.total_cost)}
          variant="warning"
        />
        <MetricCard
          title="Total Tokens"
          value={formatCompact(toolDetail.metrics.total_tokens)}
        />
      </div>

      {/* Latency Metrics */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Latency Percentiles</h3>
        </div>
        <div className={styles.cardContent}>
          <div className={styles.latencyGrid}>
            <div className={styles.latencyStat}>
              <span className={styles.latencyValue}>
                {formatDuration(toolDetail.metrics.latency.p50)}
              </span>
              <span className={styles.latencyLabel}>P50</span>
            </div>
            <div className={styles.latencyStat}>
              <span className={styles.latencyValue}>
                {formatDuration(toolDetail.metrics.latency.p95)}
              </span>
              <span className={styles.latencyLabel}>P95</span>
            </div>
            <div className={styles.latencyStat}>
              <span className={styles.latencyValue}>
                {formatDuration(toolDetail.metrics.latency.p99)}
              </span>
              <span className={styles.latencyLabel}>P99</span>
            </div>
            <div className={styles.latencyStat}>
              <span className={styles.latencyValue}>
                {formatDuration(toolDetail.metrics.latency.avg)}
              </span>
              <span className={styles.latencyLabel}>Average</span>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className={styles.columns}>
        {/* Daily Trend */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Daily Trend</h3>
          </div>
          <div className={styles.cardContent}>
            {toolDetail.daily_trend.length > 0 ? (
              <div className={styles.trendList}>
                {toolDetail.daily_trend.slice(-7).map((day) => (
                  <div key={day.date} className={styles.trendItem}>
                    <span className={styles.trendDate}>{day.date}</span>
                    <div className={styles.trendStats}>
                      <span>{formatCompact(day.invocations)} calls</span>
                      {day.errors > 0 && (
                        <Badge variant="error" size="sm">
                          {day.errors} errors
                        </Badge>
                      )}
                      <span className={styles.trendCost}>
                        {formatCurrency(day.cost)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>No trend data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Top Errors */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Top Errors</h3>
          </div>
          <div className={styles.cardContent}>
            {toolDetail.top_errors.length > 0 ? (
              <div className={styles.errorList}>
                {toolDetail.top_errors.map((error) => (
                  <div key={error.code} className={styles.errorItem}>
                    <div className={styles.errorInfo}>
                      <AlertTriangle size={16} className={styles.errorIcon} />
                      <span className={styles.errorCode}>{error.code}</span>
                    </div>
                    <div className={styles.errorStats}>
                      <Badge variant="error" size="sm">
                        {error.count}
                      </Badge>
                      <span className={styles.errorPercentage}>
                        {formatPercentage(error.percentage * 100)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <AlertTriangle size={24} />
                <p>No errors recorded</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
