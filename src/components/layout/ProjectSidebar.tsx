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
  Zap,
  Key,
  Copy,
  Check,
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

interface NavSection {
  title: string;
  items: NavItem[];
}

interface ProjectSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  projectId: string;
}

export function ProjectSidebar({ collapsed = false, onToggle, projectId }: ProjectSidebarProps) {
  const pathname = usePathname();
  const { currentProject } = useProject();
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  // Get the first API key from the project
  const apiKey = currentProject?.api_keys?.[0]?.key || currentProject?.api_keys?.[0] || null;

  const copyApiKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const navSections: NavSection[] = [
    {
      title: 'Dashboard',
      items: [
        { href: `/${projectId}`, icon: <LayoutDashboard size={20} />, label: 'Overview' },
      ],
    },
    {
      title: 'Observability',
      items: [
        { href: `/${projectId}/traces`, icon: <Activity size={20} />, label: 'Traces' },
        { href: `/${projectId}/sessions`, icon: <MessageSquare size={20} />, label: 'Sessions' },
        { href: `/${projectId}/mcp`, icon: <Hexagon size={20} />, label: 'MCP' },
      ],
    },
    {
      title: 'Prompts Management',
      items: [
        { href: `/${projectId}/prompts`, icon: <MessageSquare size={20} />, label: 'Prompts' },
        { href: `/${projectId}/playground`, icon: <Activity size={20} />, label: 'Playground' },
      ],
    },
    {
      title: 'Analytics',
      items: [
        { href: `/${projectId}/analytics`, icon: <BarChart3 size={20} />, label: 'Overall Analytics' },
        { href: `/${projectId}/cost`, icon: <DollarSign size={20} />, label: 'Cost' },
        { href: `/${projectId}/performance`, icon: <Gauge size={20} />, label: 'Performance' },
      ],
    },
    {
      title: 'Budget',
      items: [
        { href: `/${projectId}/budget`, icon: <Wallet size={20} />, label: 'Budget Management' },
      ],
    },
  ];

  const isActive = (href: string) => {
    if (href === `/${projectId}`) {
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
        <div className={styles.logoLink}>
          <span className={styles.logoIcon}>
            <Zap size={20} />
          </span>
          {!collapsed && (
            <div className={styles.logoText}>
              <span className={styles.logoTitle}>Intercept</span>
            </div>
          )}
        </div>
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
        {navSections.map((section) => (
          <div key={section.title} className={styles.navSection}>
            {!collapsed && (
              <div className={styles.sectionTitle}>{section.title}</div>
            )}
            {section.items.map((item) => {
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
        ))}
      </nav>

      {/* API Key Section */}
      {apiKey && (
        <div className={styles.apiKeySection}>
          {!collapsed && (
            <>
              <div className={styles.sectionTitle}>
                <Key size={14} style={{ marginRight: '6px' }} />
                API Key
              </div>
              <div className={styles.apiKeyContainer}>
                <code className={styles.apiKeyValue}>
                  {apiKey.length > 20 ? `${apiKey.slice(0, 20)}...` : apiKey}
                </code>
                <button
                  className={styles.copyButton}
                  onClick={() => copyApiKey(apiKey)}
                  title="Copy API Key"
                >
                  {copiedKey === apiKey ? (
                    <Check size={14} className={styles.copySuccess} />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>
            </>
          )}
          {collapsed && (
            <Tooltip content="Copy API Key" side="right">
              <button
                className={styles.apiKeyCollapsed}
                onClick={() => copyApiKey(apiKey)}
              >
                {copiedKey === apiKey ? (
                  <Check size={18} className={styles.copySuccess} />
                ) : (
                  <Key size={18} />
                )}
              </button>
            </Tooltip>
          )}
        </div>
      )}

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