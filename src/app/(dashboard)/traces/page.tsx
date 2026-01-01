'use client';

import React from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { Input, Button, Badge } from '@/components/core';
import { TraceList, TraceFilters } from '@/components/trace';
import { useTraces } from '@/lib/hooks';
import type { TraceStatus } from '@/types';
import styles from './page.module.css';

export default function TracesPage() {
  const [search, setSearch] = React.useState('');
  const [selectedStatuses, setSelectedStatuses] = React.useState<TraceStatus[]>([]);
  const [selectedModels, setSelectedModels] = React.useState<string[]>([]);
  const [selectedTags, setSelectedTags] = React.useState<string[]>([]);

  const { data, isLoading, refetch, isFetching } = useTraces({
    limit: 50,
    status: selectedStatuses.length > 0 ? selectedStatuses : undefined,
    models: selectedModels.length > 0 ? selectedModels : undefined,
    tags: selectedTags.length > 0 ? selectedTags : undefined,
    search: search || undefined,
  });

  const handleClearFilters = () => {
    setSelectedStatuses([]);
    setSelectedModels([]);
    setSelectedTags([]);
    setSearch('');
  };

  const activeFilterCount =
    selectedStatuses.length + selectedModels.length + selectedTags.length + (search ? 1 : 0);

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Traces</h1>
          <p className={styles.subtitle}>
            Browse and analyze all traces from your AI application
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
        <div className={styles.searchWrapper}>
          <Input
            placeholder="Search traces by name, user, or session..."
            icon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className={styles.searchMeta}>
          {data?.pagination && (
            <span className={styles.resultCount}>
              Showing {data.data.length} of {data.pagination.total.toLocaleString()} traces
            </span>
          )}
          {activeFilterCount > 0 && (
            <Badge variant="info" size="sm">
              {activeFilterCount} filter{activeFilterCount !== 1 ? 's' : ''} active
            </Badge>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className={styles.content}>
        {/* Filters Sidebar */}
        <aside className={styles.sidebar}>
          <TraceFilters
            selectedStatuses={selectedStatuses}
            onStatusChange={setSelectedStatuses}
            selectedModels={selectedModels}
            onModelsChange={setSelectedModels}
            selectedTags={selectedTags}
            onTagsChange={setSelectedTags}
            onClearAll={handleClearFilters}
          />
        </aside>

        {/* Trace List */}
        <div className={styles.listContainer}>
          <TraceList
            traces={data?.data || []}
            loading={isLoading}
            hasMore={data?.pagination?.has_more}
          />
        </div>
      </div>
    </div>
  );
}

