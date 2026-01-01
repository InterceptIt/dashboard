'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import styles from './ContextUsageChart.module.css';

interface ContextUsageChartProps {
  currentTokens: number;
  maxTokens: number;
  tokenHistory?: { turn: number; tokens: number }[];
  warningThreshold?: number;
}

export function ContextUsageChart({
  currentTokens,
  maxTokens,
  tokenHistory = [],
  warningThreshold = 0.8,
}: ContextUsageChartProps) {
  const percentage = (currentTokens / maxTokens) * 100;
  const isWarning = percentage >= warningThreshold * 100;
  const isCritical = percentage >= 95;

  return (
    <div className={styles.container}>
      {/* Main Gauge */}
      <div className={styles.gauge}>
        <div className={styles.gaugeHeader}>
          <span className={styles.gaugeLabel}>Context Window Usage</span>
          {isWarning && (
            <span className={`${styles.warning} ${isCritical ? styles.critical : ''}`}>
              <AlertTriangle size={14} />
              {isCritical ? 'Critical' : 'Warning'}
            </span>
          )}
        </div>
        <div className={styles.gaugeBar}>
          <div
            className={`${styles.gaugeFill} ${isWarning ? styles.warningFill : ''} ${isCritical ? styles.criticalFill : ''}`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <div className={styles.gaugeStats}>
          <span className={styles.current}>
            {currentTokens.toLocaleString()} tokens used
          </span>
          <span className={styles.max}>
            {maxTokens.toLocaleString()} max
          </span>
        </div>
        <div className={styles.percentage}>
          {percentage.toFixed(1)}%
        </div>
      </div>

      {/* Token History Chart */}
      {tokenHistory.length > 0 && (
        <div className={styles.history}>
          <span className={styles.historyLabel}>Token usage per turn</span>
          <div className={styles.historyChart}>
            {tokenHistory.map((item, index) => {
              const barHeight = (item.tokens / maxTokens) * 100;
              return (
                <div key={item.turn} className={styles.historyBar}>
                  <div
                    className={styles.historyBarFill}
                    style={{ height: `${Math.min(barHeight, 100)}%` }}
                  />
                  <span className={styles.historyBarLabel}>{item.turn}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

