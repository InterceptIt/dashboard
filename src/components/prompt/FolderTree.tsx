'use client';

import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen, Plus, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Folder as FolderType } from '@/types';
import styles from './FolderTree.module.css';

interface FolderTreeProps {
  folders: FolderType[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolder?: (parentId: string | null) => void;
  promptCounts?: Record<string, number>;
}

export function FolderTree({
  folders,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
  promptCounts = {},
}: FolderTreeProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  const totalPrompts = Object.values(promptCounts).reduce((a, b) => a + b, 0);

  return (
    <div className={styles.tree}>
      <div className={styles.header}>
        <span className={styles.headerTitle}>Folders</span>
        {onCreateFolder && (
          <button
            className={styles.addButton}
            onClick={() => onCreateFolder(null)}
            title="New folder"
          >
            <Plus size={14} />
          </button>
        )}
      </div>

      <div className={styles.list}>
        {/* All Prompts */}
        <button
          className={cn(styles.item, selectedFolderId === null && styles.selected)}
          onClick={() => onSelectFolder(null)}
        >
          <span className={styles.itemIcon}>
            <Folder size={16} />
          </span>
          <span className={styles.itemLabel}>All Prompts</span>
          <span className={styles.itemCount}>{totalPrompts}</span>
        </button>

        {/* Folder Tree */}
        {folders.map(folder => (
          <FolderNode
            key={folder.folder_id}
            folder={folder}
            level={0}
            isExpanded={expandedFolders.has(folder.folder_id)}
            isSelected={selectedFolderId === folder.folder_id}
            onToggle={() => toggleFolder(folder.folder_id)}
            onSelect={() => onSelectFolder(folder.folder_id)}
            onCreateFolder={onCreateFolder}
            expandedFolders={expandedFolders}
            setExpandedFolders={setExpandedFolders}
            selectedFolderId={selectedFolderId}
          />
        ))}
      </div>
    </div>
  );
}

interface FolderNodeProps {
  folder: FolderType;
  level: number;
  isExpanded: boolean;
  isSelected: boolean;
  onToggle: () => void;
  onSelect: () => void;
  onCreateFolder?: (parentId: string | null) => void;
  expandedFolders: Set<string>;
  setExpandedFolders: React.Dispatch<React.SetStateAction<Set<string>>>;
  selectedFolderId: string | null;
}

function FolderNode({
  folder,
  level,
  isExpanded,
  isSelected,
  onToggle,
  onSelect,
  onCreateFolder,
  expandedFolders,
  setExpandedFolders,
  selectedFolderId,
}: FolderNodeProps) {
  const hasChildren = folder.children && folder.children.length > 0;

  const toggleChild = (folderId: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  return (
    <div className={styles.node}>
      <button
        className={cn(styles.item, isSelected && styles.selected)}
        style={{ paddingLeft: `${12 + level * 16}px` }}
        onClick={onSelect}
      >
        {hasChildren ? (
          <span
            className={styles.chevron}
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
        ) : (
          <span className={styles.chevronPlaceholder} />
        )}
        <span className={styles.itemIcon}>
          {isExpanded ? <FolderOpen size={16} /> : <Folder size={16} />}
        </span>
        <span className={styles.itemLabel}>{folder.name}</span>
        <span className={styles.itemCount}>{folder.prompt_count}</span>
      </button>

      {hasChildren && isExpanded && (
        <div className={styles.children}>
          {folder.children!.map(child => (
            <FolderNode
              key={child.folder_id}
              folder={child}
              level={level + 1}
              isExpanded={expandedFolders.has(child.folder_id)}
              isSelected={selectedFolderId === child.folder_id}
              onToggle={() => toggleChild(child.folder_id)}
              onSelect={() => onSelect()}
              onCreateFolder={onCreateFolder}
              expandedFolders={expandedFolders}
              setExpandedFolders={setExpandedFolders}
              selectedFolderId={selectedFolderId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
