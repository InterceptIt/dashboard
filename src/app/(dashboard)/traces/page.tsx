'use client';

import React from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { Input, Button, Badge, Pagination } from '@/components/core';
import { TraceList, TraceFilters } from '@/components/trace';
import { useTraces } from '@/lib/hooks';
import { useProject } from '@/contexts/ProjectContext';
import type { TraceStatus } from '@/types';
import styles from './page.module.css';

export default function TracesPage() {
  const { currentProject } = useProject();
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
    project_id: currentProject?.project_id,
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

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top of list
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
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
        <Input
          placeholder="Search traces by name, user, or session..."
          icon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={styles.searchMeta}>
          {totalCount > 0 && (
            <span className={styles.resultCount}>
              Page {currentPage} of {totalPages} ({totalCount.toLocaleString()} traces)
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
            error={error}
            onRetry={() => refetch()}
          />
          
          {/* Pagination */}
          {totalCount > 0 && (
            <div className={styles.paginationWrapper}>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalCount}
                pageSize={pageSize}
                pageSizeOptions={[50, 100, 150]}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
