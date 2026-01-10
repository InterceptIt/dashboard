'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Plus, Building2, Users, Activity } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import { ProjectCreateModal } from './ProjectCreateModal';
import { navigateToProject } from '@/lib/utils/navigation';
import styles from './ProjectSelector.module.css';

export function ProjectSelector() {
  const router = useRouter();
  const { currentProject, projects, switchProject, isLoading } = useProject();
  const [isOpen, setIsOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleProjectSelect = (projectId: string) => {
    if (!navigateToProject(router, projectId)) {
      return;
    }
    
    switchProject(projectId);
    setIsOpen(false);
  };

  const handleCreateProject = () => {
    setShowCreateModal(true);
    setIsOpen(false);
  };

  if (isLoading) {
    return (
      <div className={styles.selector}>
        <div className={styles.trigger}>
          <div className={styles.skeleton}></div>
        </div>
      </div>
    );
  }

  if (!currentProject && projects.length === 0) {
    return (
      <div className={styles.selector}>
        <button 
          className={styles.createButton}
          onClick={() => setShowCreateModal(true)}
        >
          <Plus size={16} />
          Create Project
        </button>
        <ProjectCreateModal 
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
        />
      </div>
    );
  }

  return (
    <div className={styles.selector}>
      <button
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <div className={styles.currentProject}>
          <div className={styles.projectIcon}>
            <Building2 size={16} />
          </div>
          <div className={styles.projectInfo}>
            <div className={styles.projectName}>
              {currentProject?.display_name || 'Select Project'}
            </div>
            {currentProject?.stats && (
              <div className={styles.projectStats}>
                <span className={styles.stat}>
                  <Activity size={12} />
                  {currentProject.stats.trace_count} traces
                </span>
                <span className={styles.stat}>
                  <Users size={12} />
                  {currentProject.team_members?.length || 0} members
                </span>
              </div>
            )}
          </div>
        </div>
        <ChevronDown 
          size={16} 
          className={`${styles.chevron} ${isOpen ? styles.open : ''}`}
        />
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.dropdownHeader}>
            <span>Switch Project</span>
          </div>
          
          <div className={styles.projectList}>
            {projects.map((project) => (
              <button
                key={project.project_id}
                className={`${styles.projectItem} ${
                  currentProject?.project_id === project.project_id ? styles.active : ''
                }`}
                onClick={() => handleProjectSelect(project.project_id)}
              >
                <div className={styles.projectIcon}>
                  <Building2 size={16} />
                </div>
                <div className={styles.projectDetails}>
                  <div className={styles.projectName}>{project.display_name}</div>
                  <div className={styles.projectMeta}>
                    {project.description && (
                      <span className={styles.description}>{project.description}</span>
                    )}
                    {project.stats && (
                      <div className={styles.projectStats}>
                        <span className={styles.stat}>
                          {project.stats.trace_count} traces
                        </span>
                        <span className={styles.stat}>
                          {project.team_members?.length || 0} members
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                {project.status !== 'active' && (
                  <div className={styles.statusBadge}>
                    {project.status}
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className={styles.dropdownFooter}>
            <button 
              className={styles.createProjectButton}
              onClick={handleCreateProject}
            >
              <Plus size={16} />
              Create New Project
            </button>
          </div>
        </div>
      )}

      {/* Backdrop */}
      {isOpen && (
        <div 
          className={styles.backdrop}
          onClick={() => setIsOpen(false)}
        />
      )}

      <ProjectCreateModal 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
}