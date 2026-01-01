'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Clock, Coins, Hash, User, MessageSquare, Copy, Check } from 'lucide-react';
import { Button, StatusBadge, Tooltip } from '@/components/core';
import { ConversationReplay, ContextUsageChart } from '@/components/session';
import { formatDuration, formatCurrency, formatCompact, formatRelativeTime, formatId } from '@/lib/utils';
import styles from './page.module.css';

// Mock session data
const mockSession = {
  session_id: 'sess-abc123-def456',
  user_id: 'user-4521',
  name: 'Customer Support Chat',
  status: 'active' as const,
  turns: 12,
  total_tokens: 14521,
  total_cost: 0.436,
  duration_ms: 272000,
  start_time: '2026-01-01T09:00:00Z',
  last_activity: '2026-01-01T09:27:30Z',
  context_window: 16000,
};

const mockMessages = [
  {
    id: '1',
    role: 'user' as const,
    content: "Hi, I need help with my order #12345. It hasn't arrived yet.",
    timestamp: '2026-01-01T09:00:00Z',
    tokens: 24,
  },
  {
    id: '2',
    role: 'assistant' as const,
    content: "I'll look up order #12345 for you. One moment please...",
    timestamp: '2026-01-01T09:00:05Z',
    tokens: 18,
  },
  {
    id: '3',
    role: 'tool' as const,
    content: 'Tool call: lookup_order',
    timestamp: '2026-01-01T09:00:06Z',
    tokens: 45,
    toolCall: {
      name: 'lookup_order',
      arguments: { order_id: '12345' },
      result: {
        order_id: '12345',
        status: 'shipped',
        tracking_number: 'TRK789456123',
        estimated_delivery: '2026-01-02',
      },
    },
  },
  {
    id: '4',
    role: 'assistant' as const,
    content: "I found your order! Order #12345 has been shipped and is on its way. The tracking number is TRK789456123, and it's estimated to arrive by January 2nd, 2026. Would you like me to provide more details about the shipment?",
    timestamp: '2026-01-01T09:00:10Z',
    tokens: 68,
  },
  {
    id: '5',
    role: 'user' as const,
    content: "Yes please, can you tell me where it currently is?",
    timestamp: '2026-01-01T09:01:00Z',
    tokens: 14,
  },
  {
    id: '6',
    role: 'tool' as const,
    content: 'Tool call: track_shipment',
    timestamp: '2026-01-01T09:01:02Z',
    tokens: 52,
    toolCall: {
      name: 'track_shipment',
      arguments: { tracking_number: 'TRK789456123' },
      result: {
        current_location: 'Chicago Distribution Center',
        last_update: '2026-01-01T06:00:00Z',
        status: 'In Transit',
      },
    },
  },
  {
    id: '7',
    role: 'assistant' as const,
    content: "Your package is currently at the Chicago Distribution Center as of 6:00 AM today. It's marked as 'In Transit' and should be out for delivery soon. Is there anything else I can help you with regarding your order?",
    timestamp: '2026-01-01T09:01:08Z',
    tokens: 58,
  },
];

const mockTokenHistory = [
  { turn: 1, tokens: 24 },
  { turn: 2, tokens: 42 },
  { turn: 3, tokens: 87 },
  { turn: 4, tokens: 155 },
  { turn: 5, tokens: 169 },
  { turn: 6, tokens: 221 },
  { turn: 7, tokens: 279 },
];

export default function SessionDetailPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  
  const [copiedId, setCopiedId] = React.useState(false);
  const [currentTurn, setCurrentTurn] = React.useState(mockMessages.length - 1);

  const copySessionId = async () => {
    await navigator.clipboard.writeText(sessionId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Calculate cumulative tokens up to current turn
  const currentTokens = mockTokenHistory
    .filter((h) => h.turn <= currentTurn + 1)
    .reduce((sum, h) => sum + h.tokens, 0) * 50; // Multiply for demo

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
          <h1 className={styles.title}>{mockSession.name}</h1>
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
          <StatusBadge status={mockSession.status === 'active' ? 'running' : 'success'} />
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <Clock size={14} />
          <span>Duration: {formatDuration(mockSession.duration_ms)}</span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <MessageSquare size={14} />
          <span>Turns: {mockSession.turns}</span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <Hash size={14} />
          <span>Tokens: {formatCompact(mockSession.total_tokens)}</span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <Coins size={14} />
          <span>Cost: {formatCurrency(mockSession.total_cost)}</span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <User size={14} />
          <span>{mockSession.user_id}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className={styles.content}>
        {/* Conversation Replay */}
        <div className={styles.conversationPanel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Conversation Replay</h3>
          </div>
          <div className={styles.panelContent}>
            <ConversationReplay
              messages={mockMessages}
              currentTurn={currentTurn}
              onTurnChange={setCurrentTurn}
            />
          </div>
        </div>

        {/* Context Usage */}
        <div className={styles.contextPanel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Context Usage</h3>
          </div>
          <div className={styles.panelContent}>
            <ContextUsageChart
              currentTokens={currentTokens}
              maxTokens={mockSession.context_window}
              tokenHistory={mockTokenHistory.filter((h) => h.turn <= currentTurn + 1)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

