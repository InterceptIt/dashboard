'use client';

import React from 'react';
import { User, Bot, Wrench, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { Button, Badge } from '@/components/core';
import { JsonViewer } from '@/components/shared';
import { formatRelativeTime } from '@/lib/utils';
import styles from './ConversationReplay.module.css';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'tool' | 'system';
  content: string;
  timestamp: string;
  tokens?: number;
  toolCall?: {
    name: string;
    arguments: Record<string, unknown>;
    result?: unknown;
  };
  tool_call?: {
    name: string;
    arguments: Record<string, unknown>;
    result?: unknown;
  };
}

interface ConversationReplayProps {
  messages: Message[];
  currentTurn?: number;
  onTurnChange?: (turn: number) => void;
}

export function ConversationReplay({
  messages,
  currentTurn: controlledTurn,
  onTurnChange,
}: ConversationReplayProps) {
  const [internalTurn, setInternalTurn] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  
  const currentTurn = controlledTurn ?? internalTurn;
  const setCurrentTurn = onTurnChange ?? setInternalTurn;
  
  const visibleMessages = messages.slice(0, currentTurn + 1);

  // Auto-play functionality
  React.useEffect(() => {
    if (isPlaying && currentTurn < messages.length - 1) {
      const timer = setTimeout(() => {
        setCurrentTurn(currentTurn + 1);
      }, 1500);
      return () => clearTimeout(timer);
    } else if (currentTurn >= messages.length - 1) {
      setIsPlaying(false);
    }
  }, [isPlaying, currentTurn, messages.length, setCurrentTurn]);

  const handlePrevious = () => {
    if (currentTurn > 0) {
      setCurrentTurn(currentTurn - 1);
      setIsPlaying(false);
    }
  };

  const handleNext = () => {
    if (currentTurn < messages.length - 1) {
      setCurrentTurn(currentTurn + 1);
    }
  };

  const togglePlay = () => {
    if (currentTurn >= messages.length - 1) {
      setCurrentTurn(0);
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className={styles.container}>
      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.playbackControls}>
          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronLeft size={16} />}
            onClick={handlePrevious}
            disabled={currentTurn === 0}
          />
          <Button
            variant="secondary"
            size="sm"
            icon={isPlaying ? <Pause size={16} /> : <Play size={16} />}
            onClick={togglePlay}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronRight size={16} />}
            onClick={handleNext}
            disabled={currentTurn >= messages.length - 1}
          />
        </div>
        <div className={styles.progress}>
          <span className={styles.progressText}>
            Turn {currentTurn + 1} of {messages.length}
          </span>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${((currentTurn + 1) / messages.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className={styles.messages}>
        {visibleMessages.map((message, index) => (
          <MessageBubble
            key={message.id}
            message={message}
            isLatest={index === visibleMessages.length - 1}
          />
        ))}
      </div>
    </div>
  );
}

// Message Bubble Component
function MessageBubble({ message, isLatest }: { message: Message; isLatest: boolean }) {
  const [showToolDetails, setShowToolDetails] = React.useState(false);

  // Support both toolCall and tool_call
  const toolCall = message.toolCall || message.tool_call;

  const getIcon = () => {
    switch (message.role) {
      case 'user':
        return <User size={16} />;
      case 'assistant':
        return <Bot size={16} />;
      case 'tool':
        return <Wrench size={16} />;
      case 'system':
        return <Bot size={16} />;
      default:
        return <Bot size={16} />;
    }
  };

  const getRoleLabel = () => {
    switch (message.role) {
      case 'user':
        return 'User';
      case 'assistant':
        return 'Assistant';
      case 'tool':
        return `Tool: ${toolCall?.name}`;
      case 'system':
        return 'System';
      default:
        return message.role;
    }
  };

  return (
    <div className={`${styles.message} ${styles[message.role] || ''} ${isLatest ? styles.latest : ''}`}>
      <div className={styles.messageHeader}>
        <div className={styles.messageRole}>
          <span className={styles.roleIcon}>{getIcon()}</span>
          <span className={styles.roleLabel}>{getRoleLabel()}</span>
        </div>
        <div className={styles.messageMeta}>
          {message.tokens && (
            <Badge variant="outline" size="sm">
              {message.tokens} tokens
            </Badge>
          )}
          <span className={styles.timestamp}>{formatRelativeTime(message.timestamp)}</span>
        </div>
      </div>

      <div className={styles.messageContent}>
        {message.role === 'tool' && toolCall ? (
          <div className={styles.toolCall}>
            <button
              className={styles.toolToggle}
              onClick={() => setShowToolDetails(!showToolDetails)}
            >
              {showToolDetails ? 'Hide details' : 'Show details'}
            </button>
            {showToolDetails && (
              <div className={styles.toolDetails}>
                <div className={styles.toolSection}>
                  <span className={styles.toolLabel}>Arguments:</span>
                  <JsonViewer data={toolCall.arguments} maxHeight={150} />
                </div>
                {toolCall.result !== undefined && (
                  <div className={styles.toolSection}>
                    <span className={styles.toolLabel}>Result:</span>
                    <JsonViewer data={toolCall.result as Record<string, unknown>} maxHeight={150} />
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className={styles.text}>{message.content}</p>
        )}
      </div>
    </div>
  );
}

