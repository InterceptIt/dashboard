'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { 
  Plus,
  Wallet,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Calendar,
  MoreVertical,
  Bell,
} from 'lucide-react';
import { Button, Select } from '@/components/core';
import { useCostSummary, useDailyCosts } from '@/lib/hooks';
import { formatCurrency } from '@/lib/utils';
import styles from './page.module.css';

// Mock budget data - in real app this would come from API
const mockBudgets = [
  {
    id: '1',
    name: 'Monthly LLM Spend',
    amount: 10000,
    period: 'monthly',
    spent: 5248.37,
    alerts: [50, 80, 100],
    alertsSent: [50],
    createdAt: '2025-12-01',
  },
  {
    id: '2',
    name: 'GPT-4 Budget',
    amount: 5000,
    period: 'monthly',
    spent: 2840,
    alerts: [80, 100],
    alertsSent: [],
    createdAt: '2025-12-01',
  },
  {
    id: '3',
    name: 'Development Team',
    amount: 3000,
    period: 'monthly',
    spent: 1250,
    alerts: [50, 80],
    alertsSent: [50],
    createdAt: '2025-12-15',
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

  // Calculate totals
  const totalBudget = mockBudgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = mockBudgets.reduce((sum, b) => sum + b.spent, 0);
  const overBudgetCount = mockBudgets.filter(b => b.spent >= b.amount).length;
  const warningCount = mockBudgets.filter(b => {
    const pct = (b.spent / b.amount) * 100;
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
            <span className={styles.cardSubtext}>{mockBudgets.length} active budgets</span>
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
        </div>
        <div className={styles.listContent}>
          {mockBudgets.map((budget) => {
            const percentage = (budget.spent / budget.amount) * 100;
            const status = getBudgetStatus(budget.spent, budget.amount);
            const remaining = budget.amount - budget.spent;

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
                      {budget.alerts.map((threshold) => (
                        <div 
                          key={threshold}
                          className={styles.progressMarker}
                          style={{ left: `${threshold}%` }}
                        />
                      ))}
                    </div>
                    <div className={styles.progressLabels}>
                      <span>{formatCurrency(budget.spent)} spent</span>
                      <span>{formatCurrency(budget.amount)} limit</span>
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
                      {budget.alertsSent.length}/{budget.alerts.length} sent
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {mockBudgets.length === 0 && (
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
    </div>
  );
}
