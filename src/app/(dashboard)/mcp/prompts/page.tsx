'use client';

import React from 'react';
import Link from 'next/link';
import { Search, RefreshCw, MessageSquare } from 'lucide-react';
import { Input, Button, Badge } from '@/components/core';
import { useMCPPrompts } from '@/lib/hooks/use-mcp';
import { formatCompact, formatPercentage, formatDuration } from '@/lib/utils';
import styles from './page.module.css';

export default function MCPPromptsPage() {
  const [search, setSearch] = React.useState('');
  const { data, isLoading, refetch, isFetching } = useMCPPrompts({ limit: 100 });

  const prompts = data?.prompts ?? [];

  // Filter prompts by search
  const filteredPrompts = prompts.filter(
    (prompt) =>
      prompt.prompt_name.toLowerCase().includes(search.toLowerCase()) ||
      prompt.server_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>MCP Prompts</h1>
          <p className={styles.subtitle}>
            Analytics for MCP prompt retrieval and usage patterns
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
          placeholder="Search prompts or servers..."
          icon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={styles.searchMeta}>
          {prompts.length > 0 && (
            <span className={styles.resultCount}>
              Showing {filteredPrompts.length} of {prompts.length} prompts
            </span>
          )}
        </div>
      </div>

      {/* Prompts Table */}
      <div className={styles.tableContainer}>
        {isLoading ? (
          <div className={styles.loading}>Loading prompts...</div>
        ) : filteredPrompts.length > 0 ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Prompt Name</th>
                <th>Server</th>
                <th>Usage Count</th>
                <th>Success Rate</th>
                <th>Avg Latency</th>
              </tr>
            </thead>
            <tbody>
              {filteredPrompts.map((prompt) => (
                <tr key={`${prompt.server_name}-${prompt.prompt_name}`}>
                  <td>
                    <div className={styles.promptCell}>
                      <span className={styles.promptIcon}>
                        <MessageSquare size={16} />
                      </span>
                      <span className={styles.promptName}>{prompt.prompt_name}</span>
                    </div>
                  </td>
                  <td>
                    <Link
                      href={`/mcp/servers/${encodeURIComponent(prompt.server_name)}`}
                      className={styles.serverLink}
                    >
                      {prompt.server_name}
                    </Link>
                  </td>
                  <td>{formatCompact(prompt.usage_count)}</td>
                  <td>
                    <Badge
                      variant={prompt.success_rate >= 0.95 ? 'success' : 'warning'}
                      size="sm"
                    >
                      {formatPercentage(prompt.success_rate * 100)}
                    </Badge>
                  </td>
                  <td>{formatDuration(prompt.avg_latency_ms)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className={styles.emptyState}>
            <MessageSquare size={32} />
            <p>No MCP prompts found</p>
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
