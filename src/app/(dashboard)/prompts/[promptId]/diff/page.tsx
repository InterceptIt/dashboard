'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { Select } from '@/components/core';
import { DiffViewer } from '@/components/prompt';
import { usePrompt, usePromptVersions } from '@/lib/hooks';
import styles from './page.module.css';

export default function PromptDiffPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const promptId = params.promptId as string;

  const [v1, setV1] = useState<number>(parseInt(searchParams.get('v1') || '1', 10));
  const [v2, setV2] = useState<number>(parseInt(searchParams.get('v2') || '2', 10));

  const { data: prompt, isLoading: promptLoading } = usePrompt(promptId);
  const { data: versions, isLoading: versionsLoading } = usePromptVersions(promptId);

  // Update v2 to latest when versions load
  useEffect(() => {
    if (versions && versions.length > 0 && !searchParams.get('v2')) {
      const latestVersion = Math.max(...versions.map(v => v.version));
      setV2(latestVersion);
      if (latestVersion > 1) {
        setV1(latestVersion - 1);
      }
    }
  }, [versions, searchParams]);

  const isLoading = promptLoading || versionsLoading;

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>
          <Loader2 size={24} className="animate-spin" />
        </div>
      </div>
    );
  }

  if (!prompt || !versions) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>
          <AlertCircle size={16} />
          Prompt not found
        </div>
      </div>
    );
  }

  const versionOptions = versions.map(v => ({
    value: String(v.version),
    label: `v${v.version}${v.version === prompt.current_version ? ' (current)' : ''}`,
  }));

  const version1 = versions.find(v => v.version === v1);
  const version2 = versions.find(v => v.version === v2);

  const oldContent = version1?.content || '';
  const newContent = version2?.content || '';

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link href={`/prompts/${promptId}`} className={styles.backLink}>
          <ArrowLeft size={16} />
          {prompt.display_name || prompt.name}
        </Link>
        <h1 className={styles.title}>Compare Versions</h1>
      </div>

      <div className={styles.versionSelectors}>
        <div className={styles.selectorGroup}>
          <span className={styles.selectorLabel}>From:</span>
          <Select
            value={String(v1)}
            onValueChange={(val) => setV1(parseInt(val, 10))}
            options={versionOptions.filter(o => parseInt(o.value, 10) !== v2)}
          />
        </div>
        <ArrowRight size={20} className={styles.arrow} />
        <div className={styles.selectorGroup}>
          <span className={styles.selectorLabel}>To:</span>
          <Select
            value={String(v2)}
            onValueChange={(val) => setV2(parseInt(val, 10))}
            options={versionOptions.filter(o => parseInt(o.value, 10) !== v1)}
          />
        </div>
      </div>

      {version1 && version2 ? (
        <DiffViewer
          oldVersion={v1}
          newVersion={v2}
          oldContent={oldContent}
          newContent={newContent}
          newIsProduction={v2 === prompt.current_version}
        />
      ) : (
        <div className={styles.error}>
          <AlertCircle size={16} />
          Select two versions to compare
        </div>
      )}
    </div>
  );
}
