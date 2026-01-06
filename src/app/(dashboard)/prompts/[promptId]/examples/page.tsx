'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/core';
import { ExampleList } from '@/components/prompt';
import { 
  usePrompt, 
  usePromptExamples, 
  useCreateExample, 
  useUpdateExample, 
  useDeleteExample,
  useReorderExamples 
} from '@/lib/hooks';
import styles from './page.module.css';

export default function PromptExamplesPage() {
  const params = useParams();
  const promptId = params.promptId as string;

  const { data: prompt, isLoading: promptLoading } = usePrompt(promptId);
  const { data: examples = [], isLoading: examplesLoading } = usePromptExamples(promptId);
  const createExample = useCreateExample();
  const updateExample = useUpdateExample();
  const deleteExample = useDeleteExample();
  const reorderExamples = useReorderExamples();

  const isLoading = promptLoading || examplesLoading;

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>
          <Loader2 size={24} className={styles.spinner} />
          Loading...
        </div>
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>Prompt not found</div>
      </div>
    );
  }

  const activeCount = examples.filter(e => e.is_active).length;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href={`/prompts/${promptId}`} className={styles.backLink}>
            <ArrowLeft size={16} />
            {prompt.display_name || prompt.name}
          </Link>
        </div>
      </div>

      <div className={styles.titleRow}>
        <div>
          <h1 className={styles.title}>Few-Shot Examples</h1>
          <p className={styles.subtitle}>
            {examples.length} examples • {activeCount} active
          </p>
        </div>
      </div>

      <div className={styles.description}>
        <p>
          Few-shot examples help guide the model's responses by providing input/output pairs.
          Drag to reorder examples - the order affects how they appear in the prompt.
        </p>
      </div>

      <ExampleList
        examples={examples}
        isLoading={examplesLoading}
        onAdd={async (example) => {
          await createExample.mutateAsync({
            promptId,
            payload: {
              name: example.name,
              input: example.input,
              output: example.output,
              is_active: example.is_active,
              order_index: example.order_index,
            },
          });
        }}
        onUpdate={async (exampleId, updates) => {
          await updateExample.mutateAsync({
            promptId,
            exampleId,
            payload: updates,
          });
        }}
        onDelete={async (exampleId) => {
          await deleteExample.mutateAsync({ promptId, exampleId });
        }}
        onReorder={async (reorderedExamples) => {
          await reorderExamples.mutateAsync({
            promptId,
            exampleIds: reorderedExamples.map(e => e.example_id),
          });
        }}
      />
    </div>
  );
}
