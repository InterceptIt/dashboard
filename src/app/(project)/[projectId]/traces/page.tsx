'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { Search, RefreshCw } from 'lucide-react';
import { Input, Button, Badge, Pagination } from '@/components/core';
import { TraceList, TraceFilters } from '@/components/trace';
import { useTraces } from '@/lib/hooks';
import type { TraceStatus } from '@/types';
import styles from './page.module.css';

export default function ProjectTracesPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  
  const [search, setSearch] = React.useState('');
  const [selectedStatuses, setSelectedStatuses] = React.useState<TraceStatus[]>([]);
  const [selectedModels, setSelectedModels] = React.useState<string[]>([]);
  const [selectedTags, setSelectedTags] = React.useState<string[]>([]);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(50);

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useTraces({
    project_id: projectId,
    limit: pageSize,
    offset: (currentPage - 1) * pageSize,
    status: selectedStatuses.length > 0 ? selectedStatuses : undefined,
    models: selectedModels.length > 0 ? selectedModels : undefined,
    tags: selectedTags.length > 0 ? selectedTags : undefined,
    search: search || undefined,
  });

  const traces = data?.data ?? [];
  const totalCount = data?.pagination?.total ?? 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedStatuses, selectedModels, selectedTags, pageSize]);

  const handleClearFilters = () => {
    setSelectedStatuses([]);
    setSelectedModels([]);
    setSelectedTags([]);
    setSearch('');
    setCurrentPage(1);
  };

  const activeFiltersCount = selectedStatuses.length + selectedModels.length + selectedTags.length + (search ? 1 : 0);

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Traces</h1>
          <p className={styles.subtitle}>Browse and analyze all traces from your AI application</p>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="secondary"
            size="md"
            onClick={() => refetch()}
            loading={isFetching}
          >
            <RefreshCw size={16} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className={styles.searchBar}>
        <Input
          placeholder="Search traces by name, user, or session..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search size={16} />}
        />
        <div className={styles.searchMeta}>
          {activeFiltersCount > 0 && (
            <Badge variant="secondary" size="sm">
              {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} active
            </Badge>
          )}
          {totalCount > 0 && (
            <span className={styles.resultCount}>
              {totalCount.toLocaleString()} trace{totalCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Filters Sidebar */}
        <aside className={styles.sidebar}>
          <TraceFilters
            selectedStatuses={selectedStatuses}
            onStatusesChange={setSelectedStatuses}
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
            error={error}
            projectId={projectId}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={styles.pagination}>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                pageSize={pageSize}
                onPageSizeChange={setPageSize}
                totalItems={totalCount}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}