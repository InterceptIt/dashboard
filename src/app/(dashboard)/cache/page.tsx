'use client';

import React, { useMemo, useState } from 'react';
import {
  Database,
  DollarSign,
  Zap,
  TrendingUp,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { Select } from '@/components/core';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';
import { formatCurrency, formatCompact, formatDuration } from '@/lib/utils';
import styles from '../cost/page.module.css';

const timeRangeOptions = [
  { value: '7', label: 'Last 7 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

function getDateRange(days: number) {
  const now = new Date();
  const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return { start_time: start.toISOString(), end_time: now.toISOString() };
}

const CACHE_TYPE_COLORS: Record<string, string> = {
  prompt: '#0D7377',
  embedding: '#7C3AED',
  kv: '#DB2777',
  semantic: '#EA580C',
};

const CACHE_TYPE_LABELS: Record<string, string> = {
  prompt: 'Prompt Cache',
  embedding: 'Embedding Cache',
  kv: 'KV Cache',
  semantic: 'Semantic Cache',
};

export default function CacheAnalyticsPage() {
  const [timeRange, setTimeRange] = useState('30');
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  const { data: cacheSummaryResponse, isLoading: summaryLoading } = useQuery({
    queryKey: ['cache-summary', dateRange],
    queryFn: () => analyticsApi.getCacheSummary(dateRange),
    staleTime: 30_000,
  });

  const { data: cacheROIResponse, isLoading: roiLoading } = useQuery({
    queryKey: ['cache-roi', dateRange],
    queryFn: () => analyticsApi.getCacheROI(dateRange),
    staleTime: 60_000,
  });

  const cacheSummary = cacheSummaryResponse?.data;
  const cacheROI = cacheROIResponse?.data;

  const overallHitRate = cacheSummary?.overall_hit_rate || 0;
  const totalSaved = cacheSummary?.total_cost_saved || 0;
  const latencySaved = cacheSummary?.total_latency_saved_ms || 0;
  const byType = cacheSummary?.by_type || [];

  // Prepare data for charts
  const pieData = useMemo(() => {
    return byType.map(cache => ({
      name: CACHE_TYPE_LABELS[cache.cache_type] || cache.cache_type,
      value: cache.cache_hits,
      hitRate: cache.hit_rate,
      saved: cache.cost_saved,
      color: CACHE_TYPE_COLORS[cache.cache_type],
    }));
  }, [byType]);

  const roiData = useMemo(() => {
    if (!cacheROI) return [];
    return cacheROI
      .map(item => ({
        name: CACHE_TYPE_LABELS[item.cache_type] || item.cache_type,
        roi: item.roi,
        saved: item.cost_saved,
        storage: item.storage_cost,
        net: item.cost_saved - item.storage_cost,
        color: CACHE_TYPE_COLORS[item.cache_type],
      }))
      .sort((a, b) => b.roi - a.roi);
  }, [cacheROI]);

  const hitRateStatus = useMemo(() => {
    if (overallHitRate >= 0.5) return { label: 'Excellent', color: '#059669', variant: 'success' };
    if (overallHitRate >= 0.3) return { label: 'Good', color: '#84CC16', variant: 'info' };
    if (overallHitRate >= 0.15) return { label: 'Moderate', color: '#D97706', variant: 'warning' };
    return { label: 'Poor', color: '#DC2626', variant: 'error' };
  }, [overallHitRate]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Cache Analytics</h1>
          <p className={styles.subtitle}>Monitor cache performance and cost savings</p>
        </div>
        <div className={styles.headerRight}>
          <Select value={timeRange} onValueChange={setTimeRange} options={timeRangeOptions} />
        </div>
      </div>

      <div className={styles.summaryCards}>
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant={hitRateStatus.variant}>
            <Database size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Cache Hit Rate</span>
            <span className={styles.cardValue}>
              {summaryLoading ? '...' : `${(overallHitRate * 100).toFixed(1)}%`}
            </span>
            <div className={styles.cardStatus} style={{ color: hitRateStatus.color }}>
              <CheckCircle size={14} />
              <span>{hitRateStatus.label}</span>
            </div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="success">
            <DollarSign size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Cost Saved</span>
            <span className={styles.cardValue}>
              {summaryLoading ? '...' : formatCurrency(totalSaved)}
            </span>
            <div className={styles.cardTrend}>
              <TrendingUp size={14} />
              <span>From cache hits</span>
            </div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="info">
            <Zap size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Latency Saved</span>
            <span className={styles.cardValue}>
              {summaryLoading ? '...' : formatDuration(latencySaved)}
            </span>
            <div className={styles.cardSubtext}>Total time saved</div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="primary">
            <Database size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Avg ROI</span>
            <span className={styles.cardValue}>
              {roiLoading ? '...' : `${(roiData.reduce((s, d) => s + d.roi, 0) / (roiData.length || 1)).toFixed(1)}x`}
            </span>
            <div className={styles.cardSubtext}>Return on investment</div>
          </div>
        </div>
      </div>

      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Cache Hit Rate by Type</h3>
            <span className={styles.chartSubtitle}>Distribution of cache hits</span>
          </div>
          <div className={styles.chartBody}>
            {summaryLoading ? (
              <div className={styles.chartLoading}>Loading...</div>
            ) : pieData.length > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const data = payload[0].payload;
                        return (
                          <div className={styles.tooltip}>
                            <p className={styles.tooltipLabel}>{data.name}</p>
                            <div className={styles.tooltipRow}>
                              <span>Hits:</span>
                              <span className={styles.tooltipValue}>{formatCompact(data.value)}</span>
                            </div>
                            <div className={styles.tooltipRow}>
                              <span>Hit Rate:</span>
                              <span className={styles.tooltipValue}>{(data.hitRate * 100).toFixed(1)}%</span>
                            </div>
                            <div className={styles.tooltipRow}>
                              <span>Saved:</span>
                              <span className={styles.tooltipValue}>{formatCurrency(data.saved)}</span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value) => <span style={{ color: 'var(--ink-muted)', fontSize: 12 }}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className={styles.chartEmpty}>No cache data available</div>
            )}
          </div>
        </div>

        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Cache ROI by Type</h3>
            <span className={styles.chartSubtitle}>Savings vs storage cost</span>
          </div>
          <div className={styles.chartBody}>
            {roiLoading ? (
              <div className={styles.chartLoading}>Loading...</div>
            ) : roiData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={roiData} margin={{ left: 10, right: 20, top: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => `${v}x`}
                    tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const data = payload[0].payload;
                      return (
                        <div className={styles.tooltip}>
                          <p className={styles.tooltipLabel}>{data.name}</p>
                          <div className={styles.tooltipRow}>
                            <span>ROI:</span>
                            <span className={styles.tooltipValue}>{data.roi.toFixed(2)}x</span>
                          </div>
                          <div className={styles.tooltipRow}>
                            <span>Saved:</span>
                            <span className={styles.tooltipValue}>{formatCurrency(data.saved)}</span>
                          </div>
                          <div className={styles.tooltipRow}>
                            <span>Storage:</span>
                            <span className={styles.tooltipValue}>{formatCurrency(data.storage)}</span>
                          </div>
                          <div className={styles.tooltipRow}>
                            <span>Net:</span>
                            <span className={styles.tooltipValue} style={{ color: '#059669' }}>
                              {formatCurrency(data.net)}
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="roi" radius={[4, 4, 0, 0]}>
                    {roiData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className={styles.chartEmpty}>No ROI data available</div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Detailed Cache Performance</h3>
        </div>
        <div className={styles.tableWrapper}>
          {summaryLoading ? (
            <div className={styles.tableLoading}>Loading...</div>
          ) : byType.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Cache Type</th>
                  <th>Hit Rate</th>
                  <th>Total Requests</th>
                  <th>Cache Hits</th>
                  <th>Cache Misses</th>
                  <th>Cost Saved</th>
                  <th>Latency Saved</th>
                </tr>
              </thead>
              <tbody>
                {byType.map((cache) => {
                  const hitRatePercent = cache.hit_rate * 100;
                  const hitRateColor = cache.hit_rate >= 0.5 ? '#059669' : cache.hit_rate >= 0.3 ? '#84CC16' : '#D97706';
                  return (
                    <tr key={cache.cache_type}>
                      <td className={styles.cacheTypeCell}>
                        <span className={styles.teamDot} style={{ backgroundColor: CACHE_TYPE_COLORS[cache.cache_type] }} />
                        {CACHE_TYPE_LABELS[cache.cache_type] || cache.cache_type}
                      </td>
                      <td>
                        <span style={{ color: hitRateColor, fontWeight: 500 }}>
                          {hitRatePercent.toFixed(1)}%
                        </span>
                      </td>
                      <td>{formatCompact(cache.total_requests)}</td>
                      <td>
                        <span style={{ color: '#059669' }}>
                          <CheckCircle size={14} style={{ display: 'inline', marginRight: 4 }} />
                          {formatCompact(cache.cache_hits)}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: '#DC2626' }}>
                          <XCircle size={14} style={{ display: 'inline', marginRight: 4 }} />
                          {formatCompact(cache.cache_misses)}
                        </span>
                      </td>
                      <td className={styles.costCell}>{formatCurrency(cache.cost_saved)}</td>
                      <td>{formatDuration(cache.latency_saved_ms)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className={styles.tableEmpty}>No data available</div>
          )}
        </div>
      </div>

      <div className={styles.infoCard}>
        <h4>💡 Cache Optimization Tips</h4>
        <ul>
          <li><strong>Prompt Cache:</strong> Best for repeated identical prompts (hit rate &gt; 40% is excellent)</li>
          <li><strong>Embedding Cache:</strong> Cache embeddings for frequently accessed documents</li>
          <li><strong>KV Cache:</strong> Reduces latency for long context windows</li>
          <li><strong>Semantic Cache:</strong> Matches similar prompts (use for user queries)</li>
          <li><strong>Storage Cost:</strong> Monitor storage costs vs savings to maintain positive ROI</li>
        </ul>
      </div>
    </div>
  );
}

