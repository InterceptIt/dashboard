// =============================================================================
// Intercept Dashboard - MCP React Query Hooks
// Phase 3.5: Model Context Protocol Data Fetching
// =============================================================================

'use client';

import { useQuery } from '@tanstack/react-query';
import { mcpApi } from '@/lib/api/mcp';
import type {
  MCPDateRangeParams,
  MCPToolsParams,
  MCPToolDetailParams,
  MCPErrorsParams,
} from '@/types/mcp';

/**
 * Query keys for MCP data
 */
export const mcpKeys = {
  all: ['mcp'] as const,
  overview: (params?: MCPDateRangeParams) => [...mcpKeys.all, 'overview', params] as const,
  servers: (params?: MCPDateRangeParams) => [...mcpKeys.all, 'servers', params] as const,
  tools: (params?: MCPToolsParams) => [...mcpKeys.all, 'tools', params] as const,
  toolDetail: (toolName: string, params?: MCPToolDetailParams) =>
    [...mcpKeys.all, 'tools', toolName, params] as const,
  resources: (params?: MCPToolsParams) => [...mcpKeys.all, 'resources', params] as const,
  prompts: (params?: MCPToolsParams) => [...mcpKeys.all, 'prompts', params] as const,
  errors: (params?: MCPErrorsParams) => [...mcpKeys.all, 'errors', params] as const,
  serverTools: (serverName: string, params?: MCPDateRangeParams) =>
    [...mcpKeys.all, 'servers', serverName, 'tools', params] as const,
  serverResources: (serverName: string, params?: MCPDateRangeParams) =>
    [...mcpKeys.all, 'servers', serverName, 'resources', params] as const,
  serverPrompts: (serverName: string, params?: MCPDateRangeParams) =>
    [...mcpKeys.all, 'servers', serverName, 'prompts', params] as const,
};

/**
 * Hook to fetch MCP overview analytics
 */
export function useMCPOverview(params?: MCPDateRangeParams) {
  return useQuery({
    queryKey: mcpKeys.overview(params),
    queryFn: async () => {
      const response = await mcpApi.getOverview(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch MCP overview');
      }
      return response.data!;
    },
    enabled: !!params?.project_id, // Only fetch if project_id is provided
    refetchInterval: 30000, // 30 seconds
    staleTime: 15000, // 15 seconds
  });
}

/**
 * Hook to fetch MCP servers list
 */
export function useMCPServers(params?: MCPDateRangeParams) {
  return useQuery({
    queryKey: mcpKeys.servers(params),
    queryFn: async () => {
      const response = await mcpApi.getServers(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch MCP servers');
      }
      return response.data!;
    },
    enabled: !!params?.project_id, // Only fetch if project_id is provided
    refetchInterval: 30000,
    staleTime: 15000,
  });
}

/**
 * Hook to fetch MCP tools list
 */
export function useMCPTools(params?: MCPToolsParams) {
  return useQuery({
    queryKey: mcpKeys.tools(params),
    queryFn: async () => {
      const response = await mcpApi.getTools(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch MCP tools');
      }
      return response.data!;
    },
    enabled: !!params?.project_id, // Only fetch if project_id is provided
    refetchInterval: 30000,
    staleTime: 15000,
  });
}

/**
 * Hook to fetch specific tool analytics
 */
export function useMCPToolDetail(toolName: string, params?: MCPToolDetailParams) {
  return useQuery({
    queryKey: mcpKeys.toolDetail(toolName, params),
    queryFn: async () => {
      const response = await mcpApi.getToolDetail(toolName, params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch tool details');
      }
      return response.data!;
    },
    enabled: !!toolName,
    refetchInterval: 10000, // 10 seconds for detail view
    staleTime: 5000,
  });
}

/**
 * Hook to fetch MCP resources analytics
 */
export function useMCPResources(params?: MCPToolsParams) {
  return useQuery({
    queryKey: mcpKeys.resources(params),
    queryFn: async () => {
      const response = await mcpApi.getResources(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch MCP resources');
      }
      return response.data!;
    },
    refetchInterval: 30000,
    staleTime: 15000,
  });
}

/**
 * Hook to fetch MCP prompts analytics
 */
export function useMCPPrompts(params?: MCPToolsParams) {
  return useQuery({
    queryKey: mcpKeys.prompts(params),
    queryFn: async () => {
      const response = await mcpApi.getPrompts(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch MCP prompts');
      }
      return response.data!;
    },
    refetchInterval: 30000,
    staleTime: 15000,
  });
}

/**
 * Hook to fetch MCP errors analytics
 */
export function useMCPErrors(params?: MCPErrorsParams) {
  return useQuery({
    queryKey: mcpKeys.errors(params),
    queryFn: async () => {
      const response = await mcpApi.getErrors(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch MCP errors');
      }
      return response.data!;
    },
    enabled: !!params?.project_id, // Only fetch if project_id is provided
    refetchInterval: 30000,
    staleTime: 15000,
  });
}

/**
 * Hook to fetch tools for a specific server
 */
export function useMCPServerTools(serverName: string, params?: MCPDateRangeParams) {
  return useQuery({
    queryKey: mcpKeys.serverTools(serverName, params),
    queryFn: async () => {
      const response = await mcpApi.getServerTools(serverName, params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch server tools');
      }
      return response.data!;
    },
    enabled: !!serverName,
    refetchInterval: 30000,
    staleTime: 15000,
  });
}

/**
 * Hook to fetch resources for a specific server
 */
export function useMCPServerResources(serverName: string, params?: MCPDateRangeParams) {
  return useQuery({
    queryKey: mcpKeys.serverResources(serverName, params),
    queryFn: async () => {
      const response = await mcpApi.getServerResources(serverName, params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch server resources');
      }
      return response.data!;
    },
    enabled: !!serverName,
    refetchInterval: 30000,
    staleTime: 15000,
  });
}

/**
 * Hook to fetch prompts for a specific server
 */
export function useMCPServerPrompts(serverName: string, params?: MCPDateRangeParams) {
  return useQuery({
    queryKey: mcpKeys.serverPrompts(serverName, params),
    queryFn: async () => {
      const response = await mcpApi.getServerPrompts(serverName, params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch server prompts');
      }
      return response.data!;
    },
    enabled: !!serverName,
    refetchInterval: 30000,
    staleTime: 15000,
  });
}
