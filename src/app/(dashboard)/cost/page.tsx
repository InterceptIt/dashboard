'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { 
  DollarSign, 
  TrendingUp, 
  Wallet, 
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  ChevronRight,
  Clock,
  Zap,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { Select } from '@/components/core';
import { useCostSummary, useDailyCosts, useModelUsage, useCostBreakdown } from '@/lib/hooks';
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

const MODEL_COLORS: Record<string, string> = {
  'gpt-4': '#10A37F',
  'gpt-4-turbo': '#10A37F',
  'gpt-4o': '#10A37F',
  'gpt-3.5-turbo': '#74AA9C',
  'claude-3-opus': '#D4A574',
  'claude-3-sonnet': '#D4A574',
  'claude-3-haiku': '#D4A574',
  'claude-3-5-sonnet': '#D4A574',
  'gemini-pro': '#4285F4',
  'gemini-1.5-pro': '#4285F4',
};

const DEFAULT_COLORS = ['#0D7377', '#7C3AED', '#DB2777', '#EA580C', '#059669', '#6B7280'];

function getModelColor(model: string, index: number): string {
  const normalizedModel = model.toLowerCase();
  for (const [key, color] of Object.entries(MODEL_COLORS)) {
    if (normalizedModel.includes(key.toLowerCase())) {
      return color;
    }
  }
  return DEFAULT_COLORS[index % DEFAULT_COLORS.length];
}

export default function CostOverviewPage() {
  const [timeRange, setTimeRange] = useState('30');
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  const { data: costSummary, isLoading: costLoading } = useCostSummary(dateRange);
  const { data: dailyCosts, isLoading: dailyLoading } = useDailyCosts(dateRange);
  const { data: modelUsage, isLoading: modelsLoading } = useModelUsage(dateRange);
  const { data: costBreakdown, isLoading: breakdownLoading } = useCostBreakdown('model', dateRange);

  // Calculate MTD spend (current month)
  const mtdSpend = useMemo(() => {
    if (!dailyCosts) return 0;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return dailyCosts
      .filter(d => new Date(d.date) >= startOfMonth)
      .reduce((sum, d) => sum + d.total_cost, 0);
  }, [dailyCosts]);

  // Calculate forecast (simple linear projection)
  const forecast = useMemo(() => {
    if (!dailyCosts || dailyCosts.length < 7) return null;
    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const dayOfMonth = now.getDate();
    const avgDailySpend = mtdSpend / dayOfMonth;
    const projected = avgDailySpend * daysInMonth;
    const percentOfBudget = 98; // Mock budget percentage
    return { projected, percentOfBudget };
  }, [dailyCosts, mtdSpend]);

  // Calculate savings (mock - would come from cache analytics)
  const savings = useMemo(() => {
    if (!costSummary) return null;
    // Mock savings calculation - in real app this would come from cache hit data
    const estimatedSavings = (costSummary.total_cost || 0) * 0.15;
    return { amount: estimatedSavings, source: 'Cache hits' };
  }, [costSummary]);

  // Calculate trend
  const costTrend = useMemo(() => {
    if (!dailyCosts || dailyCosts.length < 2) return null;
    const midpoint = Math.floor(dailyCosts.length / 2);
    const firstHalf = dailyCosts.slice(0, midpoint).reduce((sum, d) => sum + d.total_cost, 0);
    const secondHalf = dailyCosts.slice(midpoint).reduce((sum, d) => sum + d.total_cost, 0);
    if (firstHalf === 0) return null;
    const change = ((secondHalf - firstHalf) / firstHalf) * 100;
    return { value: Math.abs(change), isUp: change > 0 };
  }, [dailyCosts]);

  // Top cost drivers
  const topDrivers = useMemo(() => {
    if (!modelUsage) return [];
    const totalCost = modelUsage.reduce((sum, m) => sum + (m.total_cost || 0), 0);
    return modelUsage
      .filter(m => m.total_cost > 0)
      .sort((a, b) => b.total_cost - a.total_cost)
      .slice(0, 5)
      .map((m, index) => ({
        ...m,
        percentage: totalCost > 0 ? (m.total_cost / totalCost) * 100 : 0,
        color: getModelColor(m.model, index),
      }));
  }, [modelUsage]);

  // Chart data for cost breakdown donut
  const donutData = useMemo(() => {
    if (!modelUsage) return [];
    const totalCost = modelUsage.reduce((sum, m) => sum + (m.total_cost || 0), 0);
    return modelUsage
      .filter(m => m.total_cost > 0)
      .map((m, index) => ({
        name: m.model,
        value: m.total_cost,
        percentage: totalCost > 0 ? Math.round((m.total_cost / totalCost) * 100) : 0,
        color: getModelColor(m.model, index),
      }))
      .sort((a, b) => b.value - a.value);
  }, [modelUsage]);

  // Extract unique models for trend chart
  const models = useMemo(() => {
    const modelSet = new Set<string>();
    dailyCosts?.forEach(day => {
      if (day.breakdown_by_model) {
        Object.keys(day.breakdown_by_model).forEach(m => modelSet.add(m));
      }
    });
    return Array.from(modelSet);
  }, [dailyCosts]);

  // Transform data for trend chart
  const trendChartData = useMemo(() => {
    if (!dailyCosts) return [];
    return dailyCosts.map(day => ({
      date: day.date,
      total: day.total_cost,
      ...day.breakdown_by_model,
    }));
  }, [dailyCosts]);

  const formatDate = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), 'MMM d');
    } catch {
      return dateStr;
    }
  };

  const formatCurrencyShort = (value: number) => {
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}k`;
    if (value >= 1) return `$${value.toFixed(2)}`;
    return `$${value.toFixed(4)}`;
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Cost Overview</h1>
          <p className={styles.subtitle}>Monitor and optimize your LLM spending</p>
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
        {/* MTD Spend */}
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="primary">
            <DollarSign size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>MTD Spend</span>
            <span className={styles.cardValue}>
              {costLoading ? '...' : formatCurrency(mtdSpend)}
            </span>
            {costTrend && (
              <div className={`${styles.cardTrend} ${costTrend.isUp ? styles.trendUp : styles.trendDown}`}>
                {costTrend.isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                <span>{costTrend.value.toFixed(1)}% vs prev period</span>
              </div>
            )}
          </div>
        </div>

        {/* Forecast */}
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="warning">
            <Target size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Forecast</span>
            <span className={styles.cardValue}>
              {!forecast ? '...' : formatCurrency(forecast.projected)}
            </span>
            {forecast && (
              <div className={`${styles.cardTrend} ${forecast.percentOfBudget > 90 ? styles.trendWarning : styles.trendNeutral}`}>
                <Activity size={14} />
                <span>{forecast.percentOfBudget}% of budget</span>
              </div>
            )}
          </div>
        </div>

        {/* Savings */}
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="success">
            <Wallet size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Savings</span>
            <span className={styles.cardValue}>
              {!savings ? '...' : formatCurrency(savings.amount)}
            </span>
            {savings && (
              <div className={`${styles.cardTrend} ${styles.trendSuccess}`}>
                <TrendingUp size={14} />
                <span>{savings.source}</span>
              </div>
            )}
          </div>
        </div>

        {/* Total Tokens */}
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="info">
            <BarChart3 size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Total Tokens</span>
            <span className={styles.cardValue}>
              {costLoading ? '...' : formatCompact(costSummary?.total_tokens || 0)}
            </span>
            <div className={styles.cardTrend}>
              <span>{costSummary?.llm_span_count || 0} LLM calls</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className={styles.mainGrid}>
        {/* Cost Trend Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Cost Trend</h3>
            <span className={styles.chartSubtitle}>Daily spend by model</span>
          </div>
          <div className={styles.chartBody}>
            {dailyLoading ? (
              <div className={styles.chartLoading}>Loading chart data...</div>
            ) : trendChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={trendChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    {models.map((model, index) => (
                      <linearGradient key={model} id={`cost-gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={getModelColor(model, index)} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={getModelColor(model, index)} stopOpacity={0.05} />
                      </linearGradient>
                    ))}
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
                    tickFormatter={formatCurrencyShort}
                    tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                    axisLine={false}
                    tickLine={false}
                    width={60}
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
                              <span className={styles.tooltipValue}>{formatCurrencyShort(entry.value as number)}</span>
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
                  {models.map((model, index) => (
                    <Area
                      key={model}
                      type="monotone"
                      dataKey={model}
                      name={model}
                      stackId="1"
                      stroke={getModelColor(model, index)}
                      fill={`url(#cost-gradient-${index})`}
                      strokeWidth={2}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className={styles.chartEmpty}>
                <BarChart3 size={32} />
                <p>No cost data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Side Panel */}
        <div className={styles.sidePanel}>
          {/* Top Cost Drivers */}
          <div className={styles.driversCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Top Cost Drivers</h3>
              <Link href="/cost/by-model" className={styles.cardLink}>
                View all <ChevronRight size={14} />
              </Link>
            </div>
            <div className={styles.driversList}>
              {modelsLoading ? (
                <div className={styles.driversLoading}>Loading...</div>
              ) : topDrivers.length > 0 ? (
                topDrivers.map((driver, index) => (
                  <div key={driver.model} className={styles.driverItem}>
                    <div className={styles.driverRank}>{index + 1}</div>
                    <div className={styles.driverInfo}>
                      <span className={styles.driverName}>{driver.model}</span>
                      <div className={styles.driverBar}>
                        <div 
                          className={styles.driverBarFill} 
                          style={{ 
                            width: `${driver.percentage}%`,
                            backgroundColor: driver.color 
                          }} 
                        />
                      </div>
                    </div>
                    <div className={styles.driverStats}>
                      <span className={styles.driverCost}>{formatCurrency(driver.total_cost)}</span>
                      <span className={styles.driverPercent}>{driver.percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className={styles.driversEmpty}>No data available</div>
              )}
            </div>
          </div>

          {/* Cost Breakdown Donut */}
          <div className={styles.donutCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Cost by Model</h3>
              <Link href="/cost/by-model" className={styles.cardLink}>
                Details <ChevronRight size={14} />
              </Link>
            </div>
            <div className={styles.donutContent}>
              {modelsLoading ? (
                <div className={styles.donutLoading}>Loading...</div>
              ) : donutData.length > 0 ? (
                <>
                  <div className={styles.donutChart}>
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie
                          data={donutData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={75}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {donutData.map((entry, index) => (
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
                                <p className={styles.tooltipValue}>{formatCurrency(data.value)}</p>
                                <p className={styles.tooltipPercent}>{data.percentage}%</p>
                              </div>
                            );
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className={styles.donutCenter}>
                      <span className={styles.donutTotal}>
                        {formatCurrency(costSummary?.total_cost || 0)}
                      </span>
                      <span className={styles.donutLabel}>Total</span>
                    </div>
                  </div>
                  <div className={styles.donutLegend}>
                    {donutData.slice(0, 4).map((item) => (
                      <div key={item.name} className={styles.legendItem}>
                        <span className={styles.legendDot} style={{ backgroundColor: item.color }} />
                        <span className={styles.legendName}>{item.name}</span>
                        <span className={styles.legendPercent}>{item.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className={styles.donutEmpty}>No data available</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Model Performance Table */}
      {modelUsage && modelUsage.length > 0 && (
        <div className={styles.tableSection}>
          <div className={styles.tableHeader}>
            <h3 className={styles.tableTitle}>Model Performance</h3>
            <Link href="/cost/by-model" className={styles.cardLink}>
              View details <ChevronRight size={14} />
            </Link>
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
                {modelUsage.slice(0, 6).map((model, index) => (
                  <tr key={model.model}>
                    <td className={styles.modelCell}>
                      <span className={styles.modelDot} style={{ backgroundColor: getModelColor(model.model, index) }} />
                      {model.model}
                    </td>
                    <td>{model.provider}</td>
                    <td>{formatCompact(model.total_spans || 0)}</td>
                    <td>{formatCompact(model.total_tokens)}</td>
                    <td className={styles.costCell}>{formatCurrency(model.total_cost)}</td>
                    <td>
                      <span className={styles.latencyCell}>
                        <Clock size={12} />
                        {formatDuration(model.avg_latency_ms || 0)}
                      </span>
                    </td>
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
