'use client';

import React, { useState } from 'react';
import { X, Building2, Users, Settings, Loader2 } from 'lucide-react';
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
  team_members: string[];
  settings: {
    model_preferences: string[];
    cost_limit_monthly: number;
    enable_analytics: boolean;
  };
}

const DEFAULT_FORM_DATA: ProjectFormData = {
  name: '',
  display_name: '',
  description: '',
  team_members: [],
  settings: {
    model_preferences: ['gpt-4'],
    cost_limit_monthly: 1000,
    enable_analytics: true,
  },
};

export function ProjectCreateModal({ isOpen, onClose }: ProjectCreateModalProps) {
  const { createProject } = useProject();
  const [formData, setFormData] = useState<ProjectFormData>(DEFAULT_FORM_DATA);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  const handleInputChange = (field: keyof ProjectFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    setError(null);
  };

  const handleSettingsChange = (field: keyof ProjectFormData['settings'], value: any) => {
    setFormData(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        [field]: value,
      },
    }));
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
    setStep(1);
    setError(null);
    setIsSubmitting(false);
    onClose();
  };

  const nextStep = () => {
    if (step === 1 && !formData.display_name.trim()) {
      setError('Project name is required');
      return;
    }
    setStep(step + 1);
    setError(null);
  };

  const prevStep = () => {
    setStep(step - 1);
    setError(null);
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

        <div className={styles.steps}>
          <div className={`${styles.step} ${step >= 1 ? styles.active : ''}`}>
            <div className={styles.stepNumber}>1</div>
            <span>Basic Info</span>
          </div>
          <div className={styles.stepDivider}></div>
          <div className={`${styles.step} ${step >= 2 ? styles.active : ''}`}>
            <div className={styles.stepNumber}>2</div>
            <span>Configuration</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {step === 1 && (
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
          )}

          {step === 2 && (
            <div className={styles.stepContent}>
              <div className={styles.field}>
                <label className={styles.label}>
                  <Settings size={16} />
                  Model Preferences
                </label>
                <div className={styles.checkboxGroup}>
                  {['gpt-4', 'gpt-3.5-turbo', 'claude-3-opus', 'claude-3-sonnet'].map((model) => (
                    <label key={model} className={styles.checkbox}>
                      <input
                        type="checkbox"
                        checked={formData.settings.model_preferences.includes(model)}
                        onChange={(e) => {
                          const preferences = e.target.checked
                            ? [...formData.settings.model_preferences, model]
                            : formData.settings.model_preferences.filter(m => m !== model);
                          handleSettingsChange('model_preferences', preferences);
                        }}
                      />
                      <span>{model}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  Monthly Cost Limit ($)
                </label>
                <input
                  type="number"
                  className={styles.input}
                  value={formData.settings.cost_limit_monthly}
                  onChange={(e) => handleSettingsChange('cost_limit_monthly', parseInt(e.target.value) || 0)}
                  min="0"
                  step="100"
                />
                <p className={styles.hint}>
                  Set a monthly spending limit for this project
                </p>
              </div>

              <div className={styles.field}>
                <label className={styles.checkbox}>
                  <input
                    type="checkbox"
                    checked={formData.settings.enable_analytics}
                    onChange={(e) => handleSettingsChange('enable_analytics', e.target.checked)}
                  />
                  <span>Enable Analytics</span>
                </label>
                <p className={styles.hint}>
                  Collect detailed analytics and performance metrics
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className={styles.error}>
              {error}
            </div>
          )}

          <div className={styles.actions}>
            {step > 1 && (
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={prevStep}
                disabled={isSubmitting}
              >
                Back
              </button>
            )}
            
            <div className={styles.actionsSpacer} />

            {step < 2 ? (
              <button
                type="button"
                className={styles.primaryButton}
                onClick={nextStep}
              >
                Next
              </button>
            ) : (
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
            )}
          </div>
        </form>
      </div>
    </div>
  );
}