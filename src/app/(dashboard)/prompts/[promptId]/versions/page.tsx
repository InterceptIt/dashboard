'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, GitBranch, GitCompare, Tag, Clock, User, RotateCcw } from 'lucide-react';
import { Button, Badge, Select } from '@/components/core';
import { DiffViewer, RollbackButton } from '@/components/prompt';
import { usePrompt, usePromptVersions, usePromptDiff, useRollbackVersion } from '@/lib/hooks';
import { formatRelativeTime } from '@/lib/utils';
import styles from './page.module.css';

export default function VersionHistoryPage() {
  const params = useParams();
  const promptId = params.promptId as string;

  const [selectedVersions, setSelectedVersions] = useState<number[]>([]);
  const [showDiff, setShowDiff] = useState(false);

  const { data: prompt, isLoading: promptLoading } = usePrompt(promptId);
  const { data: versions, isLoading: versionsLoading } = usePromptVersions(promptId);
  const rollbackVersion = useRollbackVersion();

  const v1 = selectedVersions[0] || 0;
  const v2 = selectedVersions[1] || 0;
  const { data: diffData, isLoading: diffLoading } = usePromptDiff(promptId, v1, v2);

  const isLoading = promptLoading || versionsLoading;

  const toggleVersionSelection = (version: number) => {
    setSelectedVersions(prev => {
      if (prev.includes(version)) {
        return prev.filter(v => v !== version);
      }
      if (prev.length >= 2) {
        return [prev[1], version];
      }
      return [...prev, version];
    });
  };

  const handleRollback = async (targetVersion: number) => {
    await rollbackVersion.mutateAsync({
      promptId,
      targetVersion,
    });
  };

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  if (!prompt || !versions) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>Prompt not found</div>
      </div>
    );
  }

  const version1 = versions.find(v => v.version === v1);
  const version2 = versions.find(v => v.version === v2);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href={`/prompts/${promptId}`} className={styles.backLink}>
            <ArrowLeft size={16} />
            {prompt.display_name || prompt.name}
          </Link>
        </div>
        <div className={styles.headerActions}>
          {selectedVersions.length === 2 && (
            <Button
              variant={showDiff ? 'primary' : 'secondary'}
              icon={<GitCompare size={14} />}
              onClick={() => setShowDiff(!showDiff)}
            >
              {showDiff ? 'Hide Diff' : 'Compare Selected'}
            </Button>
          )}
        </div>
      </div>

      <h1 className={styles.title}>Version History</h1>
      <p className={styles.subtitle}>
        {versions.length} versions • Current: v{prompt.current_version}
      </p>

      {showDiff && v1 > 0 && v2 > 0 && version1 && version2 && (
        <div className={styles.diffSection}>
          {diffLoading ? (
            <div className={styles.diffLoading}>Loading diff...</div>
          ) : (
            <DiffViewer
              oldVersion={Math.min(v1, v2)}
              newVersion={Math.max(v1, v2)}
              oldContent={v1 < v2 ? version1.content : version2.content}
              newContent={v1 < v2 ? version2.content : version1.content}
              newIsProduction={Math.max(v1, v2) === prompt.current_version}
            />
          )}
        </div>
      )}

      <div className={styles.timeline}>
        {versions.map((version, index) => {
          const isSelected = selectedVersions.includes(version.version);
          const isCurrent = version.version === prompt.current_version;

          return (
            <div
              key={version.version_id}
              className={`${styles.versionCard} ${isSelected ? styles.selected : ''} ${isCurrent ? styles.current : ''}`}
            >
              <div className={styles.versionIndicator}>
                <div className={styles.dot} />
                {index < versions.length - 1 && <div className={styles.line} />}
              </div>

              <div className={styles.versionContent}>
                <div className={styles.versionHeader}>
                  <div className={styles.versionBadges}>
                    <Badge variant={isCurrent ? 'success' : 'outline'} size="sm">
                      <GitBranch size={10} />
                      v{version.version}
                    </Badge>
                    {version.label && (
                      <Badge variant="info" size="sm">
                        <Tag size={10} />
                        {version.label}
                      </Badge>
                    )}
                    {isCurrent && (
                      <Badge variant="success" size="sm">current</Badge>
                    )}
                  </div>

                  <div className={styles.versionActions}>
                    <button
                      type="button"
                      className={`${styles.selectButton} ${isSelected ? styles.active : ''}`}
                      onClick={() => toggleVersionSelection(version.version)}
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </button>
                    {!isCurrent && (
                      <RollbackButton
                        currentVersion={prompt.current_version}
                        targetVersion={version.version}
                        onRollback={() => handleRollback(version.version)}
                      />
                    )}
                  </div>
                </div>

                <p className={styles.commitMessage}>
                  {version.commit_message || 'No commit message'}
                </p>

                <div className={styles.versionMeta}>
                  <span className={styles.metaItem}>
                    <Clock size={12} />
                    {formatRelativeTime(version.created_at)}
                  </span>
                  {version.created_by && (
                    <span className={styles.metaItem}>
                      <User size={12} />
                      {version.created_by}
                    </span>
                  )}
                </div>

                <div className={styles.versionPreview}>
                  <pre>{version.content?.substring(0, 200)}...</pre>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
