'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter, usePathname } from 'next/navigation';
import { ProjectSidebar, ProjectHeader, CommandPalette, useCommandPalette } from '@/components/layout';
import { useProject } from '@/contexts/ProjectContext';
import { useWebSocket } from '@/lib/hooks';
import styles from './ProjectLayout.module.css';

export function ProjectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const projectId = params?.projectId as string;
  const { currentProject, switchProject, getProjectById, getProjectByName, isLoading, projects } = useProject();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  
  // WebSocket connection for real-time updates
  const { status: wsStatus } = useWebSocket({
    enabled: true,
  });

  // Command palette
  const { open: commandPaletteOpen, setOpen: setCommandPaletteOpen } = useCommandPalette();

  // Track navigation state - only show loader for a brief moment during route changes
  useEffect(() => {
    setIsNavigating(true);
    // Hide loader quickly - pages will show their own loaders if data is loading
    const timer = setTimeout(() => {
      setIsNavigating(false);
    }, 50);
    
    return () => clearTimeout(timer);
  }, [pathname]);

  // Ensure current project matches URL parameter
  useEffect(() => {
    // Wait for projects to load before doing anything
    if (!projectId || isLoading || !projects || projects.length === 0) {
      return;
    }
    
    // First try to find by project ID
    let project = getProjectById(projectId);
    
    // If not found by ID, try to find by name
    if (!project) {
      project = getProjectByName(projectId);
    }
    
    if (!project) {
      // Project not found, redirect to project selection
      router.push('/');
      return;
    }

    if (!currentProject || currentProject.project_id !== project.project_id) {
      switchProject(project.project_id);
    }
  }, [projectId, currentProject, switchProject, getProjectById, getProjectByName, isLoading, router, projects]);

  // Show loading state while project is being loaded
  if (isLoading || !projects || projects.length === 0) {
    return (
      <div className={styles.loading}>
        <div className={styles.loadingSpinner}></div>
        <p>Loading projects...</p>
      </div>
    );
  }

  // Show loading state while switching projects
  if (!currentProject) {
    return (
      <div className={styles.loading}>
        <div className={styles.loadingSpinner}></div>
        <p>Loading project...</p>
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      <ProjectSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        projectId={projectId}
      />
      <ProjectHeader 
        sidebarCollapsed={sidebarCollapsed} 
        connectionStatus={wsStatus === 'error' ? 'disconnected' : wsStatus}
        projectId={projectId}
      />
      <main
        className={styles.main}
        style={{
          marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        }}
      >
        <div className={styles.content}>
          {isNavigating ? (
            <div className={styles.loading}>
              <div className={styles.loadingSpinner}></div>
              <p>Loading...</p>
            </div>
          ) : (
            children
          )}
        </div>
      </main>

      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
      />
    </div>
  );
}