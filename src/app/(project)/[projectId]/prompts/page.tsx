'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Search, Plus, RefreshCw, FileText } from 'lucide-react';
import { Input, Button } from '@/components/core';
import { FolderTree, PromptCard } from '@/components/prompt';
import { usePrompts, useFolderTree } from '@/lib/hooks';
import styles from './page.module.css';

export default function ProjectPromptsPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const [search, setSearch] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);

  const { data: foldersData } = useFolderTree();
  const { data: promptsData, isLoading, refetch, isFetching } = usePrompts({
    project_id: projectId,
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
          <h1 className={styles.title}>Prompts</h1>
          <p className={styles.subtitle}>
            Manage and version your AI prompts for this project
          </p>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="secondary"
            onClick={() => refetch()}
            loading={isFetching}
          >
            <RefreshCw size={14} />
            Refresh
          </Button>
          <Button
            variant="primary"
            onClick={() => window.location.href = `/${projectId}/prompts/new`}
          >
            <Plus size={14} />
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
                  : 'Create your first prompt to get started'}
              </p>
              {!search && (
                <Button
                  variant="primary"
                  onClick={() => window.location.href = `/${projectId}/prompts/new`}
                >
                  <Plus size={14} />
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
