'use client';

import React from 'react';
import { Sidebar, Header, CommandPalette, useCommandPalette } from '@/components/layout';
import { useWebSocket } from '@/lib/hooks';
import styles from './layout.module.css';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  
  // WebSocket connection for real-time updates
  const { status: wsStatus } = useWebSocket({
    enabled: true, // Enable WebSocket connection
  });

  // Command palette
  const { open: commandPaletteOpen, setOpen: setCommandPaletteOpen } = useCommandPalette();

  return (
    <div className={styles.layout}>
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <Header 
        sidebarCollapsed={sidebarCollapsed} 
        connectionStatus={wsStatus === 'error' ? 'disconnected' : wsStatus}
      />
      <main
        className={styles.main}
        style={{
          marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        }}
      >
        <div className={styles.content}>{children}</div>
      </main>
      
      {/* Command Palette (⌘K) */}
      <CommandPalette open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen} />
    </div>
  );
}

