'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Zap,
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
  ScatterChart,
  Scatter,
  Cell,
  ZAxis,
} from 'recharts';
import { format } from 'date-fns';
import { Select } from '@/components/core';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';
import { formatCompact } from '@/lib/utils';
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
  return { start_time: start.toISOString(), end_time: now.toISOString() };
}

// Efficiency scoring: lower is better (high input with low output = wasteful)
function getEfficiencyStatus(efficiency: number): { label: string; color: string; variant: string } {
  if (efficiency >= 0.5) return { label: 'Excellent', color: '#059669', variant: 'success' };
  if (efficiency >= 0.2) return { label: 'Good', color: '#84CC16', variant: 'info' };
  if (efficiency >= 0.1) return { label: 'Moderate', color: '#D97706', variant: 'warning' };
  return { label: 'Poor', color: '#DC2626', variant: 'error' };
}

function getWasteLevel(wasteScore: number): { label: string; color: string } {
  if (wasteScore < 10) return { label: 'Low', color: '#059669' };
  if (wasteScore < 50) return { label: 'Moderate', color: '#D97706' };
  return { label: 'High', color: '#DC2626' };
}

export default function TokenEfficiencyPage() {
  const [timeRange, setTimeRange] = useState('30');
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  const { data: efficiencyResponse, isLoading } = useQuery({
    queryKey: ['token-efficiency', dateRange],
    queryFn: () => analyticsApi.getTokenEfficiency(dateRange),
    staleTime: 60_000,
  });

  const efficiencyData = efficiencyResponse?.success ? efficiencyResponse.data : undefined;
  const overallEfficiency = efficiencyData?.overall_efficiency || 0;
  const wastefulCount = efficiencyData?.wasteful_prompts_count || 0;
  const byModel = efficiencyData?.by_model || [];

  // Sort by waste score descending
  const sortedByWaste = useMemo(() => {
    return [...byModel].sort((a, b) => b.waste_score - a.waste_score);
  }, [byModel]);

  // Sort by efficiency ascending (least efficient first)
  const sortedByEfficiency = useMemo(() => {
    return [...byModel].sort((a, b) => a.efficiency_ratio - b.efficiency_ratio);
  }, [byModel]);

  const efficiencyStatus = useMemo(() => getEfficiencyStatus(overallEfficiency), [overallEfficiency]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href="/performance" className={styles.breadcrumb}>
            Performance <ChevronRight size={16} />
          </Link>
          <h1 className={styles.title}>Token Efficiency</h1>
          <p className={styles.subtitle}>Optimize token usage and reduce waste</p>
        </div>
        <div className={styles.headerRight}>
          <Select value={timeRange} onValueChange={setTimeRange} options={timeRangeOptions} />
        </div>
      </div>

      <div className={styles.summaryCards}>
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant={efficiencyStatus.variant}>
            <Zap size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Overall Efficiency</span>
            <span className={styles.cardValue}>
              {isLoading ? '...' : (overallEfficiency * 100).toFixed(1)}%
            </span>
            <div className={styles.cardStatus} style={{ color: efficiencyStatus.color }}>
              {overallEfficiency >= 0.2 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{efficiencyStatus.label}</span>
            </div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant={wastefulCount > 10 ? 'error' : 'info'}>
            <AlertTriangle size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Wasteful Prompts</span>
            <span className={styles.cardValue}>
              {isLoading ? '...' : wastefulCount}
            </span>
            <div className={styles.cardSubtext}>
              Prompts with high input/low output
            </div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="primary">
            <FileText size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Avg Input Tokens</span>
            <span className={styles.cardValue}>
              {isLoading ? '...' : formatCompact(
                byModel.reduce((sum, m) => sum + m.avg_input_tokens, 0) / (byModel.length || 1)
              )}
            </span>
            <div className={styles.cardSubtext}>Per request</div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="success">
            <FileText size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Avg Output Tokens</span>
            <span className={styles.cardValue}>
              {isLoading ? '...' : formatCompact(
                byModel.reduce((sum, m) => sum + m.avg_output_tokens, 0) / (byModel.length || 1)
              )}
            </span>
            <div className={styles.cardSubtext}>Per request</div>
          </div>
        </div>
      </div>

      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Efficiency by Model</h3>
            <span className={styles.chartSubtitle}>Output / Input ratio (higher is better)</span>
          </div>
          <div className={styles.chartBody}>
            {isLoading ? (
              <div className={styles.chartLoading}>Loading...</div>
            ) : sortedByEfficiency.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={sortedByEfficiency.slice(0, 8)} layout="vertical" margin={{ left: 120, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal vertical={false} />
                  <XAxis type="number" tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} />
                  <YAxis type="category" dataKey="model" tick={{ fontSize: 11, fill: 'var(--ink-primary)' }} axisLine={false} tickLine={false} width={120} />
                  <Tooltip content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    const status = getEfficiencyStatus(data.efficiency_ratio);
                    return (
                      <div className={styles.tooltip}>
                        <p className={styles.tooltipLabel}>{data.model}</p>
                        <div className={styles.tooltipRow}><span>Efficiency:</span><span className={styles.tooltipValue}>{(data.efficiency_ratio * 100).toFixed(1)}%</span></div>
                        <div className={styles.tooltipRow}><span>Avg Input:</span><span className={styles.tooltipValue}>{formatCompact(data.avg_input_tokens)}</span></div>
                        <div className={styles.tooltipRow}><span>Avg Output:</span><span className={styles.tooltipValue}>{formatCompact(data.avg_output_tokens)}</span></div>
                        <div className={styles.tooltipRow}><span>Status:</span><span style={{ color: status.color }}>{status.label}</span></div>
                      </div>
                    );
                  }} />
                  <Bar dataKey="efficiency_ratio" radius={[0, 4, 4, 0]}>
                    {sortedByEfficiency.slice(0, 8).map((entry, index) => {
                      const status = getEfficiencyStatus(entry.efficiency_ratio);
                      return <Cell key={`cell-${index}`} fill={status.color} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className={styles.chartEmpty}>No efficiency data available</div>
            )}
          </div>
        </div>

        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Waste Score by Model</h3>
            <span className={styles.chartSubtitle}>Higher score = more wasteful</span>
          </div>
          <div className={styles.chartBody}>
            {isLoading ? (
              <div className={styles.chartLoading}>Loading...</div>
            ) : sortedByWaste.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={sortedByWaste.slice(0, 8)} layout="vertical" margin={{ left: 120, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal vertical={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} />
                  <YAxis type="category" dataKey="model" tick={{ fontSize: 11, fill: 'var(--ink-primary)' }} axisLine={false} tickLine={false} width={120} />
                  <Tooltip content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    const wasteLevel = getWasteLevel(data.waste_score);
                    return (
                      <div className={styles.tooltip}>
                        <p className={styles.tooltipLabel}>{data.model}</p>
                        <div className={styles.tooltipRow}><span>Waste Score:</span><span className={styles.tooltipValue}>{data.waste_score.toFixed(1)}</span></div>
                        <div className={styles.tooltipRow}><span>Level:</span><span style={{ color: wasteLevel.color }}>{wasteLevel.label}</span></div>
                        <div className={styles.tooltipRow}><span>Requests:</span><span className={styles.tooltipValue}>{formatCompact(data.request_count)}</span></div>
                      </div>
                    );
                  }} />
                  <Bar dataKey="waste_score" radius={[0, 4, 4, 0]}>
                    {sortedByWaste.slice(0, 8).map((entry, index) => {
                      const wasteLevel = getWasteLevel(entry.waste_score);
                      return <Cell key={`cell-${index}`} fill={wasteLevel.color} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className={styles.chartEmpty}>No waste data available</div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Detailed Token Analysis</h3>
          <span className={styles.chartSubtitle}>Identify optimization opportunities</span>
        </div>
        <div className={styles.tableWrapper}>
          {isLoading ? (
            <div className={styles.tableLoading}>Loading...</div>
          ) : sortedByWaste.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Avg Input</th>
                  <th>Avg Output</th>
                  <th>Efficiency</th>
                  <th>Waste Score</th>
                  <th>Requests</th>
                  <th>Recommendation</th>
                </tr>
              </thead>
              <tbody>
                {sortedByWaste.map((model) => {
                  const effStatus = getEfficiencyStatus(model.efficiency_ratio);
                  const wasteLevel = getWasteLevel(model.waste_score);
                  let recommendation = 'Optimal';
                  if (model.waste_score > 50) recommendation = 'Reduce context size';
                  else if (model.efficiency_ratio < 0.1) recommendation = 'Shorten prompts';
                  else if (model.avg_input_tokens > 5000) recommendation = 'Consider chunking';

                  return (
                    <tr key={model.model}>
                      <td className={styles.modelCell}>{model.model}</td>
                      <td>{formatCompact(model.avg_input_tokens)}</td>
                      <td>{formatCompact(model.avg_output_tokens)}</td>
                      <td>
                        <span style={{ color: effStatus.color, fontWeight: 500 }}>
                          {(model.efficiency_ratio * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td>
                        <span style={{ color: wasteLevel.color, fontWeight: 500 }}>
                          {model.waste_score.toFixed(1)}
                        </span>
                      </td>
                      <td>{formatCompact(model.request_count)}</td>
                      <td className={styles.recommendationCell}>{recommendation}</td>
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
        <h4>💡 How to Improve Token Efficiency</h4>
        <ul>
          <li><strong>Reduce context:</strong> Only include relevant information in prompts</li>
          <li><strong>Use system messages:</strong> Move static instructions out of user messages</li>
          <li><strong>Implement caching:</strong> Cache repeated prompts to reduce tokens</li>
          <li><strong>Optimize examples:</strong> Use fewer, more effective few-shot examples</li>
          <li><strong>Shorter outputs:</strong> Specify output length constraints</li>
        </ul>
      </div>
    </div>
  );
}

