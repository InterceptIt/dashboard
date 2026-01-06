'use client';

import React, { useMemo } from 'react';
import { GitCompare, Plus, Minus, Edit } from 'lucide-react';
import type { PromptDiff, DiffChange } from '@/types';
import styles from './VersionDiff.module.css';

interface VersionDiffProps {
  diff: PromptDiff;
}

export function VersionDiff({ diff }: VersionDiffProps) {
  const { v1, v2, changes, summary } = diff;

  if (!changes || changes.length === 0) {
    return (
      <div className={styles.empty}>
        <GitCompare size={32} />
        <p>No differences between versions</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.versions}>
          <span className={styles.versionBadge}>v{v1}</span>
          <GitCompare size={16} />
          <span className={styles.versionBadge}>v{v2}</span>
        </div>
        <div className={styles.stats}>
          {summary.additions > 0 && (
            <span className={styles.statAdded}>
              <Plus size={12} />
              {summary.additions} added
            </span>
          )}
          {summary.deletions > 0 && (
            <span className={styles.statRemoved}>
              <Minus size={12} />
              {summary.deletions} removed
            </span>
          )}
          {summary.modifications > 0 && (
            <span className={styles.statModified}>
              <Edit size={12} />
              {summary.modifications} modified
            </span>
          )}
        </div>
      </div>

      {/* Diff Content */}
      <div className={styles.diffContent}>
        <div className={styles.lineNumbers}>
          {changes.map((change, index) => (
            <span key={index} className={styles.lineNumber}>
              {change.lineNumber}
            </span>
          ))}
        </div>
        <div className={styles.lines}>
          {changes.map((change, index) => (
            <div
              key={index}
              className={`${styles.line} ${styles[change.type === 'add' ? 'added' : change.type === 'remove' ? 'removed' : 'modified']}`}
            >
              <span className={styles.lineIndicator}>
                {change.type === 'add' && <Plus size={12} />}
                {change.type === 'remove' && <Minus size={12} />}
                {change.type === 'modify' && <Edit size={12} />}
              </span>
              <span className={styles.lineContent}>
                {change.type === 'modify' && change.oldContent && (
                  <span className={styles.oldContent}>{change.oldContent}</span>
                )}
                {change.content || '\u00A0'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
