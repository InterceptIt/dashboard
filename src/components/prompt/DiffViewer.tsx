'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { 
  ArrowRight, 
  ChevronUp, 
  ChevronDown, 
  Columns, 
  AlignLeft,
  Plus,
  Minus,
  Edit
} from 'lucide-react';
import styles from './DiffViewer.module.css';

type DiffMode = 'side-by-side' | 'inline';

interface DiffLine {
  type: 'add' | 'remove' | 'unchanged' | 'modify';
  oldLineNumber?: number;
  newLineNumber?: number;
  oldContent?: string;
  newContent?: string;
  content?: string;
}

interface DiffViewerProps {
  oldVersion: number;
  newVersion: number;
  oldContent: string;
  newContent: string;
  oldIsProduction?: boolean;
  newIsProduction?: boolean;
}

export function DiffViewer({
  oldVersion,
  newVersion,
  oldContent,
  newContent,
  oldIsProduction = false,
  newIsProduction = false,
}: DiffViewerProps) {
  const [mode, setMode] = useState<DiffMode>('side-by-side');
  const [currentChangeIndex, setCurrentChangeIndex] = useState(0);

  // Simple line-by-line diff algorithm
  const diffLines = useMemo(() => {
    const oldLines = oldContent.split('\n');
    const newLines = newContent.split('\n');
    const result: DiffLine[] = [];
    
    let oldIdx = 0;
    let newIdx = 0;
    let oldLineNum = 1;
    let newLineNum = 1;

    while (oldIdx < oldLines.length || newIdx < newLines.length) {
      const oldLine = oldLines[oldIdx];
      const newLine = newLines[newIdx];

      if (oldIdx >= oldLines.length) {
        // Only new lines left
        result.push({
          type: 'add',
          newLineNumber: newLineNum++,
          newContent: newLine,
          content: newLine,
        });
        newIdx++;
      } else if (newIdx >= newLines.length) {
        // Only old lines left
        result.push({
          type: 'remove',
          oldLineNumber: oldLineNum++,
          oldContent: oldLine,
          content: oldLine,
        });
        oldIdx++;
      } else if (oldLine === newLine) {
        // Lines match
        result.push({
          type: 'unchanged',
          oldLineNumber: oldLineNum++,
          newLineNumber: newLineNum++,
          oldContent: oldLine,
          newContent: newLine,
          content: oldLine,
        });
        oldIdx++;
        newIdx++;
      } else {
        // Lines differ - check if it's a modification or add/remove
        const oldInNew = newLines.indexOf(oldLine, newIdx);
        const newInOld = oldLines.indexOf(newLine, oldIdx);

        if (oldInNew === -1 && newInOld === -1) {
          // Modified line
          result.push({
            type: 'modify',
            oldLineNumber: oldLineNum++,
            newLineNumber: newLineNum++,
            oldContent: oldLine,
            newContent: newLine,
          });
          oldIdx++;
          newIdx++;
        } else if (oldInNew !== -1 && (newInOld === -1 || oldInNew - newIdx < newInOld - oldIdx)) {
          // New line added
          result.push({
            type: 'add',
            newLineNumber: newLineNum++,
            newContent: newLine,
            content: newLine,
          });
          newIdx++;
        } else {
          // Old line removed
          result.push({
            type: 'remove',
            oldLineNumber: oldLineNum++,
            oldContent: oldLine,
            content: oldLine,
          });
          oldIdx++;
        }
      }
    }

    return result;
  }, [oldContent, newContent]);

  const changes = useMemo(() => 
    diffLines.filter(l => l.type !== 'unchanged'),
    [diffLines]
  );

  const summary = useMemo(() => ({
    additions: diffLines.filter(l => l.type === 'add').length,
    deletions: diffLines.filter(l => l.type === 'remove').length,
    modifications: diffLines.filter(l => l.type === 'modify').length,
  }), [diffLines]);

  const goToChange = useCallback((direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentChangeIndex > 0) {
      setCurrentChangeIndex(currentChangeIndex - 1);
    } else if (direction === 'next' && currentChangeIndex < changes.length - 1) {
      setCurrentChangeIndex(currentChangeIndex + 1);
    }
  }, [currentChangeIndex, changes.length]);

  const renderSideBySide = () => (
    <div className={styles.sideBySide}>
      <div className={styles.pane}>
        <div className={styles.paneHeader}>Version {oldVersion}</div>
        <div className={styles.paneContent}>
          {diffLines.map((line, idx) => {
            if (line.type === 'add') {
              return (
                <div key={idx} className={styles.line}>
                  <span className={styles.lineNumber}></span>
                  <span className={styles.lineContent}></span>
                </div>
              );
            }
            return (
              <div 
                key={idx} 
                className={`${styles.line} ${line.type === 'remove' ? styles.lineRemoved : ''} ${line.type === 'modify' ? styles.lineModified : ''}`}
              >
                <span className={styles.lineNumber}>{line.oldLineNumber}</span>
                <span className={styles.lineContent}>{line.oldContent}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className={styles.pane}>
        <div className={styles.paneHeader}>Version {newVersion}</div>
        <div className={styles.paneContent}>
          {diffLines.map((line, idx) => {
            if (line.type === 'remove') {
              return (
                <div key={idx} className={styles.line}>
                  <span className={styles.lineNumber}></span>
                  <span className={styles.lineContent}></span>
                </div>
              );
            }
            return (
              <div 
                key={idx} 
                className={`${styles.line} ${line.type === 'add' ? styles.lineAdded : ''} ${line.type === 'modify' ? styles.lineModified : ''}`}
              >
                <span className={styles.lineNumber}>{line.newLineNumber}</span>
                <span className={styles.lineContent}>{line.newContent || line.content}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderInline = () => (
    <div className={styles.inline}>
      {diffLines.map((line, idx) => {
        if (line.type === 'modify') {
          return (
            <React.Fragment key={idx}>
              <div className={`${styles.inlineLine} ${styles.lineRemoved}`}>
                <span className={`${styles.inlineIndicator} ${styles.remove}`}>-</span>
                <span className={styles.inlineLineNumber}>{line.oldLineNumber}</span>
                <span className={styles.inlineContent}>{line.oldContent}</span>
              </div>
              <div className={`${styles.inlineLine} ${styles.lineAdded}`}>
                <span className={`${styles.inlineIndicator} ${styles.add}`}>+</span>
                <span className={styles.inlineLineNumber}>{line.newLineNumber}</span>
                <span className={styles.inlineContent}>{line.newContent}</span>
              </div>
            </React.Fragment>
          );
        }

        return (
          <div 
            key={idx} 
            className={`${styles.inlineLine} ${line.type === 'add' ? styles.lineAdded : ''} ${line.type === 'remove' ? styles.lineRemoved : ''}`}
          >
            <span className={`${styles.inlineIndicator} ${line.type === 'add' ? styles.add : ''} ${line.type === 'remove' ? styles.remove : ''}`}>
              {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
            </span>
            <span className={styles.inlineLineNumber}>
              {line.type === 'remove' ? line.oldLineNumber : line.newLineNumber || line.oldLineNumber}
            </span>
            <span className={styles.inlineContent}>
              {line.content || line.newContent || line.oldContent}
            </span>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.versionInfo}>
          <span className={`${styles.versionBadge} ${oldIsProduction ? styles.production : ''}`}>
            v{oldVersion}
          </span>
          <ArrowRight size={16} className={styles.arrow} />
          <span className={`${styles.versionBadge} ${newIsProduction ? styles.production : ''}`}>
            v{newVersion}
          </span>
        </div>
        <div className={styles.modeToggle}>
          <button
            type="button"
            className={`${styles.modeButton} ${mode === 'side-by-side' ? styles.active : ''}`}
            onClick={() => setMode('side-by-side')}
          >
            <Columns size={14} />
            Side by Side
          </button>
          <button
            type="button"
            className={`${styles.modeButton} ${mode === 'inline' ? styles.active : ''}`}
            onClick={() => setMode('inline')}
          >
            <AlignLeft size={14} />
            Inline
          </button>
        </div>
      </div>

      {mode === 'side-by-side' ? renderSideBySide() : renderInline()}

      <div className={styles.summary}>
        {summary.additions > 0 && (
          <span className={`${styles.stat} ${styles.statAdded}`}>
            <Plus size={12} />
            {summary.additions} added
          </span>
        )}
        {summary.deletions > 0 && (
          <span className={`${styles.stat} ${styles.statRemoved}`}>
            <Minus size={12} />
            {summary.deletions} removed
          </span>
        )}
        {summary.modifications > 0 && (
          <span className={`${styles.stat} ${styles.statModified}`}>
            <Edit size={12} />
            {summary.modifications} modified
          </span>
        )}
      </div>

      {changes.length > 0 && (
        <div className={styles.navigation}>
          <span className={styles.navInfo}>
            Change {currentChangeIndex + 1} of {changes.length}
          </span>
          <div className={styles.navButtons}>
            <button
              type="button"
              className={styles.navButton}
              onClick={() => goToChange('prev')}
              disabled={currentChangeIndex === 0}
            >
              <ChevronUp size={14} />
              Previous
            </button>
            <button
              type="button"
              className={styles.navButton}
              onClick={() => goToChange('next')}
              disabled={currentChangeIndex === changes.length - 1}
            >
              Next
              <ChevronDown size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
