'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { Button, Input } from '@/components/core';
import { PromptEditor, VariablePanel } from '@/components/prompt';
import { useCreatePrompt } from '@/lib/hooks';
import type { PromptVariable } from '@/types';
import styles from './page.module.css';

export default function NewPromptPage() {
  const router = useRouter();
  const createPrompt = useCreatePrompt();

  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('You are a helpful assistant.\n\n{{user_message}}');
  const [variables, setVariables] = useState<PromptVariable[]>([
    { name: 'user_message', type: 'string', required: true, description: 'The user message' },
  ]);
  const [tags, setTags] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return;

    try {
      const result = await createPrompt.mutateAsync({
        name: name.trim().toLowerCase().replace(/\s+/g, '-'),
        display_name: displayName.trim() || name.trim(),
        description: description.trim() || undefined,
        content,
        variables,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      });
      
      router.push(`/prompts/${result.prompt_id}`);
    } catch (error) {
      console.error('Failed to create prompt:', error);
    }
  };

  const isValid = name.trim().length > 0 && content.trim().length > 0;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href="/prompts" className={styles.backLink}>
            <ArrowLeft size={16} />
          </Link>
          <div className={styles.headerInfo}>
            <h1 className={styles.title}>Create New Prompt</h1>
            <p className={styles.subtitle}>Define a reusable prompt template</p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <Button variant="ghost" onClick={() => router.push('/prompts')}>
            Cancel
          </Button>
          <Button
            variant="primary"
            icon={<Save size={14} />}
            onClick={handleCreate}
            loading={createPrompt.isPending}
            disabled={!isValid}
          >
            Create Prompt
          </Button>
        </div>
      </div>

      {/* Form */}
      <div className={styles.form}>
        <div className={styles.formSection}>
          <h3 className={styles.sectionTitle}>Basic Info</h3>
          <div className={styles.formGrid}>
            <Input
              label="Name"
              placeholder="my-prompt-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={name && !name.match(/^[a-z0-9-]+$/) ? 'Use lowercase letters, numbers, and hyphens only' : undefined}
            />
            <Input
              label="Display Name"
              placeholder="My Prompt Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <Input
            label="Description"
            placeholder="What does this prompt do?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Input
            label="Tags"
            placeholder="tag1, tag2, tag3"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </div>

        <div className={styles.editorSection}>
          <h3 className={styles.sectionTitle}>Prompt Content</h3>
          <div className={styles.editorLayout}>
            <div className={styles.editorMain}>
              <PromptEditor
                value={content}
                onChange={setContent}
                height="400px"
              />
            </div>
            <aside className={styles.editorSidebar}>
              <VariablePanel
                variables={variables}
                onChange={setVariables}
              />
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
