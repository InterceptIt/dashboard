'use client';

import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { 
  ArrowUpCircle, 
  RotateCcw, 
  GitBranch, 
  User,
  Clock
} from 'lucide-react';
import { Badge } from '@/components/core';
import styles from './DeploymentHistory.module.css';

type DeploymentAction = 'deploy' | 'rollback' | 'canary_start' | 'canary_complete';
type Environment = 'development' | 'staging' | 'production';

interface DeploymentRecord {
  id: string;
  timestamp: string;
  environment: Environment;
  version: number;
  action: DeploymentAction;
  user: string;
  canaryPercentage?: number;
}

interface DeploymentHistoryProps {
  deployments: DeploymentRecord[];
}

const ACTION_ICONS: Record<DeploymentAction, React.ReactNode> = {
  deploy: <ArrowUpCircle size={14} />,
  rollback: <RotateCcw size={14} />,
  canary_start: <GitBranch size={14} />,
  canary_complete: <GitBranch size={14} />,
};

const ACTION_LABELS: Record<DeploymentAction, string> = {
  deploy: 'Deployed',
  rollback: 'Rolled back',
  canary_start: 'Canary started',
  canary_complete: 'Canary completed',
};

const ENV_VARIANTS: Record<Environment, 'success' | 'warning' | 'default'> = {
  production: 'success',
  staging: 'warning',
  development: 'default',
};

export function DeploymentHistory({ deployments }: DeploymentHistoryProps) {
  if (deployments.length === 0) {
    return (
      <div className={styles.empty}>
        <Clock size={24} />
        <p>No deployment history yet</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Deployment History</h3>
      <div className={styles.table}>
        <div className={styles.tableHeader}>
          <span>Timestamp</span>
          <span>Environment</span>
          <span>Version</span>
          <span>Action</span>
          <span>User</span>
        </div>
        {deployments.map((deployment) => (
          <div key={deployment.id} className={styles.tableRow}>
            <span className={styles.timestamp}>
              {formatDistanceToNow(new Date(deployment.timestamp), { addSuffix: true })}
            </span>
            <span>
              <Badge variant={ENV_VARIANTS[deployment.environment]} size="sm">
                {deployment.environment}
              </Badge>
            </span>
            <span className={styles.version}>v{deployment.version}</span>
            <span className={styles.action}>
              {ACTION_ICONS[deployment.action]}
              {ACTION_LABELS[deployment.action]}
              {deployment.canaryPercentage !== undefined && (
                <span className={styles.canaryPercent}>
                  ({deployment.canaryPercentage}%)
                </span>
              )}
            </span>
            <span className={styles.user}>
              <User size={12} />
              {deployment.user}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
