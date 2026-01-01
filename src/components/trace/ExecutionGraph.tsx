'use client';

import React from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { StatusBadge } from '@/components/core';
import { formatDuration } from '@/lib/utils';
import type { Span } from '@/types';
import styles from './ExecutionGraph.module.css';

interface ExecutionGraphProps {
  spans: Span[];
  onNodeClick?: (spanId: string) => void;
  selectedSpanId?: string | null;
}

// Custom node component
function SpanNode({ data }: { data: Span & { selected: boolean } }) {
  const typeColors: Record<string, string> = {
    llm: '#1E3A5F',
    tool: '#0D7377',
    retrieval: '#7C3AED',
    embedding: '#DB2777',
    agent: '#EA580C',
    chain: '#059669',
    custom: '#6B7280',
  };

  return (
    <div
      className={`${styles.node} ${data.selected ? styles.selected : ''}`}
      style={{ borderLeftColor: typeColors[data.type] || typeColors.custom }}
    >
      <div className={styles.nodeHeader}>
        <span className={styles.nodeType}>{data.type}</span>
        <StatusBadge status={data.status} size="sm" />
      </div>
      <div className={styles.nodeName}>{data.name}</div>
      <div className={styles.nodeMeta}>
        <span>{formatDuration(data.duration_ms)}</span>
        {data.model && <span>{data.model}</span>}
      </div>
    </div>
  );
}

const nodeTypes = {
  span: SpanNode,
};

// Convert span tree to ReactFlow nodes and edges
function spansToGraph(
  spans: Span[],
  selectedSpanId: string | null,
  parentId: string | null = null,
  depth: number = 0,
  siblingIndex: number = 0
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  const HORIZONTAL_SPACING = 280;
  const VERTICAL_SPACING = 120;

  for (let i = 0; i < spans.length; i++) {
    const span = spans[i];
    const nodeId = span.span_id;
    
    // Calculate position
    const x = depth * HORIZONTAL_SPACING;
    const y = (siblingIndex + i) * VERTICAL_SPACING;

    nodes.push({
      id: nodeId,
      type: 'span',
      position: { x, y },
      data: { ...span, selected: selectedSpanId === nodeId },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    });

    // Create edge from parent
    if (parentId) {
      edges.push({
        id: `${parentId}-${nodeId}`,
        source: parentId,
        target: nodeId,
        type: 'smoothstep',
        animated: span.status === 'running',
        style: { stroke: 'var(--ink-subtle)', strokeWidth: 2 },
      });
    }

    // Process children
    if (span.children && span.children.length > 0) {
      const childGraph = spansToGraph(
        span.children,
        selectedSpanId,
        nodeId,
        depth + 1,
        siblingIndex + i
      );
      nodes.push(...childGraph.nodes);
      edges.push(...childGraph.edges);
    }
  }

  return { nodes, edges };
}

export function ExecutionGraph({
  spans,
  onNodeClick,
  selectedSpanId = null,
}: ExecutionGraphProps) {
  const { nodes: initialNodes, edges: initialEdges } = React.useMemo(
    () => spansToGraph(spans, selectedSpanId),
    [spans, selectedSpanId]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes when spans or selection changes
  React.useEffect(() => {
    const { nodes: newNodes, edges: newEdges } = spansToGraph(spans, selectedSpanId);
    setNodes(newNodes);
    setEdges(newEdges);
  }, [spans, selectedSpanId, setNodes, setEdges]);

  const handleNodeClick = React.useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeClick?.(node.id);
    },
    [onNodeClick]
  );

  if (spans.length === 0) {
    return (
      <div className={styles.empty}>
        No spans to display
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2}
        attributionPosition="bottom-left"
      >
        <Controls className={styles.controls} />
        <MiniMap
          className={styles.minimap}
          nodeColor={(node) => {
            const typeColors: Record<string, string> = {
              llm: '#1E3A5F',
              tool: '#0D7377',
              retrieval: '#7C3AED',
              embedding: '#DB2777',
              agent: '#EA580C',
              chain: '#059669',
              custom: '#6B7280',
            };
            return typeColors[(node.data as Span).type] || typeColors.custom;
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="var(--ink-disabled)" />
      </ReactFlow>
    </div>
  );
}

