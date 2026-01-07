// =============================================================================
// Intercept Dashboard - Budget API
// =============================================================================

import { apiClient } from './client';

export interface Budget {
  id: string;
  name: string;
  scope_type: 'project' | 'model' | 'team' | 'tag';
  scope_value: string;
  budget_amount: number;
  period: 'daily' | 'weekly' | 'monthly';
  alert_thresholds: number[];
  created_at: string;
  updated_at: string;
}

export interface BudgetStatus {
  budget_id: string;
  current_spend: number;
  percentage_used: number;
  remaining: number;
  forecast_end_of_period: number;
  status: 'healthy' | 'warning' | 'critical' | 'exceeded';
  period_start: string;
  period_end: string;
}

export interface BudgetAlert {
  id: string;
  budget_id: string;
  threshold: number;
  triggered_at: string;
  current_spend: number;
  notified: boolean;
}

export interface BudgetWithStatus extends Budget {
  status: BudgetStatus;
}

export interface CreateBudgetData {
  name: string;
  scope_type: 'project' | 'model' | 'team' | 'tag';
  scope_value: string;
  budget_amount: number;
  period: 'daily' | 'weekly' | 'monthly';
  alert_thresholds?: number[];
}

export interface UpdateBudgetData {
  name?: string;
  budget_amount?: number;
  alert_thresholds?: number[];
}

export const budgetsApi = {
  /**
   * Get all budgets with their current status
   */
  async getBudgets() {
    return apiClient.get<BudgetWithStatus[]>('/budgets');
  },

  /**
   * Get budget by ID with status
   */
  async getBudget(budgetId: string) {
    return apiClient.get<BudgetWithStatus>(`/budgets/${budgetId}`);
  },

  /**
   * Create a new budget
   */
  async createBudget(data: CreateBudgetData) {
    return apiClient.post<Budget>('/budgets', data as unknown as Record<string, unknown>);
  },

  /**
   * Update a budget
   */
  async updateBudget(budgetId: string, data: UpdateBudgetData) {
    return apiClient.patch<Budget>(`/budgets/${budgetId}`, data as unknown as Record<string, unknown>);
  },

  /**
   * Delete a budget
   */
  async deleteBudget(budgetId: string) {
    return apiClient.delete(`/budgets/${budgetId}`);
  },

  /**
   * Get budget alerts history
   */
  async getBudgetAlerts(budgetId: string) {
    return apiClient.get<BudgetAlert[]>(`/budgets/${budgetId}/alerts`);
  },

  /**
   * Get budget spending history (daily breakdown)
   */
  async getBudgetSpending(budgetId: string, params: { start_time?: string; end_time?: string } = {}) {
    return apiClient.get<{ date: string; spend: number }[]>(`/budgets/${budgetId}/spending`, params);
  },
};
