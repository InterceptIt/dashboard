'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  Play,
  GitBranch,
  Clock,
  GitCompare,
} from 'lucide-react';
import { Button, Badge, Input, Select } from '@/components/core';
import { PromptEditor, VariablePanel, VersionDiff, ExampleList, DeploymentPanel } from '@/components/prompt';
import { 
  usePrompt, 
  usePromptVersions, 
  useCreateVersion, 
  usePromptDiff,
  usePromptExamples,
  useCreateExample,
  useUpdateExample,
  useDeleteExample,
  useReorderExamples,
  usePromptDeployments,
  useDeployPrompt,
  useRollbackDeployment,
  useUpdateCanary,
} from '@/lib/hooks';
import { formatRelativeTime } from '@/lib/utils';
import type { PromptVariable, FewShotExample, DeploymentEnvironment } from '@/types';
import styles from './page.module.css';

type TabType = 'editor' | 'versions' | 'examples' | 'deployments';

export default function PromptDetailPage() {
  const params = useParams();
  const router = useRouter();
  const promptId = params.promptId as string;

  const [activeTab, setActiveTab] = useState<TabType>('editor');
  const [content, setContent] = useState('');
  const [variables, setVariables] = useState<PromptVariable[]>([]);
  const [commitMessage, setCommitMessage] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  
  // Diff state
  const [diffV1, setDiffV1] = useState<number>(0);
  const [diffV2, setDiffV2] = useState<number>(0);
  const [showDiff, setShowDiff] = useState(false);

  const { data: prompt, isLoading } = usePrompt(promptId);
  const { data: versions } = usePromptVersions(promptId);
  const createVersion = useCreateVersion();
  const { data: diffData, isLoading: diffLoading } = usePromptDiff(promptId, diffV1, diffV2);
  
  // Examples hooks
  const { data: examples = [], isLoading: examplesLoading } = usePromptExamples(promptId);
  const createExample = useCreateExample();
  const updateExample = useUpdateExample();
  const deleteExample = useDeleteExample();
  const reorderExamples = useReorderExamples();
  
  // Deployments hooks
  const { data: deployments = [], isLoading: deploymentsLoading } = usePromptDeployments(promptId);
  const deployPrompt = useDeployPrompt();
  const rollbackDeployment = useRollbackDeployment();
  const updateCanary = useUpdateCanary();

  // Initialize content from prompt
  useEffect(() => {
    if (prompt?.content) {
      setContent(prompt.content);
      setVariables(prompt.variables || []);
      setHasChanges(false);
    }
  }, [prompt]);

  // Initialize diff versions when versions load
  useEffect(() => {
    if (versions && versions.length >= 2) {
      setDiffV1(versions[1].version);
      setDiffV2(versions[0].version);
    }
  }, [versions]);

  // Track changes
  useEffect(() => {
    if (prompt?.content && content !== prompt.content) {
      setHasChanges(true);
    }
  }, [content, prompt?.content]);

  const handleSave = async () => {
    if (!hasChanges) return;

    try {
      await createVersion.mutateAsync({
        promptId,
        payload: {
          content,
          variables,
          commit_message: commitMessage || undefined,
        },
      });
      setCommitMessage('');
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save:', error);
    }
  };

  const versionOptions = versions?.map(v => ({
    value: String(v.version),
    label: `v${v.version}${v.label ? ` (${v.label})` : ''}`,
  })) || [];

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <div className={styles.loadingSpinner} />
        <p>Loading prompt...</p>
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className={styles.notFound}>
        <h2>Prompt not found</h2>
        <Link href="/prompts">Back to Prompts</Link>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href="/prompts" className={styles.backLink}>
            <ArrowLeft size={16} />
          </Link>
          <div className={styles.headerInfo}>
            <h1 className={styles.title}>{prompt.display_name || prompt.name}</h1>
            <div className={styles.headerMeta}>
              <Badge variant="outline" size="sm">
                <GitBranch size={10} />
                v{prompt.current_version}
              </Badge>
              <span className={styles.metaItem}>
                <Clock size={12} />
                Updated {formatRelativeTime(prompt.updated_at)}
              </span>
            </div>
          </div>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="secondary"
            icon={<Play size={14} />}
            onClick={() => router.push(`/playground?promptId=${promptId}`)}
          >
            Playground
          </Button>
          <Button
            variant="primary"
            icon={<Save size={14} />}
            onClick={handleSave}
            loading={createVersion.isPending}
            disabled={!hasChanges}
          >
            Save v{prompt.current_version + 1}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'editor' ? styles.active : ''}`}
          onClick={() => setActiveTab('editor')}
        >
          Editor
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'versions' ? styles.active : ''}`}
          onClick={() => setActiveTab('versions')}
        >
          Versions
          {versions && <span className={styles.tabBadge}>{versions.length}</span>}
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'examples' ? styles.active : ''}`}
          onClick={() => setActiveTab('examples')}
        >
          Examples
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'deployments' ? styles.active : ''}`}
          onClick={() => setActiveTab('deployments')}
        >
          Deployments
        </button>
      </div>

      {/* Content */}
      {activeTab === 'editor' && (
        <div className={styles.editorLayout}>
          <div className={styles.editorMain}>
            <PromptEditor
              value={content}
              onChange={setContent}
              height="500px"
            />
            
            {/* Commit message */}
            {hasChanges && (
              <div className={styles.commitBar}>
                <Input
                  placeholder="Commit message (optional)"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                />
                <span className={styles.unsavedIndicator}>
                  ⚠️ Unsaved changes
                </span>
              </div>
            )}
          </div>
          
          <aside className={styles.editorSidebar}>
            <VariablePanel
              variables={variables}
              onChange={setVariables}
            />
          </aside>
        </div>
      )}

      {activeTab === 'versions' && (
        <div className={styles.versionsContent}>
          {/* Diff Controls */}
          {versions && versions.length >= 2 && (
            <div className={styles.diffControls}>
              <Button
                variant={showDiff ? 'primary' : 'secondary'}
                icon={<GitCompare size={14} />}
                onClick={() => setShowDiff(!showDiff)}
              >
                {showDiff ? 'Hide Diff' : 'Compare Versions'}
              </Button>
              
              {showDiff && (
                <div className={styles.diffSelectors}>
                  <Select
                    value={String(diffV1)}
                    onValueChange={(v) => setDiffV1(parseInt(v, 10))}
                    options={versionOptions}
                  />
                  <span className={styles.diffArrow}>→</span>
                  <Select
                    value={String(diffV2)}
                    onValueChange={(v) => setDiffV2(parseInt(v, 10))}
                    options={versionOptions}
                  />
                </div>
              )}
            </div>
          )}

          {/* Diff View */}
          {showDiff && diffV1 > 0 && diffV2 > 0 && diffV1 !== diffV2 && (
            <div className={styles.diffContainer}>
              {diffLoading ? (
                <div className={styles.diffLoading}>Loading diff...</div>
              ) : diffData ? (
                <VersionDiff diff={diffData} />
              ) : (
                <div className={styles.diffEmpty}>Select two different versions to compare</div>
              )}
            </div>
          )}

          {/* Version List */}
          <div className={styles.versionsList}>
            {versions?.map((version) => (
              <div key={version.version_id} className={styles.versionCard}>
                <div className={styles.versionHeader}>
                  <Badge variant={version.version === prompt.current_version ? 'success' : 'outline'} size="sm">
                    v{version.version}
                  </Badge>
                  {version.label && (
                    <Badge variant="info" size="sm">{version.label}</Badge>
                  )}
                </div>
                <p className={styles.versionMessage}>
                  {version.commit_message || 'No commit message'}
                </p>
                <span className={styles.versionMeta}>
                  {formatRelativeTime(version.created_at)}
                  {version.created_by && ` by ${version.created_by}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'examples' && (
        <div className={styles.examplesContent}>
          <ExampleList
            examples={examples}
            isLoading={examplesLoading}
            onAdd={async (example) => {
              await createExample.mutateAsync({
                promptId,
                payload: {
                  name: example.name,
                  input: example.input,
                  output: example.output,
                  is_active: example.is_active,
                  order_index: example.order_index,
                },
              });
            }}
            onUpdate={async (exampleId, updates) => {
              await updateExample.mutateAsync({
                promptId,
                exampleId,
                payload: updates,
              });
            }}
            onDelete={async (exampleId) => {
              await deleteExample.mutateAsync({ promptId, exampleId });
            }}
            onReorder={async (reorderedExamples) => {
              await reorderExamples.mutateAsync({
                promptId,
                exampleIds: reorderedExamples.map(e => e.example_id),
              });
            }}
          />
        </div>
      )}

      {activeTab === 'deployments' && (
        <div className={styles.deploymentsContent}>
          <DeploymentPanel
            promptId={promptId}
            currentVersion={prompt.current_version}
            versions={versions || []}
            deployments={deployments}
            isLoading={deploymentsLoading}
            onDeploy={async (version, environment) => {
              await deployPrompt.mutateAsync({
                promptId,
                payload: { version, environment },
              });
            }}
            onRollback={async (environment, targetVersion) => {
              await rollbackDeployment.mutateAsync({
                promptId,
                environment,
                targetVersion,
              });
            }}
            onUpdateCanary={async (environment, percentage) => {
              await updateCanary.mutateAsync({
                promptId,
                environment,
                percentage,
              });
            }}
          />
        </div>
      )}
    </div>
  );
}
