// =============================================================================
// Intercept Dashboard - Few-Shot Examples List Component
// =============================================================================

'use client';

import React, { useState } from 'react';
import { Plus, GripVertical, Edit2, Copy, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { Button, Badge, Input, Textarea } from '@/components/core';
import { ExampleCard } from './ExampleCard';
import type { FewShotExample } from '@/types';
import styles from './ExampleList.module.css';

interface ExampleListProps {
  examples: FewShotExample[];
  onAdd: (example: Omit<FewShotExample, 'example_id' | 'created_at'>) => void;
  onUpdate: (exampleId: string, updates: Partial<FewShotExample>) => void;
  onDelete: (exampleId: string) => void;
  onReorder: (examples: FewShotExample[]) => void;
  isLoading?: boolean;
}

interface ExampleEditorState {
  name: string;
  input: string;
  output: string;
}

export function ExampleList({
  examples,
  onAdd,
  onUpdate,
  onDelete,
  onReorder,
  isLoading,
}: ExampleListProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newExample, setNewExample] = useState<ExampleEditorState>({
    name: '',
    input: '{}',
    output: '',
  });
  const [draggedId, setDraggedId] = useState<string | null>(null);

  // Ensure examples is always an array
  const safeExamples = Array.isArray(examples) ? examples : [];

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleAddExample = () => {
    try {
      const inputObj = JSON.parse(newExample.input);
      onAdd({
        prompt_id: '',
        name: newExample.name || `Example ${safeExamples.length + 1}`,
        input: inputObj,
        output: newExample.output,
        is_active: true,
        order_index: safeExamples.length,
      });
      setNewExample({ name: '', input: '{}', output: '' });
      setIsAdding(false);
    } catch {
      // Invalid JSON - show error
      alert('Invalid JSON in input field');
    }
  };

  const handleDuplicate = (example: FewShotExample) => {
    onAdd({
      prompt_id: example.prompt_id,
      name: `${example.name} (copy)`,
      input: example.input,
      output: example.output,
      is_active: example.is_active,
      order_index: safeExamples.length,
    });
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) return;

    const draggedIndex = safeExamples.findIndex(ex => ex.example_id === draggedId);
    const targetIndex = safeExamples.findIndex(ex => ex.example_id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newExamples = [...safeExamples];
    const [removed] = newExamples.splice(draggedIndex, 1);
    newExamples.splice(targetIndex, 0, removed);

    // Update order_index
    const reordered = newExamples.map((ex, idx) => ({
      ...ex,
      order_index: idx,
    }));

    onReorder(reordered);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
  };

  const activeCount = safeExamples.filter(ex => ex.is_active).length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerInfo}>
          <h3 className={styles.title}>Few-Shot Examples</h3>
          <span className={styles.subtitle}>
            Drag to reorder • {activeCount} example{activeCount !== 1 ? 's' : ''} active
          </span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Plus size={14} />}
          onClick={() => setIsAdding(true)}
          disabled={isLoading}
        >
          Add Example
        </Button>
      </div>

      {/* Add New Example Form */}
      {isAdding && (
        <div className={styles.addForm}>
          <div className={styles.formHeader}>
            <h4>New Example</h4>
            <button
              className={styles.closeButton}
              onClick={() => setIsAdding(false)}
            >
              ×
            </button>
          </div>
          <div className={styles.formField}>
            <label>Name</label>
            <Input
              placeholder="Example name"
              value={newExample.name}
              onChange={(e) => setNewExample(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>
          <div className={styles.formField}>
            <label>Input (JSON)</label>
            <Textarea
              placeholder='{"user_message": "Hello"}'
              value={newExample.input}
              onChange={(e) => setNewExample(prev => ({ ...prev, input: e.target.value }))}
              rows={3}
            />
          </div>
          <div className={styles.formField}>
            <label>Expected Output</label>
            <Textarea
              placeholder="The expected response..."
              value={newExample.output}
              onChange={(e) => setNewExample(prev => ({ ...prev, output: e.target.value }))}
              rows={4}
            />
          </div>
          <div className={styles.formActions}>
            <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleAddExample}>
              Add Example
            </Button>
          </div>
        </div>
      )}

      {/* Examples List */}
      <div className={styles.list}>
        {safeExamples.length === 0 && !isAdding ? (
          <div className={styles.empty}>
            <p>No examples yet</p>
            <p className={styles.emptyHint}>
              Add few-shot examples to improve model responses
            </p>
          </div>
        ) : (
          safeExamples
            .sort((a, b) => a.order_index - b.order_index)
            .map((example, index) => (
              <ExampleCard
                key={example.example_id}
                example={example}
                index={index}
                isExpanded={expandedIds.has(example.example_id)}
                isEditing={editingId === example.example_id}
                isDragging={draggedId === example.example_id}
                onToggleExpand={() => toggleExpanded(example.example_id)}
                onEdit={() => setEditingId(example.example_id)}
                onCancelEdit={() => setEditingId(null)}
                onSaveEdit={(updates) => {
                  onUpdate(example.example_id, updates);
                  setEditingId(null);
                }}
                onToggleActive={() => onUpdate(example.example_id, { is_active: !example.is_active })}
                onDuplicate={() => handleDuplicate(example)}
                onDelete={() => onDelete(example.example_id)}
                onDragStart={(e) => handleDragStart(e, example.example_id)}
                onDragOver={(e) => handleDragOver(e, example.example_id)}
                onDragEnd={handleDragEnd}
              />
            ))
        )}
      </div>
    </div>
  );
}
