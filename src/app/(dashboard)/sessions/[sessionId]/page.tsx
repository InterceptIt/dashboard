'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Clock, Coins, Hash, User, MessageSquare, Copy, Check, Inbox, AlertCircle, ExternalLink } from 'lucide-react';
import { Button, StatusBadge, Badge, Tooltip } from '@/components/core';
import { ConversationReplay, ContextUsageChart } from '@/components/session';
import { useSession, useSessionMessages, useTraces } from '@/lib/hooks';
import { formatDuration, formatCurrency, formatCompact, formatId, formatRelativeTime } from '@/lib/utils';
import styles from './page.module.css';

export default function SessionDetailPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  
  const { data: session, isLoading: sessionLoading, error: sessionError } = useSession(sessionId);
  const { data: messagesData, isLoading: messagesLoading } = useSessionMessages(sessionId);
  const { data: tracesData, isLoading: tracesLoading } = useTraces({ session_id: sessionId, limit: 100 });
  
  const [copiedId, setCopiedId] = React.useState(false);
  const [currentTurn, setCurrentTurn] = React.useState(0);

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

  if (sessionLoading) {
    return (
      <div className={styles.page}>
        <Link href="/sessions" className={styles.backLink}>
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
        <Link href="/sessions" className={styles.backLink}>
          <ArrowLeft size={16} />
          <span>Back to Sessions</span>
        </Link>
        <div className={styles.error}>
          <AlertCircle size={32} />
          <h3>Failed to load session</h3>
          <p>{sessionError?.message || 'Session not found'}</p>
          <Link href="/sessions">
            <Button variant="primary">Back to Sessions</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Back Link */}
      <Link href="/sessions" className={styles.backLink}>
        <ArrowLeft size={16} />
        <span>Back to Sessions</span>
      </Link>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerMain}>
          <h1 className={styles.title}>{session.name || 'Unnamed Session'}</h1>
          <div className={styles.sessionId}>
            <span className={styles.sessionIdLabel}>Session ID:</span>
            <code className={styles.sessionIdValue}>{formatId(sessionId)}</code>
            <Tooltip content={copiedId ? 'Copied!' : 'Copy full ID'}>
              <button className={styles.copyBtn} onClick={copySessionId}>
                {copiedId ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Summary Bar */}
      <div className={styles.summary}>
        <div className={styles.summaryItem}>
          <StatusBadge status="success" />
        </div>
        {session.total_tokens > 0 && (
          <>
            <div className={styles.summaryDivider} />
            <div className={styles.summaryItem}>
              <Hash size={14} />
              <span>Tokens: {formatCompact(session.total_tokens)}</span>
            </div>
          </>
        )}
        {session.total_cost > 0 && (
          <>
            <div className={styles.summaryDivider} />
            <div className={styles.summaryItem}>
              <Coins size={14} />
              <span>Cost: {formatCurrency(session.total_cost)}</span>
            </div>
          </>
        )}
        {session.trace_count > 0 && (
          <>
            <div className={styles.summaryDivider} />
            <div className={styles.summaryItem}>
              <MessageSquare size={14} />
              <span>Traces: {session.trace_count}</span>
            </div>
          </>
        )}
        {session.user_id && (
          <>
            <div className={styles.summaryDivider} />
            <div className={styles.summaryItem}>
              <User size={14} />
              <span>{session.user_id}</span>
            </div>
          </>
        )}
      </div>

      {/* Main Content */}
      <div className={styles.content}>
        {/* Related Traces */}
        <div className={styles.tracesPanel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Related Traces</h3>
            <span className={styles.traceCount}>{tracesData?.data?.length || 0} traces</span>
          </div>
          <div className={styles.panelContent}>
            {tracesLoading ? (
              <div className={styles.panelLoading}>Loading traces...</div>
            ) : tracesData?.data && tracesData.data.length > 0 ? (
              <div className={styles.tracesList}>
                {tracesData.data.map((trace, index) => (
                  <Link 
                    key={trace.trace_id} 
                    href={`/traces/${trace.trace_id}`}
                    className={styles.traceItem}
                  >
                    <div className={styles.traceIndex}>{index + 1}</div>
                    <div className={styles.traceInfo}>
                      <div className={styles.traceName}>{trace.name}</div>
                      <div className={styles.traceMeta}>
                        <span className={styles.traceTime}>
                          {formatRelativeTime(trace.start_time)}
                        </span>
                        {trace.duration_ms && (
                          <span className={styles.traceDuration}>
                            {formatDuration(trace.duration_ms)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className={styles.traceStats}>
                      {trace.total_tokens > 0 && (
                        <Badge variant="outline" size="sm">
                          {formatCompact(trace.total_tokens)} tokens
                        </Badge>
                      )}
                      {trace.total_cost > 0 && (
                        <Badge variant="outline" size="sm">
                          {formatCurrency(trace.total_cost)}
                        </Badge>
                      )}
                      <StatusBadge status={trace.status} size="sm" />
                    </div>
                    <ExternalLink size={14} className={styles.traceLink} />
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
        </div>

        {/* Conversation Replay */}
        <div className={styles.conversationPanel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Conversation Replay</h3>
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

        {/* Context Usage */}
        <div className={styles.contextPanel}>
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
                <p>No token data available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
