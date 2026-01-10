'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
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
  const projectId = params?.projectId as string;
  const { currentProject, switchProject, getProjectById, isLoading } = useProject();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  
  // WebSocket connection for real-time updates
  const { status: wsStatus } = useWebSocket({
    enabled: true,
  });

  // Command palette
  const { open: commandPaletteOpen, setOpen: setCommandPaletteOpen } = useCommandPalette();

  // Ensure current project matches URL parameter
  useEffect(() => {
    if (projectId && !isLoading) {
      const project = getProjectById(projectId);
      
      if (!project) {
        // Project not found, redirect to project selection
        router.push('/');
        return;
      }

      if (!currentProject || currentProject.project_id !== projectId) {
        switchProject(projectId);
      }
    }
  }, [projectId, currentProject, switchProject, getProjectById, isLoading, router]);

  // Show loading state while project is being loaded
  if (isLoading || !currentProject || currentProject.project_id !== projectId) {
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
        <div className={styles.content}>{children}</div>
      </main>

      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
      />
    </div>
  );
}