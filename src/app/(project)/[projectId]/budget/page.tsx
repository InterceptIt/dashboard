'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { 
  Wallet, 
  Plus, 
  AlertTriangle, 
  TrendingUp, 
  Target,
  Settings,
  Bell,
  DollarSign,
  Calendar,
  Percent,
} from 'lucide-react';
import { Button, Badge, Input, Select } from '@/components/core';
import { MetricCard } from '@/components/data-display';
import { useProject } from '@/contexts/ProjectContext';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import styles from './page.module.css';
import layoutStyles from '@/components/layout/ProjectLayout.module.css';

// Mock budget data - in real app this would come from API
const mockBudgets = [
  {
    id: '1',
    name: 'Monthly AI Spend',
    amount: 1000,
    spent: 750,
    period: 'monthly',
    status: 'warning',
    alerts: [
      { threshold: 80, triggered: true },
      { threshold: 90, triggered: false },
    ],
  },
  {
    id: '2',
    name: 'Q1 Development Budget',
    amount: 5000,
    spent: 2100,
    period: 'quarterly',
    status: 'healthy',
    alerts: [
      { threshold: 75, triggered: false },
      { threshold: 90, triggered: false },
    ],
  },
];

const periodOptions = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
];

export default function ProjectBudgetPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { currentProject, isLoading: projectLoading } = useProject();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [budgets] = useState(mockBudgets);

  // Calculate totals
  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const overallUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const getBudgetStatus = (spent: number, amount: number) => {
    const percentage = (spent / amount) * 100;
    if (percentage >= 90) return 'critical';
    if (percentage >= 75) return 'warning';
    return 'healthy';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'var(--status-error)';
      case 'warning': return 'var(--status-warning)';
      default: return 'var(--status-success)';
    }
  };

  if (projectLoading) {
    return (
      <div className={styles.page}>
        <div className={layoutStyles.loading}>
          <div className={layoutStyles.loadingSpinner}></div>
          <p>Loading budget...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Budget Management</h1>
          <p className={styles.subtitle}>
            Monitor and control your AI spending with budget limits and alerts
          </p>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="secondary"
            icon={<Settings size={14} />}
          >
            Settings
          </Button>
          <Button
            variant="primary"
            icon={<Plus size={14} />}
            onClick={() => setShowCreateModal(true)}
          >
            Create Budget
          </Button>
        </div>
      </div>

      {/* Content Container */}
      <div className={styles.content}>
        {/* Summary Metrics */}
        <div className={styles.metricsGrid}>
        <MetricCard
          title="Total Budget"
          value={formatCurrency(totalBudget)}
          icon={<Wallet size={16} />}
          subtitle="Across all budgets"
        />
        <MetricCard
          title="Total Spent"
          value={formatCurrency(totalSpent)}
          icon={<DollarSign size={16} />}
          variant={overallUtilization > 75 ? 'warning' : 'default'}
        />
        <MetricCard
          title="Remaining"
          value={formatCurrency(totalRemaining)}
          icon={<Target size={16} />}
          variant={totalRemaining < totalBudget * 0.25 ? 'error' : 'success'}
        />
        <MetricCard
          title="Utilization"
          value={formatPercentage(overallUtilization)}
          icon={<Percent size={16} />}
          variant={overallUtilization > 90 ? 'error' : overallUtilization > 75 ? 'warning' : 'default'}
        />
      </div>

      {/* Active Budgets */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Active Budgets</h2>
          <span className={styles.budgetCount}>{budgets.length} budget{budgets.length !== 1 ? 's' : ''}</span>
        </div>

        {budgets.length === 0 ? (
          <div className={styles.emptyState}>
            <Wallet size={48} />
            <h3>No budgets configured</h3>
            <p>Create your first budget to start monitoring AI spending</p>
            <Button
              variant="primary"
              icon={<Plus size={16} />}
              onClick={() => setShowCreateModal(true)}
            >
              Create Budget
            </Button>
          </div>
        ) : (
          <div className={styles.budgetsList}>
            {budgets.map((budget) => {
              const utilization = (budget.spent / budget.amount) * 100;
              const status = getBudgetStatus(budget.spent, budget.amount);
              const remaining = budget.amount - budget.spent;
              const activeAlerts = budget.alerts.filter(a => a.triggered).length;

              return (
                <div key={budget.id} className={styles.budgetCard}>
                  <div className={styles.budgetHeader}>
                    <div className={styles.budgetInfo}>
                      <h3 className={styles.budgetName}>{budget.name}</h3>
                      <div className={styles.budgetMeta}>
                        <Badge variant="outline" size="sm">
                          <Calendar size={12} />
                          {budget.period}
                        </Badge>
                        {activeAlerts > 0 && (
                          <Badge variant="warning" size="sm">
                            <Bell size={12} />
                            {activeAlerts} alert{activeAlerts !== 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className={styles.budgetActions}>
                      <Button variant="ghost" size="sm">
                        <Settings size={14} />
                      </Button>
                    </div>
                  </div>

                  <div className={styles.budgetProgress}>
                    <div className={styles.progressHeader}>
                      <span className={styles.progressLabel}>
                        {formatCurrency(budget.spent)} of {formatCurrency(budget.amount)}
                      </span>
                      <span 
                        className={styles.progressPercentage}
                        style={{ color: getStatusColor(status) }}
                      >
                        {formatPercentage(utilization)}
                      </span>
                    </div>
                    <div className={styles.progressBar}>
                      <div 
                        className={styles.progressFill}
                        style={{ 
                          width: `${Math.min(utilization, 100)}%`,
                          backgroundColor: getStatusColor(status),
                        }}
                      />
                    </div>
                  </div>

                  <div className={styles.budgetStats}>
                    <div className={styles.stat}>
                      <span className={styles.statLabel}>Remaining</span>
                      <span className={styles.statValue}>
                        {formatCurrency(remaining)}
                      </span>
                    </div>
                    <div className={styles.stat}>
                      <span className={styles.statLabel}>Status</span>
                      <Badge 
                        variant={status === 'critical' ? 'error' : status === 'warning' ? 'warning' : 'success'}
                        size="sm"
                      >
                        {status === 'critical' ? 'Over Budget' : status === 'warning' ? 'At Risk' : 'Healthy'}
                      </Badge>
                    </div>
                    <div className={styles.stat}>
                      <span className={styles.statLabel}>Period</span>
                      <span className={styles.statValue}>
                        {budget.period.charAt(0).toUpperCase() + budget.period.slice(1)}
                      </span>
                    </div>
                  </div>

                  {/* Alert Thresholds */}
                  <div className={styles.budgetAlerts}>
                    <div className={styles.alertsHeader}>
                      <span className={styles.alertsLabel}>Alert Thresholds</span>
                    </div>
                    <div className={styles.alertsList}>
                      {budget.alerts.map((alert, index) => (
                        <div 
                          key={index} 
                          className={`${styles.alertItem} ${alert.triggered ? styles.triggered : ''}`}
                        >
                          <AlertTriangle size={14} />
                          <span>{alert.threshold}%</span>
                          {alert.triggered && (
                            <Badge variant="warning" size="sm">Triggered</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Budget Recommendations */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Recommendations</h2>
        </div>
        <div className={styles.recommendationsList}>
          <div className={styles.recommendation}>
            <div className={styles.recommendationIcon}>
              <TrendingUp size={20} />
            </div>
            <div className={styles.recommendationContent}>
              <h4 className={styles.recommendationTitle}>Optimize Model Usage</h4>
              <p className={styles.recommendationDescription}>
                Consider using GPT-3.5-turbo for simpler tasks to reduce costs by up to 40%
              </p>
            </div>
          </div>
          <div className={styles.recommendation}>
            <div className={styles.recommendationIcon}>
              <Bell size={20} />
            </div>
            <div className={styles.recommendationContent}>
              <h4 className={styles.recommendationTitle}>Set Up Alerts</h4>
              <p className={styles.recommendationDescription}>
                Configure budget alerts at 75% and 90% to avoid unexpected overages
              </p>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Create Budget Modal Placeholder */}
      {showCreateModal && (
        <div className={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>Create Budget</h3>
              <button onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            <div className={styles.modalContent}>
              <div className={styles.formGroup}>
                <label>Budget Name</label>
                <Input placeholder="e.g., Monthly AI Spend" />
              </div>
              <div className={styles.formGroup}>
                <label>Amount</label>
                <Input placeholder="1000" type="number" />
              </div>
              <div className={styles.formGroup}>
                <label>Period</label>
                <Select options={periodOptions} placeholder="Select period" />
              </div>
            </div>
            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button variant="primary">
                Create Budget
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}