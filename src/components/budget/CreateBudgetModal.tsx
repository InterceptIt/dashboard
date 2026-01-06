'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { budgetsApi } from '@/lib/api';
import { Button, Input, Select } from '@/components/core';
import styles from './CreateBudgetModal.module.css';

const budgetSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  scope_type: z.enum(['project', 'model', 'team', 'tag']),
  scope_value: z.string().min(1, 'Scope value is required'),
  budget_amount: z.number().min(1, 'Budget must be greater than 0'),
  period: z.enum(['daily', 'weekly', 'monthly']),
  alert_thresholds: z.array(z.number()).default([50, 80, 100]),
});

type BudgetFormData = z.infer<typeof budgetSchema>;

interface CreateBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateBudgetModal({ isOpen, onClose }: CreateBudgetModalProps) {
  const queryClient = useQueryClient();
  const [customThresholds, setCustomThresholds] = useState('50, 80, 100');

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
    watch,
  } = useForm<BudgetFormData>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      scope_type: 'project',
      period: 'monthly',
      alert_thresholds: [50, 80, 100],
    },
  });

  const scopeType = watch('scope_type');

  const createMutation = useMutation({
    mutationFn: (data: BudgetFormData) => budgetsApi.createBudget(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      reset();
      setCustomThresholds('50, 80, 100');
      onClose();
    },
  });

  const onSubmit = (data: BudgetFormData) => {
    // Parse custom thresholds
    const thresholds = customThresholds
      .split(',')
      .map((t) => parseInt(t.trim(), 10))
      .filter((t) => !isNaN(t) && t > 0 && t <= 100);

    createMutation.mutate({
      ...data,
      alert_thresholds: thresholds.length > 0 ? thresholds : [50, 80, 100],
    });
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Create Budget</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>
              Budget Name <span className={styles.required}>*</span>
            </label>
            <Input
              {...register('name')}
              placeholder="e.g., Monthly LLM Spend"
              error={errors.name?.message}
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>
                Scope Type <span className={styles.required}>*</span>
              </label>
              <Controller
                name="scope_type"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    options={[
                      { value: 'project', label: 'Project-wide' },
                      { value: 'model', label: 'By Model' },
                      { value: 'team', label: 'By Team' },
                      { value: 'tag', label: 'By Tag' },
                    ]}
                  />
                )}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>
                {scopeType === 'project' && 'Project ID'}
                {scopeType === 'model' && 'Model Name'}
                {scopeType === 'team' && 'Team Name'}
                {scopeType === 'tag' && 'Tag Value'}
                {' '}
                <span className={styles.required}>*</span>
              </label>
              <Input
                {...register('scope_value')}
                placeholder={
                  scopeType === 'project'
                    ? 'project-id'
                    : scopeType === 'model'
                    ? 'gpt-4'
                    : scopeType === 'team'
                    ? 'ml-team'
                    : 'production'
                }
                error={errors.scope_value?.message}
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>
                Budget Amount (USD) <span className={styles.required}>*</span>
              </label>
              <Input
                {...register('budget_amount', { valueAsNumber: true })}
                type="number"
                step="0.01"
                min="1"
                placeholder="10000"
                error={errors.budget_amount?.message}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>
                Period <span className={styles.required}>*</span>
              </label>
              <Controller
                name="period"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    options={[
                      { value: 'daily', label: 'Daily' },
                      { value: 'weekly', label: 'Weekly' },
                      { value: 'monthly', label: 'Monthly' },
                    ]}
                  />
                )}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Alert Thresholds (%)</label>
            <Input
              value={customThresholds}
              onChange={(e) => setCustomThresholds(e.target.value)}
              placeholder="50, 80, 100"
              helperText="Comma-separated percentages (e.g., 50, 80, 100)"
            />
          </div>

          <div className={styles.info}>
            <p className={styles.infoText}>
              💡 <strong>Tip:</strong> Budget will reset at the start of each period.
              Alerts will be sent when spending crosses the defined thresholds.
            </p>
          </div>

          {createMutation.isError && (
            <div className={styles.error}>
              Failed to create budget. Please try again.
            </div>
          )}

          <div className={styles.actions}>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Budget'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

