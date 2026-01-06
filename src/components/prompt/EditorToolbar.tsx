'use client';

import React from 'react';
import { 
  Undo2, 
  Redo2, 
  Copy, 
  Scissors, 
  ClipboardPaste,
  Search,
  WrapText,
  Save,
  Play,
  GitBranch
} from 'lucide-react';
import { Button } from '@/components/core';
import styles from './EditorToolbar.module.css';

interface EditorToolbarProps {
  version: number;
  hasUnsavedChanges: boolean;
  onSave: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onCopy?: () => void;
  onCut?: () => void;
  onPaste?: () => void;
  onFind?: () => void;
  onToggleWordWrap?: () => void;
  onRunPlayground?: () => void;
  wordWrapEnabled?: boolean;
  canUndo?: boolean;
  canRedo?: boolean;
  isSaving?: boolean;
}

export function EditorToolbar({
  version,
  hasUnsavedChanges,
  onSave,
  onUndo,
  onRedo,
  onCopy,
  onCut,
  onPaste,
  onFind,
  onToggleWordWrap,
  onRunPlayground,
  wordWrapEnabled = true,
  canUndo = false,
  canRedo = false,
  isSaving = false,
}: EditorToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.toolButton}
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (⌘Z)"
        >
          <Undo2 size={16} />
        </button>
        <button
          type="button"
          className={styles.toolButton}
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (⌘⇧Z)"
        >
          <Redo2 size={16} />
        </button>

        <div className={styles.separator} />

        <button
          type="button"
          className={styles.toolButton}
          onClick={onCut}
          title="Cut (⌘X)"
        >
          <Scissors size={16} />
        </button>
        <button
          type="button"
          className={styles.toolButton}
          onClick={onCopy}
          title="Copy (⌘C)"
        >
          <Copy size={16} />
        </button>
        <button
          type="button"
          className={styles.toolButton}
          onClick={onPaste}
          title="Paste (⌘V)"
        >
          <ClipboardPaste size={16} />
        </button>

        <div className={styles.separator} />

        <button
          type="button"
          className={styles.toolButton}
          onClick={onFind}
          title="Find (⌘F)"
        >
          <Search size={16} />
        </button>
        <button
          type="button"
          className={`${styles.toolButton} ${wordWrapEnabled ? styles.active : ''}`}
          onClick={onToggleWordWrap}
          title="Toggle Word Wrap"
        >
          <WrapText size={16} />
        </button>
      </div>

      <div className={styles.right}>
        <span className={styles.versionBadge}>
          <GitBranch size={12} />
          v{version}
        </span>

        {hasUnsavedChanges && (
          <div className={styles.unsavedIndicator}>
            <span className={styles.unsavedDot} />
            Unsaved changes
          </div>
        )}

        {onRunPlayground && (
          <Button variant="ghost" size="sm" onClick={onRunPlayground}>
            <Play size={14} />
            Test
          </Button>
        )}

        <Button 
          variant="primary" 
          size="sm" 
          onClick={onSave}
          disabled={!hasUnsavedChanges || isSaving}
        >
          <Save size={14} />
          {isSaving ? 'Saving...' : 'Save'}
          <span className={styles.shortcut}>⌘S</span>
        </Button>
      </div>
    </div>
  );
}
