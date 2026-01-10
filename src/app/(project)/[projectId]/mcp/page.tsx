'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Hexagon,
  Settings,
  FileText,
  MessageSquare,
  ChevronRight,
  AlertTriangle,
  RefreshCw,
  Activity,
  Clock,
  DollarSign,
} from 'lucide-react';
import { MetricCard } from '@/components/data-display';
import { Button, Badge } from '@/components/core';
import { useMCPOverview, useMCPServers, useMCPTools, useMCPErrors } from '@/lib/hooks/use-mcp';
import {
  formatCompact,
  formatCurrency,
  formatPercentage,
  formatDuration,
} from '@/lib/utils';
import styles from './page.module.css';

export default function ProjectMCPOverviewPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  
  const mcpParams = { project_id: projectId };
  
  const { data: overview, isLoading: overviewLoading, refetch } = useMCPOverview(mcpParams);
  const { data: serversData, isLoading: serversLoading } = useMCPServers(mcpParams);
  const { data: toolsData, isLoading: toolsLoading } = useMCPTools({ ...mcpParams, limit: 5 });
  const { data: errorsData, isLoading: errorsLoading } = useMCPErrors(mcpParams);

  const servers = serversData?.servers ?? [];
  const tools = toolsData?.tools ?? [];
  const errors = errorsData?.errors ?? [];

  // Calculate top errors by count
  const topErrors = errors.slice(0, 5);

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>MCP Overview</h1>
          <p className={styles.subtitle}>
            Monitor your Model Context Protocol servers, tools, and resources
          </p>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="secondary"
            icon={<RefreshCw size={14} />}
            onClick={() => refetch()}
            loading={overviewLoading}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className={styles.metricsGrid}>
        <MetricCard
          title="Servers"
          value={
            overview
              ? `${overview.summary.active_servers} / ${overview.summary.total_servers}`
              : '-'
          }
          icon={<Hexagon size={16} />}
          loading={overviewLoading}
        />
        <MetricCard
          title="Operations"
          value={overview ? formatCompact(overview.operations.total) : '-'}
          icon={<Activity size={16} />}
          loading={overviewLoading}
        />
        <MetricCard
          title="Success Rate"
          value={
            overview ? formatPercentage(overview.health.overall_success_rate * 100) : '-'
          }
          variant={
            overview && overview.health.overall_success_rate < 0.95 ? 'warning' : 'success'
          }
          loading={overviewLoading}
        />
        <MetricCard
          title="Avg Latency"
          value={overview ? formatDuration(overview.health.avg_latency_ms) : '-'}
          icon={<Clock size={16} />}
          loading={overviewLoading}
        />
        <MetricCard
          title="Total Cost"
          value={overview ? formatCurrency(overview.costs.total) : '-'}
          icon={<DollarSign size={16} />}
          loading={overviewLoading}
        />
        <MetricCard
          title="Errors"
          value={overview ? formatCompact(overview.health.total_errors) : '-'}
          icon={<AlertTriangle size={16} />}
          variant={overview && overview.health.total_errors > 0 ? 'error' : 'default'}
          loading={overviewLoading}
        />
      </div>

      {/* Operations by Type */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Operations by Type</h3>
        </div>
        <div className={styles.cardContent}>
          {overviewLoading ? (
            <div className={styles.loading}>Loading operations...</div>
          ) : overview ? (
            <div className={styles.operationBars}>
              <OperationBar
                label="Tools"
                icon={<Settings size={14} />}
                count={overview.operations.by_type.mcp_tool}
                total={overview.operations.total}
                color="var(--mcp-tool, #8b5cf6)"
              />
              <OperationBar
                label="Resources"
                icon={<FileText size={14} />}
                count={overview.operations.by_type.mcp_resource}
                total={overview.operations.total}
                color="var(--mcp-resource, #06b6d4)"
              />
              <OperationBar
                label="Prompts"
                icon={<MessageSquare size={14} />}
                count={overview.operations.by_type.mcp_prompt}
                total={overview.operations.total}
                color="var(--mcp-prompt, #f59e0b)"
              />
            </div>
          ) : (
            <div className={styles.emptyState}>
              <Activity size={24} />
              <p>No operations data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Two Column Layout */}
      <div className={styles.columns}>
        {/* Top Servers */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Top MCP Servers</h3>
            <Link href={`/${projectId}/mcp/servers`}>
              <Button
                variant="ghost"
                size="sm"
                icon={<ChevronRight size={14} />}
                iconPosition="right"
              >
                View All
              </Button>
            </Link>
          </div>
          <div className={styles.cardContent}>
            {serversLoading ? (
              <div className={styles.loading}>Loading servers...</div>
            ) : servers.length > 0 ? (
              <div className={styles.serverList}>
                {servers.slice(0, 5).map((server) => (
                  <Link
                    key={server.server_name}
                    href={`/${projectId}/mcp/servers/${encodeURIComponent(server.server_name)}`}
                    className={styles.serverItem}
                  >
                    <div className={styles.serverInfo}>
                      <span className={styles.serverIcon}>
                        <Hexagon size={16} />
                      </span>
                      <span className={styles.serverName}>{server.server_name}</span>
                      {server.version && (
                        <Badge variant="outline" size="sm">
                          v{server.version}
                        </Badge>
                      )}
                    </div>
                    <div className={styles.serverStats}>
                      <span>{formatCompact(server.operation_count)} ops</span>
                      <span className={styles.dot}>·</span>
                      <span>{formatPercentage(server.success_rate * 100)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <Hexagon size={32} />
                <p>No MCP servers found</p>
              </div>
            )}
          </div>
        </div>

        {/* Top Tools */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Top Tools</h3>
            <Link href={`/${projectId}/mcp/tools`}>
              <Button
                variant="ghost"
                size="sm"
                icon={<ChevronRight size={14} />}
                iconPosition="right"
              >
                View All
              </Button>
            </Link>
          </div>
          <div className={styles.cardContent}>
            {toolsLoading ? (
              <div className={styles.loading}>Loading tools...</div>
            ) : tools.length > 0 ? (
              <div className={styles.toolList}>
                {tools.map((tool) => (
                  <Link
                    key={`${tool.server_name}-${tool.tool_name}`}
                    href={`/${projectId}/mcp/tools/${encodeURIComponent(tool.tool_name)}`}
                    className={styles.toolItem}
                  >
                    <div className={styles.toolInfo}>
                      <span className={styles.toolIcon}>
                        <Settings size={16} />
                      </span>
                      <span className={styles.toolName}>{tool.tool_name}</span>
                    </div>
                    <div className={styles.toolStats}>
                      <span>{formatCompact(tool.invocation_count)} calls</span>
                      <span className={styles.dot}>·</span>
                      <span>{formatPercentage(tool.success_rate * 100)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <Settings size={32} />
                <p>No tools found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Errors */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Recent Errors</h3>
          <Link href={`/${projectId}/mcp/errors`}>
            <Button
              variant="ghost"
              size="sm"
              icon={<ChevronRight size={14} />}
              iconPosition="right"
            >
              View All
            </Button>
          </Link>
        </div>
        <div className={styles.cardContent}>
          {errorsLoading ? (
            <div className={styles.loading}>Loading errors...</div>
          ) : topErrors.length > 0 ? (
            <div className={styles.errorList}>
              {topErrors.map((error, index) => (
                <div key={index} className={styles.errorItem}>
                  <div className={styles.errorInfo}>
                    <AlertTriangle size={16} className={styles.errorIcon} />
                    <span className={styles.errorCode}>{error.error_code}</span>
                    <span className={styles.errorServer}>{error.server_name}</span>
                    {error.tool_name && (
                      <Badge variant="outline" size="sm">
                        {error.tool_name}
                      </Badge>
                    )}
                  </div>
                  <div className={styles.errorCount}>
                    <Badge variant="error" size="sm">
                      {error.count}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <AlertTriangle size={32} />
              <p>No errors found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Operation Bar Component
function OperationBar({
  label,
  icon,
  count,
  total,
  color,
}: {
  label: string;
  icon: React.ReactNode;
  count: number;
  total: number;
  color: string;
}) {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <div className={styles.operationBar}>
      <div className={styles.operationInfo}>
        <span className={styles.operationIcon} style={{ color }}>
          {icon}
        </span>
        <span className={styles.operationLabel}>{label}</span>
        <span className={styles.operationCount}>{formatCompact(count)}</span>
        <span className={styles.operationPercentage}>
          {formatPercentage(percentage)}
        </span>
      </div>
      <div className={styles.barTrack}>
        <div
          className={styles.barFill}
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}