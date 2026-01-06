'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { 
  Clock, 
  Zap, 
  Activity,
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  TrendingUp,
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
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { format, parseISO, subDays } from 'date-fns';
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

// Generate mock latency trend data
function generateLatencyTrend(days: number) {
  const data = [];
  const today = new Date();
  for (let i = days; i >= 0; i--) {
    const date = subDays(today, i);
    const baseP50 = 400 + Math.random() * 200;
    const baseP95 = baseP50 * 2 + Math.random() * 300;
    const baseP99 = baseP95 * 1.3 + Math.random() * 200;
    data.push({
      date: format(date, 'yyyy-MM-dd'),
      p50: Math.round(baseP50),
      p95: Math.round(baseP95),
      p99: Math.round(baseP99),
    });
  }
  return data;
}

// Generate mock throughput data
function generateThroughputData(days: number) {
  const data = [];
  const today = new Date();
  for (let i = days; i >= 0; i--) {
    const date = subDays(today, i);
    data.push({
      date: format(date, 'yyyy-MM-dd'),
      rps: Math.floor(80 + Math.random() * 120),
      calls: Math.floor(5000 + Math.random() * 10000),
    });
  }
  return data;
}

// Generate mock slowest requests
const mockSlowestRequests = [
  { id: 'trace-001', name: 'Document Analysis', model: 'gpt-4', latency: 4823, tokens: 8500, status: 'success' },
  { id: 'trace-002', name: 'Code Generation', model: 'claude-3-opus', latency: 3912, tokens: 12000, status: 'success' },
  { id: 'trace-003', name: 'Content Moderation', model: 'gpt-4-turbo', latency: 3456, tokens: 4200, status: 'error' },
  { id: 'trace-004', name: 'Translation', model: 'gpt-4', latency: 2987, tokens: 3100, status: 'success' },
  { id: 'trace-005', name: 'Summarization', model: 'claude-3-sonnet', latency: 2654, tokens: 6800, status: 'success' },
];

// Generate heatmap data (hour x day of week)
function generateHeatmapData() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const data: { day: string; hour: number; latency: number; calls: number }[] = [];
  
  days.forEach((day, dayIndex) => {
    for (let hour = 0; hour < 24; hour++) {
      // Simulate higher latency during business hours
      const isBusinessHour = hour >= 9 && hour <= 17 && dayIndex < 5;
      const baseLatency = isBusinessHour ? 800 : 400;
      const variance = Math.random() * 400;
      data.push({
        day,
        hour,
        latency: Math.round(baseLatency + variance),
        calls: Math.floor(isBusinessHour ? 500 + Math.random() * 1000 : 100 + Math.random() * 200),
      });
    }
  });
  return data;
}

const LATENCY_COLORS = {
  excellent: '#059669',
  good: '#84CC16',
  moderate: '#D97706',
  poor: '#DC2626',
};

function getHeatmapColor(latency: number): string {
  if (latency < 500) return LATENCY_COLORS.excellent;
  if (latency < 800) return LATENCY_COLORS.good;
  if (latency < 1200) return LATENCY_COLORS.moderate;
  return LATENCY_COLORS.poor;
}

export default function PerformancePage() {
  const [timeRange, setTimeRange] = useState('30');
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  const { data: latencyStats, isLoading: latencyLoading } = useLatencyStats(dateRange);
  const { data: modelUsage, isLoading: modelsLoading } = useModelUsage(dateRange);

  // Generate mock data
  const latencyTrendData = useMemo(() => generateLatencyTrend(days), [days]);
  const throughputData = useMemo(() => generateThroughputData(days), [days]);
  const heatmapData = useMemo(() => generateHeatmapData(), []);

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

  // Model comparison data
  const modelComparison = useMemo(() => {
    if (!modelUsage) return [];
    return modelUsage
      .filter(m => m.avg_latency_ms && m.avg_latency_ms > 0)
      .sort((a, b) => (b.avg_latency_ms || 0) - (a.avg_latency_ms || 0))
      .slice(0, 8)
      .map(m => ({
        model: m.model.length > 15 ? m.model.slice(0, 15) + '...' : m.model,
        fullName: m.model,
        latency: m.avg_latency_ms || 0,
        calls: m.total_spans || 0,
        color: getLatencyStatus(m.avg_latency_ms || 0).color,
      }));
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

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="info">
            <Zap size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Total Calls</span>
            <span className={styles.cardValue}>
              {modelsLoading ? '...' : formatCompact(totals.calls)}
            </span>
            <div className={styles.cardSubtext}>LLM requests</div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant={errorRate > 5 ? 'error' : 'success'}>
            {errorRate > 5 ? <AlertTriangle size={20} /> : <CheckCircle size={20} />}
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Error Rate</span>
            <span className={styles.cardValue}>
              {modelsLoading ? '...' : `${errorRate.toFixed(2)}%`}
            </span>
            <div className={styles.cardSubtext}>{formatCompact(totals.errors)} errors</div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="warning">
            <TrendingUp size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Avg RPS</span>
            <span className={styles.cardValue}>
              {Math.round(throughputData.reduce((s, d) => s + d.rps, 0) / throughputData.length)}
            </span>
            <div className={styles.cardSubtext}>Requests/second</div>
          </div>
        </div>
      </div>

      {/* Latency Trend + Throughput Charts */}
      <div className={styles.chartsRow}>
        {/* Latency Percentiles Over Time */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Latency Percentiles</h3>
            <span className={styles.chartSubtitle}>P50, P95, P99 over time</span>
          </div>
          <div className={styles.chartBody}>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={latencyTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `${v >= 1000 ? `${(v/1000).toFixed(1)}s` : `${v}ms`}`}
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                  axisLine={false}
                  tickLine={false}
                  width={50}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div className={styles.tooltip}>
                        <p className={styles.tooltipDate}>{formatDate(label)}</p>
                        {payload.map((entry, index) => (
                          <div key={index} className={styles.tooltipRow}>
                            <span className={styles.tooltipDot} style={{ backgroundColor: entry.color }} />
                            <span className={styles.tooltipLabel}>{entry.name}</span>
                            <span className={styles.tooltipValue}>{formatDuration(entry.value as number)}</span>
                          </div>
                        ))}
                      </div>
                    );
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={36}
                  formatter={(value) => <span style={{ color: 'var(--ink-muted)', fontSize: 12 }}>{value}</span>}
                />
                <Line type="monotone" dataKey="p50" name="P50" stroke="#059669" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="p95" name="P95" stroke="#D97706" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="p99" name="P99" stroke="#DC2626" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Throughput Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Throughput</h3>
            <span className={styles.chartSubtitle}>Requests per second</span>
          </div>
          <div className={styles.chartBody}>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={throughputData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="rpsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div className={styles.tooltip}>
                        <p className={styles.tooltipDate}>{formatDate(label)}</p>
                        <div className={styles.tooltipRow}>
                          <span>RPS:</span>
                          <span className={styles.tooltipValue}>{payload[0]?.value}</span>
                        </div>
                        <div className={styles.tooltipRow}>
                          <span>Total Calls:</span>
                          <span className={styles.tooltipValue}>{formatCompact(payload[0]?.payload?.calls)}</span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="rps"
                  stroke="#7C3AED"
                  fill="url(#rpsGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Model Comparison + Slowest Requests */}
      <div className={styles.chartsRow}>
        {/* Model Latency Comparison */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Model Comparison</h3>
            <span className={styles.chartSubtitle}>Average latency by model</span>
          </div>
          <div className={styles.chartBody}>
            {modelsLoading ? (
              <div className={styles.chartLoading}>Loading...</div>
            ) : modelComparison.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={modelComparison} layout="vertical" margin={{ left: 100, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={true} vertical={false} />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `${v >= 1000 ? `${(v/1000).toFixed(1)}s` : `${v}ms`}`}
                    tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="model"
                    tick={{ fontSize: 11, fill: 'var(--ink-primary)' }}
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
                          <p className={styles.tooltipLabel}>{data.fullName}</p>
                          <div className={styles.tooltipRow}>
                            <span>Latency:</span>
                            <span className={styles.tooltipValue}>{formatDuration(data.latency)}</span>
                          </div>
                          <div className={styles.tooltipRow}>
                            <span>Calls:</span>
                            <span className={styles.tooltipValue}>{formatCompact(data.calls)}</span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="latency" radius={[0, 4, 4, 0]}>
                    {modelComparison.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className={styles.chartEmpty}>No model data available</div>
            )}
          </div>
        </div>

        {/* Slowest Requests */}
        <div className={styles.tableCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Slowest Requests</h3>
            <Link href="/traces" className={styles.cardLink}>
              View all <ExternalLink size={12} />
            </Link>
          </div>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Model</th>
                  <th>Latency</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {mockSlowestRequests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <Link href={`/traces/${req.id}`} className={styles.requestLink}>
                        {req.name}
                      </Link>
                    </td>
                    <td className={styles.modelCell}>{req.model}</td>
                    <td className={styles.latencyCell}>{formatDuration(req.latency)}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${styles[req.status]}`}>
                        {req.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Latency Heatmap */}
      <div className={styles.heatmapCard}>
        <div className={styles.chartHeader}>
          <h3 className={styles.chartTitle}>Latency Heatmap</h3>
          <span className={styles.chartSubtitle}>Average latency by hour and day of week</span>
        </div>
        <div className={styles.heatmapBody}>
          <div className={styles.heatmapContainer}>
            <div className={styles.heatmapYAxis}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <span key={day} className={styles.heatmapDayLabel}>{day}</span>
              ))}
            </div>
            <div className={styles.heatmapGrid}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div key={day} className={styles.heatmapRow}>
                  {Array.from({ length: 24 }, (_, hour) => {
                    const cell = heatmapData.find(d => d.day === day && d.hour === hour);
                    return (
                      <div
                        key={hour}
                        className={styles.heatmapCell}
                        style={{ backgroundColor: getHeatmapColor(cell?.latency || 0) }}
                        title={`${day} ${hour}:00 - ${formatDuration(cell?.latency || 0)} (${cell?.calls || 0} calls)`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className={styles.heatmapXAxis}>
            {[0, 6, 12, 18, 23].map(hour => (
              <span key={hour} className={styles.heatmapHourLabel}>{hour}:00</span>
            ))}
          </div>
          <div className={styles.heatmapLegend}>
            <span className={styles.legendLabel}>Latency:</span>
            <div className={styles.legendItem}>
              <span className={styles.legendColor} style={{ backgroundColor: LATENCY_COLORS.excellent }} />
              <span>&lt;500ms</span>
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendColor} style={{ backgroundColor: LATENCY_COLORS.good }} />
              <span>500-800ms</span>
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendColor} style={{ backgroundColor: LATENCY_COLORS.moderate }} />
              <span>800-1200ms</span>
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendColor} style={{ backgroundColor: LATENCY_COLORS.poor }} />
              <span>&gt;1200ms</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
