'use client';

import React from 'react';
import Link from 'next/link';
import { Search, RefreshCw, Settings, ChevronRight } from 'lucide-react';
import { Input, Button, Badge } from '@/components/core';
import { useMCPTools } from '@/lib/hooks/use-mcp';
import {
  formatCompact,
  formatCurrency,
  formatPercentage,
  formatDuration,
} from '@/lib/utils';
import styles from './page.module.css';

export default function MCPToolsPage() {
  const [search, setSearch] = React.useState('');
  const { data, isLoading, refetch, isFetching } = useMCPTools({ limit: 100 });

  const tools = data?.tools ?? [];

  // Filter tools by search
  const filteredTools = tools.filter(
    (tool) =>
      tool.tool_name.toLowerCase().includes(search.toLowerCase()) ||
      tool.server_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>MCP Tools</h1>
          <p className={styles.subtitle}>
            Analytics for all MCP tool invocations across servers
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
          placeholder="Search tools or servers..."
          icon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={styles.searchMeta}>
          {tools.length > 0 && (
            <span className={styles.resultCount}>
              Showing {filteredTools.length} of {tools.length} tools
            </span>
          )}
        </div>
      </div>

      {/* Tools Table */}
      <div className={styles.tableContainer}>
        {isLoading ? (
          <div className={styles.loading}>Loading tools...</div>
        ) : filteredTools.length > 0 ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Tool</th>
                <th>Server</th>
                <th>Invocations</th>
                <th>Success Rate</th>
                <th>Avg Latency</th>
                <th>Total Cost</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredTools.map((tool) => (
                <tr key={`${tool.server_name}-${tool.tool_name}`}>
                  <td>
                    <div className={styles.toolCell}>
                      <span className={styles.toolIcon}>
                        <Settings size={16} />
                      </span>
                      <span className={styles.toolName}>{tool.tool_name}</span>
                    </div>
                  </td>
                  <td>
                    <Link
                      href={`/mcp/servers/${encodeURIComponent(tool.server_name)}`}
                      className={styles.serverLink}
                    >
                      {tool.server_name}
                    </Link>
                  </td>
                  <td>{formatCompact(tool.invocation_count)}</td>
                  <td>
                    <Badge
                      variant={tool.success_rate >= 0.95 ? 'success' : 'warning'}
                      size="sm"
                    >
                      {formatPercentage(tool.success_rate * 100)}
                    </Badge>
                  </td>
                  <td>{formatDuration(tool.avg_latency_ms)}</td>
                  <td>{formatCurrency(tool.total_cost)}</td>
                  <td>
                    <Link
                      href={`/mcp/tools/${encodeURIComponent(tool.tool_name)}?server=${encodeURIComponent(tool.server_name)}`}
                      className={styles.viewLink}
                    >
                      <ChevronRight size={16} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className={styles.emptyState}>
            <Settings size={32} />
            <p>No MCP tools found</p>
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
