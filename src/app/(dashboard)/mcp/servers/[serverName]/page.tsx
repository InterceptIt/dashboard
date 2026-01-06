'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Hexagon,
  Settings,
  FileText,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { Button, Badge, Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/core';
import { MetricCard } from '@/components/data-display';
import {
  useMCPServers,
  useMCPServerTools,
  useMCPServerResources,
  useMCPServerPrompts,
} from '@/lib/hooks/use-mcp';
import {
  formatCompact,
  formatCurrency,
  formatPercentage,
  formatDuration,
  formatBytes,
  formatRelativeTime,
} from '@/lib/utils';
import styles from './page.module.css';

export default function ServerDetailPage() {
  const params = useParams();
  const serverName = decodeURIComponent(params.serverName as string);

  const { data: serversData, isLoading: serverLoading, refetch } = useMCPServers();
  const { data: toolsData, isLoading: toolsLoading } = useMCPServerTools(serverName);
  const { data: resourcesData, isLoading: resourcesLoading } = useMCPServerResources(serverName);
  const { data: promptsData, isLoading: promptsLoading } = useMCPServerPrompts(serverName);

  // Find the specific server
  const server = serversData?.servers?.find((s) => s.server_name === serverName);
  const tools = toolsData?.tools ?? [];
  const resources = resourcesData?.resources ?? [];
  const prompts = promptsData?.prompts ?? [];

  if (serverLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Loading server details...</div>
      </div>
    );
  }

  if (!server) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>
          <Hexagon size={48} />
          <h2>Server not found</h2>
          <p>The server "{serverName}" could not be found.</p>
          <Link href="/mcp/servers">
            <Button variant="secondary">Back to Servers</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <Link href="/mcp/servers" className={styles.backLink}>
          <ArrowLeft size={16} />
          <span>MCP Servers</span>
        </Link>
      </div>

      {/* Server Header */}
      <div className={styles.header}>
        <div className={styles.serverInfo}>
          <div className={styles.serverTitle}>
            <span className={styles.serverIcon}>
              <Hexagon size={20} />
            </span>
            <h1 className={styles.title}>{server.server_name}</h1>
          </div>
          <div className={styles.serverMeta}>
            {server.version && (
              <Badge variant="outline">v{server.version}</Badge>
            )}
            {server.transport && (
              <Badge variant="info">{server.transport.toUpperCase()}</Badge>
            )}
            <span className={styles.lastSeen}>
              Last seen: {formatRelativeTime(server.last_seen)}
            </span>
          </div>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="secondary"
            icon={<RefreshCw size={14} />}
            onClick={() => refetch()}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className={styles.metricsGrid}>
        <MetricCard
          title="Operations"
          value={formatCompact(server.operation_count)}
          icon={<Settings size={16} />}
        />
        <MetricCard
          title="Success Rate"
          value={formatPercentage(server.success_rate * 100)}
          variant={server.success_rate < 0.95 ? 'warning' : 'success'}
        />
        <MetricCard
          title="Avg Latency"
          value={formatDuration(server.avg_latency_ms)}
        />
        <MetricCard
          title="Total Cost"
          value={formatCurrency(server.total_cost)}
          variant="warning"
        />
      </div>

      {/* Tabs */}
      <div className={styles.tabsCard}>
        <Tabs defaultValue="tools" className={styles.tabs}>
          <TabsList>
            <TabsTrigger value="tools">
              <Settings size={14} />
              Tools ({tools.length})
            </TabsTrigger>
            <TabsTrigger value="resources">
              <FileText size={14} />
              Resources ({resources.length})
            </TabsTrigger>
            <TabsTrigger value="prompts">
              <MessageSquare size={14} />
              Prompts ({prompts.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tools" className={styles.tabContent}>
            {toolsLoading ? (
              <div className={styles.loading}>Loading tools...</div>
            ) : tools.length > 0 ? (
              <div className={styles.itemList}>
                {tools.map((tool) => (
                  <Link
                    key={tool.tool_name}
                    href={`/mcp/tools/${encodeURIComponent(tool.tool_name)}?server=${encodeURIComponent(serverName)}`}
                    className={styles.itemCard}
                  >
                    <div className={styles.itemHeader}>
                      <span className={styles.toolIcon}>
                        <Settings size={16} />
                      </span>
                      <span className={styles.itemName}>{tool.tool_name}</span>
                    </div>
                    <div className={styles.itemStats}>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatCompact(tool.invocation_count)}
                        </span>
                        <span className={styles.itemStatLabel}>Calls</span>
                      </div>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatPercentage(tool.success_rate * 100)}
                        </span>
                        <span className={styles.itemStatLabel}>Success</span>
                      </div>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatDuration(tool.avg_latency_ms)}
                        </span>
                        <span className={styles.itemStatLabel}>Latency</span>
                      </div>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatCurrency(tool.total_cost)}
                        </span>
                        <span className={styles.itemStatLabel}>Cost</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <Settings size={24} />
                <p>No tools found for this server</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="resources" className={styles.tabContent}>
            {resourcesLoading ? (
              <div className={styles.loading}>Loading resources...</div>
            ) : resources.length > 0 ? (
              <div className={styles.itemList}>
                {resources.map((resource) => (
                  <div key={resource.resource_uri} className={styles.itemCard}>
                    <div className={styles.itemHeader}>
                      <span className={styles.resourceIcon}>
                        <FileText size={16} />
                      </span>
                      <span className={styles.itemName}>{resource.resource_uri}</span>
                    </div>
                    <div className={styles.itemStats}>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatCompact(resource.access_count)}
                        </span>
                        <span className={styles.itemStatLabel}>Accesses</span>
                      </div>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatPercentage(resource.cache_hit_rate * 100)}
                        </span>
                        <span className={styles.itemStatLabel}>Cache Hit</span>
                      </div>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatBytes(resource.total_bytes)}
                        </span>
                        <span className={styles.itemStatLabel}>Total Size</span>
                      </div>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatDuration(resource.avg_latency_ms)}
                        </span>
                        <span className={styles.itemStatLabel}>Latency</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <FileText size={24} />
                <p>No resources found for this server</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="prompts" className={styles.tabContent}>
            {promptsLoading ? (
              <div className={styles.loading}>Loading prompts...</div>
            ) : prompts.length > 0 ? (
              <div className={styles.itemList}>
                {prompts.map((prompt) => (
                  <div key={prompt.prompt_name} className={styles.itemCard}>
                    <div className={styles.itemHeader}>
                      <span className={styles.promptIcon}>
                        <MessageSquare size={16} />
                      </span>
                      <span className={styles.itemName}>{prompt.prompt_name}</span>
                    </div>
                    <div className={styles.itemStats}>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatCompact(prompt.usage_count)}
                        </span>
                        <span className={styles.itemStatLabel}>Uses</span>
                      </div>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatPercentage(prompt.success_rate * 100)}
                        </span>
                        <span className={styles.itemStatLabel}>Success</span>
                      </div>
                      <div className={styles.itemStat}>
                        <span className={styles.itemStatValue}>
                          {formatDuration(prompt.avg_latency_ms)}
                        </span>
                        <span className={styles.itemStatLabel}>Latency</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <MessageSquare size={24} />
                <p>No prompts found for this server</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
