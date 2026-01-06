'use client';

import React from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { Button, Badge } from '@/components/core';
import type { PromptVariable } from '@/types';
import styles from './VariablePanel.module.css';

interface VariablePanelProps {
  variables: PromptVariable[];
  onChange?: (variables: PromptVariable[]) => void;
  readOnly?: boolean;
}

export function VariablePanel({ variables, onChange, readOnly = false }: VariablePanelProps) {
  const handleDelete = (index: number) => {
    if (!onChange) return;
    const newVars = [...variables];
    newVars.splice(index, 1);
    onChange(newVars);
  };

  const handleAdd = () => {
    if (!onChange) return;
    onChange([
      ...variables,
      {
        name: `variable_${variables.length + 1}`,
        type: 'string',
        required: false,
      },
    ]);
  };

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h3 className={styles.title}>Variables</h3>
        {!readOnly && (
          <Button variant="ghost" size="sm" icon={<Plus size={14} />} onClick={handleAdd}>
            Add
          </Button>
        )}
      </div>

      <div className={styles.list}>
        {variables.length === 0 ? (
          <p className={styles.empty}>No variables defined</p>
        ) : (
          variables.map((variable, index) => (
            <div key={variable.name} className={styles.variable}>
              <div className={styles.variableHeader}>
                <span className={styles.variableName}>{variable.name}</span>
                {!readOnly && (
                  <button
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(index)}
                    title="Delete variable"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
              <div className={styles.variableMeta}>
                <Badge variant="outline" size="sm">
                  {variable.type}
                </Badge>
                {variable.required && (
                  <Badge variant="info" size="sm">
                    required
                  </Badge>
                )}
              </div>
              {variable.description && (
                <p className={styles.variableDesc}>{variable.description}</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
