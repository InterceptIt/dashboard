'use client';

import React from 'react';
import Link from 'next/link';
import { Search, RefreshCw, Hexagon, ChevronRight } from 'lucide-react';
import { Input, Button, Badge } from '@/components/core';
import { useMCPServers } from '@/lib/hooks/use-mcp';
import {
  formatCompact,
  formatCurrency,
  formatPercentage,
  formatDuration,
  formatRelativeTime,
} from '@/lib/utils';
import styles from './page.module.css';

export default function MCPServersPage() {
  const [search, setSearch] = React.useState('');
  const { data, isLoading, refetch, isFetching } = useMCPServers();

  const servers = data?.servers ?? [];

  // Filter servers by search
  const filteredServers = servers.filter((server) =>
    server.server_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>MCP Servers</h1>
          <p className={styles.subtitle}>
            Monitor all Model Context Protocol servers and their status
          </p>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="secondary"
            icon={<RefreshCw size={14} />}
            onClick={() => refetch()}
            loading={isFetching}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className={styles.searchBar}>
        <Input
          placeholder="Search servers..."
          icon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={styles.searchMeta}>
          {servers.length > 0 && (
            <span className={styles.resultCount}>
              Showing {filteredServers.length} of {servers.length} servers
            </span>
          )}
        </div>
      </div>

      {/* Server List */}
      <div className={styles.serverGrid}>
        {isLoading ? (
          <div className={styles.loading}>Loading servers...</div>
        ) : filteredServers.length > 0 ? (
          filteredServers.map((server) => (
            <Link
              key={server.server_name}
              href={`/mcp/servers/${encodeURIComponent(server.server_name)}`}
              className={styles.serverCard}
            >
              <div className={styles.serverHeader}>
                <div className={styles.serverTitle}>
                  <span className={styles.serverIcon}>
                    <Hexagon size={18} />
                  </span>
                  <span className={styles.serverName}>{server.server_name}</span>
                </div>
                <ChevronRight size={16} className={styles.chevron} />
              </div>

              <div className={styles.serverMeta}>
                {server.version && (
                  <Badge variant="outline" size="sm">
                    v{server.version}
                  </Badge>
                )}
                {server.transport && (
                  <Badge
                    variant="info"
                    size="sm"
                    className={styles.transportBadge}
                  >
                    {server.transport}
                  </Badge>
                )}
              </div>

              <div className={styles.serverStats}>
                <div className={styles.stat}>
                  <span className={styles.statValue}>
                    {formatCompact(server.operation_count)}
                  </span>
                  <span className={styles.statLabel}>Operations</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statValue}>
                    {formatPercentage(server.success_rate * 100)}
                  </span>
                  <span className={styles.statLabel}>Success</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statValue}>
                    {formatDuration(server.avg_latency_ms)}
                  </span>
                  <span className={styles.statLabel}>Latency</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statValue}>
                    {formatCurrency(server.total_cost)}
                  </span>
                  <span className={styles.statLabel}>Cost</span>
                </div>
              </div>

              <div className={styles.serverFooter}>
                <span className={styles.lastSeen}>
                  Last seen: {formatRelativeTime(server.last_seen)}
                </span>
              </div>
            </Link>
          ))
        ) : (
          <div className={styles.emptyState}>
            <Hexagon size={32} />
            <p>No MCP servers found</p>
            {search && (
              <Button variant="ghost" size="sm" onClick={() => setSearch('')}>
                Clear search
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
