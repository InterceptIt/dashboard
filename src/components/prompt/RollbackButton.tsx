'use client';

import React, { useState } from 'react';
import { RotateCcw, AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/core';
import styles from './RollbackButton.module.css';

interface RollbackButtonProps {
  currentVersion: number;
  targetVersion: number;
  onRollback: () => Promise<void>;
  disabled?: boolean;
}

export function RollbackButton({
  currentVersion,
  targetVersion,
  onRollback,
  disabled = false,
}: RollbackButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isRollingBack, setIsRollingBack] = useState(false);

  const handleRollback = async () => {
    setIsRollingBack(true);
    try {
      await onRollback();
      setShowConfirm(false);
    } catch (error) {
      console.error('Rollback failed:', error);
    } finally {
      setIsRollingBack(false);
    }
  };

  if (showConfirm) {
    return (
      <div className={styles.confirmDialog}>
        <div className={styles.confirmHeader}>
          <AlertTriangle size={20} className={styles.warningIcon} />
          <span className={styles.confirmTitle}>Confirm Rollback</span>
          <button
            type="button"
            className={styles.closeButton}
            onClick={() => setShowConfirm(false)}
          >
            <X size={16} />
          </button>
        </div>
        <p className={styles.confirmMessage}>
          This will rollback from <strong>v{currentVersion}</strong> to{' '}
          <strong>v{targetVersion}</strong>. A new version will be created with
          the content from v{targetVersion}.
        </p>
        <div className={styles.confirmActions}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowConfirm(false)}
            disabled={isRollingBack}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleRollback}
            disabled={isRollingBack}
          >
            <RotateCcw size={14} />
            {isRollingBack ? 'Rolling back...' : 'Confirm Rollback'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => setShowConfirm(true)}
      disabled={disabled}
    >
      <RotateCcw size={14} />
      Rollback to v{targetVersion}
    </Button>
  );
}
