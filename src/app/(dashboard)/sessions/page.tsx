'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { MessageSquare, User, Clock, ChevronRight, Inbox, RefreshCw } from 'lucide-react';
import { Button, Badge } from '@/components/core';
import { useInfiniteSessions } from '@/lib/hooks';
import { formatCompact, formatRelativeTime, formatId } from '@/lib/utils';
import styles from './page.module.css';

export default function SessionsPage() {
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const {
    data,
    isLoading,
    error,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    isFetching,
  } = useInfiniteSessions({ limit: 20 });

  // Flatten all pages into a single array
  const sessions = data?.pages.flatMap((page) => page.data) ?? [];
  const totalCount = data?.pages[0]?.pagination?.total ?? 0;

  // Intersection Observer for infinite scroll
  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  useEffect(() => {
    const element = loadMoreRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: '100px',
      threshold: 0,
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [handleObserver]);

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
        <div className={styles.headerActions}>
          {totalCount > 0 && (
            <span className={styles.resultCount}>
              Showing {sessions.length} of {totalCount.toLocaleString()} sessions
            </span>
          )}
          <Button
            variant="secondary"
            icon={<RefreshCw size={14} />}
            onClick={() => refetch()}
            loading={isFetching && !isFetchingNextPage}
          >
            Refresh
          </Button>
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
            <span className={styles.errorMessage}>
              {error.message.includes('ClickHouse') || error.message.includes('Authentication') 
                ? 'Unable to connect to the database. Please check that the server is running and configured correctly.'
                : error.message}
            </span>
            <Button
              variant="secondary"
              icon={<RefreshCw size={14} />}
              onClick={() => refetch()}
              className={styles.retryButton}
            >
              Retry
            </Button>
          </div>
        ) : sessions.length > 0 ? (
          <>
            {sessions.map((session) => (
              <Link
                key={session.session_id}
                href={`/sessions/${session.session_id}`}
                className={styles.sessionCard}
              >
                <div className={styles.sessionMain}>
                  <div className={styles.sessionHeader}>
                    <span className={styles.sessionName}>{session.name || 'Unnamed Session'}</span>
                    <Badge variant="info" size="sm">
                      {session.trace_count} {session.trace_count === 1 ? 'trace' : 'traces'}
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
                      Started {formatRelativeTime(session.started_at)}
                    </span>
                  </div>
                </div>

                <div className={styles.sessionStats}>
                  <div className={styles.stat}>
                    <span className={styles.statValue}>{session.trace_count || 0}</span>
                    <span className={styles.statLabel}>Traces</span>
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
            ))}
            
            {/* Infinite scroll trigger */}
            <div ref={loadMoreRef} className={styles.loadTrigger}>
              {isFetchingNextPage && (
                <div className={styles.loadingMore}>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Loading more sessions...</span>
                </div>
              )}
            </div>
          </>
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
