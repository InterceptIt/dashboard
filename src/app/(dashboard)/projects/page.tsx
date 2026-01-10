'use client';

import React, { useState } from 'react';
import { Plus, Building2, Users, Activity, Calendar, Settings, Trash2, ExternalLink } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import { ProjectCreateModal } from '@/components/projects/ProjectCreateModal';
import { Button, Badge } from '@/components/core';
import styles from './page.module.css';

export default function ProjectsPage() {
  const { projects, currentProject, switchProject, isLoading } = useProject();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCost = (cost: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(cost);
  };

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Projects</h1>
            <p className={styles.subtitle}>
              Manage your AI projects and their configurations
            </p>
          </div>
        </div>
        <div className={styles.loading}>
          <div className={styles.skeleton}></div>
          <div className={styles.skeleton}></div>
          <div className={styles.skeleton}></div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Projects</h1>
          <p className={styles.subtitle}>
            Manage your AI projects and their configurations
          </p>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="primary"
            size="md"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={16} />
            Create Project
          </Button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <Building2 size={48} />
          </div>
          <h3 className={styles.emptyTitle}>No projects yet</h3>
          <p className={styles.emptyDescription}>
            Create your first project to start organizing your AI traces and analytics.
          </p>
          <Button
            variant="primary"
            size="lg"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={16} />
            Create Your First Project
          </Button>
        </div>
      ) : (
        <div className={styles.projectGrid}>
          {projects.map((project) => (
            <div
              key={project.project_id}
              className={`${styles.projectCard} ${
                currentProject?.project_id === project.project_id ? styles.current : ''
              }`}
            >
              <div className={styles.cardHeader}>
                <div className={styles.projectIcon}>
                  <Building2 size={20} />
                </div>
                <div className={styles.projectInfo}>
                  <h3 className={styles.projectName}>{project.display_name}</h3>
                  <p className={styles.projectId}>{project.name}</p>
                </div>
                <div className={styles.cardActions}>
                  <Badge
                    variant={project.status === 'active' ? 'success' : 'warning'}
                    size="sm"
                  >
                    {project.status}
                  </Badge>
                </div>
              </div>

              {project.description && (
                <p className={styles.projectDescription}>{project.description}</p>
              )}

              <div className={styles.projectStats}>
                <div className={styles.stat}>
                  <Activity size={16} />
                  <span className={styles.statValue}>
                    {project.stats?.trace_count || 0}
                  </span>
                  <span className={styles.statLabel}>Traces</span>
                </div>
                <div className={styles.stat}>
                  <Users size={16} />
                  <span className={styles.statValue}>
                    {project.team_members?.length || 0}
                  </span>
                  <span className={styles.statLabel}>Members</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statValue}>
                    {formatCost(project.stats?.total_cost || 0)}
                  </span>
                  <span className={styles.statLabel}>Total Cost</span>
                </div>
              </div>

              <div className={styles.projectMeta}>
                <div className={styles.metaItem}>
                  <Calendar size={14} />
                  <span>Created {formatDate(project.created_at)}</span>
                </div>
                {project.stats?.last_activity && (
                  <div className={styles.metaItem}>
                    <Activity size={14} />
                    <span>Last activity {formatDate(project.stats.last_activity)}</span>
                  </div>
                )}
              </div>

              <div className={styles.cardFooter}>
                {currentProject?.project_id === project.project_id ? (
                  <Badge variant="primary" size="sm">
                    Current Project
                  </Badge>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => switchProject(project.project_id)}
                  >
                    Switch to Project
                  </Button>
                )}
                
                <div className={styles.footerActions}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      // TODO: Navigate to project settings
                      console.log('Navigate to settings for', project.project_id);
                    }}
                  >
                    <Settings size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      // TODO: Open project in new tab
                      window.open(`/traces?project=${project.project_id}`, '_blank');
                    }}
                  >
                    <ExternalLink size={14} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProjectCreateModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
}