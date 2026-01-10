'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Project {
  project_id: string;
  name: string;
  display_name: string;
  description: string;
  owner_id: string;
  team_members: string[];
  settings: Record<string, any>;
  api_keys: string[];
  status: 'active' | 'inactive' | 'archived';
  created_at: string;
  updated_at: string;
  stats?: {
    trace_count: number;
    session_count: number;
    total_cost: number;
    last_activity?: string;
  };
}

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
  createProject: (projectData: Partial<Project>) => Promise<Project>;
  updateProject: (projectId: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  refreshProjects: () => Promise<void>;
  
  // Utility functions
  switchProject: (projectId: string) => void;
  getProjectById: (projectId: string) => Project | undefined;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const PROJECT_STORAGE_KEY = 'intercept_current_project';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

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
    if (savedProjectId && projects.length > 0) {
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

  // Save current project to localStorage when it changes
  useEffect(() => {
    if (currentProject) {
      localStorage.setItem(PROJECT_STORAGE_KEY, currentProject.project_id);
    }
  }, [currentProject]);

  const getApiKey = () => {
    // For now, use a default API key. In production, this should be handled differently
    return 'int_11111111-1111-1111-1111-111111111111_prod_key';
  };

  const refreshProjects = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/v1/projects`, {
        headers: {
          'X-API-Key': getApiKey(),
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.statusText}`);
      }

      const data = await response.json();
      setProjects(data.data || []);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      setProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  const createProject = async (projectData: Partial<Project>): Promise<Project> => {
    const response = await fetch(`${API_BASE_URL}/api/v1/projects`, {
      method: 'POST',
      headers: {
        'X-API-Key': getApiKey(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(projectData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create project');
    }

    const newProject = await response.json();
    
    // Refresh projects list
    await refreshProjects();
    
    return newProject;
  };

  const updateProject = async (projectId: string, updates: Partial<Project>): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/v1/projects/${projectId}`, {
      method: 'PUT',
      headers: {
        'X-API-Key': getApiKey(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update project');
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
    const response = await fetch(`${API_BASE_URL}/api/v1/projects/${projectId}`, {
      method: 'DELETE',
      headers: {
        'X-API-Key': getApiKey(),
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete project');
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
    const project = projects.find(p => p.project_id === projectId);
    if (project) {
      setCurrentProject(project);
    }
  };

  const getProjectById = (projectId: string): Project | undefined => {
    return projects.find(p => p.project_id === projectId);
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