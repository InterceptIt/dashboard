// =============================================================================
// Intercept Dashboard - Example Card Component
// =============================================================================

'use client';

import React, { useState } from 'react';
import { GripVertical, Edit2, Copy, Trash2, ChevronDown, ChevronRight, Check, X } from 'lucide-react';
import { Button, Input, Textarea } from '@/components/core';
import type { FewShotExample } from '@/types';
import styles from './ExampleList.module.css';

interface ExampleCardProps {
  example: FewShotExample;
  index: number;
  isExpanded: boolean;
  isEditing: boolean;
  isDragging: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: (updates: Partial<FewShotExample>) => void;
  onToggleActive: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragEnd: () => void;
}

export function ExampleCard({
  example,
  index,
  isExpanded,
  isEditing,
  isDragging,
  onToggleExpand,
  onEdit,
  onCancelEdit,
  onSaveEdit,
  onToggleActive,
  onDuplicate,
  onDelete,
  onDragStart,
  onDragOver,
  onDragEnd,
}: ExampleCardProps) {
  const [editState, setEditState] = useState({
    name: example.name,
    input: JSON.stringify(example.input, null, 2),
    output: example.output,
  });

  const handleSave = () => {
    try {
      const inputObj = JSON.parse(editState.input);
      onSaveEdit({
        name: editState.name,
        input: inputObj,
        output: editState.output,
      });
    } catch {
      alert('Invalid JSON in input field');
    }
  };

  return (
    <div
      className={`${styles.card} ${isDragging ? styles.dragging : ''} ${!example.is_active ? styles.inactive : ''}`}
      draggable={!isEditing}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div className={styles.cardHeader}>
        <div className={styles.cardLeft}>
          <div className={styles.dragHandle}>
            <GripVertical size={14} />
          </div>
          <button className={styles.expandButton} onClick={onToggleExpand}>
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          <span className={styles.cardIndex}>#{index + 1}</span>
          {isEditing ? (
            <Input
              value={editState.name}
              onChange={(e) => setEditState(prev => ({ ...prev, name: e.target.value }))}
              className={styles.nameInput}
            />
          ) : (
            <span className={styles.cardName}>{example.name}</span>
          )}
        </div>
        <div className={styles.cardRight}>
          <label className={styles.activeToggle}>
            <input
              type="checkbox"
              checked={example.is_active}
              onChange={onToggleActive}
            />
            <span>Active</span>
          </label>
          {isEditing ? (
            <>
              <Button variant="ghost" size="sm" icon={<X size={14} />} onClick={onCancelEdit} />
              <Button variant="primary" size="sm" icon={<Check size={14} />} onClick={handleSave} />
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" icon={<Edit2 size={14} />} onClick={onEdit} />
              <Button variant="ghost" size="sm" icon={<Copy size={14} />} onClick={onDuplicate} />
              <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} onClick={onDelete} />
            </>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className={styles.cardContent}>
          <div className={styles.section}>
            <label className={styles.sectionLabel}>INPUT</label>
            {isEditing ? (
              <Textarea
                value={editState.input}
                onChange={(e) => setEditState(prev => ({ ...prev, input: e.target.value }))}
                rows={4}
                className={styles.codeInput}
              />
            ) : (
              <pre className={styles.codeBlock}>
                {JSON.stringify(example.input, null, 2)}
              </pre>
            )}
          </div>
          <div className={styles.section}>
            <label className={styles.sectionLabel}>OUTPUT</label>
            {isEditing ? (
              <Textarea
                value={editState.output}
                onChange={(e) => setEditState(prev => ({ ...prev, output: e.target.value }))}
                rows={4}
              />
            ) : (
              <div className={styles.outputBlock}>{example.output}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
