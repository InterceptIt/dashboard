'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, X } from 'lucide-react';
import Link from 'next/link';
import { Button, Input, Textarea, Select } from '@/components/core';
import { useCreatePrompt } from '@/lib/hooks';
import styles from './page.module.css';

export default function NewPromptPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { mutate: createPrompt } = useCreatePrompt();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Prompt name is required');
      return;
    }

    if (!content.trim()) {
      setError('Prompt content is required');
      return;
    }

    setIsSubmitting(true);

    try {
      await createPrompt(
        {
          project_id: projectId,
          name: name.trim(),
          description: description.trim(),
          content: content.trim(),
          category,
          version: 1,
        },
        {
          onSuccess: () => {
            router.push(`/${projectId}/prompts`);
          },
          onError: (err: any) => {
            setError(err.message || 'Failed to create prompt');
            setIsSubmitting(false);
          },
        }
      );
    } catch (err: any) {
      setError(err.message || 'Failed to create prompt');
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <Link href={`/${projectId}/prompts`} className={styles.backLink}>
          <ArrowLeft size={16} />
          Back to Prompts
        </Link>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <h1 className={styles.title}>Create New Prompt</h1>
            <p className={styles.subtitle}>Add a new prompt to your project</p>
          </div>

          {error && (
            <div className={styles.errorBanner}>
              <X size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className={styles.formContent}>
            {/* Name */}
            <div className={styles.formGroup}>
              <label htmlFor="name" className={styles.label}>
                Prompt Name <span className={styles.required}>*</span>
              </label>
              <Input
                id="name"
                type="text"
                placeholder="e.g., Customer Support Response"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            {/* Description */}
            <div className={styles.formGroup}>
              <label htmlFor="description" className={styles.label}>
                Description
              </label>
              <Textarea
                id="description"
                placeholder="Describe what this prompt is used for..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isSubmitting}
                rows={3}
              />
            </div>

            {/* Category */}
            <div className={styles.formGroup}>
              <label htmlFor="category" className={styles.label}>
                Category
              </label>
              <Select
                value={category}
                onValueChange={setCategory}
                options={[
                  { value: 'general', label: 'General' },
                  { value: 'customer-support', label: 'Customer Support' },
                  { value: 'content-generation', label: 'Content Generation' },
                  { value: 'analysis', label: 'Analysis' },
                  { value: 'translation', label: 'Translation' },
                  { value: 'other', label: 'Other' },
                ]}
              />
            </div>

            {/* Content */}
            <div className={styles.formGroup}>
              <label htmlFor="content" className={styles.label}>
                Prompt Content <span className={styles.required}>*</span>
              </label>
              <Textarea
                id="content"
                placeholder="Enter your prompt template here. Use {{variable}} for dynamic content."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={isSubmitting}
                rows={12}
              />
              <p className={styles.hint}>
                Use double curly braces like {{'{{'}}variable{{'}}'}} for variables that will be replaced at runtime.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className={styles.formActions}>
            <Link href={`/${projectId}/prompts`} className={styles.cancelLink}>
              <Button variant="secondary" type="button">
                Cancel
              </Button>
            </Link>
            <Button
              variant="primary"
              type="submit"
              disabled={isSubmitting}
              loading={isSubmitting}
            >
              <Save size={16} />
              Create Prompt
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
