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

// Generate mock slowest requests with more data
const mockSlowestRequests = [
  { id: 'trace-001', name: 'Document Analysis', model: 'gpt-4', provider: 'openai', latency: 4823, tokens: 8500, cost: 0.42, status: 'success', time: '2 min ago' },
  { id: 'trace-002', name: 'Code Generation', model: 'claude-3-opus', provider: 'anthropic', latency: 3912, tokens: 12000, cost: 0.89, status: 'success', time: '5 min ago' },
  { id: 'trace-003', name: 'Content Moderation', model: 'gpt-4-turbo', provider: 'openai', latency: 3456, tokens: 4200, cost: 0.18, status: 'error', time: '8 min ago' },
  { id: 'trace-004', name: 'Translation', model: 'gpt-4', provider: 'openai', latency: 2987, tokens: 3100, cost: 0.15, status: 'success', time: '12 min ago' },
  { id: 'trace-005', name: 'Summarization', model: 'claude-3-sonnet', provider: 'anthropic', latency: 2654, tokens: 6800, cost: 0.34, status: 'success', time: '15 min ago' },
];

// Get provider icon color
function getProviderColor(provider: string): string {
  switch (provider) {
    case 'openai': return '#10A37F';
    case 'anthropic': return '#D97757';
    case 'google': return '#4285F4';
    default: return 'var(--ink-muted)';
  }
}

// Get latency severity
function getLatencySeverity(latency: number): { color: string; label: string; percent: number } {
  const maxLatency = 5000; // 5 seconds as max reference
  const percent = Math.min((latency / maxLatency) * 100, 100);
  if (latency < 1000) return { color: '#059669', label: 'fast', percent };
  if (latency < 2000) return { color: '#84CC16', label: 'normal', percent };
  if (latency < 3500) return { color: '#D97706', label: 'slow', percent };
  return { color: '#DC2626', label: 'critical', percent };
}

// Generate GitHub-style heatmap data (last 52 weeks)
interface HeatmapCell {
  date: Date;
  dateStr: string;
  dayOfWeek: number; // 0 = Sunday, 6 = Saturday
  weekIndex: number;
  latency: number;
  calls: number;
  month: number;
  year: number;
}

function generateGitHubHeatmapData(): { cells: HeatmapCell[]; weeks: number; months: { month: number; year: number; weekStart: number }[] } {
  const cells: HeatmapCell[] = [];
  const today = new Date();
  const weeksToShow = 52;
  
  // Find the start date (52 weeks ago, aligned to Sunday)
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - (weeksToShow * 7) - startDate.getDay());
  
  // Track months for labels
  const months: { month: number; year: number; weekStart: number }[] = [];
  let lastMonth = -1;
  
  // Generate data for each day
  for (let weekIndex = 0; weekIndex < weeksToShow; weekIndex++) {
    for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + (weekIndex * 7) + dayOfWeek);
      
      // Don't include future dates
      if (date > today) continue;
      
      // Track month changes
      if (date.getMonth() !== lastMonth) {
        months.push({ month: date.getMonth(), year: date.getFullYear(), weekStart: weekIndex });
        lastMonth = date.getMonth();
      }
      
      // Simulate data - weekdays have higher traffic/latency
      const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
      const baseLatency = isWeekday ? 600 + Math.random() * 400 : 300 + Math.random() * 300;
      const baseCalls = isWeekday ? 200 + Math.random() * 800 : 50 + Math.random() * 150;
      
      // Add some variation by week (simulate seasonal patterns)
      const weekVariance = Math.sin(weekIndex / 8) * 200;
      
      cells.push({
        date,
        dateStr: format(date, 'MMM d, yyyy'),
        dayOfWeek,
        weekIndex,
        latency: Math.round(Math.max(100, baseLatency + weekVariance)),
        calls: Math.floor(Math.max(10, baseCalls + weekVariance / 2)),
        month: date.getMonth(),
        year: date.getFullYear(),
      });
    }
  }
  
  return { cells, weeks: weeksToShow, months };
}

const LATENCY_COLORS = {
  excellent: '#10B981',  // Emerald
  good: '#84CC16',       // Lime
  moderate: '#F59E0B',   // Amber
  poor: '#EF4444',       // Red
};

// More nuanced color interpolation for smoother heatmap
function getHeatmapColor(latency: number): string {
  // Create a smooth gradient with more color stops
  if (latency < 300) return '#10B981';   // Emerald - excellent
  if (latency < 500) return '#34D399';   // Light emerald
  if (latency < 650) return '#84CC16';   // Lime - good
  if (latency < 800) return '#A3E635';   // Light lime
  if (latency < 950) return '#FACC15';   // Yellow
  if (latency < 1100) return '#F59E0B';  // Amber - moderate
  if (latency < 1300) return '#F97316';  // Orange
  return '#EF4444';                       // Red - poor
}

export default function PerformancePage() {
  const [timeRange, setTimeRange] = useState('30');
  const [isClient, setIsClient] = useState(false);
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  const { data: latencyStats, isLoading: latencyLoading } = useLatencyStats(dateRange);
  const { data: modelUsage, isLoading: modelsLoading } = useModelUsage(dateRange);

  // Ensure we only render random data on client to prevent hydration mismatch
  React.useEffect(() => {
    setIsClient(true);
  }, []);

  // Generate mock data only on client side with stable reference
  const latencyTrendData = useMemo(() => isClient ? generateLatencyTrend(days) : [], [days, isClient]);
  const throughputData = useMemo(() => isClient ? generateThroughputData(days) : [], [days, isClient]);
  const heatmapData = useMemo(() => isClient ? generateGitHubHeatmapData() : { cells: [], weeks: 0, months: [] }, [isClient]);

  // Calculate total calls and tokens (with safety checks)
  const totals = useMemo(() => {
    if (!modelUsage || !Array.isArray(modelUsage) || modelUsage.length === 0) {
      return { calls: 0, tokens: 0, errors: 0 };
    }
    return {
      calls: modelUsage.reduce((sum, m) => sum + (Number(m.total_spans) || 0), 0),
      tokens: modelUsage.reduce((sum, m) => sum + (Number(m.total_tokens) || 0), 0),
      errors: modelUsage.reduce((sum, m) => sum + (Number(m.error_count) || 0), 0),
    };
  }, [modelUsage]);

  // Calculate error rate (safely handle division by zero)
  const errorRate = useMemo(() => {
    if (!totals.calls || totals.calls === 0) return 0;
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
              {modelsLoading ? '...' : `${(Number.isFinite(errorRate) ? errorRate : 0).toFixed(2)}%`}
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
              {throughputData.length > 0 
                ? Math.round(throughputData.reduce((s, d) => s + d.rps, 0) / throughputData.length) 
                : '...'}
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

        {/* Slowest Requests - Enhanced */}
        <div className={styles.slowestCard}>
          <div className={styles.slowestHeader}>
            <div className={styles.slowestHeaderLeft}>
              <div className={styles.slowestIcon}>
                <AlertTriangle size={18} />
              </div>
              <div>
                <h3 className={styles.slowestTitle}>Slowest Requests</h3>
                <p className={styles.slowestSubtitle}>Top 5 highest latency traces</p>
              </div>
            </div>
            <Link href="/traces?sort=duration_ms&order=desc" className={styles.slowestLink}>
              View all <ExternalLink size={14} />
            </Link>
          </div>
          <div className={styles.slowestList}>
            {mockSlowestRequests.map((req, index) => {
              const severity = getLatencySeverity(req.latency);
              return (
                <Link 
                  key={req.id} 
                  href={`/traces/${req.id}`} 
                  className={styles.slowestItem}
                >
                  <div className={styles.slowestRank} data-severity={severity.label}>
                    {index + 1}
                  </div>
                  <div className={styles.slowestContent}>
                    <div className={styles.slowestMain}>
                      <div className={styles.slowestInfo}>
                        <span className={styles.slowestName}>{req.name}</span>
                        <div className={styles.slowestMeta}>
                          <span 
                            className={styles.slowestModel}
                            style={{ '--provider-color': getProviderColor(req.provider) } as React.CSSProperties}
                          >
                            {req.model}
                          </span>
                          <span className={styles.slowestDot}>•</span>
                          <span className={styles.slowestTokens}>{formatCompact(req.tokens)} tokens</span>
                          <span className={styles.slowestDot}>•</span>
                          <span className={styles.slowestTime}>{req.time}</span>
                        </div>
                      </div>
                      <div className={styles.slowestStats}>
                        <div className={styles.slowestLatency} style={{ color: severity.color }}>
                          <Clock size={14} />
                          <span>{formatDuration(req.latency)}</span>
                        </div>
                        <span className={`${styles.slowestStatus} ${styles[`status_${req.status}`]}`}>
                          {req.status === 'success' ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                          {req.status}
                        </span>
                      </div>
                    </div>
                    <div className={styles.slowestBar}>
                      <div 
                        className={styles.slowestBarFill}
                        style={{ 
                          width: `${severity.percent}%`,
                          backgroundColor: severity.color,
                        }}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* GitHub-Style Latency Heatmap */}
      <div className={styles.heatmapCard}>
        <div className={styles.heatmapHeader}>
          <div className={styles.heatmapHeaderLeft}>
            <div className={styles.heatmapIcon}>
              <Activity size={18} />
            </div>
            <div>
              <h3 className={styles.heatmapTitle}>Activity Overview</h3>
              <p className={styles.heatmapSubtitle}>
                {heatmapData.cells.length > 0 
                  ? `${formatCompact(heatmapData.cells.reduce((sum, c) => sum + c.calls, 0))} requests in the last year`
                  : 'Loading activity data...'}
              </p>
            </div>
          </div>
          <div className={styles.heatmapLegend}>
            <span className={styles.legendLabel}>Less</span>
            <div className={styles.legendSquares}>
              <div className={styles.legendSquare} style={{ backgroundColor: '#ebedf0' }} />
              <div className={styles.legendSquare} style={{ backgroundColor: '#9be9a8' }} />
              <div className={styles.legendSquare} style={{ backgroundColor: '#40c463' }} />
              <div className={styles.legendSquare} style={{ backgroundColor: '#30a14e' }} />
              <div className={styles.legendSquare} style={{ backgroundColor: '#216e39' }} />
            </div>
            <span className={styles.legendLabel}>More</span>
          </div>
        </div>
        <div className={styles.heatmapBody}>
          {!isClient ? (
            <div className={styles.heatmapLoading}>Loading heatmap...</div>
          ) : (
          <>
          <div className={styles.githubContainer}>
            {/* Month Labels Row */}
            <div className={styles.githubMonthRow}>
              <div className={styles.githubDayLabelSpacer} />
              <div className={styles.githubMonthLabels}>
                {(() => {
                  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                  const cellSize = 12; // Size of each cell
                  const gap = 3; // Gap between cells
                  const weekWidth = cellSize + gap;
                  
                  return heatmapData.months.map((m, idx) => {
                    const nextMonth = heatmapData.months[idx + 1];
                    const weekSpan = nextMonth ? nextMonth.weekStart - m.weekStart : heatmapData.weeks - m.weekStart;
                    // Only show label if there's enough space (at least 3 weeks)
                    if (weekSpan < 3) return null;
                    
                    return (
                      <span 
                        key={`${m.month}-${m.year}-${idx}`} 
                        className={styles.githubMonthLabel}
                        style={{ 
                          left: `${m.weekStart * weekWidth}px`,
                        }}
                      >
                        {monthNames[m.month]}
                      </span>
                    );
                  });
                })()}
              </div>
            </div>
            
            {/* Main Grid Area */}
            <div className={styles.githubHeatmapWrapper}>
              {/* Day Labels */}
              <div className={styles.githubDayLabels}>
                <span></span>
                <span>Mon</span>
                <span></span>
                <span>Wed</span>
                <span></span>
                <span>Fri</span>
                <span></span>
              </div>
              
              {/* Heatmap Grid - 52 columns (weeks) x 7 rows (days) */}
              <div className={styles.githubGrid}>
                {Array.from({ length: heatmapData.weeks }, (_, weekIndex) => (
                  <div key={weekIndex} className={styles.githubWeekColumn}>
                    {Array.from({ length: 7 }, (_, dayOfWeek) => {
                      const cell = heatmapData.cells.find(
                        c => c.weekIndex === weekIndex && c.dayOfWeek === dayOfWeek
                      );
                      
                      if (!cell) {
                        return <div key={dayOfWeek} className={styles.githubCellEmpty} />;
                      }
                      
                      // GitHub-style color based on call intensity
                      const maxCalls = 800;
                      const intensity = Math.min(cell.calls / maxCalls, 1);
                      let bgColor = '#ebedf0';
                      if (intensity > 0.8) bgColor = '#216e39';
                      else if (intensity > 0.6) bgColor = '#30a14e';
                      else if (intensity > 0.4) bgColor = '#40c463';
                      else if (intensity > 0.1) bgColor = '#9be9a8';
                      
                      return (
                        <div
                          key={dayOfWeek}
                          className={styles.githubCell}
                          style={{ backgroundColor: bgColor }}
                        >
                          <div className={styles.githubTooltip}>
                            <strong>{formatCompact(cell.calls)} requests</strong>
                            <span className={styles.githubTooltipDate}>{cell.dateStr}</span>
                            <div className={styles.githubTooltipLatency}>
                              <Clock size={11} />
                              <span>Avg: {formatDuration(cell.latency)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Stats Row */}
          <div className={styles.heatmapStats}>
            <div className={styles.heatmapStatItem}>
              <span className={styles.heatmapStatLabel}>Total Requests</span>
              <span className={styles.heatmapStatValue}>
                {formatCompact(heatmapData.cells.reduce((sum, c) => sum + c.calls, 0))}
              </span>
            </div>
            <div className={styles.heatmapStatItem}>
              <span className={styles.heatmapStatLabel}>Avg Latency</span>
              <span className={styles.heatmapStatValue} style={{ color: LATENCY_COLORS.excellent }}>
                {heatmapData.cells.length > 0 
                  ? formatDuration(Math.round(heatmapData.cells.reduce((sum, c) => sum + c.latency, 0) / heatmapData.cells.length))
                  : '...'}
              </span>
            </div>
            <div className={styles.heatmapStatItem}>
              <span className={styles.heatmapStatLabel}>Busiest Day</span>
              <span className={styles.heatmapStatValue} style={{ color: LATENCY_COLORS.moderate }}>
                {heatmapData.cells.length > 0 
                  ? heatmapData.cells.reduce((max, c) => c.calls > max.calls ? c : max, heatmapData.cells[0]).dateStr
                  : '...'}
              </span>
            </div>
          </div>
          </>
          )}
        </div>
      </div>
    </div>
  );
}
