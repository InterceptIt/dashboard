'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, X } from 'lucide-react';
import Link from 'next/link';
import { Button, Input, Textarea } from '@/components/core';
import { useCreatePrompt } from '@/lib/hooks';
import styles from './page.module.css';
import layoutStyles from '@/components/layout/ProjectLayout.module.css';

export default function NewPromptPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;

  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { mutate: createPrompt } = useCreatePrompt();

  // Generate slug from display name
  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleDisplayNameChange = (value: string) => {
    setDisplayName(value);
    // Auto-generate slug from display name if name is empty
    if (!name || name === generateSlug(displayName)) {
      setName(generateSlug(value));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!displayName.trim()) {
      setError('Prompt display name is required');
      return;
    }

    if (!name.trim()) {
      setError('Prompt name (slug) is required');
      return;
    }

    // Validate name is a valid slug
    if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/.test(name.trim())) {
      setError('Prompt name must be a valid slug (lowercase letters, numbers, hyphens only)');
      return;
    }

    if (!content.trim()) {
      setError('Prompt content is required');
      return;
    }

    setIsSubmitting(true);

    createPrompt(
      {
        name: name.trim(),
        display_name: displayName.trim(),
        description: description.trim() || undefined,
        content: content.trim(),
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
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <Link href={`/${projectId}/prompts`} className={styles.backLink}>
            <ArrowLeft size={16} />
            Back to Prompts
          </Link>
        </div>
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
            {/* Display Name */}
            <div className={styles.formGroup}>
              <label htmlFor="displayName" className={styles.label}>
                Prompt Name <span className={styles.required}>*</span>
              </label>
              <Input
                id="displayName"
                type="text"
                placeholder="e.g., Customer Support Response"
                value={displayName}
                onChange={(e) => handleDisplayNameChange(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            {/* Slug (Name) */}
            <div className={styles.formGroup}>
              <label htmlFor="name" className={styles.label}>
                Prompt Slug <span className={styles.required}>*</span>
              </label>
              <Input
                id="name"
                type="text"
                placeholder="e.g., customer-support-response"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
                pattern="[a-z0-9-]+"
              />
              <p className={styles.hint}>
                Unique identifier used in API calls (lowercase, hyphens only). Auto-generated from name above.
              </p>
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
                Use double curly braces like {'{{'}}variable{'}}'} for variables that will be replaced at runtime.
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
