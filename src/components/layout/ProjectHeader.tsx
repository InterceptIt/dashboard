'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Bell, HelpCircle, Settings } from 'lucide-react';
import { Tooltip, Badge, Button } from '@/components/core';
import { ProjectSelector } from '@/components/projects/ProjectSelector';
import styles from './ProjectHeader.module.css';

interface ProjectHeaderProps {
  sidebarCollapsed?: boolean;
  connectionStatus?: 'connected' | 'connecting' | 'disconnected';
  projectId: string;
}

export function ProjectHeader({ 
  sidebarCollapsed, 
  connectionStatus = 'connected',
  projectId 
}: ProjectHeaderProps) {
  const router = useRouter();

  return (
    <header
      className={styles.header}
      style={{
        left: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
      }}
    >
      {/* Project Selector */}
      <div className={styles.leftSection}>
        <ProjectSelector />
      </div>

      {/* Controls */}
      <div className={styles.controls}>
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
        <Tooltip content="Settings">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              router.push(`/${projectId}/settings`);
            }}
          >
            <Settings size={18} />
          </Button>
        </Tooltip>

        {/* Notifications/Alerts */}
        <Tooltip content="Alerts">
          <Button variant="ghost" size="sm">
            <Bell size={18} />
          </Button>
        </Tooltip>

        {/* Help/FAQ */}
        <Tooltip content="FAQ & Help">
          <Button variant="ghost" size="sm">
            <HelpCircle size={18} />
          </Button>
        </Tooltip>
      </div>
    </header>
  );
}