'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Activity,
  MessageSquare,
  BarChart3,
  Settings,
  Book,
  ChevronLeft,
  ChevronRight,
  Zap,
  FileText,
  Play,
  DollarSign,
  Gauge,
  Wallet,
  Hexagon,
  Building2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/core';
import styles from './Sidebar.module.css';

interface NavItem {
  href: string;
  icon: React.ReactNode;
  label: string;
  badge?: string;
}

const mainNavItems: NavItem[] = [
  { href: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { href: '/projects', icon: <Building2 size={20} />, label: 'Projects' },
  { href: '/traces', icon: <Activity size={20} />, label: 'Traces' },
  { href: '/sessions', icon: <MessageSquare size={20} />, label: 'Sessions' },
  { href: '/prompts', icon: <FileText size={20} />, label: 'Prompts' },
  { href: '/playground', icon: <Play size={20} />, label: 'Playground' },
  { href: '/mcp', icon: <Hexagon size={20} />, label: 'MCP' },
  { href: '/analytics', icon: <BarChart3 size={20} />, label: 'Analytics' },
  { href: '/cost', icon: <DollarSign size={20} />, label: 'Cost' },
  { href: '/performance', icon: <Gauge size={20} />, label: 'Performance' },
  { href: '/budget', icon: <Wallet size={20} />, label: 'Budget' },
];

const bottomNavItems: NavItem[] = [
  { href: '/setup', icon: <Zap size={20} />, label: 'Setup' },
  { href: '/settings', icon: <Settings size={20} />, label: 'Settings' },
  { href: '/docs', icon: <Book size={20} />, label: 'Docs' },
];

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname();

  const renderNavItem = (item: NavItem) => {
    const isActive = pathname === item.href || 
      (item.href !== '/' && pathname.startsWith(item.href));

    const content = (
      <Link
        href={item.href}
        className={cn(styles.navItem, isActive && styles.active)}
      >
        <span className={styles.navIcon}>{item.icon}</span>
        {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
        {!collapsed && item.badge && (
          <span className={styles.navBadge}>{item.badge}</span>
        )}
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip key={item.href} content={item.label} side="right" sideOffset={8}>
          {content}
        </Tooltip>
      );
    }

    return <React.Fragment key={item.href}>{content}</React.Fragment>;
  };

  return (
    <aside className={cn(styles.sidebar, collapsed && styles.collapsed)}>
      {/* Logo */}
      <div className={styles.logo}>
        <Link href="/" className={styles.logoLink}>
          <span className={styles.logoIcon}>
            <Zap size={24} />
          </span>
          {!collapsed && <span className={styles.logoText}>Intercept</span>}
        </Link>
      </div>

      {/* Main Navigation */}
      <nav className={styles.nav}>
        <div className={styles.navSection}>
          {mainNavItems.map(renderNavItem)}
        </div>

        <div className={styles.navDivider} />

        <div className={styles.navSection}>
          {bottomNavItems.map(renderNavItem)}
        </div>
      </nav>

      {/* Collapse Toggle */}
      <button className={styles.collapseBtn} onClick={onToggle} aria-label="Toggle sidebar">
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  );
}

