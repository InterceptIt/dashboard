'use client';

import React from 'react';
import Link from 'next/link';
import { Search, RefreshCw, FileText } from 'lucide-react';
import { Input, Button, Badge } from '@/components/core';
import { useMCPResources } from '@/lib/hooks/use-mcp';
import {
  formatCompact,
  formatPercentage,
  formatDuration,
  formatBytes,
} from '@/lib/utils';
import styles from './page.module.css';

export default function MCPResourcesPage() {
  const [search, setSearch] = React.useState('');
  const { data, isLoading, refetch, isFetching } = useMCPResources({ limit: 100 });

  const resources = data?.resources ?? [];

  // Filter resources by search
  const filteredResources = resources.filter(
    (resource) =>
      resource.resource_uri.toLowerCase().includes(search.toLowerCase()) ||
      resource.server_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>MCP Resources</h1>
          <p className={styles.subtitle}>
            Analytics for MCP resource access patterns and cache efficiency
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
          placeholder="Search resources or servers..."
          icon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={styles.searchMeta}>
          {resources.length > 0 && (
            <span className={styles.resultCount}>
              Showing {filteredResources.length} of {resources.length} resources
            </span>
          )}
        </div>
      </div>

      {/* Resources Table */}
      <div className={styles.tableContainer}>
        {isLoading ? (
          <div className={styles.loading}>Loading resources...</div>
        ) : filteredResources.length > 0 ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Resource URI</th>
                <th>Server</th>
                <th>Accesses</th>
                <th>Cache Hit Rate</th>
                <th>Total Size</th>
                <th>Avg Latency</th>
              </tr>
            </thead>
            <tbody>
              {filteredResources.map((resource) => (
                <tr key={`${resource.server_name}-${resource.resource_uri}`}>
                  <td>
                    <div className={styles.resourceCell}>
                      <span className={styles.resourceIcon}>
                        <FileText size={16} />
                      </span>
                      <span className={styles.resourceUri}>
                        {resource.resource_uri}
                      </span>
                    </div>
                  </td>
                  <td>
                    <Link
                      href={`/mcp/servers/${encodeURIComponent(resource.server_name)}`}
                      className={styles.serverLink}
                    >
                      {resource.server_name}
                    </Link>
                  </td>
                  <td>{formatCompact(resource.access_count)}</td>
                  <td>
                    <Badge
                      variant={resource.cache_hit_rate >= 0.5 ? 'success' : 'warning'}
                      size="sm"
                    >
                      {formatPercentage(resource.cache_hit_rate * 100)}
                    </Badge>
                  </td>
                  <td>{formatBytes(resource.total_bytes)}</td>
                  <td>{formatDuration(resource.avg_latency_ms)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className={styles.emptyState}>
            <FileText size={32} />
            <p>No MCP resources found</p>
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
