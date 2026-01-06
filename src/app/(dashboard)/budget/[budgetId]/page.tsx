'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft,
  Edit2,
  Trash2,
  Bell,
  Calendar,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { format, parseISO, subDays } from 'date-fns';
import { Button } from '@/components/core';
import { formatCurrency } from '@/lib/utils';
import styles from './page.module.css';

// Mock data - will be replaced with real API calls
const mockBudget = {
  id: '1',
  name: 'Monthly LLM Spend',
  scope_type: 'project' as const,
  scope_value: 'default',
  budget_amount: 10000,
  period: 'monthly' as const,
  alert_thresholds: [50, 80, 100],
  created_at: '2025-12-01T00:00:00Z',
  updated_at: '2025-12-01T00:00:00Z',
  status: {
    budget_id: '1',
    current_spend: 5248.37,
    percentage_used: 52.48,
    remaining: 4751.63,
    forecast_end_of_period: 9840,
    status: 'warning' as const,
    period_start: '2026-01-01T00:00:00Z',
    period_end: '2026-01-31T23:59:59Z',
  },
};

const mockAlerts = [
  { id: '1', budget_id: '1', threshold: 50, triggered_at: '2026-01-04T10:30:00Z', current_spend: 5012.45, notified: true },
];

// Generate mock spending data
const generateSpendingData = () => {
  const data = [];
  const today = new Date();
  for (let i = 30; i >= 0; i--) {
    const date = subDays(today, i);
    const baseSpend = 150 + Math.random() * 100;
    data.push({
      date: format(date, 'yyyy-MM-dd'),
      spend: Math.round(baseSpend * 100) / 100,
      cumulative: 0,
    });
  }
  // Calculate cumulative
  let cumulative = 0;
  data.forEach(d => {
    cumulative += d.spend;
    d.cumulative = Math.round(cumulative * 100) / 100;
  });
  return data;
};

const mockSpendingData = generateSpendingData();

function getStatusColor(status: string) {
  switch (status) {
    case 'exceeded': return '#DC2626';
    case 'critical': return '#DC2626';
    case 'warning': return '#D97706';
    default: return '#059669';
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'exceeded': return 'Exceeded';
    case 'critical': return 'Critical';
    case 'warning': return 'Warning';
    default: return 'Healthy';
  }
}

export default function BudgetDetailPage() {
  const params = useParams();
  const router = useRouter();
  const budgetId = params.budgetId as string;
  
  // In real app, use: const { data: budget, isLoading } = useBudget(budgetId);
  const budget = mockBudget;
  const alerts = mockAlerts;
  const spendingData = mockSpendingData;
  const isLoading = false;

  const percentage = budget.status.percentage_used;
  const statusColor = getStatusColor(budget.status.status);
  const statusLabel = getStatusLabel(budget.status.status);
  const forecastPercentage = (budget.status.forecast_end_of_period / budget.budget_amount) * 100;

  const formatDate = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), 'MMM d');
    } catch {
      return dateStr;
    }
  };

  const formatDateTime = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), 'MMM d, yyyy h:mm a');
    } catch {
      return dateStr;
    }
  };

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Loading budget...</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href="/budget" className={styles.backLink}>
            <ArrowLeft size={16} />
            <span>Budgets</span>
          </Link>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{budget.name}</h1>
            <span className={styles.statusBadge} style={{ color: statusColor, borderColor: statusColor }}>
              {statusLabel}
            </span>
          </div>
          <div className={styles.meta}>
            <span className={styles.metaItem}>
              <Calendar size={14} />
              {budget.period.charAt(0).toUpperCase() + budget.period.slice(1)}
            </span>
            <span className={styles.metaItem}>
              <Clock size={14} />
              Created {formatDate(budget.created_at)}
            </span>
          </div>
        </div>
        <div className={styles.headerRight}>
          <Button variant="ghost" size="sm">
            <Settings size={16} />
            Configure
          </Button>
          <Button variant="ghost" size="sm">
            <Trash2 size={16} />
            Delete
          </Button>
        </div>
      </div>

      {/* Budget Progress */}
      <div className={styles.progressSection}>
        <div className={styles.progressHeader}>
          <div className={styles.progressInfo}>
            <span className={styles.progressLabel}>Current Spend</span>
            <span className={styles.progressValue}>{formatCurrency(budget.status.current_spend)}</span>
          </div>
          <div className={styles.progressInfo}>
            <span className={styles.progressLabel}>Budget Limit</span>
            <span className={styles.progressValue}>{formatCurrency(budget.budget_amount)}</span>
          </div>
          <div className={styles.progressInfo}>
            <span className={styles.progressLabel}>Remaining</span>
            <span className={`${styles.progressValue} ${budget.status.remaining < 0 ? styles.negative : ''}`}>
              {formatCurrency(Math.abs(budget.status.remaining))}
              {budget.status.remaining < 0 && ' over'}
            </span>
          </div>
        </div>
        
        <div className={styles.progressBarContainer}>
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill}
              style={{ 
                width: `${Math.min(percentage, 100)}%`,
                backgroundColor: statusColor
              }}
            />
            {budget.alert_thresholds.map((threshold) => (
              <div 
                key={threshold}
                className={styles.progressMarker}
                style={{ left: `${threshold}%` }}
              >
                <span className={styles.markerLabel}>{threshold}%</span>
              </div>
            ))}
          </div>
          <div className={styles.progressScale}>
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        <div className={styles.progressStats}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Usage</span>
            <span className={styles.statValue} style={{ color: statusColor }}>
              {percentage.toFixed(1)}%
            </span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Forecast</span>
            <span className={`${styles.statValue} ${forecastPercentage > 100 ? styles.warning : ''}`}>
              {formatCurrency(budget.status.forecast_end_of_period)}
            </span>
            <span className={styles.statSubtext}>
              {forecastPercentage.toFixed(0)}% of budget
            </span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Daily Avg</span>
            <span className={styles.statValue}>
              {formatCurrency(budget.status.current_spend / new Date().getDate())}
            </span>
            <span className={styles.statSubtext}>per day</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className={styles.chartsRow}>
        {/* Spending Trend */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Spending Trend</h3>
            <span className={styles.chartSubtitle}>Cumulative spend vs budget</span>
          </div>
          <div className={styles.chartBody}>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={spendingData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D7377" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0D7377" stopOpacity={0.05} />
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
                  tickFormatter={(v) => `$${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`}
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
                        <div className={styles.tooltipRow}>
                          <span>Daily:</span>
                          <span>{formatCurrency(payload[0]?.payload?.spend || 0)}</span>
                        </div>
                        <div className={styles.tooltipRow}>
                          <span>Cumulative:</span>
                          <span>{formatCurrency(payload[0]?.value as number)}</span>
                        </div>
                      </div>
                    );
                  }}
                />
                <ReferenceLine 
                  y={budget.budget_amount} 
                  stroke="#DC2626" 
                  strokeDasharray="5 5"
                  label={{ value: 'Budget Limit', position: 'right', fill: '#DC2626', fontSize: 11 }}
                />
                {budget.alert_thresholds.map((threshold) => (
                  <ReferenceLine 
                    key={threshold}
                    y={budget.budget_amount * (threshold / 100)} 
                    stroke="#D97706" 
                    strokeDasharray="3 3"
                    strokeOpacity={0.5}
                  />
                ))}
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  stroke="#0D7377"
                  fill="url(#spendGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alert Configuration & History */}
        <div className={styles.alertsCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Alert Thresholds</h3>
            <Button variant="ghost" size="sm">
              <Edit2 size={14} />
              Edit
            </Button>
          </div>
          <div className={styles.alertThresholds}>
            {budget.alert_thresholds.map((threshold) => {
              const triggered = alerts.some(a => a.threshold === threshold);
              const amount = budget.budget_amount * (threshold / 100);
              return (
                <div key={threshold} className={styles.thresholdItem}>
                  <div className={styles.thresholdIcon} data-triggered={triggered}>
                    {triggered ? <CheckCircle size={16} /> : <Bell size={16} />}
                  </div>
                  <div className={styles.thresholdInfo}>
                    <span className={styles.thresholdPercent}>{threshold}%</span>
                    <span className={styles.thresholdAmount}>{formatCurrency(amount)}</span>
                  </div>
                  <span className={`${styles.thresholdStatus} ${triggered ? styles.triggered : ''}`}>
                    {triggered ? 'Triggered' : 'Pending'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className={styles.alertHistory}>
            <h4 className={styles.historyTitle}>Alert History</h4>
            {alerts.length > 0 ? (
              <div className={styles.historyList}>
                {alerts.map((alert) => (
                  <div key={alert.id} className={styles.historyItem}>
                    <AlertTriangle size={14} className={styles.historyIcon} />
                    <div className={styles.historyContent}>
                      <span className={styles.historyText}>
                        {alert.threshold}% threshold reached
                      </span>
                      <span className={styles.historyMeta}>
                        {formatDateTime(alert.triggered_at)} • {formatCurrency(alert.current_spend)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.historyEmpty}>
                <Bell size={20} />
                <span>No alerts triggered yet</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
