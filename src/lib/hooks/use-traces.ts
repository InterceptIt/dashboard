// =============================================================================
// Intercept Dashboard - Trace Hooks
// =============================================================================

'use client';

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tracesApi, type ListTracesParams } from '@/lib/api/traces';
import type { CreateTracePayload, UpdateTracePayload } from '@/types';

export const traceKeys = {
  all: ['traces'] as const,
  lists: () => [...traceKeys.all, 'list'] as const,
  list: (params: ListTracesParams) => [...traceKeys.lists(), params] as const,
  infinite: (params: Omit<ListTracesParams, 'offset'>) => [...traceKeys.lists(), 'infinite', params] as const,
  details: () => [...traceKeys.all, 'detail'] as const,
  detail: (id: string, projectId?: string) => [...traceKeys.details(), id, projectId] as const,
  stats: (id: string, projectId?: string) => [...traceKeys.detail(id, projectId), 'stats'] as const,
  graph: (id: string, projectId?: string) => [...traceKeys.detail(id, projectId), 'graph'] as const,
};

/**
 * Hook to fetch a list of traces (single page)
 */
export function useTraces(params: ListTracesParams = {}) {
  return useQuery({
    queryKey: traceKeys.list(params),
    queryFn: async () => {
      const response = await tracesApi.list(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch traces');
      }
      return response.data!;
    },
    enabled: !!params.project_id, // Only fetch if project_id is provided
    refetchInterval: 5000,
  });
}

/**
 * Hook to fetch traces with infinite scroll
 */
export function useInfiniteTraces(params: Omit<ListTracesParams, 'offset'> = {}) {
  const limit = params.limit ?? 50;
  
  return useInfiniteQuery({
    queryKey: traceKeys.infinite(params),
    queryFn: async ({ pageParam = 0 }) => {
      const response = await tracesApi.list({ ...params, limit, offset: pageParam });
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch traces');
      }
      return response.data!;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.pagination?.has_more) return undefined;
      return allPages.length * limit;
    },
    enabled: !!params.project_id, // Only fetch if project_id is provided
    refetchInterval: 10000, // Refresh every 10 seconds
  });
}

/**
 * Hook to fetch a single trace with full details
 */
export function useTrace(traceId: string, projectId?: string) {
  return useQuery({
    queryKey: traceKeys.detail(traceId, projectId),
    queryFn: async () => {
      const response = await tracesApi.get(traceId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch trace');
      }
      return response.data!;
    },
    enabled: !!traceId,
  });
}

/**
 * Hook to fetch trace statistics
 */
export function useTraceStats(traceId: string, projectId?: string) {
  return useQuery({
    queryKey: traceKeys.stats(traceId, projectId),
    queryFn: async () => {
      const response = await tracesApi.getStats(traceId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch trace stats');
      }
      return response.data!;
    },
    enabled: !!traceId,
  });
}

/**
 * Hook to create a new trace
 */
export function useCreateTrace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateTracePayload) => {
      const response = await tracesApi.create(payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create trace');
      }
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: traceKeys.lists() });
    },
  });
}

/**
 * Hook to update a trace
 */
export function useUpdateTrace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ traceId, payload }: { traceId: string; payload: UpdateTracePayload }) => {
      const response = await tracesApi.update(traceId, payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update trace');
      }
      return response.data!;
    },
    onSuccess: (data, { traceId }) => {
      queryClient.invalidateQueries({ queryKey: traceKeys.detail(traceId) });
      queryClient.invalidateQueries({ queryKey: traceKeys.lists() });
    },
  });
}

