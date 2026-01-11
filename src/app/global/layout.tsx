import React from 'react';
import { GlobalSidebar } from '@/components/layout/GlobalSidebar';
import { GlobalHeader } from '@/components/layout/GlobalHeader';
import styles from './layout.module.css';

interface GlobalLayoutProps {
  children: React.ReactNode;
}

export default function GlobalLayout({ children }: GlobalLayoutProps) {
  return (
    <div className={styles.layout}>
      <GlobalSidebar />
      <div className={styles.main}>
        <GlobalHeader />
        <main className={styles.content}>
          {children}
        </main>
      </div>
    </div>
  );
}