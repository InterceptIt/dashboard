'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Folder, 
  Plus, 
  Search, 
  MoreVertical,
  Edit,
  Trash2,
  FolderPlus
} from 'lucide-react';
import { Button, Input, Badge } from '@/components/core';
import { PromptCard, FolderTree } from '@/components/prompt';
import { usePrompts, useFolders, useFolder } from '@/lib/hooks';
import styles from './page.module.css';

export default function FolderPage() {
  const params = useParams();
  const router = useRouter();
  const folderId = params.folderId as string;

  const [searchQuery, setSearchQuery] = useState('');

  const { data: folder, isLoading: folderLoading } = useFolder(folderId);
  const { data: folders } = useFolders();
  const { data: promptsData, isLoading: promptsLoading } = usePrompts({ 
    folder_id: folderId,
    search: searchQuery || undefined,
    limit: 50 
  });

  const prompts = promptsData?.data || [];
  const isLoading = folderLoading || promptsLoading;

  // Get subfolders
  const subfolders = folders?.filter(f => f.parent_folder_id === folderId) || [];

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  if (!folder) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>Folder not found</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href="/prompts" className={styles.backLink}>
            <ArrowLeft size={16} />
            All Prompts
          </Link>
        </div>
        <div className={styles.headerActions}>
          <Button variant="secondary" icon={<FolderPlus size={14} />}>
            New Subfolder
          </Button>
          <Button 
            variant="primary" 
            icon={<Plus size={14} />}
            onClick={() => router.push(`/prompts/new?folder=${folderId}`)}
          >
            New Prompt
          </Button>
        </div>
      </div>

      <div className={styles.titleRow}>
        <div className={styles.folderIcon}>
          <Folder size={24} />
        </div>
        <div>
          <h1 className={styles.title}>{folder.name}</h1>
          <p className={styles.subtitle}>
            {prompts.length} prompts • {subfolders.length} subfolders
          </p>
        </div>
      </div>

      {folder.path && (
        <p className={styles.description}>{folder.path}</p>
      )}

      <div className={styles.searchBar}>
        <Search size={16} className={styles.searchIcon} />
        <Input
          placeholder="Search prompts in this folder..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {subfolders.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Subfolders</h2>
          <div className={styles.subfoldersGrid}>
            {subfolders.map((subfolder) => (
              <Link
                key={subfolder.folder_id}
                href={`/folders/${subfolder.folder_id}`}
                className={styles.subfolderCard}
              >
                <Folder size={20} className={styles.subfolderIcon} />
                <div className={styles.subfolderInfo}>
                  <span className={styles.subfolderName}>{subfolder.name}</span>
                  <span className={styles.subfolderCount}>
                    {subfolder.prompt_count || 0} prompts
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Prompts</h2>
        {prompts.length === 0 ? (
          <div className={styles.emptyState}>
            <Folder size={48} />
            <p>No prompts in this folder</p>
            <Button 
              variant="primary" 
              icon={<Plus size={14} />}
              onClick={() => router.push(`/prompts/new?folder=${folderId}`)}
            >
              Create First Prompt
            </Button>
          </div>
        ) : (
          <div className={styles.promptsGrid}>
            {prompts.map((prompt) => (
              <PromptCard
                key={prompt.prompt_id}
                prompt={prompt}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
