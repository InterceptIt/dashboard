// =============================================================================
// Intercept Dashboard - Playground Hooks
// =============================================================================

'use client';

import { useState, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { playgroundApi, type PlaygroundRunPayload, type BatchTestPayload } from '@/lib/api/playground';
import type { PlaygroundModelConfig, PlaygroundResult } from '@/types';

export const playgroundKeys = {
  all: ['playground'] as const,
  models: () => [...playgroundKeys.all, 'models'] as const,
  history: (promptId?: string) => [...playgroundKeys.all, 'history', promptId] as const,
  run: (runId: string) => [...playgroundKeys.all, 'run', runId] as const,
};

// === Query Hooks ===

export function useAvailableModels() {
  return useQuery({
    queryKey: playgroundKeys.models(),
    queryFn: async () => {
      const response = await playgroundApi.listModels();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch models');
      }
      // Map API response to frontend AvailableModel type
      return (response.data || []).map((m: any) => ({
        provider: m.provider,
        model: m.id || m.model || m.name,
        displayName: m.name || m.id,
        inputCostPer1k: m.inputCostPer1kTokens || m.inputCostPer1k || 0,
        outputCostPer1k: m.outputCostPer1kTokens || m.outputCostPer1k || 0,
        maxTokens: m.maxOutputTokens || m.maxTokens || 4096,
        supportsStreaming: m.supportsStreaming ?? true,
      }));
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
}

export function usePlaygroundHistory(promptId?: string, limit: number = 50) {
  return useQuery({
    queryKey: playgroundKeys.history(promptId),
    queryFn: async () => {
      const response = await playgroundApi.getHistory(promptId, limit);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch history');
      }
      return response.data!;
    },
  });
}

export function usePlaygroundRun(runId: string) {
  return useQuery({
    queryKey: playgroundKeys.run(runId),
    queryFn: async () => {
      const response = await playgroundApi.getRun(runId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch run');
      }
      return response.data!;
    },
    enabled: !!runId,
  });
}

// === Mutation Hooks ===

export function useRunPlayground() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: PlaygroundRunPayload) => {
      const response = await playgroundApi.run(payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to run playground');
      }
      return response.data!;
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: playgroundKeys.history(promptId) });
    },
  });
}

export function useEstimateCost() {
  return useMutation({
    mutationFn: async (payload: PlaygroundRunPayload) => {
      const response = await playgroundApi.estimate(payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to estimate cost');
      }
      return response.data!;
    },
  });
}

export function useSetWinner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ runId, winnerModel, notes }: { runId: string; winnerModel: string; notes?: string }) => {
      const response = await playgroundApi.setWinner(runId, winnerModel, notes);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to set winner');
      }
    },
    onSuccess: (_, { runId }) => {
      queryClient.invalidateQueries({ queryKey: playgroundKeys.run(runId) });
    },
  });
}

export function useBatchTest() {
  return useMutation({
    mutationFn: async (payload: BatchTestPayload) => {
      const response = await playgroundApi.batch(payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to run batch test');
      }
      return response.data!;
    },
  });
}

// === Streaming Hook ===

export interface StreamingState {
  [model: string]: {
    content: string;
    isStreaming: boolean;
    metrics: {
      tokens: number;
      cost: number;
      latencyMs: number;
    } | null;
    error?: string;
  };
}

export function usePlaygroundStream() {
  const [streams, setStreams] = useState<StreamingState>({});
  const [isRunning, setIsRunning] = useState(false);
  const [runId, setRunId] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const runStream = useCallback(async (payload: PlaygroundRunPayload) => {
    // Abort any existing stream
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsRunning(true);
    setStreams({});
    setRunId(null);

    try {
      const apiKey = localStorage.getItem('intercept_api_key') || process.env.NEXT_PUBLIC_API_KEY;
      
      const response = await fetch(playgroundApi.getStreamUrl(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey || '',
        },
        body: JSON.stringify(payload),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            const eventType = line.slice(7);
            continue;
          }
          
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              // Handle different event types based on data structure
              if (data.model && data.provider && !data.content && !data.usage) {
                // model_start
                setStreams(prev => ({
                  ...prev,
                  [data.model]: { content: '', isStreaming: true, metrics: null },
                }));
              } else if (data.model && data.content !== undefined) {
                // token
                setStreams(prev => ({
                  ...prev,
                  [data.model]: {
                    ...prev[data.model],
                    content: (prev[data.model]?.content || '') + data.content,
                  },
                }));
              } else if (data.model && data.usage) {
                // model_complete
                setStreams(prev => ({
                  ...prev,
                  [data.model]: {
                    ...prev[data.model],
                    isStreaming: false,
                    metrics: {
                      tokens: data.usage?.totalTokens || 0,
                      cost: data.cost || 0,
                      latencyMs: data.latencyMs || 0,
                    },
                  },
                }));
              } else if (data.model && data.error) {
                // model_error
                setStreams(prev => ({
                  ...prev,
                  [data.model]: {
                    ...prev[data.model],
                    isStreaming: false,
                    error: data.error,
                  },
                }));
              } else if (data.promptId) {
                // run_complete
                setRunId(data.run_id || null);
              }
            } catch (e) {
              // Ignore parse errors
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Stream error:', error);
      }
    } finally {
      setIsRunning(false);
    }
  }, []);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsRunning(false);
    }
  }, []);

  const reset = useCallback(() => {
    setStreams({});
    setRunId(null);
  }, []);

  return {
    streams,
    isRunning,
    runId,
    runStream,
    cancel,
    reset,
  };
}
