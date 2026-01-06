'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Download,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { Select, Button } from '@/components/core';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';
import { formatCurrency, formatCompact } from '@/lib/utils';
import type { CostByTag } from '@/types';
import styles from '../page.module.css';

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

const TEAM_COLORS = ['#0D7377', '#7C3AED', '#DB2777', '#EA580C', '#059669', '#6B7280', '#4285F4', '#D4A574'];

function getTeamColor(index: number): string {
  return TEAM_COLORS[index % TEAM_COLORS.length];
}

export default function CostByTeamPage() {
  const [timeRange, setTimeRange] = useState('30');
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  const { data: teamCostsResponse, isLoading } = useQuery({
    queryKey: ['cost-by-team', dateRange],
    queryFn: () => analyticsApi.getCostsByTag('team', dateRange),
    staleTime: 30_000,
  });

  const teamCosts = teamCostsResponse?.success ? teamCostsResponse.data : undefined;

  // Calculate total cost
  const totalCost = useMemo(() => {
    if (!teamCosts) return 0;
    return teamCosts.reduce((sum, t) => sum + t.total_cost, 0);
  }, [teamCosts]);

  // Sort teams by cost descending
  const sortedTeams = useMemo(() => {
    if (!teamCosts) return [];
    return [...teamCosts]
      .sort((a, b) => b.total_cost - a.total_cost)
      .map((team, index) => ({
        ...team,
        color: getTeamColor(index),
      }));
  }, [teamCosts]);

  // Top 3 teams
  const topTeams = useMemo(() => sortedTeams.slice(0, 3), [sortedTeams]);

  // Export to CSV
  const exportToCSV = () => {
    if (!teamCosts || teamCosts.length === 0) return;
    
    const headers = ['Team', 'Total Cost', 'Tokens', 'Requests', 'Percentage'];
    const rows = teamCosts.map(team => [
      team.tag_value,
      team.total_cost.toFixed(2),
      team.total_tokens.toString(),
      team.request_count.toString(),
      `${team.percentage.toFixed(1)}%`,
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cost-by-team-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href="/cost" className={styles.breadcrumb}>
            Cost <ChevronRight size={16} />
          </Link>
          <h1 className={styles.title}>Cost by Team</h1>
          <p className={styles.subtitle}>Track spending across engineering teams</p>
        </div>
        <div className={styles.headerRight}>
          <Select
            value={timeRange}
            onValueChange={setTimeRange}
            options={timeRangeOptions}
          />
          <Button
            variant="secondary"
            onClick={exportToCSV}
            disabled={!teamCosts || teamCosts.length === 0}
          >
            <Download size={16} />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Top Teams Summary Cards */}
      <div className={styles.summaryCards}>
        {topTeams.map((team, index) => (
          <div key={team.tag_value} className={styles.summaryCard}>
            <div className={styles.cardIcon} data-variant={index === 0 ? 'primary' : 'info'}>
              <Users size={20} />
            </div>
            <div className={styles.cardContent}>
              <span className={styles.cardLabel}>{team.tag_value}</span>
              <span className={styles.cardValue}>{formatCurrency(team.total_cost)}</span>
              <div className={styles.cardTrend}>
                <span>{team.percentage.toFixed(1)}% of total</span>
              </div>
            </div>
          </div>
        ))}
        
        {/* Total Card */}
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="success">
            <DollarSign size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Total Spend</span>
            <span className={styles.cardValue}>{formatCurrency(totalCost)}</span>
            <div className={styles.cardTrend}>
              <span>{sortedTeams.length} teams</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className={styles.chartCard}>
        <div className={styles.chartHeader}>
          <h3 className={styles.chartTitle}>Cost by Team</h3>
          <span className={styles.chartSubtitle}>Spending comparison</span>
        </div>
        <div className={styles.chartBody}>
          {isLoading ? (
            <div className={styles.chartLoading}>Loading chart data...</div>
          ) : sortedTeams.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={sortedTeams} layout="vertical" margin={{ left: 120, right: 20, top: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={true} vertical={false} />
                <XAxis
                  type="number"
                  tickFormatter={(value) => formatCurrency(value)}
                  tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                />
                <YAxis
                  type="category"
                  dataKey="tag_value"
                  tick={{ fontSize: 12, fill: 'var(--ink-primary)' }}
                  axisLine={false}
                  tickLine={false}
                  width={120}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className={styles.tooltip}>
                        <p className={styles.tooltipLabel}>{data.tag_value}</p>
                        <div className={styles.tooltipRow}>
                          <span>Cost:</span>
                          <span className={styles.tooltipValue}>{formatCurrency(data.total_cost)}</span>
                        </div>
                        <div className={styles.tooltipRow}>
                          <span>Tokens:</span>
                          <span className={styles.tooltipValue}>{formatCompact(data.total_tokens)}</span>
                        </div>
                        <div className={styles.tooltipRow}>
                          <span>Requests:</span>
                          <span className={styles.tooltipValue}>{formatCompact(data.request_count)}</span>
                        </div>
                        <div className={styles.tooltipRow}>
                          <span>Share:</span>
                          <span className={styles.tooltipValue}>{data.percentage.toFixed(1)}%</span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="total_cost" radius={[0, 4, 4, 0]}>
                  {sortedTeams.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.chartEmpty}>
              <Users size={32} />
              <p>No team cost data available</p>
              <p className={styles.chartEmptyHint}>
                Tag your traces with <code>team</code> to track costs by team
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Table */}
      <div className={styles.tableCard}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Detailed Breakdown</h3>
        </div>
        <div className={styles.tableWrapper}>
          {isLoading ? (
            <div className={styles.tableLoading}>Loading...</div>
          ) : sortedTeams.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Team</th>
                  <th>Total Cost</th>
                  <th>Tokens</th>
                  <th>Requests</th>
                  <th>Percentage</th>
                  <th>Avg Cost/Request</th>
                </tr>
              </thead>
              <tbody>
                {sortedTeams.map((team, index) => (
                  <tr key={team.tag_value}>
                    <td className={styles.rankCell}>#{index + 1}</td>
                    <td className={styles.teamCell}>
                      <span className={styles.teamDot} style={{ backgroundColor: team.color }} />
                      {team.tag_value}
                    </td>
                    <td className={styles.costCell}>{formatCurrency(team.total_cost)}</td>
                    <td>{formatCompact(team.total_tokens)}</td>
                    <td>{formatCompact(team.request_count)}</td>
                    <td className={styles.percentageCell}>
                      <div className={styles.percentageBar}>
                        <div
                          className={styles.percentageBarFill}
                          style={{
                            width: `${team.percentage}%`,
                            backgroundColor: team.color,
                          }}
                        />
                      </div>
                      <span>{team.percentage.toFixed(1)}%</span>
                    </td>
                    <td>
                      {formatCurrency(
                        team.request_count > 0 ? team.total_cost / team.request_count : 0
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className={styles.tableEmpty}>No data available</div>
          )}
        </div>
      </div>
    </div>
  );
}

