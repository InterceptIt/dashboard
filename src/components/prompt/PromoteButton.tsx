'use client';

import React, { useState } from 'react';
import { ArrowUpCircle, CheckCircle, AlertCircle, X } from 'lucide-react';
import { Button, Select } from '@/components/core';
import styles from './PromoteButton.module.css';

type Environment = 'development' | 'staging' | 'production';

interface PromoteButtonProps {
  currentEnvironment: Environment;
  version: number;
  onPromote: (targetEnv: Environment) => Promise<void>;
  disabled?: boolean;
}

const ENVIRONMENT_ORDER: Environment[] = ['development', 'staging', 'production'];

const ENVIRONMENT_LABELS: Record<Environment, string> = {
  development: 'Development',
  staging: 'Staging',
  production: 'Production',
};

export function PromoteButton({
  currentEnvironment,
  version,
  onPromote,
  disabled = false,
}: PromoteButtonProps) {
  const [showDialog, setShowDialog] = useState(false);
  const [targetEnv, setTargetEnv] = useState<Environment | ''>('');
  const [isPromoting, setIsPromoting] = useState(false);
  const [success, setSuccess] = useState(false);

  const currentIndex = ENVIRONMENT_ORDER.indexOf(currentEnvironment);
  const availableTargets = ENVIRONMENT_ORDER.slice(currentIndex + 1);

  const handlePromote = async () => {
    if (!targetEnv) return;
    
    setIsPromoting(true);
    try {
      await onPromote(targetEnv);
      setSuccess(true);
      setTimeout(() => {
        setShowDialog(false);
        setSuccess(false);
        setTargetEnv('');
      }, 1500);
    } catch (error) {
      console.error('Promotion failed:', error);
    } finally {
      setIsPromoting(false);
    }
  };

  if (availableTargets.length === 0) {
    return (
      <Button variant="secondary" size="sm" disabled>
        <CheckCircle size={14} />
        In Production
      </Button>
    );
  }

  if (showDialog) {
    return (
      <div className={styles.dialog}>
        <div className={styles.dialogHeader}>
          <ArrowUpCircle size={20} className={styles.promoteIcon} />
          <span className={styles.dialogTitle}>Promote Version</span>
          <button
            type="button"
            className={styles.closeButton}
            onClick={() => setShowDialog(false)}
          >
            <X size={16} />
          </button>
        </div>

        {success ? (
          <div className={styles.success}>
            <CheckCircle size={24} />
            <span>Successfully promoted to {ENVIRONMENT_LABELS[targetEnv as Environment]}</span>
          </div>
        ) : (
          <>
            <p className={styles.dialogMessage}>
              Promote <strong>v{version}</strong> from{' '}
              <strong>{ENVIRONMENT_LABELS[currentEnvironment]}</strong> to:
            </p>

            <Select
              value={targetEnv}
              onValueChange={(val) => setTargetEnv(val as Environment)}
              options={availableTargets.map(env => ({
                value: env,
                label: ENVIRONMENT_LABELS[env],
              }))}
              placeholder="Select target environment..."
            />

            {targetEnv === 'production' && (
              <div className={styles.warning}>
                <AlertCircle size={14} />
                <span>This will deploy to production immediately</span>
              </div>
            )}

            <div className={styles.dialogActions}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDialog(false)}
                disabled={isPromoting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handlePromote}
                disabled={!targetEnv || isPromoting}
              >
                <ArrowUpCircle size={14} />
                {isPromoting ? 'Promoting...' : 'Promote'}
              </Button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => setShowDialog(true)}
      disabled={disabled}
    >
      <ArrowUpCircle size={14} />
      Promote
    </Button>
  );
}
