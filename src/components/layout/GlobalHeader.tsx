'use client';

import React from 'react';
import { Search, Bell, User } from 'lucide-react';
import { Input, Button } from '@/components/core';
import styles from './GlobalHeader.module.css';

export function GlobalHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.content}>
        {/* Left side - Search */}
        <div className={styles.left}>
          <div className={styles.search}>
            <Input
              placeholder="Search prompts, templates..."
              icon={<Search size={16} />}
              className={styles.searchInput}
            />
          </div>
        </div>

        {/* Right side - Actions */}
        <div className={styles.right}>
          <Button variant="ghost" size="sm" className={styles.actionButton}>
            <Bell size={16} />
          </Button>
          <Button variant="ghost" size="sm" className={styles.actionButton}>
            <User size={16} />
          </Button>
        </div>
      </div>
    </header>
  );
}