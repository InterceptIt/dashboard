'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Building2, 
  Plus, 
  Activity, 
  Users, 
  Clock, 
  TrendingUp,
  Search,
  ArrowRight,
  Zap
} from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import { ProjectCreateModal } from './ProjectCreateModal';
import { Button, Input, Badge } from '@/components/core';
import styles from './ProjectSelectionPage.module.css';

export function ProjectSelectionPage() {
  const router = useRouter();
  const { projects, isLoading, switchProject } = useProject();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = projects.filter(project =>
    project.display_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleProjectSelect = (projectId: string) => {
    switchProject(projectId);
    router.push(`/project/${projectId}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatCost = (cost: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cost);
  };

  const getRecentProjects = () => {
    return projects
      .filter(p => p.stats?.last_activity)
      .sort((a, b) => 
        new Date(b.stats!.last_activity!).getTime() - 
        new Date(a.stats!.last_activity!).getTime()
      )
      .slice(0, 3);
  };

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <Zap size={32} />
            <span>Intercept</span>
          </div>
        </div>
        <div className={styles.loading}>
          <div className={styles.loadingSpinner}></div>
          <p>Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.logo}>
          <Zap size={32} />
          <span>Intercept</span>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus size={16} />
          Create Project
        </Button>
      </div>

      {/* Main Content */}
      <div className={styles.content}>
        <div className={styles.hero}>
          <h1 className={styles.title}>Select a Project</h1>
          <p className={styles.subtitle}>
            Choose a project to view its traces, analytics, and insights
          </p>
        </div>

        {projects.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <Building2 size={64} />
            </div>
            <h2 className={styles.emptyTitle}>No projects yet</h2>
            <p className={styles.emptyDescription}>
              Create your first project to start tracking AI traces and analytics.
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={() => setShowCreateModal(true)}
            >
              <Plus size={20} />
              Create Your First Project
            </Button>
          </div>
        ) : (
          <>
            {/* Search */}
            {projects.length > 6 && (
              <div className={styles.searchSection}>
                <Input
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  icon={<Search size={16} />}
                  className={styles.searchInput}
                />
              </div>
            )}

            {/* Projects Grid */}
            <div className={styles.projectsSection}>
              <h2 className={styles.sectionTitle}>All Projects</h2>
              <div className={styles.projectsGrid}>
                {filteredProjects.map((project) => (
                  <div
                    key={project.project_id}
                    className={styles.projectCard}
                    onClick={() => handleProjectSelect(project.project_id)}
                  >
                    <div className={styles.cardHeader}>
                      <div className={styles.projectIcon}>
                        <Building2 size={24} />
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

                    <div className={styles.cardContent}>
                      <h3 className={styles.projectName}>{project.display_name}</h3>
                      {project.description && (
                        <p className={styles.projectDescription}>{project.description}</p>
                      )}

                      <div className={styles.projectStats}>
                        <div className={styles.stat}>
                          <Activity size={16} />
                          <span className={styles.statValue}>
                            {project.stats?.trace_count?.toLocaleString() || '0'}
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
                          <TrendingUp size={16} />
                          <span className={styles.statValue}>
                            {formatCost(project.stats?.total_cost || 0)}
                          </span>
                          <span className={styles.statLabel}>Cost</span>
                        </div>
                      </div>

                      {project.stats?.last_activity && (
                        <div className={styles.lastActivity}>
                          <Clock size={14} />
                          <span>Last activity {formatDate(project.stats.last_activity)}</span>
                        </div>
                      )}
                    </div>

                    <div className={styles.cardFooter}>
                      <span className={styles.enterProject}>
                        Enter Project
                        <ArrowRight size={16} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            {getRecentProjects().length > 0 && (
              <div className={styles.recentSection}>
                <h2 className={styles.sectionTitle}>Recent Activity</h2>
                <div className={styles.recentList}>
                  {getRecentProjects().map((project) => (
                    <div
                      key={project.project_id}
                      className={styles.recentItem}
                      onClick={() => handleProjectSelect(project.project_id)}
                    >
                      <div className={styles.recentIcon}>
                        <Building2 size={16} />
                      </div>
                      <div className={styles.recentContent}>
                        <span className={styles.recentName}>{project.display_name}</span>
                        <span className={styles.recentTime}>
                          {formatDate(project.stats!.last_activity!)}
                        </span>
                      </div>
                      <ArrowRight size={16} className={styles.recentArrow} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <ProjectCreateModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
}