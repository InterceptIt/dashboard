'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Plus,
  Wallet,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Calendar,
  Bell,
} from 'lucide-react';
import { Button } from '@/components/core';
import { CreateBudgetModal } from '@/components/budget';
import { useBudgets } from '@/lib/hooks';
import { formatCurrency } from '@/lib/utils';
import styles from './page.module.css';

// Mock budget data - used as fallback when API is not available
const mockBudgets = [
  {
    id: '1',
    name: 'Monthly LLM Spend',
    budget_amount: 10000,
    period: 'monthly',
    spent: 5248.37,
    alert_thresholds: [50, 80, 100],
    alerts_sent: [50],
  },
  {
    id: '2',
    name: 'GPT-4 Budget',
    budget_amount: 5000,
    period: 'monthly',
    spent: 2840,
    alert_thresholds: [80, 100],
    alerts_sent: [],
  },
  {
    id: '3',
    name: 'Development Team',
    budget_amount: 3000,
    period: 'monthly',
    spent: 1250,
    alert_thresholds: [50, 80],
    alerts_sent: [50],
  },
];

function getBudgetStatus(spent: number, amount: number) {
  const percentage = (spent / amount) * 100;
  if (percentage >= 100) return { label: 'Exceeded', color: '#DC2626', variant: 'error' as const };
  if (percentage >= 80) return { label: 'Warning', color: '#D97706', variant: 'warning' as const };
  if (percentage >= 50) return { label: 'On Track', color: '#059669', variant: 'success' as const };
  return { label: 'Healthy', color: '#059669', variant: 'success' as const };
}

export default function BudgetPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Try to use real API, fallback to mock data
  const { data: apiBudgets, isLoading, error } = useBudgets();
  
  // Transform API data or use mock data
  const budgets = apiBudgets && apiBudgets.length > 0 ? apiBudgets.map(b => ({
    id: b.id,
    name: b.name,
    budget_amount: b.budget_amount,
    period: b.period,
    spent: b.status?.current_spend || 0,
    alert_thresholds: b.alert_thresholds,
    alerts_sent: [], // Would come from alerts endpoint
  })) : mockBudgets;

  // Calculate totals
  const totalBudget = budgets.reduce((sum, b) => sum + b.budget_amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const overBudgetCount = budgets.filter(b => b.spent >= b.budget_amount).length;
  const warningCount = budgets.filter(b => {
    const pct = (b.spent / b.budget_amount) * 100;
    return pct >= 80 && pct < 100;
  }).length;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Budget Management</h1>
          <p className={styles.subtitle}>Set spending limits and track budget usage</p>
        </div>
        <div className={styles.headerRight}>
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={16} />
            Create Budget
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className={styles.summaryCards}>
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="primary">
            <Wallet size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Total Budget</span>
            <span className={styles.cardValue}>{formatCurrency(totalBudget)}</span>
            <span className={styles.cardSubtext}>{budgets.length} active budget{budgets.length !== 1 ? 's' : ''}</span>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant="info">
            <TrendingUp size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Total Spent</span>
            <span className={styles.cardValue}>{formatCurrency(totalSpent)}</span>
            <span className={styles.cardSubtext}>{((totalSpent / totalBudget) * 100).toFixed(1)}% of budget</span>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant={warningCount > 0 ? 'warning' : 'success'}>
            <AlertTriangle size={20} />
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Warnings</span>
            <span className={styles.cardValue}>{warningCount}</span>
            <span className={styles.cardSubtext}>Approaching limit</span>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} data-variant={overBudgetCount > 0 ? 'error' : 'success'}>
            {overBudgetCount > 0 ? <AlertTriangle size={20} /> : <CheckCircle size={20} />}
          </div>
          <div className={styles.cardContent}>
            <span className={styles.cardLabel}>Over Budget</span>
            <span className={styles.cardValue}>{overBudgetCount}</span>
            <span className={styles.cardSubtext}>{overBudgetCount === 0 ? 'All within limits' : 'Exceeded limit'}</span>
          </div>
        </div>
      </div>

      {/* Budget List */}
      <div className={styles.budgetList}>
        <div className={styles.listHeader}>
          <h3 className={styles.listTitle}>Active Budgets</h3>
          {!isLoading && !error && apiBudgets && apiBudgets.length > 0 && (
            <span className={styles.listSubtitle}>
              Showing {apiBudgets.length} of {apiBudgets.length} budgets
            </span>
          )}
        </div>
        <div className={styles.listContent}>
          {isLoading ? (
            <div className={styles.loading}>
              <div className={styles.loadingSpinner} />
              <p>Loading budgets...</p>
            </div>
          ) : error ? (
            <div className={styles.error}>
              <AlertTriangle size={32} />
              <p>Failed to load budgets</p>
              <span className={styles.errorMessage}>
                {error.message || 'Unable to fetch budget data. Please check that the server is running.'}
              </span>
            </div>
          ) : budgets.map((budget) => {
            const percentage = (budget.spent / budget.budget_amount) * 100;
            const status = getBudgetStatus(budget.spent, budget.budget_amount);
            const remaining = budget.budget_amount - budget.spent;

            return (
              <Link 
                key={budget.id} 
                href={`/budget/${budget.id}`}
                className={styles.budgetItem}
              >
                <div className={styles.budgetMain}>
                  <div className={styles.budgetInfo}>
                    <span className={styles.budgetName}>{budget.name}</span>
                    <span className={styles.budgetMeta}>
                      <Calendar size={12} />
                      {budget.period.charAt(0).toUpperCase() + budget.period.slice(1)}
                    </span>
                  </div>
                  <div className={styles.budgetProgress}>
                    <div className={styles.progressBar}>
                      <div 
                        className={styles.progressFill}
                        style={{ 
                          width: `${Math.min(percentage, 100)}%`,
                          backgroundColor: status.color
                        }}
                      />
                      {budget.alert_thresholds.map((threshold) => (
                        <div 
                          key={threshold}
                          className={styles.progressMarker}
                          style={{ left: `${threshold}%` }}
                        />
                      ))}
                    </div>
                    <div className={styles.progressLabels}>
                      <span>{formatCurrency(budget.spent)} spent</span>
                      <span>{formatCurrency(budget.budget_amount)} limit</span>
                    </div>
                  </div>
                </div>
                <div className={styles.budgetStats}>
                  <div className={styles.budgetStat}>
                    <span className={styles.statLabel}>Remaining</span>
                    <span className={`${styles.statValue} ${remaining < 0 ? styles.negative : ''}`}>
                      {formatCurrency(Math.abs(remaining))}
                      {remaining < 0 && ' over'}
                    </span>
                  </div>
                  <div className={styles.budgetStat}>
                    <span className={styles.statLabel}>Status</span>
                    <span className={styles.statusBadge} style={{ color: status.color }}>
                      {status.label}
                    </span>
                  </div>
                  <div className={styles.budgetStat}>
                    <span className={styles.statLabel}>Alerts</span>
                    <span className={styles.alertsInfo}>
                      <Bell size={12} />
                      {budget.alerts_sent.length}/{budget.alert_thresholds.length} sent
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {budgets.length === 0 && (
        <div className={styles.emptyState}>
          <Wallet size={48} />
          <h3>No budgets configured</h3>
          <p>Create your first budget to start tracking spending limits</p>
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={16} />
            Create Budget
          </Button>
        </div>
      )}

      {/* Create Budget Modal */}
      <CreateBudgetModal 
        isOpen={showCreateModal} 
        onClose={() => setShowCreateModal(false)} 
      />
    </div>
  );
}
