// =============================================================================
// Intercept Dashboard - Prompts API Client
// =============================================================================

import { apiClient } from './client';
import type {
  Prompt,
  PromptVersion,
  PromptVariable,
  PromptDiff,
  Folder,
  PaginatedResponse,
  FewShotExample,
  Deployment,
  DeploymentEnvironment,
} from '@/types';

export interface ListPromptsParams {
  folder_id?: string;
  search?: string;
  tags?: string[];
  is_archived?: boolean;
  limit?: number;
  offset?: number;
  sort_by?: 'name' | 'created_at' | 'updated_at';
  sort_order?: 'asc' | 'desc';
}

export interface CreatePromptPayload {
  name: string;
  display_name?: string;
  description?: string;
  content: string;
  variables?: PromptVariable[];
  tags?: string[];
  folder_id?: string;
}

export interface UpdatePromptPayload {
  display_name?: string;
  description?: string;
  tags?: string[];
  folder_id?: string;
}

export interface CreateVersionPayload {
  content: string;
  variables?: PromptVariable[];
  commit_message?: string;
}

export interface RenderPromptPayload {
  version?: number;
  variables?: Record<string, unknown>;
  expand_macros?: boolean;
}

export const promptsApi = {
  // === Prompt CRUD ===
  
  async list(params: ListPromptsParams = {}) {
    const queryParams: Record<string, string | number | boolean | undefined> = {
      limit: params.limit ?? 50,
      offset: params.offset ?? 0,
      sort_by: params.sort_by ?? 'updated_at',
      sort_order: params.sort_order ?? 'desc',
      is_archived: params.is_archived ?? false,
    };

    if (params.folder_id) queryParams.folder_id = params.folder_id;
    if (params.search) queryParams.search = params.search;
    if (params.tags?.length) queryParams.tags = params.tags.join(',');

    return apiClient.get<PaginatedResponse<Prompt>>('/prompts', queryParams);
  },

  async get(promptId: string) {
    return apiClient.get<Prompt>(`/prompts/${promptId}`);
  },

  async getByName(name: string) {
    return apiClient.get<Prompt>(`/prompts/by-name/${name}`);
  },

  async create(payload: CreatePromptPayload) {
    return apiClient.post<Prompt, CreatePromptPayload>('/prompts', payload);
  },

  async update(promptId: string, payload: UpdatePromptPayload) {
    return apiClient.patch<Prompt, UpdatePromptPayload>(`/prompts/${promptId}`, payload);
  },

  async archive(promptId: string) {
    return apiClient.delete(`/prompts/${promptId}`);
  },

  async move(promptId: string, folderId: string | null) {
    return apiClient.post(`/prompts/${promptId}/move`, { folder_id: folderId });
  },

  // === Version Management ===

  async listVersions(promptId: string) {
    return apiClient.get<PromptVersion[]>(`/prompts/${promptId}/versions`);
  },

  async getVersion(promptId: string, version: number) {
    return apiClient.get<PromptVersion>(`/prompts/${promptId}/versions/${version}`);
  },

  async createVersion(promptId: string, payload: CreateVersionPayload) {
    return apiClient.post<PromptVersion, CreateVersionPayload>(
      `/prompts/${promptId}/versions`,
      payload
    );
  },

  async diff(promptId: string, v1: number, v2: number) {
    return apiClient.get<PromptDiff>(`/prompts/${promptId}/diff`, { v1, v2 });
  },

  async rollback(promptId: string, targetVersion: number, commitMessage?: string) {
    return apiClient.post<PromptVersion>(`/prompts/${promptId}/rollback`, {
      target_version: targetVersion,
      commit_message: commitMessage,
    });
  },

  async setVersionLabel(promptId: string, version: number, label: string | null) {
    return apiClient.post(`/prompts/${promptId}/versions/${version}/label`, { label });
  },

  // === Template & Variables ===

  async render(promptId: string, payload: RenderPromptPayload) {
    return apiClient.post<{ content: string; prompt_id: string; version: number }, RenderPromptPayload>(
      `/prompts/${promptId}/render`,
      payload
    );
  },

  async getVariables(promptId: string, version?: number) {
    const params = version ? { version } : {};
    return apiClient.get<PromptVariable[]>(`/prompts/${promptId}/variables`, params);
  },

  async getDependencies(promptId: string) {
    return apiClient.get<{ name: string; version?: number }[]>(
      `/prompts/${promptId}/dependencies`
    );
  },

  async getTransforms() {
    return apiClient.get<{ transforms: string[]; examples: Record<string, string> }>(
      '/prompts/transforms'
    );
  },
};

// === Folders API ===

export interface CreateFolderPayload {
  name: string;
  parent_folder_id?: string;
  color?: string;
  icon?: string;
}

export interface UpdateFolderPayload {
  name?: string;
  color?: string;
  icon?: string;
}

export const foldersApi = {
  async getTree() {
    return apiClient.get<Folder[]>('/folders');
  },

  async create(payload: CreateFolderPayload) {
    return apiClient.post<Folder, CreateFolderPayload>('/folders', payload);
  },

  async update(folderId: string, payload: UpdateFolderPayload) {
    return apiClient.patch<Folder, UpdateFolderPayload>(`/folders/${folderId}`, payload);
  },

  async delete(folderId: string, movePromptsTo?: string) {
    const params = movePromptsTo ? { move_prompts_to: movePromptsTo } : {};
    return apiClient.delete(`/folders/${folderId}`, params);
  },
};

// === Few-Shot Examples API ===

import type { FewShotExample, Deployment, DeploymentEnvironment } from '@/types';

export interface CreateExamplePayload {
  name: string;
  input: Record<string, unknown>;
  output: string;
  is_active?: boolean;
  order_index?: number;
}

export interface UpdateExamplePayload {
  name?: string;
  input?: Record<string, unknown>;
  output?: string;
  is_active?: boolean;
  order_index?: number;
}

export const examplesApi = {
  async list(promptId: string) {
    return apiClient.get<FewShotExample[]>(`/prompts/${promptId}/examples`);
  },

  async create(promptId: string, payload: CreateExamplePayload) {
    return apiClient.post<FewShotExample, CreateExamplePayload>(
      `/prompts/${promptId}/examples`,
      payload
    );
  },

  async update(promptId: string, exampleId: string, payload: UpdateExamplePayload) {
    return apiClient.patch<FewShotExample, UpdateExamplePayload>(
      `/prompts/${promptId}/examples/${exampleId}`,
      payload
    );
  },

  async delete(promptId: string, exampleId: string) {
    return apiClient.delete(`/prompts/${promptId}/examples/${exampleId}`);
  },

  async reorder(promptId: string, exampleIds: string[]) {
    return apiClient.post(`/prompts/${promptId}/examples/reorder`, { example_ids: exampleIds });
  },
};

// === Deployments API ===

export interface DeployPayload {
  version: number;
  environment: DeploymentEnvironment;
  traffic_percentage?: number;
}

export interface UpdateCanaryPayload {
  traffic_percentage: number;
}

export const deploymentsApi = {
  async list(promptId: string) {
    return apiClient.get<Deployment[]>(`/prompts/${promptId}/deployments`);
  },

  async deploy(promptId: string, payload: DeployPayload) {
    return apiClient.post<Deployment, DeployPayload>(
      `/prompts/${promptId}/deploy`,
      payload
    );
  },

  async rollback(promptId: string, environment: DeploymentEnvironment, targetVersion: number) {
    return apiClient.post<Deployment>(`/prompts/${promptId}/rollback`, {
      environment,
      target_version: targetVersion,
    });
  },

  async updateCanary(promptId: string, environment: DeploymentEnvironment, percentage: number) {
    return apiClient.patch<Deployment, UpdateCanaryPayload>(
      `/prompts/${promptId}/canary`,
      { traffic_percentage: percentage }
    );
  },
};
