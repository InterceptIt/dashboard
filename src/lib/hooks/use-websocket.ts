// =============================================================================
// Intercept Dashboard - WebSocket Hook for Real-Time Updates
// =============================================================================

'use client';

import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { traceKeys } from './use-traces';
import type { EventMessage, Trace, Span } from '@/types';

type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

interface UseWebSocketOptions {
  url?: string;
  enabled?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

interface UseWebSocketReturn {
  status: ConnectionStatus;
  lastMessage: EventMessage | null;
  reconnect: () => void;
}

const DEFAULT_WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080/ws';

export function useWebSocket(options: UseWebSocketOptions = {}): UseWebSocketReturn {
  const {
    url = DEFAULT_WS_URL,
    enabled = true,
    reconnectInterval = 3000,
    maxReconnectAttempts = 5,
  } = options;

  const queryClient = useQueryClient();
  const [status, setStatus] = React.useState<ConnectionStatus>('disconnected');
  const [lastMessage, setLastMessage] = React.useState<EventMessage | null>(null);
  
  const wsRef = React.useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = React.useRef(0);
  const reconnectTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleMessage = React.useCallback((event: MessageEvent) => {
    try {
      const message: EventMessage = JSON.parse(event.data);
      setLastMessage(message);

      // Update TanStack Query cache based on event type
      switch (message.type) {
        case 'trace.created':
          // Invalidate trace list to refetch
          queryClient.invalidateQueries({ queryKey: traceKeys.lists() });
          break;

        case 'trace.updated':
        case 'trace.completed':
          // Update specific trace in cache
          const traceData = message.data as Trace;
          queryClient.setQueryData(
            traceKeys.detail(traceData.trace_id),
            (old: Trace | undefined) => old ? { ...old, ...traceData } : traceData
          );
          // Also invalidate list
          queryClient.invalidateQueries({ queryKey: traceKeys.lists() });
          break;

        case 'span.created':
        case 'span.updated':
        case 'span.completed':
          // Invalidate trace detail to refetch spans
          const spanData = message.data as Span;
          queryClient.invalidateQueries({
            queryKey: traceKeys.detail(spanData.trace_id),
          });
          break;

        case 'event.logged':
          // General event, could trigger dashboard refresh
          break;
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }, [queryClient]);

  const connect = React.useCallback(() => {
    if (!enabled || wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setStatus('connecting');
    
    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus('connected');
        reconnectAttemptsRef.current = 0;
        console.log('[WebSocket] Connected to', url);
      };

      ws.onmessage = handleMessage;

      ws.onclose = (event) => {
        setStatus('disconnected');
        console.log('[WebSocket] Disconnected:', event.code, event.reason);
        
        // Attempt reconnection
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            console.log(`[WebSocket] Reconnecting... (attempt ${reconnectAttemptsRef.current})`);
            connect();
          }, reconnectInterval);
        }
      };

      ws.onerror = (error) => {
        setStatus('error');
        console.error('[WebSocket] Error:', error);
      };
    } catch (error) {
      setStatus('error');
      console.error('[WebSocket] Connection failed:', error);
    }
  }, [url, enabled, handleMessage, reconnectInterval, maxReconnectAttempts]);

  const disconnect = React.useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setStatus('disconnected');
  }, []);

  const reconnect = React.useCallback(() => {
    disconnect();
    reconnectAttemptsRef.current = 0;
    connect();
  }, [disconnect, connect]);

  // Connect on mount, disconnect on unmount
  React.useEffect(() => {
    if (enabled) {
      connect();
    }
    return () => {
      disconnect();
    };
  }, [enabled, connect, disconnect]);

  return {
    status,
    lastMessage,
    reconnect,
  };
}

// Hook for subscribing to specific event types
export function useRealTimeEvents<T = unknown>(
  eventType: string,
  callback: (data: T) => void
) {
  const { lastMessage } = useWebSocket();

  React.useEffect(() => {
    if (lastMessage && lastMessage.type === eventType) {
      callback(lastMessage.data as T);
    }
  }, [lastMessage, eventType, callback]);
}

