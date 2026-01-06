// =============================================================================
// Intercept Dashboard - Budget Hooks
// =============================================================================

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { budgetsApi, type CreateBudgetData, type UpdateBudgetData } from '@/lib/api/budgets';

export const budgetKeys = {
  all: ['budgets'] as const,
  list: () => [...budgetKeys.all, 'list'] as const,
  detail: (id: string) => [...budgetKeys.all, 'detail', id] as const,
  alerts: (id: string) => [...budgetKeys.all, 'alerts', id] as const,
  spending: (id: string, params?: { start_time?: string; end_time?: string }) => 
    [...budgetKeys.all, 'spending', id, params] as const,
};

/**
 * Hook to fetch all budgets
 */
export function useBudgets() {
  return useQuery({
    queryKey: budgetKeys.list(),
    queryFn: async () => {
      const response = await budgetsApi.getBudgets();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch budgets');
      }
      return response.data!;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

/**
 * Hook to fetch a single budget with status
 */
export function useBudget(budgetId: string) {
  return useQuery({
    queryKey: budgetKeys.detail(budgetId),
    queryFn: async () => {
      const response = await budgetsApi.getBudget(budgetId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch budget');
      }
      return response.data!;
    },
    enabled: !!budgetId,
    refetchInterval: 10000, // Refresh every 10 seconds for real-time status
  });
}

/**
 * Hook to fetch budget alerts
 */
export function useBudgetAlerts(budgetId: string) {
  return useQuery({
    queryKey: budgetKeys.alerts(budgetId),
    queryFn: async () => {
      const response = await budgetsApi.getBudgetAlerts(budgetId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch budget alerts');
      }
      return response.data!;
    },
    enabled: !!budgetId,
    refetchInterval: 30000,
  });
}

/**
 * Hook to fetch budget spending history
 */
export function useBudgetSpending(budgetId: string, params: { start_time?: string; end_time?: string } = {}) {
  return useQuery({
    queryKey: budgetKeys.spending(budgetId, params),
    queryFn: async () => {
      const response = await budgetsApi.getBudgetSpending(budgetId, params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch budget spending');
      }
      return response.data!;
    },
    enabled: !!budgetId,
    refetchInterval: 60000,
  });
}

/**
 * Hook to create a budget
 */
export function useCreateBudget() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: CreateBudgetData) => {
      const response = await budgetsApi.createBudget(data);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create budget');
      }
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetKeys.list() });
    },
  });
}

/**
 * Hook to update a budget
 */
export function useUpdateBudget(budgetId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: UpdateBudgetData) => {
      const response = await budgetsApi.updateBudget(budgetId, data);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update budget');
      }
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetKeys.detail(budgetId) });
      queryClient.invalidateQueries({ queryKey: budgetKeys.list() });
    },
  });
}

/**
 * Hook to delete a budget
 */
export function useDeleteBudget() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (budgetId: string) => {
      const response = await budgetsApi.deleteBudget(budgetId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to delete budget');
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetKeys.list() });
    },
  });
}
