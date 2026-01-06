'use client';

import React from 'react';
import Link from 'next/link';
import { Search, RefreshCw, AlertTriangle, Filter } from 'lucide-react';
import { Input, Button, Badge, Select } from '@/components/core';
import { useMCPErrors, useMCPServers } from '@/lib/hooks/use-mcp';
import { formatCompact, formatRelativeTime } from '@/lib/utils';
import styles from './page.module.css';

export default function MCPErrorsPage() {
  const [search, setSearch] = React.useState('');
  const [serverFilter, setServerFilter] = React.useState<string>('');
  
  const { data: serversData } = useMCPServers();
  const { data, isLoading, refetch, isFetching } = useMCPErrors({
    server_name: serverFilter && serverFilter !== 'all' ? serverFilter : undefined,
  });

  const errors = data?.errors ?? [];
  const servers = serversData?.servers ?? [];

  // Filter errors by search
  const filteredErrors = errors.filter(
    (error) =>
      error.error_code.toLowerCase().includes(search.toLowerCase()) ||
      error.error_message.toLowerCase().includes(search.toLowerCase()) ||
      error.server_name.toLowerCase().includes(search.toLowerCase()) ||
      (error.tool_name?.toLowerCase().includes(search.toLowerCase()) ?? false)
  );

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>MCP Errors</h1>
          <p className={styles.subtitle}>
            Track and analyze errors across MCP operations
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

      {/* Filters */}
      <div className={styles.filters}>
        <Input
          placeholder="Search errors..."
          icon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.searchInput}
        />
        <Select
          value={serverFilter}
          onValueChange={setServerFilter}
          className={styles.serverSelect}
          placeholder="All Servers"
          options={[
            { value: 'all', label: 'All Servers' },
            ...servers.map((server) => ({
              value: server.server_name,
              label: server.server_name,
            })),
          ]}
        />
        <div className={styles.filterMeta}>
          {errors.length > 0 && (
            <span className={styles.resultCount}>
              Showing {filteredErrors.length} of {errors.length} errors
            </span>
          )}
        </div>
      </div>

      {/* Errors List */}
      <div className={styles.errorsList}>
        {isLoading ? (
          <div className={styles.loading}>Loading errors...</div>
        ) : filteredErrors.length > 0 ? (
          filteredErrors.map((error, index) => (
            <div key={index} className={styles.errorCard}>
              <div className={styles.errorHeader}>
                <div className={styles.errorTitle}>
                  <span className={styles.errorIcon}>
                    <AlertTriangle size={16} />
                  </span>
                  <span className={styles.errorCode}>{error.error_code}</span>
                  <Badge variant="error" size="sm">
                    {formatCompact(error.count)} occurrences
                  </Badge>
                </div>
                <div className={styles.errorMeta}>
                  <Link
                    href={`/mcp/servers/${encodeURIComponent(error.server_name)}`}
                    className={styles.serverLink}
                  >
                    {error.server_name}
                  </Link>
                  {error.tool_name && (
                    <>
                      <span className={styles.separator}>→</span>
                      <Link
                        href={`/mcp/tools/${encodeURIComponent(error.tool_name)}?server=${encodeURIComponent(error.server_name)}`}
                        className={styles.toolLink}
                      >
                        {error.tool_name}
                      </Link>
                    </>
                  )}
                </div>
              </div>
              
              {error.error_message && (
                <div className={styles.errorMessage}>
                  {error.error_message}
                </div>
              )}
              
              <div className={styles.errorFooter}>
                <span className={styles.timestamp}>
                  First: {formatRelativeTime(error.first_occurrence)}
                </span>
                <span className={styles.separator}>·</span>
                <span className={styles.timestamp}>
                  Last: {formatRelativeTime(error.last_occurrence)}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className={styles.emptyState}>
            <AlertTriangle size={32} />
            <p>No MCP errors found</p>
            {(search || serverFilter) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setServerFilter('');
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
