// =============================================================================
// Intercept Dashboard - Session Hooks
// =============================================================================

'use client';

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sessionsApi, type ListSessionsParams } from '@/lib/api/sessions';
import type { CreateSessionPayload } from '@/types';

export const sessionKeys = {
  all: ['sessions'] as const,
  lists: () => [...sessionKeys.all, 'list'] as const,
  list: (params: ListSessionsParams) => [...sessionKeys.lists(), params] as const,
  infinite: (params: Omit<ListSessionsParams, 'offset'>) => [...sessionKeys.lists(), 'infinite', params] as const,
  details: () => [...sessionKeys.all, 'detail'] as const,
  detail: (id: string) => [...sessionKeys.details(), id] as const,
  messages: (id: string) => [...sessionKeys.detail(id), 'messages'] as const,
  stats: (id: string) => [...sessionKeys.detail(id), 'stats'] as const,
  traces: (id: string) => [...sessionKeys.detail(id), 'traces'] as const,
};

/**
 * Hook to fetch a list of sessions (single page)
 */
export function useSessions(params: ListSessionsParams = {}) {
  return useQuery({
    queryKey: sessionKeys.list(params),
    queryFn: async () => {
      const response = await sessionsApi.list(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch sessions');
      }
      return response.data!;
    },
    enabled: !!params.project_id, // Only fetch if project_id is provided
  });
}

/**
 * Hook to fetch sessions with infinite scroll
 */
export function useInfiniteSessions(params: Omit<ListSessionsParams, 'offset'> = {}) {
  const limit = params.limit ?? 20;
  
  return useInfiniteQuery({
    queryKey: sessionKeys.infinite(params),
    queryFn: async ({ pageParam = 0 }) => {
      const response = await sessionsApi.list({ ...params, limit, offset: pageParam });
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch sessions');
      }
      return response.data!;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.pagination?.has_more) return undefined;
      return allPages.length * limit;
    },
    enabled: !!params.project_id, // Only fetch if project_id is provided
    refetchInterval: 10000,
  });
}

/**
 * Hook to fetch a single session
 */
export function useSession(sessionId: string) {
  return useQuery({
    queryKey: sessionKeys.detail(sessionId),
    queryFn: async () => {
      const response = await sessionsApi.get(sessionId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch session');
      }
      return response.data!;
    },
    enabled: !!sessionId,
    refetchOnMount: true, // Always refetch when component mounts (navigation)
    refetchOnWindowFocus: false, // Don't refetch on window focus
    staleTime: 0, // Always consider data stale to ensure fresh fetch on navigation
  });
}

/**
 * Hook to fetch session messages
 */
export function useSessionMessages(sessionId: string) {
  return useQuery({
    queryKey: sessionKeys.messages(sessionId),
    queryFn: async () => {
      const response = await sessionsApi.getMessages(sessionId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch messages');
      }
      return response.data!;
    },
    enabled: !!sessionId,
    refetchOnMount: true, // Always refetch when component mounts (navigation)
    refetchOnWindowFocus: false,
    staleTime: 0, // Always consider data stale to ensure fresh fetch on navigation
  });
}

/**
 * Hook to fetch session stats
 */
export function useSessionStats(sessionId: string) {
  return useQuery({
    queryKey: sessionKeys.stats(sessionId),
    queryFn: async () => {
      const response = await sessionsApi.getStats(sessionId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch stats');
      }
      return response.data!;
    },
    enabled: !!sessionId,
  });
}

/**
 * Hook to fetch traces for a session
 */
export function useSessionTraces(sessionId: string, params: { limit?: number; offset?: number } = {}) {
  return useQuery({
    queryKey: sessionKeys.traces(sessionId),
    queryFn: async () => {
      const response = await sessionsApi.getTraces(sessionId, params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch traces');
      }
      return response.data!;
    },
    enabled: !!sessionId,
  });
}

/**
 * Hook to create a new session
 */
export function useCreateSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSessionPayload) => {
      const response = await sessionsApi.create(payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create session');
      }
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
    },
  });
}

