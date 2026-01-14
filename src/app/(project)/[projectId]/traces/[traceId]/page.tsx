'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Clock,
  Coins,
  Hash,
  User,
  MessageSquare,
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  GitBranch,
  BarChart3,
  List,
} from 'lucide-react';
import { Button, Badge, StatusBadge, Tooltip } from '@/components/core';
import { ModelBadge } from '@/components/data-display';
import { TimelineWaterfall, ExecutionGraph } from '@/components/trace';
import { useTrace, useTraceStats } from '@/lib/hooks';
import { formatDuration, formatCurrency, formatCompact, formatRelativeTime, formatId } from '@/lib/utils';
import type { Span } from '@/types';
import styles from './page.module.css';

type ViewTab = 'tree' | 'timeline' | 'graph';

export default function ProjectTraceDetailPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const traceId = params.traceId as string;

  const { data: trace, isLoading: traceLoading } = useTrace(traceId, projectId);
  const { data: stats } = useTraceStats(traceId, projectId);

  const [selectedSpanId, setSelectedSpanId] = React.useState<string | null>(null);
  const [copiedId, setCopiedId] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<ViewTab>('tree');

  const copyTraceId = async () => {
    await navigator.clipboard.writeText(traceId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  if (traceLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Loading trace...</div>
      </div>
    );
  }

  if (!trace) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>Trace not found</div>
      </div>
    );
  }

  const selectedSpan = selectedSpanId
    ? findSpan(trace.spans || [], selectedSpanId)
    : trace.spans?.[0];

  return (
    <div className={styles.page}>
      {/* Back Link */}
      <Link href={`/${projectId}/traces`} className={styles.backLink}>
        <ArrowLeft size={16} />
        <span>Back to Traces</span>
      </Link>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerMain}>
          <h1 className={styles.title}>{trace.name}</h1>
          <div className={styles.traceId}>
            <span className={styles.traceIdLabel}>Trace ID:</span>
            <code className={styles.traceIdValue}>{formatId(trace.trace_id)}</code>
            <Tooltip content={copiedId ? 'Copied!' : 'Copy full ID'}>
              <button className={styles.copyBtn} onClick={copyTraceId}>
                {copiedId ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Summary Bar */}
      <div className={styles.summary}>
        <div className={styles.summaryItem}>
          <StatusBadge status={trace.status} />
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <Clock size={14} />
          <span>Duration: {formatDuration(trace.duration_ms)}</span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <Hash size={14} />
          <span>Tokens: {formatCompact(trace.total_tokens || 0)}</span>
        </div>
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <Coins size={14} />
          <span>Cost: {formatCurrency(trace.total_cost || 0)}</span>
        </div>
        {trace.user_id && (
          <>
            <div className={styles.summaryDivider} />
            <div className={styles.summaryItem}>
              <User size={14} />
              <span>{trace.user_id}</span>
            </div>
          </>
        )}
        {trace.session_id && (
          <>
            <div className={styles.summaryDivider} />
            <div className={styles.summaryItem}>
              <MessageSquare size={14} />
              <Link href={`/${projectId}/sessions/${trace.session_id}`}>
                {formatId(trace.session_id)}
              </Link>
            </div>
          </>
        )}
        <div className={styles.summaryDivider} />
        <div className={styles.summaryItem}>
          <span className={styles.summaryMuted}>
            Started {formatRelativeTime(trace.start_time)}
          </span>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className={styles.statsRow}>
          <div className={styles.statItem}>
            <span className={styles.statValue}>{stats.span_count}</span>
            <span className={styles.statLabel}>Spans</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>{stats.llm_calls}</span>
            <span className={styles.statLabel}>LLM Calls</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>{stats.tool_calls}</span>
            <span className={styles.statLabel}>Tool Calls</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>{stats.max_depth}</span>
            <span className={styles.statLabel}>Max Depth</span>
          </div>
        </div>
      )}

      {/* View Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'tree' ? styles.active : ''}`}
          onClick={() => setActiveTab('tree')}
        >
          <List size={16} />
          <span>Span Tree</span>
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'timeline' ? styles.active : ''}`}
          onClick={() => setActiveTab('timeline')}
        >
          <BarChart3 size={16} />
          <span>Timeline</span>
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'graph' ? styles.active : ''}`}
          onClick={() => setActiveTab('graph')}
        >
          <GitBranch size={16} />
          <span>Graph</span>
        </button>
      </div>

      {/* Main Content - Tree View */}
      {activeTab === 'tree' && (
        <div className={styles.content}>
          {/* Span Tree */}
          <div className={styles.spanTree}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Span Tree</h3>
            </div>
            <div className={styles.treeContent}>
              {trace.spans && trace.spans.length > 0 ? (
                <SpanTreeNode
                  span={trace.spans[0]}
                  selectedId={selectedSpanId}
                  onSelect={setSelectedSpanId}
                  level={0}
                />
              ) : (
                <div className={styles.emptySpans}>No spans recorded</div>
              )}
            </div>
          </div>

          {/* Span Detail */}
          <div className={styles.spanDetail}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Span Details</h3>
            </div>
            {selectedSpan ? (
              <SpanDetailPanel span={selectedSpan} projectId={projectId} />
            ) : (
              <div className={styles.emptyDetail}>Select a span to view details</div>
            )}
          </div>
        </div>
      )}

      {/* Timeline View */}
      {activeTab === 'timeline' && (
        <div className={styles.fullWidthContent}>
          <div className={styles.viewCard}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Timeline Waterfall</h3>
            </div>
            <div className={styles.viewContent}>
              <TimelineWaterfall
                spans={trace.spans || []}
                onSpanSelect={setSelectedSpanId}
                selectedSpanId={selectedSpanId}
              />
            </div>
          </div>
        </div>
      )}

      {/* Graph View */}
      {activeTab === 'graph' && (
        <div className={styles.fullWidthContent}>
          <div className={styles.viewCard}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Execution Graph</h3>
            </div>
            <div className={styles.viewContent}>
              <ExecutionGraph
                spans={trace.spans || []}
                onNodeClick={setSelectedSpanId}
                selectedSpanId={selectedSpanId}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Span Tree Node Component
function SpanTreeNode({
  span,
  selectedId,
  onSelect,
  level,
}: {
  span: Span;
  selectedId: string | null;
  onSelect: (id: string) => void;
  level: number;
}) {
  const [expanded, setExpanded] = React.useState(true);
  const hasChildren = span.children && span.children.length > 0;
  const isSelected = selectedId === span.span_id;

  const getSpanTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      llm: 'var(--accent-primary)',
      tool: 'var(--accent-secondary)',
      retrieval: 'var(--viz-cat-3)',
      embedding: 'var(--viz-cat-4)',
      agent: 'var(--viz-cat-5)',
      chain: 'var(--viz-cat-6)',
      mcp: 'var(--mcp-server, #6366f1)',
      mcp_tool: 'var(--mcp-tool, #8b5cf6)',
      mcp_resource: 'var(--mcp-resource, #06b6d4)',
      mcp_prompt: 'var(--mcp-prompt, #f59e0b)',
    };
    return colors[type] || 'var(--ink-subtle)';
  };

  return (
    <div className={styles.treeNode}>
      <div
        className={`${styles.treeNodeRow} ${isSelected ? styles.selected : ''}`}
        style={{ paddingLeft: `${level * 20 + 12}px` }}
        onClick={() => onSelect(span.span_id)}
      >
        {hasChildren ? (
          <button
            className={styles.expandBtn}
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
          >
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        ) : (
          <span className={styles.expandPlaceholder} />
        )}
        <span
          className={styles.typeIndicator}
          style={{ backgroundColor: getSpanTypeColor(span.type) }}
        />
        <span className={styles.spanName}>{span.name}</span>
        <span className={styles.spanDuration}>{formatDuration(span.duration_ms)}</span>
        <StatusBadge status={span.status} size="sm" />
      </div>
      {hasChildren && expanded && (
        <div className={styles.treeChildren}>
          {span.children!.map((child) => (
            <SpanTreeNode
              key={child.span_id}
              span={child}
              selectedId={selectedId}
              onSelect={onSelect}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Span Detail Panel Component
function SpanDetailPanel({ span, projectId }: { span: Span; projectId: string }) {
  const isMCPSpan = span.type.startsWith('mcp');
  
  return (
    <div className={styles.detailContent}>
      {/* Header */}
      <div className={styles.detailHeader}>
        <h4 className={styles.detailName}>{span.name}</h4>
        <Badge variant="outline" size="sm">
          {span.type}
        </Badge>
      </div>

      {/* Meta Grid */}
      <div className={styles.detailGrid}>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Status</span>
          <StatusBadge status={span.status} />
        </div>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Duration</span>
          <span className={styles.detailValue}>{formatDuration(span.duration_ms)}</span>
        </div>
        {span.model && (
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Model</span>
            <ModelBadge model={span.model} provider={span.provider} />
          </div>
        )}
        {span.provider && (
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Provider</span>
            <span className={styles.detailValue}>{span.provider}</span>
          </div>
        )}
      </div>

      {/* MCP-Specific Details */}
      {isMCPSpan && (
        <div className={styles.mcpSection}>
          <h5 className={styles.subSectionTitle}>MCP Details</h5>
          <div className={styles.mcpGrid}>
            {span.mcp_server_name && (
              <div className={styles.mcpItem}>
                <span className={styles.mcpLabel}>Server</span>
                <Link 
                  href={`/${projectId}/mcp/servers/${encodeURIComponent(span.mcp_server_name)}`}
                  className={styles.mcpLink}
                >
                  {span.mcp_server_name}
                </Link>
              </div>
            )}
            {span.mcp_server_version && (
              <div className={styles.mcpItem}>
                <span className={styles.mcpLabel}>Version</span>
                <span className={styles.mcpValue}>v{span.mcp_server_version}</span>
              </div>
            )}
            {span.mcp_transport && (
              <div className={styles.mcpItem}>
                <span className={styles.mcpLabel}>Transport</span>
                <Badge variant="info" size="sm">{span.mcp_transport}</Badge>
              </div>
            )}
            {span.mcp_tool_name && (
              <div className={styles.mcpItem}>
                <span className={styles.mcpLabel}>Tool</span>
                <Link 
                  href={`/${projectId}/mcp/tools/${encodeURIComponent(span.mcp_tool_name)}`}
                  className={styles.mcpLink}
                >
                  {span.mcp_tool_name}
                </Link>
              </div>
            )}
            {span.mcp_resource_uri && (
              <div className={styles.mcpItem}>
                <span className={styles.mcpLabel}>Resource</span>
                <code className={styles.mcpCode}>{span.mcp_resource_uri}</code>
              </div>
            )}
            {span.mcp_resource_mime_type && (
              <div className={styles.mcpItem}>
                <span className={styles.mcpLabel}>MIME Type</span>
                <span className={styles.mcpValue}>{span.mcp_resource_mime_type}</span>
              </div>
            )}
            {span.mcp_resource_cache_hit !== undefined && span.mcp_resource_cache_hit !== null && (
              <div className={styles.mcpItem}>
                <span className={styles.mcpLabel}>Cache Hit</span>
                <Badge variant={span.mcp_resource_cache_hit ? 'success' : 'warning'} size="sm">
                  {span.mcp_resource_cache_hit ? 'Yes' : 'No'}
                </Badge>
              </div>
            )}
            {span.mcp_prompt_name && (
              <div className={styles.mcpItem}>
                <span className={styles.mcpLabel}>Prompt</span>
                <span className={styles.mcpValue}>{span.mcp_prompt_name}</span>
              </div>
            )}
            {span.mcp_error_code && (
              <div className={styles.mcpItem}>
                <span className={styles.mcpLabel}>Error Code</span>
                <Badge variant="error" size="sm">{span.mcp_error_code}</Badge>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Token Breakdown */}
      {span.total_tokens && (
        <div className={styles.tokenSection}>
          <h5 className={styles.subSectionTitle}>Tokens</h5>
          <div className={styles.tokenGrid}>
            <div className={styles.tokenItem}>
              <span className={styles.tokenLabel}>Prompt</span>
              <span className={styles.tokenValue}>{formatCompact(span.prompt_tokens || 0)}</span>
            </div>
            <div className={styles.tokenItem}>
              <span className={styles.tokenLabel}>Completion</span>
              <span className={styles.tokenValue}>{formatCompact(span.completion_tokens || 0)}</span>
            </div>
            <div className={styles.tokenItem}>
              <span className={styles.tokenLabel}>Total</span>
              <span className={styles.tokenValue}>{formatCompact(span.total_tokens)}</span>
            </div>
          </div>
          {span.cost && (
            <div className={styles.costLine}>
              <span>Cost:</span>
              <strong>{formatCurrency(span.cost)}</strong>
            </div>
          )}
        </div>
      )}

      {/* Input */}
      {span.input && (
        <div className={styles.ioSection}>
          <h5 className={styles.subSectionTitle}>Input</h5>
          <pre className={styles.jsonBlock}>
            {JSON.stringify(span.input, null, 2)}
          </pre>
        </div>
      )}

      {/* Output */}
      {span.output && (
        <div className={styles.ioSection}>
          <h5 className={styles.subSectionTitle}>Output</h5>
          <pre className={styles.jsonBlock}>
            {JSON.stringify(span.output, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

// Helper function to find a span by ID
function findSpan(spans: Span[], spanId: string): Span | undefined {
  for (const span of spans) {
    if (span.span_id === spanId) {
      return span;
    }
    if (span.children) {
      const found = findSpan(span.children, spanId);
      if (found) return found;
    }
  }
  return undefined;
}
