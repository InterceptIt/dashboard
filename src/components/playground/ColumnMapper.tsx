'use client';

import React from 'react';
import { ArrowRight, FileSpreadsheet, AlertCircle, CheckCircle } from 'lucide-react';
import { Select } from '@/components/core';
import type { PromptVariable } from '@/types';
import styles from './ColumnMapper.module.css';

interface ColumnMapperProps {
  csvColumns: string[];
  variables: PromptVariable[];
  mapping: Record<string, string>;
  onMappingChange: (mapping: Record<string, string>) => void;
}

export function ColumnMapper({
  csvColumns,
  variables,
  mapping,
  onMappingChange,
}: ColumnMapperProps) {
  const variableOptions = [
    { value: '', label: '(Skip this column)' },
    { value: '__evaluation__', label: '(Evaluation only)' },
    ...variables.map(v => ({
      value: v.name,
      label: `${v.name}${v.required ? ' *' : ''}`,
    })),
  ];

  const handleChange = (column: string, variable: string) => {
    onMappingChange({
      ...mapping,
      [column]: variable,
    });
  };

  const requiredVariables = variables.filter(v => v.required);
  const mappedVariables = new Set(Object.values(mapping).filter(v => v && v !== '__evaluation__'));
  const unmappedRequired = requiredVariables.filter(v => !mappedVariables.has(v.name));

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Column Mapping</h3>
      <p className={styles.subtitle}>
        Map CSV columns to prompt variables
      </p>

      <div className={styles.mappings}>
        {csvColumns.map(column => (
          <div key={column} className={styles.mappingRow}>
            <div className={styles.columnName}>
              <FileSpreadsheet size={14} className={styles.columnIcon} />
              {column}
            </div>
            <div className={styles.arrow}>
              <ArrowRight size={16} />
            </div>
            <Select
              value={mapping[column] || ''}
              onValueChange={(value) => handleChange(column, value)}
              options={variableOptions}
              placeholder="Select variable..."
              className={styles.variableSelect}
            />
          </div>
        ))}
      </div>

      {unmappedRequired.length > 0 ? (
        <div className={styles.unmapped}>
          <AlertCircle size={16} />
          <span>
            Required variables not mapped: {unmappedRequired.map(v => v.name).join(', ')}
          </span>
        </div>
      ) : (
        <div className={styles.valid}>
          <CheckCircle size={16} />
          <span>All required variables are mapped</span>
        </div>
      )}
    </div>
  );
}
