'use client';

import React from 'react';
import { Search, Bell, HelpCircle, Wifi, WifiOff } from 'lucide-react';
import { Input, Select, Tooltip, Badge } from '@/components/core';
import { ProjectSelector } from '@/components/projects/ProjectSelector';
import styles from './Header.module.css';

interface HeaderProps {
  sidebarCollapsed?: boolean;
  connectionStatus?: 'connected' | 'connecting' | 'disconnected';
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

export function Header({ sidebarCollapsed, connectionStatus = 'connected' }: HeaderProps) {
  const [timeRange, setTimeRange] = React.useState('1h');
  const [env, setEnv] = React.useState('production');

  return (
    <header
      className={styles.header}
      style={{
        left: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
      }}
    >
      {/* Search */}
      <div className={styles.search}>
        <Input
          placeholder="Search traces, sessions, users..."
          icon={<Search size={16} />}
          className={styles.searchInput}
        />
        <kbd className={styles.searchKbd}>⌘K</kbd>
      </div>

      {/* Project Selector */}
      <ProjectSelector />

      {/* Controls */}
      <div className={styles.controls}>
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

        {/* Notifications */}
        <Tooltip content="Notifications">
          <button className={styles.iconBtn}>
            <Bell size={18} />
          </button>
        </Tooltip>

        {/* Help */}
        <Tooltip content="Help & Support">
          <button className={styles.iconBtn}>
            <HelpCircle size={18} />
          </button>
        </Tooltip>
      </div>
    </header>
  );
}

