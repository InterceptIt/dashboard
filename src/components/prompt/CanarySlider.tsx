'use client';

import React, { useState, useCallback } from 'react';
import { GitBranch, AlertCircle } from 'lucide-react';
import styles from './CanarySlider.module.css';

interface CanarySliderProps {
  currentVersion: number;
  canaryVersion: number;
  canaryPercentage: number;
  onChange: (percentage: number) => void;
  disabled?: boolean;
}

export function CanarySlider({
  currentVersion,
  canaryVersion,
  canaryPercentage,
  onChange,
  disabled = false,
}: CanarySliderProps) {
  const [localValue, setLocalValue] = useState(canaryPercentage);
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    setLocalValue(value);
  }, []);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    if (localValue !== canaryPercentage) {
      onChange(localValue);
    }
  }, [localValue, canaryPercentage, onChange]);

  const handleMouseDown = useCallback(() => {
    setIsDragging(true);
  }, []);

  const stablePercentage = 100 - localValue;

  return (
    <div className={`${styles.container} ${disabled ? styles.disabled : ''}`}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <GitBranch size={16} className={styles.icon} />
          <span className={styles.title}>Traffic Split</span>
        </div>
        {isDragging && (
          <span className={styles.dragging}>Release to apply</span>
        )}
      </div>

      <div className={styles.versions}>
        <div className={styles.version}>
          <span className={styles.versionLabel}>v{currentVersion}</span>
          <span className={styles.versionBadge}>stable</span>
          <span className={styles.versionPercent}>{stablePercentage}%</span>
        </div>
        <div className={styles.version}>
          <span className={styles.versionLabel}>v{canaryVersion}</span>
          <span className={`${styles.versionBadge} ${styles.canary}`}>canary</span>
          <span className={styles.versionPercent}>{localValue}%</span>
        </div>
      </div>

      <div className={styles.sliderContainer}>
        <div className={styles.track}>
          <div 
            className={styles.stableFill} 
            style={{ width: `${stablePercentage}%` }}
          />
          <div 
            className={styles.canaryFill} 
            style={{ width: `${localValue}%` }}
          />
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={localValue}
          onChange={handleChange}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchEnd={handleMouseUp}
          disabled={disabled}
          className={styles.slider}
        />
      </div>

      <div className={styles.presets}>
        {[0, 10, 25, 50, 100].map(preset => (
          <button
            key={preset}
            type="button"
            className={`${styles.preset} ${localValue === preset ? styles.active : ''}`}
            onClick={() => {
              setLocalValue(preset);
              onChange(preset);
            }}
            disabled={disabled}
          >
            {preset}%
          </button>
        ))}
      </div>

      {localValue > 50 && (
        <div className={styles.warning}>
          <AlertCircle size={14} />
          <span>More than 50% traffic to canary version</span>
        </div>
      )}
    </div>
  );
}
