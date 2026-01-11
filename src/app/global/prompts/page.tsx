'use client';

import React, { useState } from 'react';
import { Search, Plus, RefreshCw, FileText } from 'lucide-react';
import { Input, Button, Badge } from '@/components/core';
import { FolderTree, PromptCard } from '@/components/prompt';
import { usePrompts, useFolderTree } from '@/lib/hooks';
import styles from './page.module.css';

export default function GlobalPromptsPage() {
  const [search, setSearch] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);

  const { data: foldersData } = useFolderTree();
  const { data: promptsData, isLoading, refetch, isFetching } = usePrompts({
    folder_id: selectedFolderId || undefined,
    search: search || undefined,
    limit: 50,
  });

  const prompts = promptsData?.data || [];
  const folders = foldersData || [];

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Global Prompt Library</h1>
          <p className={styles.subtitle}>
            Manage and version your AI prompts across all projects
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
          <Button
            variant="primary"
            icon={<Plus size={14} />}
            onClick={() => window.location.href = '/global/prompts/new'}
          >
            New Prompt
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className={styles.searchBar}>
        <Input
          placeholder="Search prompts..."
          icon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {promptsData?.pagination && (
          <span className={styles.resultCount}>
            {promptsData.pagination.total} prompt{promptsData.pagination.total !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Main Content */}
      <div className={styles.content}>
        {/* Folders Sidebar */}
        <aside className={styles.sidebar}>
          <FolderTree
            folders={folders}
            selectedFolderId={selectedFolderId}
            onSelectFolder={setSelectedFolderId}
          />
        </aside>

        {/* Prompt List */}
        <div className={styles.listContainer}>
          {isLoading ? (
            <div className={styles.loading}>
              <div className={styles.loadingSpinner} />
              <p>Loading prompts...</p>
            </div>
          ) : prompts.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>
                <FileText size={48} />
              </div>
              <h3 className={styles.emptyTitle}>No prompts found</h3>
              <p className={styles.emptyText}>
                {search
                  ? 'Try adjusting your search or filters'
                  : 'Create your first global prompt to get started'}
              </p>
              {!search && (
                <Button
                  variant="primary"
                  icon={<Plus size={14} />}
                  onClick={() => window.location.href = '/global/prompts/new'}
                >
                  Create Prompt
                </Button>
              )}
            </div>
          ) : (
            <div className={styles.list}>
              {prompts.map((prompt) => (
                <PromptCard key={prompt.prompt_id} prompt={prompt} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}