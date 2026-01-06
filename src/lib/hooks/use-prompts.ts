// =============================================================================
// Intercept Dashboard - Prompt Hooks
// =============================================================================

'use client';

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { promptsApi, foldersApi, type ListPromptsParams, type CreatePromptPayload, type UpdatePromptPayload, type CreateVersionPayload } from '@/lib/api/prompts';

export const promptKeys = {
  all: ['prompts'] as const,
  lists: () => [...promptKeys.all, 'list'] as const,
  list: (params: ListPromptsParams) => [...promptKeys.lists(), params] as const,
  details: () => [...promptKeys.all, 'detail'] as const,
  detail: (id: string) => [...promptKeys.details(), id] as const,
  versions: (id: string) => [...promptKeys.detail(id), 'versions'] as const,
  version: (id: string, version: number) => [...promptKeys.versions(id), version] as const,
  diff: (id: string, v1: number, v2: number) => [...promptKeys.detail(id), 'diff', v1, v2] as const,
  variables: (id: string, version?: number) => [...promptKeys.detail(id), 'variables', version] as const,
  dependencies: (id: string) => [...promptKeys.detail(id), 'dependencies'] as const,
};

export const folderKeys = {
  all: ['folders'] as const,
  tree: () => [...folderKeys.all, 'tree'] as const,
};

// === Prompt Hooks ===

export function usePrompts(params: ListPromptsParams = {}) {
  return useQuery({
    queryKey: promptKeys.list(params),
    queryFn: async () => {
      const response = await promptsApi.list(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch prompts');
      }
      return response.data!;
    },
  });
}

export function useInfinitePrompts(params: Omit<ListPromptsParams, 'offset'> = {}) {
  const limit = params.limit ?? 50;
  
  return useInfiniteQuery({
    queryKey: [...promptKeys.lists(), 'infinite', params],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await promptsApi.list({ ...params, limit, offset: pageParam });
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch prompts');
      }
      return response.data!;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.pagination?.has_more) return undefined;
      return allPages.length * limit;
    },
  });
}

export function usePrompt(promptId: string) {
  return useQuery({
    queryKey: promptKeys.detail(promptId),
    queryFn: async () => {
      const response = await promptsApi.get(promptId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch prompt');
      }
      return response.data!;
    },
    enabled: !!promptId,
  });
}

export function usePromptVersions(promptId: string) {
  return useQuery({
    queryKey: promptKeys.versions(promptId),
    queryFn: async () => {
      const response = await promptsApi.listVersions(promptId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch versions');
      }
      return response.data!;
    },
    enabled: !!promptId,
  });
}

export function usePromptVersion(promptId: string, version: number) {
  return useQuery({
    queryKey: promptKeys.version(promptId, version),
    queryFn: async () => {
      const response = await promptsApi.getVersion(promptId, version);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch version');
      }
      return response.data!;
    },
    enabled: !!promptId && version > 0,
  });
}

export function usePromptVariables(promptId: string, version?: number) {
  return useQuery({
    queryKey: promptKeys.variables(promptId, version),
    queryFn: async () => {
      const response = await promptsApi.getVariables(promptId, version);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch variables');
      }
      return response.data!;
    },
    enabled: !!promptId,
  });
}

export function usePromptDiff(promptId: string, v1: number, v2: number) {
  return useQuery({
    queryKey: promptKeys.diff(promptId, v1, v2),
    queryFn: async () => {
      const response = await promptsApi.diff(promptId, v1, v2);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch diff');
      }
      return response.data!;
    },
    enabled: !!promptId && v1 > 0 && v2 > 0 && v1 !== v2,
  });
}

// === Mutation Hooks ===

export function useCreatePrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreatePromptPayload) => {
      const response = await promptsApi.create(payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create prompt');
      }
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promptKeys.lists() });
      queryClient.invalidateQueries({ queryKey: folderKeys.tree() });
    },
  });
}

export function useUpdatePrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, payload }: { promptId: string; payload: UpdatePromptPayload }) => {
      const response = await promptsApi.update(promptId, payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update prompt');
      }
      return response.data!;
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: promptKeys.detail(promptId) });
      queryClient.invalidateQueries({ queryKey: promptKeys.lists() });
    },
  });
}

export function useArchivePrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (promptId: string) => {
      const response = await promptsApi.archive(promptId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to archive prompt');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promptKeys.lists() });
      queryClient.invalidateQueries({ queryKey: folderKeys.tree() });
    },
  });
}

export function useCreateVersion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, payload }: { promptId: string; payload: CreateVersionPayload }) => {
      const response = await promptsApi.createVersion(promptId, payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create version');
      }
      return response.data!;
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: promptKeys.detail(promptId) });
      queryClient.invalidateQueries({ queryKey: promptKeys.versions(promptId) });
      queryClient.invalidateQueries({ queryKey: promptKeys.lists() });
    },
  });
}

export function useRollbackPrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, targetVersion, commitMessage }: { promptId: string; targetVersion: number; commitMessage?: string }) => {
      const response = await promptsApi.rollback(promptId, targetVersion, commitMessage);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to rollback');
      }
      return response.data!;
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: promptKeys.detail(promptId) });
      queryClient.invalidateQueries({ queryKey: promptKeys.versions(promptId) });
    },
  });
}

// Alias for useRollbackPrompt
export const useRollbackVersion = useRollbackPrompt;

// === Folder Hooks ===

export function useFolders() {
  return useQuery({
    queryKey: folderKeys.tree(),
    queryFn: async () => {
      const response = await foldersApi.getTree();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch folders');
      }
      return response.data!;
    },
  });
}

export function useFolder(folderId: string) {
  return useQuery({
    queryKey: [...folderKeys.tree(), folderId],
    queryFn: async () => {
      const response = await foldersApi.getTree();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch folders');
      }
      return response.data?.find(f => f.folder_id === folderId) || null;
    },
    enabled: !!folderId,
  });
}

export function useFolderTree() {
  return useQuery({
    queryKey: folderKeys.tree(),
    queryFn: async () => {
      const response = await foldersApi.getTree();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch folders');
      }
      return response.data!;
    },
  });
}

export function useCreateFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { name: string; parent_folder_id?: string; color?: string; icon?: string }) => {
      const response = await foldersApi.create(payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create folder');
      }
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.tree() });
    },
  });
}

export function useDeleteFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ folderId, movePromptsTo }: { folderId: string; movePromptsTo?: string }) => {
      const response = await foldersApi.delete(folderId, movePromptsTo);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to delete folder');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: folderKeys.tree() });
      queryClient.invalidateQueries({ queryKey: promptKeys.lists() });
    },
  });
}

export function useMovePrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, folderId }: { promptId: string; folderId: string | null }) => {
      const response = await promptsApi.move(promptId, folderId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to move prompt');
      }
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: promptKeys.detail(promptId) });
      queryClient.invalidateQueries({ queryKey: promptKeys.lists() });
      queryClient.invalidateQueries({ queryKey: folderKeys.tree() });
    },
  });
}


// === Example Hooks ===

import { examplesApi, deploymentsApi, type CreateExamplePayload, type UpdateExamplePayload, type DeployPayload } from '@/lib/api/prompts';
import type { FewShotExample, Deployment, DeploymentEnvironment } from '@/types';

export const exampleKeys = {
  all: ['examples'] as const,
  list: (promptId: string) => [...exampleKeys.all, promptId] as const,
};

export const deploymentKeys = {
  all: ['deployments'] as const,
  list: (promptId: string) => [...deploymentKeys.all, promptId] as const,
};

export function usePromptExamples(promptId: string) {
  return useQuery({
    queryKey: exampleKeys.list(promptId),
    queryFn: async () => {
      const response = await examplesApi.list(promptId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch examples');
      }
      return response.data!;
    },
    enabled: !!promptId,
  });
}

export function useCreateExample() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, payload }: { promptId: string; payload: CreateExamplePayload }) => {
      const response = await examplesApi.create(promptId, payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create example');
      }
      return response.data!;
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: exampleKeys.list(promptId) });
    },
  });
}

export function useUpdateExample() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, exampleId, payload }: { promptId: string; exampleId: string; payload: UpdateExamplePayload }) => {
      const response = await examplesApi.update(promptId, exampleId, payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update example');
      }
      return response.data!;
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: exampleKeys.list(promptId) });
    },
  });
}

export function useDeleteExample() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, exampleId }: { promptId: string; exampleId: string }) => {
      const response = await examplesApi.delete(promptId, exampleId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to delete example');
      }
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: exampleKeys.list(promptId) });
    },
  });
}

export function useReorderExamples() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, exampleIds }: { promptId: string; exampleIds: string[] }) => {
      const response = await examplesApi.reorder(promptId, exampleIds);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to reorder examples');
      }
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: exampleKeys.list(promptId) });
    },
  });
}

// === Deployment Hooks ===

export function usePromptDeployments(promptId: string) {
  return useQuery({
    queryKey: deploymentKeys.list(promptId),
    queryFn: async () => {
      const response = await deploymentsApi.list(promptId);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch deployments');
      }
      return response.data!;
    },
    enabled: !!promptId,
  });
}

export function useDeployPrompt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, payload }: { promptId: string; payload: DeployPayload }) => {
      const response = await deploymentsApi.deploy(promptId, payload);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to deploy prompt');
      }
      return response.data!;
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: deploymentKeys.list(promptId) });
      queryClient.invalidateQueries({ queryKey: promptKeys.detail(promptId) });
    },
  });
}

export function useRollbackDeployment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, environment, targetVersion }: { promptId: string; environment: DeploymentEnvironment; targetVersion: number }) => {
      const response = await deploymentsApi.rollback(promptId, environment, targetVersion);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to rollback deployment');
      }
      return response.data!;
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: deploymentKeys.list(promptId) });
      queryClient.invalidateQueries({ queryKey: promptKeys.detail(promptId) });
    },
  });
}

export function useUpdateCanary() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ promptId, environment, percentage }: { promptId: string; environment: DeploymentEnvironment; percentage: number }) => {
      const response = await deploymentsApi.updateCanary(promptId, environment, percentage);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update canary');
      }
      return response.data!;
    },
    onSuccess: (_, { promptId }) => {
      queryClient.invalidateQueries({ queryKey: deploymentKeys.list(promptId) });
    },
  });
}
