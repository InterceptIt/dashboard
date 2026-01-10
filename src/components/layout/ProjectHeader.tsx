'use client';

import React from 'react';
import { Search, Bell, HelpCircle, Settings } from 'lucide-react';
import { Input, Select, Tooltip, Badge, Button } from '@/components/core';
import { ProjectSelector } from '@/components/projects/ProjectSelector';
import { useProject } from '@/contexts/ProjectContext';
import styles from './ProjectHeader.module.css';

interface ProjectHeaderProps {
  sidebarCollapsed?: boolean;
  connectionStatus?: 'connected' | 'connecting' | 'disconnected';
  projectId: string;
}

const timeRangeOptions = [
  { value: '15m', label: 'Last 15 min' },
  { value: '1h', label: 'Last 1 hour' },
  { value: '6h', label: 'Last 6 hours' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
];

const envOptions = [
  { value: 'production', label: 'Production' },
  { value: 'staging', label: 'Staging' },
  { value: 'development', label: 'Development' },
];

export function ProjectHeader({ 
  sidebarCollapsed, 
  connectionStatus = 'connected',
  projectId 
}: ProjectHeaderProps) {
  const [timeRange, setTimeRange] = React.useState('1h');
  const [env, setEnv] = React.useState('production');
  const { currentProject } = useProject();

  return (
    <header
      className={styles.header}
      style={{
        left: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
      }}
    >
      {/* Project Info & Search */}
      <div className={styles.leftSection}>
        <div className={styles.projectInfo}>
          <h1 className={styles.projectName}>
            {currentProject?.display_name || 'Loading...'}
          </h1>
          {currentProject?.description && (
            <p className={styles.projectDescription}>
              {currentProject.description}
            </p>
          )}
        </div>
        
        <div className={styles.search}>
          <Input
            placeholder="Search traces, sessions, users..."
            icon={<Search size={16} />}
            className={styles.searchInput}
          />
          <kbd className={styles.searchKbd}>⌘K</kbd>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        {/* Project Selector */}
        <ProjectSelector />

        {/* Time Range */}
        <Select
          value={timeRange}
          onValueChange={setTimeRange}
          options={timeRangeOptions}
        />

        {/* Environment */}
        <Select
          value={env}
          onValueChange={setEnv}
          options={envOptions}
        />

        {/* Connection Status */}
        <Tooltip
          content={
            connectionStatus === 'connected'
              ? 'Live updates enabled'
              : connectionStatus === 'connecting'
              ? 'Connecting...'
              : 'Disconnected'
          }
        >
          <button className={styles.statusBtn}>
            {connectionStatus === 'connected' ? (
              <Badge variant="success" size="sm" dot>
                Live
              </Badge>
            ) : connectionStatus === 'connecting' ? (
              <Badge variant="warning" size="sm" dot>
                Connecting
              </Badge>
            ) : (
              <Badge variant="error" size="sm" dot>
                Offline
              </Badge>
            )}
          </button>
        </Tooltip>

        {/* Divider */}
        <div className={styles.divider} />

        {/* Project Settings */}
        <Tooltip content="Project Settings">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              // TODO: Navigate to project settings
              console.log('Navigate to project settings');
            }}
          >
            <Settings size={18} />
          </Button>
        </Tooltip>

        {/* Notifications */}
        <Tooltip content="Notifications">
          <Button variant="ghost" size="sm">
            <Bell size={18} />
          </Button>
        </Tooltip>

        {/* Help */}
        <Tooltip content="Help & Support">
          <Button variant="ghost" size="sm">
            <HelpCircle size={18} />
          </Button>
        </Tooltip>
      </div>
    </header>
  );
}