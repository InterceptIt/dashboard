// =============================================================================
// Intercept Dashboard - MCP API Client
// Phase 3.5: Model Context Protocol API Integration
// =============================================================================

import { apiClient } from './client';
import type { ApiResponse } from '@/types';
import type {
  MCPOverview,
  MCPServersResponse,
  MCPToolsResponse,
  MCPToolDetail,
  MCPResourcesResponse,
  MCPPromptsResponse,
  MCPErrorsResponse,
  MCPServerToolsResponse,
  MCPServerResourcesResponse,
  MCPServerPromptsResponse,
  MCPDateRangeParams,
  MCPToolsParams,
  MCPToolDetailParams,
  MCPErrorsParams,
} from '@/types/mcp';

type QueryParams = Record<string, string | number | boolean | undefined>;

/**
 * MCP API Client
 * Provides methods for fetching MCP analytics and server data
 */
export const mcpApi = {
  /**
   * Get MCP overview analytics
   */
  async getOverview(params?: MCPDateRangeParams): Promise<ApiResponse<MCPOverview>> {
    return apiClient.get<MCPOverview>('/analytics/mcp/overview', params as QueryParams);
  },

  /**
   * Get MCP servers list
   */
  async getServers(params?: MCPDateRangeParams): Promise<ApiResponse<MCPServersResponse>> {
    return apiClient.get<MCPServersResponse>('/mcp/servers', params as QueryParams);
  },

  /**
   * Get MCP tools list with usage stats
   */
  async getTools(params?: MCPToolsParams): Promise<ApiResponse<MCPToolsResponse>> {
    return apiClient.get<MCPToolsResponse>('/analytics/mcp/tools', params as QueryParams);
  },

  /**
   * Get specific tool analytics
   */
  async getToolDetail(
    toolName: string,
    params?: MCPToolDetailParams
  ): Promise<ApiResponse<MCPToolDetail>> {
    return apiClient.get<MCPToolDetail>(
      `/analytics/mcp/tools/${encodeURIComponent(toolName)}`,
      params as QueryParams
    );
  },

  /**
   * Get MCP resources analytics
   */
  async getResources(params?: MCPToolsParams): Promise<ApiResponse<MCPResourcesResponse>> {
    return apiClient.get<MCPResourcesResponse>('/analytics/mcp/resources', params as QueryParams);
  },

  /**
   * Get MCP prompts analytics
   */
  async getPrompts(params?: MCPToolsParams): Promise<ApiResponse<MCPPromptsResponse>> {
    return apiClient.get<MCPPromptsResponse>('/analytics/mcp/prompts', params as QueryParams);
  },

  /**
   * Get MCP errors analytics
   */
  async getErrors(params?: MCPErrorsParams): Promise<ApiResponse<MCPErrorsResponse>> {
    return apiClient.get<MCPErrorsResponse>('/analytics/mcp/errors', params as QueryParams);
  },

  /**
   * Get tools for a specific server
   */
  async getServerTools(
    serverName: string,
    params?: MCPDateRangeParams
  ): Promise<ApiResponse<MCPServerToolsResponse>> {
    return apiClient.get<MCPServerToolsResponse>(
      `/mcp/servers/${encodeURIComponent(serverName)}/tools`,
      params as QueryParams
    );
  },

  /**
   * Get resources for a specific server
   */
  async getServerResources(
    serverName: string,
    params?: MCPDateRangeParams
  ): Promise<ApiResponse<MCPServerResourcesResponse>> {
    return apiClient.get<MCPServerResourcesResponse>(
      `/mcp/servers/${encodeURIComponent(serverName)}/resources`,
      params as QueryParams
    );
  },

  /**
   * Get prompts for a specific server
   */
  async getServerPrompts(
    serverName: string,
    params?: MCPDateRangeParams
  ): Promise<ApiResponse<MCPServerPromptsResponse>> {
    return apiClient.get<MCPServerPromptsResponse>(
      `/mcp/servers/${encodeURIComponent(serverName)}/prompts`,
      params as QueryParams
    );
  },
};
