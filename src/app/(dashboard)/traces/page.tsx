'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { Input, Button, Badge } from '@/components/core';
import { TraceList, TraceFilters } from '@/components/trace';
import { useInfiniteTraces } from '@/lib/hooks';
import type { TraceStatus } from '@/types';
import styles from './page.module.css';

export default function TracesPage() {
  const [search, setSearch] = React.useState('');
  const [selectedStatuses, setSelectedStatuses] = React.useState<TraceStatus[]>([]);
  const [selectedModels, setSelectedModels] = React.useState<string[]>([]);
  const [selectedTags, setSelectedTags] = React.useState<string[]>([]);
  
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const {
    data,
    isLoading,
    error,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    isFetching,
  } = useInfiniteTraces({
    limit: 50,
    status: selectedStatuses.length > 0 ? selectedStatuses : undefined,
    models: selectedModels.length > 0 ? selectedModels : undefined,
    tags: selectedTags.length > 0 ? selectedTags : undefined,
    search: search || undefined,
  });

  // Flatten all pages into a single array
  const traces = data?.pages.flatMap((page) => page.data) ?? [];
  const totalCount = data?.pages[0]?.pagination?.total ?? 0;

  // Intersection Observer for infinite scroll
  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  useEffect(() => {
    const element = loadMoreRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: '100px',
      threshold: 0,
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [handleObserver]);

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
            loading={isFetching && !isFetchingNextPage}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className={styles.searchBar}>
        <Input
          placeholder="Search traces by name, user, or session..."
          icon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={styles.searchMeta}>
          {totalCount > 0 && (
            <span className={styles.resultCount}>
              Showing {traces.length} of {totalCount.toLocaleString()} traces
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
            traces={traces}
            loading={isLoading}
            hasMore={hasNextPage}
            loadingMore={isFetchingNextPage}
            error={error}
            onRetry={() => refetch()}
          />
          
          {/* Infinite scroll trigger */}
          <div ref={loadMoreRef} className={styles.loadTrigger}>
            {isFetchingNextPage && (
              <div className={styles.loadingMore}>
                <RefreshCw size={16} className="animate-spin" />
                <span>Loading more traces...</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
