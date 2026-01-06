'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { DeploymentPanel, DeploymentHistory, CanarySlider } from '@/components/prompt';
import { 
  usePrompt, 
  usePromptVersions,
  usePromptDeployments, 
  useDeployPrompt, 
  useRollbackDeployment,
  useUpdateCanary 
} from '@/lib/hooks';
import styles from './page.module.css';

export default function PromptDeploymentsPage() {
  const params = useParams();
  const promptId = params.promptId as string;

  const { data: prompt, isLoading: promptLoading } = usePrompt(promptId);
  const { data: versions } = usePromptVersions(promptId);
  const { data: deployments = [], isLoading: deploymentsLoading } = usePromptDeployments(promptId);
  const deployPrompt = useDeployPrompt();
  const rollbackDeployment = useRollbackDeployment();
  const updateCanary = useUpdateCanary();

  const isLoading = promptLoading || deploymentsLoading;

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>
          <Loader2 size={24} className={styles.spinner} />
          Loading...
        </div>
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>Prompt not found</div>
      </div>
    );
  }

  // Mock deployment history for demo
  const deploymentHistory = [
    {
      id: '1',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      environment: 'staging' as const,
      version: prompt.current_version,
      action: 'deploy' as const,
      user: '@john',
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      environment: 'production' as const,
      version: prompt.current_version - 1,
      action: 'deploy' as const,
      user: '@john',
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      environment: 'staging' as const,
      version: prompt.current_version - 1,
      action: 'deploy' as const,
      user: '@sarah',
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href={`/prompts/${promptId}`} className={styles.backLink}>
            <ArrowLeft size={16} />
            {prompt.display_name || prompt.name}
          </Link>
        </div>
      </div>

      <h1 className={styles.title}>Deployments</h1>
      <p className={styles.subtitle}>
        Manage production deployments and canary rollouts
      </p>

      <div className={styles.content}>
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

        <div className={styles.historySection}>
          <DeploymentHistory deployments={deploymentHistory} />
        </div>
      </div>
    </div>
  );
}
