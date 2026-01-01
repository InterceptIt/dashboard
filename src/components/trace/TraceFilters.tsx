'use client';

import React from 'react';
import { X, Filter } from 'lucide-react';
import { Button, Badge } from '@/components/core';
import type { TraceStatus } from '@/types';
import styles from './TraceFilters.module.css';

interface TraceFiltersProps {
  selectedStatuses: TraceStatus[];
  onStatusChange: (statuses: TraceStatus[]) => void;
  selectedModels: string[];
  onModelsChange: (models: string[]) => void;
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  onClearAll: () => void;
}

const statusOptions: { value: TraceStatus; label: string; count?: number }[] = [
  { value: 'success', label: 'Success' },
  { value: 'error', label: 'Error' },
  { value: 'running', label: 'Running' },
  { value: 'pending', label: 'Pending' },
  { value: 'timeout', label: 'Timeout' },
];

const modelOptions = [
  'gpt-4',
  'gpt-4-turbo',
  'gpt-3.5-turbo',
  'claude-3-opus',
  'claude-3-sonnet',
  'gemini-pro',
];

export function TraceFilters({
  selectedStatuses,
  onStatusChange,
  selectedModels,
  onModelsChange,
  selectedTags,
  onTagsChange,
  onClearAll,
}: TraceFiltersProps) {
  const hasFilters =
    selectedStatuses.length > 0 ||
    selectedModels.length > 0 ||
    selectedTags.length > 0;

  const toggleStatus = (status: TraceStatus) => {
    if (selectedStatuses.includes(status)) {
      onStatusChange(selectedStatuses.filter((s) => s !== status));
    } else {
      onStatusChange([...selectedStatuses, status]);
    }
  };

  const toggleModel = (model: string) => {
    if (selectedModels.includes(model)) {
      onModelsChange(selectedModels.filter((m) => m !== model));
    } else {
      onModelsChange([...selectedModels, model]);
    }
  };

  const removeTag = (tag: string) => {
    onTagsChange(selectedTags.filter((t) => t !== tag));
  };

  return (
    <div className={styles.filters}>
      <div className={styles.header}>
        <div className={styles.title}>
          <Filter size={16} />
          <span>Filters</span>
        </div>
        {hasFilters && (
          <button className={styles.clearBtn} onClick={onClearAll}>
            Clear all
          </button>
        )}
      </div>

      {/* Status Filter */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Status</h4>
        <div className={styles.options}>
          {statusOptions.map((option) => (
            <label key={option.value} className={styles.checkbox}>
              <input
                type="checkbox"
                checked={selectedStatuses.includes(option.value)}
                onChange={() => toggleStatus(option.value)}
              />
              <span className={styles.checkboxLabel}>{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Model Filter */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Model</h4>
        <div className={styles.options}>
          {modelOptions.map((model) => (
            <label key={model} className={styles.checkbox}>
              <input
                type="checkbox"
                checked={selectedModels.includes(model)}
                onChange={() => toggleModel(model)}
              />
              <span className={styles.checkboxLabel}>{model}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Tags */}
      {selectedTags.length > 0 && (
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Tags</h4>
          <div className={styles.tags}>
            {selectedTags.map((tag) => (
              <Badge key={tag} variant="outline" size="sm">
                {tag}
                <button
                  className={styles.tagRemove}
                  onClick={() => removeTag(tag)}
                >
                  <X size={10} />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

