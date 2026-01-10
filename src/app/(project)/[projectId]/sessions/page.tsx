'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { MessageSquare, User, Clock, ChevronRight, Inbox, RefreshCw } from 'lucide-react';
import { Button, Badge, Pagination } from '@/components/core';
import { useSessions } from '@/lib/hooks';
import { formatCompact, formatRelativeTime, formatId } from '@/lib/utils';
import styles from './page.module.css';

export default function ProjectSessionsPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useSessions({
    project_id: projectId,
    limit: pageSize,
    offset: (currentPage - 1) * pageSize,
  });

  const sessions = data?.data ?? [];
  const totalCount = data?.pagination?.total ?? 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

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
              Page {currentPage} of {totalPages} ({totalCount.toLocaleString()} sessions)
            </span>
          )}
          <Button
            variant="secondary"
            icon={<RefreshCw size={14} />}
            onClick={() => refetch()}
            loading={isFetching}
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
                href={`/${projectId}/sessions/${session.session_id}`}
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
            
            {/* Pagination */}
            {totalCount > 0 && (
              <div className={styles.paginationWrapper}>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalCount}
                  pageSize={pageSize}
                  pageSizeOptions={[20, 50, 100]}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              </div>
            )}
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