'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  Search,
  LayoutDashboard,
  Activity,
  MessageSquare,
  BarChart3,
  Settings,
  Book,
  ArrowRight,
  Clock,
  User,
  DollarSign,
} from 'lucide-react';
import styles from './CommandPalette.module.css';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CommandItem {
  id: string;
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  action: () => void;
  group: string;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const [search, setSearch] = React.useState('');

  const commands: CommandItem[] = [
    // Navigation
    {
      id: 'dashboard',
      icon: <LayoutDashboard size={16} />,
      label: 'Go to Dashboard',
      shortcut: '⌘1',
      action: () => router.push('/'),
      group: 'Navigation',
    },
    {
      id: 'traces',
      icon: <Activity size={16} />,
      label: 'Go to Traces',
      shortcut: '⌘2',
      action: () => router.push('/traces'),
      group: 'Navigation',
    },
    {
      id: 'sessions',
      icon: <MessageSquare size={16} />,
      label: 'Go to Sessions',
      shortcut: '⌘3',
      action: () => router.push('/sessions'),
      group: 'Navigation',
    },
    {
      id: 'analytics',
      icon: <BarChart3 size={16} />,
      label: 'Go to Analytics',
      shortcut: '⌘4',
      action: () => router.push('/analytics'),
      group: 'Navigation',
    },
    {
      id: 'cost',
      icon: <DollarSign size={16} />,
      label: 'Go to Cost',
      shortcut: '⌘5',
      action: () => router.push('/cost'),
      group: 'Navigation',
    },
    {
      id: 'settings',
      icon: <Settings size={16} />,
      label: 'Go to Settings',
      shortcut: '⌘,',
      action: () => router.push('/settings'),
      group: 'Navigation',
    },
    // Quick Actions
    {
      id: 'recent-traces',
      icon: <Clock size={16} />,
      label: 'View Recent Traces',
      action: () => router.push('/traces?sort=recent'),
      group: 'Quick Actions',
    },
    {
      id: 'error-traces',
      icon: <Activity size={16} />,
      label: 'View Error Traces',
      action: () => router.push('/traces?status=error'),
      group: 'Quick Actions',
    },
    // Help
    {
      id: 'docs',
      icon: <Book size={16} />,
      label: 'Open Documentation',
      action: () => window.open('https://docs.intercept.ai', '_blank'),
      group: 'Help',
    },
  ];

  const handleSelect = (command: CommandItem) => {
    command.action();
    onOpenChange(false);
    setSearch('');
  };

  // Group commands
  const groupedCommands = commands.reduce((acc, command) => {
    if (!acc[command.group]) {
      acc[command.group] = [];
    }
    acc[command.group].push(command);
    return acc;
  }, {} as Record<string, CommandItem[]>);

  React.useEffect(() => {
    if (!open) {
      setSearch('');
    }
  }, [open]);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Command Palette"
      className={styles.dialog}
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <Search size={16} className={styles.searchIcon} />
          <Command.Input
            value={search}
            onValueChange={setSearch}
            placeholder="Type a command or search..."
            className={styles.input}
          />
          <kbd className={styles.escKey}>ESC</kbd>
        </div>

        <Command.List className={styles.list}>
          <Command.Empty className={styles.empty}>No results found.</Command.Empty>

          {Object.entries(groupedCommands).map(([group, items]) => (
            <Command.Group key={group} heading={group} className={styles.group}>
              {items.map((command) => (
                <Command.Item
                  key={command.id}
                  value={command.label}
                  onSelect={() => handleSelect(command)}
                  className={styles.item}
                >
                  <span className={styles.itemIcon}>{command.icon}</span>
                  <span className={styles.itemLabel}>{command.label}</span>
                  {command.shortcut && (
                    <kbd className={styles.itemShortcut}>{command.shortcut}</kbd>
                  )}
                  <ArrowRight size={14} className={styles.itemArrow} />
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>

        <div className={styles.footer}>
          <span className={styles.footerHint}>
            <kbd>↑↓</kbd> to navigate
          </span>
          <span className={styles.footerHint}>
            <kbd>↵</kbd> to select
          </span>
          <span className={styles.footerHint}>
            <kbd>esc</kbd> to close
          </span>
        </div>
      </div>
    </Command.Dialog>
  );
}

// Hook for keyboard shortcut
export function useCommandPalette() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return { open, setOpen };
}

