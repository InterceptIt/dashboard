'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  RefreshCw,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Select } from '@/components/core';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';
import { formatCompact } from '@/lib/utils';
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

const PROVIDER_COLORS: Record<string, string> = {
  openai: '#10A37F',
  anthropic: '#D4A574',
  google: '#4285F4',
  azure: '#0078D4',
  default: '#6B7280',
};

function getProviderColor(provider: string): string {
  return PROVIDER_COLORS[provider.toLowerCase()] || PROVIDER_COLORS.default;
}

function getQuotaStatus(percentageUsed: number): { label: string; color: string; variant: string } {
  if (percentageUsed >= 90) return { label: 'Critical', color: '#DC2626', variant: 'error' };
  if (percentageUsed >= 75) return { label: 'Warning', color: '#D97706', variant: 'warning' };
  if (percentageUsed >= 50) return { label: 'Moderate', color: '#84CC16', variant: 'info' };
  return { label: 'Healthy', color: '#059669', variant: 'success' };
}

export default function RateLimitsPage() {
  const [timeRange, setTimeRange] = useState('7');
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  const { data: quotaResponse, isLoading: quotaLoading } = useQuery({
    queryKey: ['quota-usage', dateRange],
    queryFn: () => analyticsApi.getQuotaUsage(dateRange),
    staleTime: 10_000,
    refetchInterval: 10_000,
  });

  const { data: incidentResponse, isLoading: incidentsLoading } = useQuery({
    queryKey: ['rate-limit-incidents', dateRange],
    queryFn: () => analyticsApi.getRateLimitIncidents(dateRange),
    staleTime: 30_000,
  });

  const quotaData = quotaResponse?.success ? quotaResponse.data : undefined;
  const incidentData = incidentResponse?.success ? incidentResponse.data : undefined;

  const quotas = quotaData?.quotas || [];
  const criticalCount = quotaData?.critical_count || 0;
  const warningCount = quotaData?.warning_count || 0;
  const incidents = incidentData?.incidents || [];
  const totalIncidents = incidentData?.total_incidents || 0;
  const retrySuccessRate = incidentData?.retry_success_rate || 0;

  // Group quotas by provider
  const quotasByProvider = useMemo(() => {
    const grouped: Record<string, typeof quotas> = {};
    quotas.forEach(quota => {
      if (!grouped[quota.provider]) grouped[quota.provider] = [];
      grouped[quota.provider].push(quota);
    });
    return grouped;
  }, [quotas]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Rate Limits & Quota</h1>
          <p className={styles.subtitle}>Monitor API usage and prevent rate limit errors</p>
        </div>
        <div className={styles.headerRight}>
          <Select value={timeRange} onValueChange={setTimeRange} options={timeRangeOptions} />
        </div>
      </div>

      <div className={styles.summaryCards}>
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant={criticalCount > 0 ? 'error' : 'success'}>
            <Activity size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Critical Quotas</span>
            <span className={styles.cardValue}>
              {quotaLoading ? '...' : criticalCount}
            </span>
            <div className={styles.cardSubtext}>
              {criticalCount > 0 ? 'At &gt;90% usage' : 'All healthy'}
            </div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant={warningCount > 0 ? 'warning' : 'info'}>
            <AlertTriangle size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Warning Quotas</span>
            <span className={styles.cardValue}>
              {quotaLoading ? '...' : warningCount}
            </span>
            <div className={styles.cardSubtext}>
              {warningCount > 0 ? 'At 75-90% usage' : 'All good'}
            </div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant={totalIncidents > 0 ? 'error' : 'success'}>
            <RefreshCw size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Total Incidents</span>
            <span className={styles.cardValue}>
              {incidentsLoading ? '...' : totalIncidents}
            </span>
            <div className={styles.cardSubtext}>
              Rate limit errors (429)
            </div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="info">
            <CheckCircle size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Retry Success</span>
            <span className={styles.cardValue}>
              {incidentsLoading ? '...' : `${(retrySuccessRate * 100).toFixed(1)}%`}
            </span>
            <div className={styles.cardSubtext}>
              Successful retries
            </div>
          </div>
        </div>
      </div>

      <div className={styles.quotaSection}>
        <h2 className={styles.sectionTitle}>Quota Usage by Provider</h2>
        {quotaLoading ? (
          <div className={styles.sectionLoading}>Loading quota data...</div>
        ) : Object.keys(quotasByProvider).length > 0 ? (
          Object.entries(quotasByProvider).map(([provider, providerQuotas]) => (
            <div key={provider} className={styles.providerSection}>
              <div className={styles.providerHeader}>
                <div className={styles.providerName}>
                  <span 
                    className={styles.providerDot} 
                    style={{ backgroundColor: getProviderColor(provider) }}
                  />
                  {provider}
                </div>
                <span className={styles.providerQuotaCount}>
                  {providerQuotas.length} {providerQuotas.length === 1 ? 'quota' : 'quotas'}
                </span>
              </div>
              <div className={styles.quotaList}>
                {providerQuotas.map((quota) => {
                  const status = getQuotaStatus(quota.percentage_used);
                  return (
                    <div key={`${quota.provider}-${quota.quota_type}`} className={styles.quotaItem}>
                      <div className={styles.quotaInfo}>
                        <div className={styles.quotaLabel}>
                          {quota.model ? `${quota.model} - ` : ''}{quota.quota_type.toUpperCase()}
                        </div>
                        <div className={styles.quotaUsage}>
                          <span>{formatCompact(quota.usage)}</span> / <span>{formatCompact(quota.limit)}</span>
                          <span className={styles.quotaRemaining}>
                            ({formatCompact(quota.limit - quota.usage)} remaining)
                          </span>
                        </div>
                      </div>
                      <div className={styles.quotaProgress}>
                        <div className={styles.quotaProgressBar}>
                          <div
                            className={styles.quotaProgressFill}
                            style={{
                              width: `${Math.min(quota.percentage_used, 100)}%`,
                              backgroundColor: status.color,
                            }}
                          />
                        </div>
                        <div className={styles.quotaStats}>
                          <span
                            className={styles.quotaPercentage}
                            style={{ color: status.color }}
                          >
                            {quota.percentage_used.toFixed(1)}%
                          </span>
                          {quota.time_to_exhaust_hours !== undefined && quota.time_to_exhaust_hours < 72 && (
                            <span className={styles.quotaTimeToExhaust}>
                              <Clock size={12} />
                              {quota.time_to_exhaust_hours.toFixed(1)}h to exhaust
                            </span>
                          )}
                        </div>
                      </div>
                      <div className={styles.quotaStatus} data-variant={status.variant}>
                        {status.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <div className={styles.sectionEmpty}>No quota data available</div>
        )}
      </div>

      <div className={styles.tableCard}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Rate Limit Incidents</h3>
          <span className={styles.chartSubtitle}>429 errors and retry attempts</span>
        </div>
        <div className={styles.tableWrapper}>
          {incidentsLoading ? (
            <div className={styles.tableLoading}>Loading...</div>
          ) : incidents.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Provider</th>
                  <th>Model</th>
                  <th>Quota Type</th>
                  <th>Retry Count</th>
                  <th>Status</th>
                  <th>Resolved</th>
                </tr>
              </thead>
              <tbody>
                {incidents.slice(0, 50).map((incident) => (
                  <tr key={incident.incident_id}>
                    <td>{format(parseISO(incident.timestamp), 'MMM d, HH:mm:ss')}</td>
                    <td>
                      <span className={styles.providerBadge} style={{ backgroundColor: getProviderColor(incident.provider) }}>
                        {incident.provider}
                      </span>
                    </td>
                    <td className={styles.modelCell}>{incident.model}</td>
                    <td>{incident.quota_type.toUpperCase()}</td>
                    <td>{incident.retry_count}</td>
                    <td>
                      {incident.retry_success ? (
                        <span style={{ color: '#059669' }}>
                          <CheckCircle size={14} style={{ display: 'inline', marginRight: 4 }} />
                          Success
                        </span>
                      ) : (
                        <span style={{ color: '#DC2626' }}>
                          <AlertTriangle size={14} style={{ display: 'inline', marginRight: 4 }} />
                          Failed
                        </span>
                      )}
                    </td>
                    <td>
                      {incident.resolved_at ? format(parseISO(incident.resolved_at), 'HH:mm:ss') : 'Pending'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className={styles.tableEmpty}>No incidents recorded ✓</div>
          )}
        </div>
      </div>

      <div className={styles.infoCard}>
        <h4>💡 Rate Limit Best Practices</h4>
        <ul>
          <li><strong>Monitor Proactively:</strong> Set alerts at 75% quota usage to prevent hitting limits</li>
          <li><strong>Implement Backoff:</strong> Use exponential backoff with jitter for retries</li>
          <li><strong>Request Increases:</strong> Contact providers to increase quotas before hitting limits</li>
          <li><strong>Load Balance:</strong> Distribute requests across multiple API keys if available</li>
          <li><strong>Cache Aggressively:</strong> Reduce API calls with prompt and embedding caching</li>
        </ul>
      </div>
    </div>
  );
}

