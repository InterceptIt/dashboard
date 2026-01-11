'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { listProjects, createProject as apiCreateProject, updateProject as apiUpdateProject, deleteProject as apiDeleteProject } from '@/lib/api/projects';
import { setCurrentProjectApiKey } from '@/lib/api/client';
import type { Project, CreateProjectRequest } from '@/lib/api/projects';

export { type Project } from '@/lib/api/projects';

interface ProjectContextType {
  // Current project
  currentProject: Project | null;
  setCurrentProject: (project: Project | null) => void;
  
  // All projects
  projects: Project[];
  setProjects: (projects: Project[]) => void;
  
  // Loading states
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  
  // Project operations
  createProject: (projectData: CreateProjectRequest) => Promise<Project>;
  updateProject: (projectId: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  refreshProjects: () => Promise<void>;
  
  // Utility functions
  switchProject: (projectId: string) => void;
  getProjectById: (projectId: string) => Project | undefined;
  getProjectByName: (projectName: string) => Project | undefined;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const PROJECT_STORAGE_KEY = 'intercept_current_project';

interface ProjectProviderProps {
  children: ReactNode;
}

export function ProjectProvider({ children }: ProjectProviderProps) {
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load projects on mount
  useEffect(() => {
    refreshProjects();
  }, []);

  // Load current project from localStorage on mount
  useEffect(() => {
    const savedProjectId = localStorage.getItem(PROJECT_STORAGE_KEY);
    if (savedProjectId && savedProjectId !== 'undefined' && projects.length > 0) {
      const project = projects.find(p => p.project_id === savedProjectId);
      if (project) {
        setCurrentProject(project);
      } else if (projects.length > 0) {
        // If saved project not found, select first project
        setCurrentProject(projects[0]);
        localStorage.setItem(PROJECT_STORAGE_KEY, projects[0].project_id);
      }
    } else if (projects.length > 0 && !currentProject) {
      // If no saved project, select first one
      setCurrentProject(projects[0]);
      localStorage.setItem(PROJECT_STORAGE_KEY, projects[0].project_id);
    }
  }, [projects]);

  // Save current project to localStorage and update API key when it changes
  useEffect(() => {
    if (currentProject && currentProject.project_id && currentProject.project_id !== 'undefined') {
      localStorage.setItem(PROJECT_STORAGE_KEY, currentProject.project_id);
      
      // Set the API key for the current project
      const projectApiKey = currentProject.api_keys?.[0]?.key || currentProject.api_keys?.[0];
      if (projectApiKey && typeof projectApiKey === 'string') {
        setCurrentProjectApiKey(projectApiKey);
        console.log('ProjectContext: Updated API key for project:', currentProject.display_name);
      }
    }
  }, [currentProject]);

  const getApiKey = () => {
    // For now, use a default API key. In production, this should be handled differently
    return 'int_11111111-1111-1111-1111-111111111111_prod_key';
  };

  const refreshProjects = async () => {
    try {
      setIsLoading(true);
      const response = await listProjects();

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch projects');
      }

      setProjects(response.data?.data || []);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      setProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  const createProject = async (projectData: CreateProjectRequest): Promise<Project> => {
    const response = await apiCreateProject(projectData);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to create project');
    }

    // Refresh projects list
    await refreshProjects();
    
    return response.data!;
  };

  const updateProject = async (projectId: string, updates: Partial<Project>): Promise<void> => {
    const response = await apiUpdateProject(projectId, updates);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to update project');
    }

    // Refresh projects list
    await refreshProjects();
    
    // Update current project if it was the one being updated
    if (currentProject?.project_id === projectId) {
      const updatedProject = projects.find(p => p.project_id === projectId);
      if (updatedProject) {
        setCurrentProject(updatedProject);
      }
    }
  };

  const deleteProject = async (projectId: string): Promise<void> => {
    const response = await apiDeleteProject(projectId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete project');
    }

    // If deleted project was current, switch to another project
    if (currentProject?.project_id === projectId) {
      const remainingProjects = projects.filter(p => p.project_id !== projectId);
      setCurrentProject(remainingProjects.length > 0 ? remainingProjects[0] : null);
    }

    // Refresh projects list
    await refreshProjects();
  };

  const switchProject = (projectId: string) => {
    console.log('ProjectContext: switchProject called with:', projectId);
    
    if (!projectId || projectId === 'undefined') {
      console.error('Cannot switch to invalid project ID:', projectId);
      return;
    }
    
    const project = projects.find(p => p.project_id === projectId);
    if (project) {
      console.log('ProjectContext: Setting current project to:', project.display_name);
      setCurrentProject(project);
    } else {
      console.error('Project not found:', projectId);
    }
  };

  const getProjectById = (projectId: string): Project | undefined => {
    return projects.find(p => p.project_id === projectId);
  };

  const getProjectByName = (projectName: string): Project | undefined => {
    return projects.find(p => p.name === projectName);
  };

  const value: ProjectContextType = {
    currentProject,
    setCurrentProject,
    projects,
    setProjects,
    isLoading,
    setIsLoading,
    createProject,
    updateProject,
    deleteProject,
    refreshProjects,
    switchProject,
    getProjectById,
    getProjectByName,
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}

export default ProjectContext;