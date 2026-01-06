// =============================================================================
// Intercept Dashboard - Deployment Panel Component
// =============================================================================

'use client';

import React, { useState } from 'react';
import { Rocket, RotateCcw, ArrowUp, Clock, User, CloudOff } from 'lucide-react';
import { Button, Badge, Select } from '@/components/core';
import { formatRelativeTime } from '@/lib/utils';
import type { Deployment, DeploymentEnvironment, PromptVersion } from '@/types';
import styles from './DeploymentPanel.module.css';

interface DeploymentPanelProps {
  promptId: string;
  currentVersion: number;
  versions: PromptVersion[];
  deployments: Deployment[];
  onDeploy: (version: number, environment: DeploymentEnvironment) => Promise<void>;
  onRollback: (environment: DeploymentEnvironment, targetVersion: number) => Promise<void>;
  onUpdateCanary: (environment: DeploymentEnvironment, percentage: number) => Promise<void>;
  isLoading?: boolean;
}

const ENVIRONMENTS: DeploymentEnvironment[] = ['production', 'staging', 'development'];

const ENV_CONFIG: Record<DeploymentEnvironment, { label: string; color: string; icon: string }> = {
  production: { label: 'Production', color: 'success', icon: '●' },
  staging: { label: 'Staging', color: 'warning', icon: '◐' },
  development: { label: 'Development', color: 'default', icon: '○' },
  canary: { label: 'Canary', color: 'info', icon: '◐' },
};

export function DeploymentPanel({
  promptId,
  currentVersion,
  versions,
  deployments,
  onDeploy,
  onRollback,
  onUpdateCanary,
  isLoading,
}: DeploymentPanelProps) {
  const [deployingEnv, setDeployingEnv] = useState<DeploymentEnvironment | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<number>(currentVersion);

  // Ensure deployments is always an array
  const safeDeployments = Array.isArray(deployments) ? deployments : [];

  const getActiveDeployment = (env: DeploymentEnvironment) => {
    return safeDeployments.find(d => d.environment === env && d.is_active);
  };

  const getCanaryDeployments = (env: DeploymentEnvironment) => {
    return safeDeployments.filter(d => d.environment === env && d.is_active);
  };

  const handleDeploy = async (env: DeploymentEnvironment) => {
    setDeployingEnv(env);
    try {
      await onDeploy(selectedVersion, env);
    } finally {
      setDeployingEnv(null);
    }
  };

  const handlePromote = async (fromEnv: DeploymentEnvironment) => {
    const deployment = getActiveDeployment(fromEnv);
    if (!deployment) return;

    const targetEnv = fromEnv === 'staging' ? 'production' : 'staging';
    setDeployingEnv(targetEnv);
    try {
      await onDeploy(deployment.version, targetEnv);
    } finally {
      setDeployingEnv(null);
    }
  };

  const versionOptions = versions.map(v => ({
    value: String(v.version),
    label: `v${v.version}${v.label ? ` (${v.label})` : ''}`,
  }));

  return (
    <div className={styles.container}>
      {/* Active Deployments */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Active Deployments</h3>
        
        <div className={styles.deploymentCards}>
          {ENVIRONMENTS.map(env => {
            const activeDeployments = getCanaryDeployments(env);
            const primaryDeployment = activeDeployments.find(d => d.traffic_percentage >= 50);
            const canaryDeployment = activeDeployments.find(d => d.traffic_percentage < 50 && d.traffic_percentage > 0);
            const config = ENV_CONFIG[env];

            return (
              <div key={env} className={styles.deploymentCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.envBadge}>
                    <span className={`${styles.envIcon} ${styles[env]}`}>{config.icon}</span>
                    <span className={styles.envLabel}>{config.label}</span>
                  </div>
                </div>

                {primaryDeployment ? (
                  <div className={styles.cardContent}>
                    {/* Primary Version */}
                    <div className={styles.versionRow}>
                      <Badge variant="outline" size="sm">v{primaryDeployment.version}</Badge>
                      <div className={styles.trafficBar}>
                        <div 
                          className={`${styles.trafficFill} ${styles.primary}`}
                          style={{ width: `${primaryDeployment.traffic_percentage}%` }}
                        />
                      </div>
                      <span className={styles.trafficPercent}>{primaryDeployment.traffic_percentage}%</span>
                    </div>

                    {/* Canary Version */}
                    {canaryDeployment && (
                      <div className={styles.versionRow}>
                        <Badge variant="info" size="sm">v{canaryDeployment.version}</Badge>
                        <div className={styles.trafficBar}>
                          <div 
                            className={`${styles.trafficFill} ${styles.canary}`}
                            style={{ width: `${canaryDeployment.traffic_percentage}%` }}
                          />
                        </div>
                        <span className={styles.trafficPercent}>{canaryDeployment.traffic_percentage}%</span>
                      </div>
                    )}

                    {/* Canary Slider */}
                    {canaryDeployment && (
                      <div className={styles.canaryControl}>
                        <label className={styles.sliderLabel}>Traffic Split</label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={canaryDeployment.traffic_percentage}
                          onChange={(e) => onUpdateCanary(env, parseInt(e.target.value, 10))}
                          className={styles.slider}
                        />
                        <span className={styles.canaryHint}>◐ Canary rollout in progress</span>
                      </div>
                    )}

                    <div className={styles.deploymentMeta}>
                      <span className={styles.metaItem}>
                        <Clock size={12} />
                        {formatRelativeTime(primaryDeployment.deployed_at)}
                      </span>
                      {primaryDeployment.deployed_by && (
                        <span className={styles.metaItem}>
                          <User size={12} />
                          {primaryDeployment.deployed_by}
                        </span>
                      )}
                    </div>

                    <div className={styles.cardActions}>
                      {canaryDeployment && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => onUpdateCanary(env, 100)}
                          loading={deployingEnv === env}
                        >
                          Promote v{canaryDeployment.version} to 100%
                        </Button>
                      )}
                      {env === 'staging' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<ArrowUp size={14} />}
                          onClick={() => handlePromote('staging')}
                          loading={deployingEnv === 'production'}
                        >
                          Promote to Production
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<RotateCcw size={14} />}
                        onClick={() => {
                          const prevVersion = primaryDeployment.version - 1;
                          if (prevVersion > 0) {
                            onRollback(env, prevVersion);
                          }
                        }}
                      >
                        Rollback
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className={styles.emptyDeployment}>
                    <CloudOff size={32} className={styles.emptyIcon} />
                    <p>No active deployment</p>
                    <div className={styles.deployForm}>
                      <Select
                        value={String(selectedVersion)}
                        onValueChange={(v) => setSelectedVersion(parseInt(v, 10))}
                        options={versionOptions}
                      />
                      <Button
                        variant="primary"
                        size="sm"
                        icon={<Rocket size={14} />}
                        onClick={() => handleDeploy(env)}
                        loading={deployingEnv === env}
                      >
                        Deploy
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Deployment History */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Deployment History</h3>
        
        <div className={styles.historyTable}>
          <div className={styles.tableHeader}>
            <span>Timestamp</span>
            <span>Environment</span>
            <span>Version</span>
            <span>Action</span>
            <span>User</span>
          </div>
          {safeDeployments.length === 0 ? (
            <div className={styles.emptyHistory}>
              <p>No deployment history</p>
            </div>
          ) : (
            safeDeployments
              .sort((a, b) => new Date(b.deployed_at).getTime() - new Date(a.deployed_at).getTime())
              .slice(0, 10)
              .map((deployment) => (
                <div key={deployment.deployment_id} className={styles.tableRow}>
                  <span>{formatRelativeTime(deployment.deployed_at)}</span>
                  <span>
                    <Badge 
                      variant={ENV_CONFIG[deployment.environment]?.color as 'success' | 'warning' | 'default' | 'info'} 
                      size="sm"
                    >
                      {ENV_CONFIG[deployment.environment]?.label || deployment.environment}
                    </Badge>
                  </span>
                  <span>v{deployment.version}</span>
                  <span>{deployment.is_active ? 'Deploy' : 'Rollback'}</span>
                  <span>{deployment.deployed_by || '-'}</span>
                </div>
              ))
          )}
        </div>
      </section>
    </div>
  );
}
