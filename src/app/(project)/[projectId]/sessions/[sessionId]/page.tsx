'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Clock, Coins, Hash, User, MessageSquare, Copy, Check, Inbox, AlertCircle, ExternalLink, MessagesSquare, List } from 'lucide-react';
import { Button, StatusBadge, Badge, Tooltip } from '@/components/core';
import { ConversationReplay, ContextUsageChart } from '@/components/session';
import { useSession, useSessionMessages, useTraces } from '@/lib/hooks';
import { formatDuration, formatCurrency, formatCompact, formatId, formatRelativeTime } from '@/lib/utils';
import styles from './page.module.css';

type TabType = 'conversation' | 'traces';

export default function ProjectSessionDetailPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const sessionId = params.sessionId as string;
  
  const { data: session, isLoading: sessionLoading, error: sessionError } = useSession(sessionId);
  const { data: messagesData, isLoading: messagesLoading } = useSessionMessages(sessionId);
  const { data: tracesData, isLoading: tracesLoading } = useTraces({ 
    project_id: projectId, 
    session_id: sessionId, 
    limit: 100 
  });
  
  const [copiedId, setCopiedId] = React.useState(false);
  const [currentTurn, setCurrentTurn] = React.useState(0);
  const [activeTab, setActiveTab] = React.useState<TabType>('conversation');

  // Update current turn when messages load
  React.useEffect(() => {
    if (messagesData && messagesData.length > 0) {
      setCurrentTurn(messagesData.length - 1);
    }
  }, [messagesData]);

  const copySessionId = async () => {
    await navigator.clipboard.writeText(sessionId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Calculate token history from messages
  const tokenHistory = React.useMemo(() => {
    if (!messagesData) return [];
    let cumulative = 0;
    return messagesData.map((msg, index) => {
      cumulative += msg.tokens || 0;
      return { turn: index + 1, tokens: cumulative };
    });
  }, [messagesData]);

  // Calculate current tokens up to current turn
  const currentTokens = React.useMemo(() => {
    const history = tokenHistory.filter((h) => h.turn <= currentTurn + 1);
    return history.length > 0 ? history[history.length - 1].tokens : 0;
  }, [tokenHistory, currentTurn]);

  const traces = tracesData?.data || [];

  if (sessionLoading) {
    return (
      <div className={styles.page}>
        <Link href={`/${projectId}/sessions`} className={styles.backLink}>
          <ArrowLeft size={16} />
          <span>Back to Sessions</span>
        </Link>
        <div className={styles.loading}>
          <div className={styles.loadingSpinner} />
          <p>Loading session...</p>
        </div>
      </div>
    );
  }

  if (sessionError || !session) {
    return (
      <div className={styles.page}>
        <Link href={`/${projectId}/sessions`} className={styles.backLink}>
          <ArrowLeft size={16} />
          <span>Back to Sessions</span>
        </Link>
        <div className={styles.error}>
          <AlertCircle size={32} />
          <h3>Failed to load session</h3>
          <p>{sessionError?.message || 'Session not found'}</p>
          <Link href={`/${projectId}/sessions`}>
            <Button variant="primary">Back to Sessions</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Back Link */}
      <Link href={`/${projectId}/sessions`} className={styles.backLink}>
        <ArrowLeft size={16} />
        <span>Back to Sessions</span>
      </Link>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerMain}>
          <h1 className={styles.title}>{session.name || 'Unnamed Session'}</h1>
          <div className={styles.sessionId}>
            <code className={styles.sessionIdValue}>{formatId(sessionId)}</code>
            <Tooltip content={copiedId ? 'Copied!' : 'Copy full ID'}>
              <button className={styles.copyBtn} onClick={copySessionId}>
                {copiedId ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </Tooltip>
          </div>
        </div>
        
        {/* Summary Stats */}
        <div className={styles.headerStats}>
          {session.trace_count > 0 && (
            <div className={styles.stat}>
              <span className={styles.statValue}>{session.trace_count}</span>
              <span className={styles.statLabel}>Traces</span>
            </div>
          )}
          {session.total_tokens > 0 && (
            <div className={styles.stat}>
              <span className={styles.statValue}>{formatCompact(session.total_tokens)}</span>
              <span className={styles.statLabel}>Tokens</span>
            </div>
          )}
          {session.total_cost > 0 && (
            <div className={styles.stat}>
              <span className={styles.statValue}>{formatCurrency(session.total_cost)}</span>
              <span className={styles.statLabel}>Cost</span>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'conversation' ? styles.active : ''}`}
          onClick={() => setActiveTab('conversation')}
        >
          <MessagesSquare size={16} />
          <span>Conversation</span>
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'traces' ? styles.active : ''}`}
          onClick={() => setActiveTab('traces')}
        >
          <List size={16} />
          <span>Traces</span>
          {traces.length > 0 && (
            <span className={styles.tabBadge}>{traces.length}</span>
          )}
        </button>
      </div>

      {/* Tab Content */}
      <div className={styles.tabContent}>
        {activeTab === 'conversation' && (
          <div className={styles.conversationLayout}>
            {/* Conversation Replay */}
            <div className={styles.conversationPanel}>
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>Conversation Replay</h3>
                {messagesData && messagesData.length > 0 && (
                  <span className={styles.turnIndicator}>
                    Turn {currentTurn + 1} of {messagesData.length}
                  </span>
                )}
              </div>
              <div className={styles.panelContent}>
                {messagesLoading ? (
                  <div className={styles.panelLoading}>Loading messages...</div>
                ) : messagesData && messagesData.length > 0 ? (
                  <ConversationReplay
                    messages={messagesData}
                    currentTurn={currentTurn}
                    onTurnChange={setCurrentTurn}
                  />
                ) : (
                  <div className={styles.panelEmpty}>
                    <Inbox size={32} />
                    <p>No messages in this session</p>
                  </div>
                )}
              </div>
            </div>

            {/* Context Usage Sidebar */}
            <div className={styles.contextSidebar}>
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>Context Usage</h3>
              </div>
              <div className={styles.panelContent}>
                {tokenHistory.length > 0 ? (
                  <ContextUsageChart
                    currentTokens={currentTokens}
                    maxTokens={16000}
                    tokenHistory={tokenHistory.filter((h) => h.turn <= currentTurn + 1)}
                  />
                ) : (
                  <div className={styles.panelEmpty}>
                    <Hash size={32} />
                    <p>No token data</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'traces' && (
          <div className={styles.tracesPanel}>
            {tracesLoading ? (
              <div className={styles.panelLoading}>Loading traces...</div>
            ) : traces.length > 0 ? (
              <div className={styles.tracesTable}>
                <div className={styles.tracesHeader}>
                  <span className={styles.colNum}>#</span>
                  <span className={styles.colName}>Name</span>
                  <span className={styles.colTime}>Time</span>
                  <span className={styles.colDuration}>Duration</span>
                  <span className={styles.colTokens}>Tokens</span>
                  <span className={styles.colCost}>Cost</span>
                  <span className={styles.colStatus}>Status</span>
                  <span className={styles.colAction}></span>
                </div>
                {traces.map((trace, index) => (
                  <Link 
                    key={trace.trace_id} 
                    href={`/${projectId}/traces/${trace.trace_id}`}
                    className={styles.traceRow}
                  >
                    <span className={styles.colNum}>{index + 1}</span>
                    <span className={styles.colName}>{trace.name}</span>
                    <span className={styles.colTime}>{formatRelativeTime(trace.start_time)}</span>
                    <span className={styles.colDuration}>
                      {trace.duration_ms ? formatDuration(trace.duration_ms) : '-'}
                    </span>
                    <span className={styles.colTokens}>
                      {trace.total_tokens ? formatCompact(trace.total_tokens) : '-'}
                    </span>
                    <span className={styles.colCost}>
                      {trace.total_cost ? formatCurrency(trace.total_cost) : '-'}
                    </span>
                    <span className={styles.colStatus}>
                      <StatusBadge status={trace.status} size="sm" />
                    </span>
                    <span className={styles.colAction}>
                      <ExternalLink size={14} />
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className={styles.panelEmpty}>
                <Inbox size={32} />
                <p>No traces in this session</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
