'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  ArrowLeft,
  MessageSquare,
  Play,
  Settings,
  HelpCircle,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/core';
import styles from './GlobalSidebar.module.css';

const globalNavItems = [
  {
    label: 'Analytics',
    href: '/global/analytics',
    icon: <BarChart3 size={18} />,
    description: 'Multi-project analytics',
  },
  {
    label: 'Prompts',
    href: '/global/prompts',
    icon: <MessageSquare size={18} />,
    description: 'Manage prompt templates',
  },
  {
    label: 'Playground',
    href: '/global/playground',
    icon: <Play size={18} />,
    description: 'Test and experiment',
  },
];

export function GlobalSidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      {/* Header */}
      <div className={styles.header}>
        <Link href="/" className={styles.backButton}>
          <ArrowLeft size={16} />
          <span>Back to Projects</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className={styles.nav}>
        <div className={styles.navSection}>
          <h3 className={styles.navSectionTitle}>Global Features</h3>
          <ul className={styles.navList}>
            {globalNavItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                  >
                    <span className={styles.navIcon}>{item.icon}</span>
                    <div className={styles.navContent}>
                      <span className={styles.navLabel}>{item.label}</span>
                      <span className={styles.navDescription}>{item.description}</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Footer */}
      <div className={styles.footer}>
        <Button variant="ghost" size="sm" className={styles.footerButton}>
          <Settings size={16} />
          Settings
        </Button>
        <Button variant="ghost" size="sm" className={styles.footerButton}>
          <HelpCircle size={16} />
          Help
        </Button>
      </div>
    </aside>
  );
}