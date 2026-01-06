'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { 
  Building, 
  DollarSign, 
  Download,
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
import { format } from 'date-fns';
import { Select, Button } from '@/components/core';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';
import { formatCurrency, formatCompact } from '@/lib/utils';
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
  return { start_time: start.toISOString(), end_time: now.toISOString() };
}

const CUSTOMER_COLORS = ['#0D7377', '#7C3AED', '#DB2777', '#EA580C', '#059669', '#6B7280', '#4285F4', '#D4A574'];

export default function CostByCustomerPage() {
  const [timeRange, setTimeRange] = useState('30');
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  const { data: customerCostsResponse, isLoading } = useQuery({
    queryKey: ['cost-by-customer', dateRange],
    queryFn: () => analyticsApi.getCostsByTag('customer', dateRange),
    staleTime: 30_000,
  });

  const customerCosts = customerCostsResponse?.success ? customerCostsResponse.data : undefined;

  const totalCost = useMemo(() => customerCosts?.reduce((sum, c) => sum + c.total_cost, 0) || 0, [customerCosts]);

  const sortedCustomers = useMemo(() => {
    if (!customerCosts) return [];
    return [...customerCosts]
      .sort((a, b) => b.total_cost - a.total_cost)
      .map((customer, index) => ({
        ...customer,
        color: CUSTOMER_COLORS[index % CUSTOMER_COLORS.length],
      }));
  }, [customerCosts]);

  const exportToCSV = () => {
    if (!customerCosts || customerCosts.length === 0) return;
    const headers = ['Customer', 'Total Cost', 'Tokens', 'Requests', 'Percentage'];
    const rows = customerCosts.map(c => [
      c.tag_value, c.total_cost.toFixed(2), c.total_tokens.toString(), 
      c.request_count.toString(), `${c.percentage.toFixed(1)}%`,
    ]);
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cost-by-customer-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href="/cost" className={styles.breadcrumb}>
            Cost <ChevronRight size={16} />
          </Link>
          <h1 className={styles.title}>Cost by Customer</h1>
          <p className={styles.subtitle}>Track spending per customer for billing</p>
        </div>
        <div className={styles.headerRight}>
          <Select value={timeRange} onValueChange={setTimeRange} options={timeRangeOptions} />
          <Button variant="secondary" onClick={exportToCSV} disabled={!customerCosts || customerCosts.length === 0}>
            <Download size={16} />
            Export CSV
          </Button>
        </div>
      </div>

      <div className={styles.summaryCards}>
        {sortedCustomers.slice(0, 3).map((customer, index) => (
          <div key={customer.tag_value} className={styles.summaryCard}>
            <div className={styles.cardIcon} data-variant={index === 0 ? 'primary' : 'info'}>
              <Building size={20} />
            </div>
            <div className={styles.cardContent}>
              <span className={styles.cardLabel}>{customer.tag_value}</span>
              <span className={styles.cardValue}>{formatCurrency(customer.total_cost)}</span>
              <div className={styles.cardTrend}>
                <span>{customer.percentage.toFixed(1)}% of total</span>
              </div>
            </div>
          </div>
        ))}
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="success">
            <DollarSign size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Total Revenue</span>
            <span className={styles.cardValue}>{formatCurrency(totalCost)}</span>
            <div className={styles.cardTrend}>
              <span>{sortedCustomers.length} customers</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.chartCard}>
        <div className={styles.chartHeader}>
          <h3 className={styles.chartTitle}>Cost by Customer</h3>
          <span className={styles.chartSubtitle}>Customer usage & billing</span>
        </div>
        <div className={styles.chartBody}>
          {isLoading ? (
            <div className={styles.chartLoading}>Loading chart data...</div>
          ) : sortedCustomers.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={sortedCustomers} layout="vertical" margin={{ left: 150, right: 20, top: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal vertical={false} />
                <XAxis type="number" tickFormatter={(v) => formatCurrency(v)} tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} />
                <YAxis type="category" dataKey="tag_value" tick={{ fontSize: 12, fill: 'var(--ink-primary)' }} axisLine={false} tickLine={false} width={150} />
                <Tooltip content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const data = payload[0].payload;
                  return (
                    <div className={styles.tooltip}>
                      <p className={styles.tooltipLabel}>{data.tag_value}</p>
                      <div className={styles.tooltipRow}><span>Cost:</span><span className={styles.tooltipValue}>{formatCurrency(data.total_cost)}</span></div>
                      <div className={styles.tooltipRow}><span>Tokens:</span><span className={styles.tooltipValue}>{formatCompact(data.total_tokens)}</span></div>
                      <div className={styles.tooltipRow}><span>Requests:</span><span className={styles.tooltipValue}>{formatCompact(data.request_count)}</span></div>
                      <div className={styles.tooltipRow}><span>Share:</span><span className={styles.tooltipValue}>{data.percentage.toFixed(1)}%</span></div>
                    </div>
                  );
                }} />
                <Bar dataKey="total_cost" radius={[0, 4, 4, 0]}>
                  {sortedCustomers.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.chartEmpty}>
              <Building size={32} />
              <p>No customer cost data available</p>
              <p className={styles.chartEmptyHint}>Tag your traces with <code>customer</code> to track costs by customer</p>
            </div>
          )}
        </div>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Customer Billing Breakdown</h3>
        </div>
        <div className={styles.tableWrapper}>
          {isLoading ? (
            <div className={styles.tableLoading}>Loading...</div>
          ) : sortedCustomers.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Customer</th>
                  <th>Total Cost</th>
                  <th>Tokens</th>
                  <th>Requests</th>
                  <th>Percentage</th>
                  <th>Avg Cost/Request</th>
                </tr>
              </thead>
              <tbody>
                {sortedCustomers.map((customer, index) => (
                  <tr key={customer.tag_value}>
                    <td className={styles.rankCell}>#{index + 1}</td>
                    <td className={styles.teamCell}>
                      <span className={styles.teamDot} style={{ backgroundColor: customer.color }} />
                      {customer.tag_value}
                    </td>
                    <td className={styles.costCell}>{formatCurrency(customer.total_cost)}</td>
                    <td>{formatCompact(customer.total_tokens)}</td>
                    <td>{formatCompact(customer.request_count)}</td>
                    <td className={styles.percentageCell}>
                      <div className={styles.percentageBar}>
                        <div className={styles.percentageBarFill} style={{ width: `${customer.percentage}%`, backgroundColor: customer.color }} />
                      </div>
                      <span>{customer.percentage.toFixed(1)}%</span>
                    </td>
                    <td>{formatCurrency(customer.request_count > 0 ? customer.total_cost / customer.request_count : 0)}</td>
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

