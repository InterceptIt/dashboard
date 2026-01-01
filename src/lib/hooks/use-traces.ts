// =============================================================================
// Intercept Dashboard - Trace Hooks
// =============================================================================

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tracesApi, type ListTracesParams } from '@/lib/api/traces';
import type { CreateTracePayload, UpdateTracePayload } from '@/types';

export const traceKeys = {
  all: ['traces'] as const,
  lists: () => [...traceKeys.all, 'list'] as const,
  list: (params: ListTracesParams) => [...traceKeys.lists(), params] as const,
  details: () => [...traceKeys.all, 'detail'] as const,
  detail: (id: string) => [...traceKeys.details(), id] as const,
  stats: (id: string) => [...traceKeys.detail(id), 'stats'] as const,
  graph: (id: string) => [...traceKeys.detail(id), 'graph'] as const,
};

/**
 * Hook to fetch a list of traces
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
    refetchInterval: 5000, // Refresh every 5 seconds for live updates
  });
}

/**
 * Hook to fetch a single trace with full details
 */
export function useTrace(traceId: string) {
  return useQuery({
    queryKey: traceKeys.detail(traceId),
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
export function useTraceStats(traceId: string) {
  return useQuery({
    queryKey: traceKeys.stats(traceId),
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

