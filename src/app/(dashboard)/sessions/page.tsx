'use client';

import React from 'react';
import Link from 'next/link';
import { MessageSquare, User, Clock, ChevronRight, Inbox } from 'lucide-react';
import { Button, Badge } from '@/components/core';
import { useSessions } from '@/lib/hooks';
import { formatDuration, formatCompact, formatRelativeTime, formatId } from '@/lib/utils';
import styles from './page.module.css';

export default function SessionsPage() {
  const { data: sessionsData, isLoading, error } = useSessions({ limit: 20 });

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
        {isLoading ? (
          <div className={styles.loading}>
            <div className={styles.loadingSpinner} />
            <p>Loading sessions...</p>
          </div>
        ) : error ? (
          <div className={styles.error}>
            <MessageSquare size={32} />
            <p>Failed to load sessions</p>
            <span>{error.message}</span>
          </div>
        ) : sessionsData?.data && sessionsData.data.length > 0 ? (
          sessionsData.data.map((session) => (
            <Link
              key={session.session_id}
              href={`/sessions/${session.session_id}`}
              className={styles.sessionCard}
            >
              <div className={styles.sessionMain}>
                <div className={styles.sessionHeader}>
                  <span className={styles.sessionName}>{session.name || 'Unnamed Session'}</span>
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
                  {session.user_id && (
                    <span className={styles.metaItem}>
                      <User size={12} />
                      {session.user_id}
                    </span>
                  )}
                  <span className={styles.metaItem}>
                    <Clock size={12} />
                    Started {formatRelativeTime(session.start_time)}
                  </span>
                </div>
              </div>

              <div className={styles.sessionStats}>
                <div className={styles.stat}>
                  <span className={styles.statValue}>{session.turns || 0}</span>
                  <span className={styles.statLabel}>Turns</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statValue}>{formatCompact(session.total_tokens || 0)}</span>
                  <span className={styles.statLabel}>Tokens</span>
                </div>
              </div>

              <div className={styles.sessionArrow}>
                <ChevronRight size={16} />
              </div>
            </Link>
          ))
        ) : (
          <div className={styles.emptyState}>
            <Inbox size={48} />
            <h3>No sessions yet</h3>
            <p>Sessions will appear here when you start tracking multi-turn conversations.</p>
          </div>
        )}
      </div>
    </div>
  );
}
