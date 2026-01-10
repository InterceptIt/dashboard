import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

/**
 * Safely navigate to a project URL, preventing navigation with undefined project IDs
 */
export function navigateToProject(router: AppRouterInstance, projectId: string | undefined, path: string = '') {
  console.log('navigateToProject called with:', { projectId, path });
  
  if (!projectId || projectId === 'undefined') {
    console.error('Cannot navigate to project with invalid ID:', projectId);
    console.trace('Navigation stack trace:');
    return false;
  }
  
  const url = `/${projectId}${path}`;
  console.log('Navigating to:', url);
  router.push(url);
  return true;
}

/**
 * Get a safe project URL, returning null if project ID is invalid
 */
export function getProjectUrl(projectId: string | undefined, path: string = ''): string | null {
  if (!projectId || projectId === 'undefined') {
    return null;
  }
  
  return `/${projectId}${path}`;
}