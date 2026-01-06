'use client';

import React from 'react';
import { ThumbsUp, Trophy, Check } from 'lucide-react';
import styles from './WinnerSelector.module.css';

interface WinnerSelectorProps {
  models: string[];
  selectedWinner: string | null;
  onSelectWinner: (model: string) => void;
}

export function WinnerSelector({
  models,
  selectedWinner,
  onSelectWinner,
}: WinnerSelectorProps) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Trophy size={16} className={styles.icon} />
        <span className={styles.title}>Select Winner</span>
      </div>
      <div className={styles.options}>
        {models.map(model => (
          <button
            key={model}
            type="button"
            className={`${styles.option} ${selectedWinner === model ? styles.selected : ''}`}
            onClick={() => onSelectWinner(model)}
          >
            {selectedWinner === model ? (
              <Check size={14} className={styles.checkIcon} />
            ) : (
              <ThumbsUp size={14} />
            )}
            <span>{model}</span>
          </button>
        ))}
      </div>
      {selectedWinner && (
        <p className={styles.feedback}>
          You selected <strong>{selectedWinner}</strong> as the best response
        </p>
      )}
    </div>
  );
}
