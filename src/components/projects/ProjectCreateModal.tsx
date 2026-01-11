'use client';

import React, { useState } from 'react';
import { X, Building2, Loader2 } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import styles from './ProjectCreateModal.module.css';

interface ProjectCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ProjectFormData {
  name: string;
  display_name: string;
  description: string;
}

const DEFAULT_FORM_DATA: ProjectFormData = {
  name: '',
  display_name: '',
  description: '',
};

export function ProjectCreateModal({ isOpen, onClose }: ProjectCreateModalProps) {
  const { createProject } = useProject();
  const [formData, setFormData] = useState<ProjectFormData>(DEFAULT_FORM_DATA);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (field: keyof ProjectFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    setError(null);
  };

  const generateProjectName = (displayName: string) => {
    return displayName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleDisplayNameChange = (displayName: string) => {
    handleInputChange('display_name', displayName);
    if (!formData.name || formData.name === generateProjectName(formData.display_name)) {
      handleInputChange('name', generateProjectName(displayName));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.display_name.trim()) {
      setError('Project name is required');
      return;
    }

    if (!formData.name.trim()) {
      setError('Project identifier is required');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await createProject(formData);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData(DEFAULT_FORM_DATA);
    setError(null);
    setIsSubmitting(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.icon}>
              <Building2 size={20} />
            </div>
            <div>
              <h2 className={styles.title}>Create New Project</h2>
              <p className={styles.subtitle}>
                Set up a new project to organize your AI traces and analytics
              </p>
            </div>
          </div>
          <button className={styles.closeButton} onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.stepContent}>
            <div className={styles.field}>
              <label className={styles.label}>
                Project Name *
              </label>
              <input
                type="text"
                className={styles.input}
                value={formData.display_name}
                onChange={(e) => handleDisplayNameChange(e.target.value)}
                placeholder="My AI Assistant"
                maxLength={200}
                autoFocus
              />
              <p className={styles.hint}>
                A human-readable name for your project
              </p>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>
                Project Identifier
              </label>
              <input
                type="text"
                className={styles.input}
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="my-ai-assistant"
                maxLength={100}
                pattern="[a-z0-9-]+"
              />
              <p className={styles.hint}>
                Unique identifier used in URLs and API calls (lowercase, hyphens only)
              </p>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>
                Description
              </label>
              <textarea
                className={styles.textarea}
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Describe what this project is for..."
                maxLength={500}
                rows={3}
              />
            </div>
          </div>

          {error && (
            <div className={styles.error}>
              {error}
            </div>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            
            <button
              type="submit"
              className={styles.primaryButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className={styles.spinner} />
                  Creating...
                </>
              ) : (
                'Create Project'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}