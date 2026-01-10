// =============================================================================
// Intercept Dashboard - Projects API
// =============================================================================

import { apiClient } from './client';
import type { ApiResponse } from '@/types';

export interface Project {
  project_id: string;
  name: string;
  display_name: string;
  description: string;
  owner_id: string;
  team_members: string[];
  settings: Record<string, any>;
  api_keys: string[] | Array<{ key: string; type: string; created_at: string }>;
  status: 'active' | 'inactive' | 'archived';
  created_at: string;
  updated_at: string;
  stats?: {
    trace_count: number;
    session_count: number;
    total_cost: number;
    last_activity?: string;
    first_activity?: string;
  };
}

export interface CreateProjectRequest {
  name: string;
  display_name: string;
  description?: string;
  team_members?: string[];
  settings?: Record<string, any>;
}

export interface UpdateProjectRequest {
  display_name?: string;
  description?: string;
  team_members?: string[];
  settings?: Record<string, any>;
}

export interface ListProjectsParams {
  limit?: number;
  offset?: number;
  status?: 'active' | 'inactive' | 'archived';
}

export interface ListProjectsResponse {
  data: Project[];
  pagination: {
    limit: number;
    offset: number;
    total: number;
    has_more: boolean;
  };
}

/**
 * List all projects
 */
export async function listProjects(params?: ListProjectsParams): Promise<ApiResponse<ListProjectsResponse>> {
  return apiClient.get<ListProjectsResponse>('/projects', params);
}

/**
 * Get project by ID
 */
export async function getProject(projectId: string): Promise<ApiResponse<Project>> {
  return apiClient.get<Project>(`/projects/${projectId}`);
}

/**
 * Create a new project
 */
export async function createProject(data: CreateProjectRequest): Promise<ApiResponse<Project>> {
  return apiClient.post<Project, CreateProjectRequest>('/projects', data);
}

/**
 * Update an existing project
 */
export async function updateProject(projectId: string, data: UpdateProjectRequest): Promise<ApiResponse<{ message: string }>> {
  return apiClient.patch<{ message: string }, UpdateProjectRequest>(`/projects/${projectId}`, data);
}

/**
 * Delete a project (soft delete)
 */
export async function deleteProject(projectId: string): Promise<ApiResponse<{ message: string }>> {
  return apiClient.delete<{ message: string }>(`/projects/${projectId}`);
}