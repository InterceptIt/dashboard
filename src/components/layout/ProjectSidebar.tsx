'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Activity,
  MessageSquare,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Gauge,
  Wallet,
  Hexagon,
  ArrowLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/core';
import { useProject } from '@/contexts/ProjectContext';
import styles from './ProjectSidebar.module.css';

interface NavItem {
  href: string;
  icon: React.ReactNode;
  label: string;
  badge?: string;
}

interface ProjectSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  projectId: string;
}

export function ProjectSidebar({ collapsed = false, onToggle, projectId }: ProjectSidebarProps) {
  const pathname = usePathname();
  const { currentProject } = useProject();

  const projectNavItems: NavItem[] = [
    { href: `/project/${projectId}`, icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { href: `/project/${projectId}/traces`, icon: <Activity size={20} />, label: 'Traces' },
    { href: `/project/${projectId}/sessions`, icon: <MessageSquare size={20} />, label: 'Sessions' },
    { href: `/project/${projectId}/mcp`, icon: <Hexagon size={20} />, label: 'MCP' },
    { href: `/project/${projectId}/analytics`, icon: <BarChart3 size={20} />, label: 'Analytics' },
    { href: `/project/${projectId}/cost`, icon: <DollarSign size={20} />, label: 'Cost' },
    { href: `/project/${projectId}/performance`, icon: <Gauge size={20} />, label: 'Performance' },
    { href: `/project/${projectId}/budget`, icon: <Wallet size={20} />, label: 'Budget' },
  ];

  const isActive = (href: string) => {
    if (href === `/project/${projectId}`) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={cn(styles.sidebar, {
        [styles.collapsed]: collapsed,
      })}
    >
      {/* Logo */}
      <div className={styles.logo}>
        <Link href="/" className={styles.logoLink}>
          <span className={styles.logoIcon}>
            <ArrowLeft size={20} />
          </span>
          {!collapsed && (
            <div className={styles.logoText}>
              <span className={styles.logoTitle}>Back to Projects</span>
            </div>
          )}
        </Link>
      </div>

      {/* Project Info */}
      {!collapsed && currentProject && (
        <div className={styles.projectInfo}>
          <div className={styles.projectName}>{currentProject.display_name}</div>
          <div className={styles.projectMeta}>
            {currentProject.stats && (
              <span>{currentProject.stats.trace_count.toLocaleString()} traces</span>
            )}
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className={styles.nav}>
        <div className={styles.navSection}>
          {projectNavItems.map((item) => {
            const active = isActive(item.href);
            const navItem = (
              <Link
                key={item.href}
                href={item.href}
                className={cn(styles.navItem, {
                  [styles.active]: active,
                })}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                {!collapsed && (
                  <>
                    <span className={styles.navLabel}>{item.label}</span>
                    {item.badge && (
                      <span className={styles.navBadge}>{item.badge}</span>
                    )}
                  </>
                )}
              </Link>
            );

            return collapsed ? (
              <Tooltip key={item.href} content={item.label} side="right">
                {navItem}
              </Tooltip>
            ) : (
              navItem
            );
          })}
        </div>
      </nav>

      {/* Collapse Button */}
      <button
        className={styles.collapseBtn}
        onClick={onToggle}
        aria-label="Toggle sidebar"
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  );
}