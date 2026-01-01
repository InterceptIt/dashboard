'use client';

import React from 'react';
import Link from 'next/link';
import { MessageSquare, User, Clock, Hash, ChevronRight } from 'lucide-react';
import { Button, Badge } from '@/components/core';
import { formatDuration, formatCompact, formatRelativeTime, formatId } from '@/lib/utils';
import styles from './page.module.css';

// Mock sessions data
const mockSessions = [
  {
    session_id: 'sess-abc123-def456',
    user_id: 'user-4521',
    name: 'Customer Support Chat',
    turns: 12,
    total_tokens: 14521,
    total_cost: 0.436,
    duration_ms: 272000,
    start_time: '2026-01-01T09:00:00Z',
    last_activity: '2026-01-01T09:27:30Z',
    status: 'active',
  },
  {
    session_id: 'sess-def456-ghi789',
    user_id: 'user-8832',
    name: 'Product Research Agent',
    turns: 8,
    total_tokens: 8234,
    total_cost: 0.247,
    duration_ms: 135000,
    start_time: '2026-01-01T09:12:00Z',
    last_activity: '2026-01-01T09:14:15Z',
    status: 'completed',
  },
  {
    session_id: 'sess-ghi789-jkl012',
    user_id: 'user-2211',
    name: 'Code Assistant Session',
    turns: 24,
    total_tokens: 31847,
    total_cost: 0.955,
    duration_ms: 728000,
    start_time: '2026-01-01T08:15:00Z',
    last_activity: '2026-01-01T08:27:08Z',
    status: 'completed',
  },
  {
    session_id: 'sess-mno345-pqr678',
    user_id: 'user-1122',
    name: 'Data Analysis Workflow',
    turns: 6,
    total_tokens: 5892,
    total_cost: 0.177,
    duration_ms: 95000,
    start_time: '2026-01-01T08:45:00Z',
    last_activity: '2026-01-01T08:46:35Z',
    status: 'completed',
  },
];

export default function SessionsPage() {
  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Sessions</h1>
          <p className={styles.subtitle}>
            Browse multi-turn conversations and user journeys
          </p>
        </div>
      </div>

      {/* Sessions List */}
      <div className={styles.sessionsList}>
        {mockSessions.map((session) => (
          <Link
            key={session.session_id}
            href={`/sessions/${session.session_id}`}
            className={styles.sessionCard}
          >
            <div className={styles.sessionMain}>
              <div className={styles.sessionHeader}>
                <span className={styles.sessionName}>{session.name}</span>
                <Badge
                  variant={session.status === 'active' ? 'info' : 'default'}
                  size="sm"
                  dot={session.status === 'active'}
                >
                  {session.status === 'active' ? 'Active' : 'Completed'}
                </Badge>
              </div>
              <div className={styles.sessionMeta}>
                <span className={styles.metaItem}>
                  <MessageSquare size={12} />
                  {formatId(session.session_id)}
                </span>
                <span className={styles.metaItem}>
                  <User size={12} />
                  {session.user_id}
                </span>
                <span className={styles.metaItem}>
                  <Clock size={12} />
                  Started {formatRelativeTime(session.start_time)}
                </span>
              </div>
            </div>

            <div className={styles.sessionStats}>
              <div className={styles.stat}>
                <span className={styles.statValue}>{session.turns}</span>
                <span className={styles.statLabel}>Turns</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>{formatCompact(session.total_tokens)}</span>
                <span className={styles.statLabel}>Tokens</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>{formatDuration(session.duration_ms)}</span>
                <span className={styles.statLabel}>Duration</span>
              </div>
            </div>

            <div className={styles.sessionArrow}>
              <ChevronRight size={16} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

