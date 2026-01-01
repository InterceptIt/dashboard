'use client';

import React from 'react';
import { scaleLinear, scaleOrdinal } from '@visx/scale';
import { Group } from '@visx/group';
import { Bar } from '@visx/shape';
import { Tooltip, useTooltip, TooltipWithBounds } from '@visx/tooltip';
import { localPoint } from '@visx/event';
import { formatDuration } from '@/lib/utils';
import type { Span } from '@/types';
import styles from './TimelineWaterfall.module.css';

interface TimelineWaterfallProps {
  spans: Span[];
  width?: number;
  height?: number;
  onSpanSelect?: (spanId: string) => void;
  selectedSpanId?: string | null;
}

interface FlatSpan extends Span {
  depth: number;
  startOffset: number;
}

// Flatten span tree with depth information
function flattenSpans(spans: Span[], depth: number = 0, traceStart: number = 0): FlatSpan[] {
  const result: FlatSpan[] = [];
  
  for (const span of spans) {
    const spanStart = new Date(span.start_time).getTime();
    result.push({
      ...span,
      depth,
      startOffset: spanStart - traceStart,
    });
    
    if (span.children && span.children.length > 0) {
      result.push(...flattenSpans(span.children, depth + 1, traceStart));
    }
  }
  
  return result;
}

// Color mapping for span types
const spanTypeColors: Record<string, string> = {
  llm: 'var(--accent-primary)',
  tool: 'var(--accent-secondary)',
  retrieval: 'var(--viz-cat-3)',
  embedding: 'var(--viz-cat-4)',
  reranking: 'var(--viz-cat-5)',
  agent: 'var(--viz-cat-6)',
  chain: 'var(--model-anthropic)',
  custom: 'var(--ink-subtle)',
};

const ROW_HEIGHT = 32;
const LABEL_WIDTH = 200;
const PADDING = 16;

export function TimelineWaterfall({
  spans,
  width = 800,
  height: propHeight,
  onSpanSelect,
  selectedSpanId,
}: TimelineWaterfallProps) {
  const {
    tooltipData,
    tooltipLeft,
    tooltipTop,
    tooltipOpen,
    showTooltip,
    hideTooltip,
  } = useTooltip<FlatSpan>();

  // Flatten spans for rendering
  const traceStart = spans.length > 0 ? new Date(spans[0].start_time).getTime() : 0;
  const flatSpans = React.useMemo(() => flattenSpans(spans, 0, traceStart), [spans, traceStart]);
  
  // Calculate total duration
  const totalDuration = React.useMemo(() => {
    if (flatSpans.length === 0) return 0;
    
    let maxEnd = 0;
    for (const span of flatSpans) {
      const end = span.startOffset + (span.duration_ms || 0);
      if (end > maxEnd) maxEnd = end;
    }
    return maxEnd;
  }, [flatSpans]);

  // Dynamic height based on number of spans
  const height = propHeight || Math.max(200, flatSpans.length * ROW_HEIGHT + PADDING * 2);
  const chartWidth = width - LABEL_WIDTH - PADDING * 2;
  const chartHeight = height - PADDING * 2;

  // Scales
  const xScale = scaleLinear({
    domain: [0, totalDuration || 1000],
    range: [0, chartWidth],
  });

  const handleMouseMove = (event: React.MouseEvent, span: FlatSpan) => {
    const coords = localPoint(event);
    if (!coords) return;
    
    showTooltip({
      tooltipData: span,
      tooltipLeft: coords.x,
      tooltipTop: coords.y,
    });
  };

  if (flatSpans.length === 0) {
    return (
      <div className={styles.empty}>
        No spans to display
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Legend */}
      <div className={styles.legend}>
        {Object.entries(spanTypeColors).slice(0, 6).map(([type, color]) => (
          <div key={type} className={styles.legendItem}>
            <span className={styles.legendDot} style={{ backgroundColor: color }} />
            <span className={styles.legendLabel}>{type}</span>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div className={styles.timeline}>
        {/* Time axis */}
        <div className={styles.timeAxis} style={{ marginLeft: LABEL_WIDTH }}>
          {[0, 0.25, 0.5, 0.75, 1].map((pct) => (
            <span key={pct} className={styles.timeLabel} style={{ left: `${pct * 100}%` }}>
              {formatDuration(totalDuration * pct)}
            </span>
          ))}
        </div>

        {/* Rows */}
        <svg width={width} height={flatSpans.length * ROW_HEIGHT}>
          <Group top={0} left={0}>
            {flatSpans.map((span, i) => {
              const barX = LABEL_WIDTH + xScale(span.startOffset);
              const barWidth = Math.max(2, xScale(span.duration_ms || 0));
              const barY = i * ROW_HEIGHT + 8;
              const isSelected = selectedSpanId === span.span_id;

              return (
                <Group key={span.span_id}>
                  {/* Background row */}
                  <rect
                    x={0}
                    y={i * ROW_HEIGHT}
                    width={width}
                    height={ROW_HEIGHT}
                    fill={isSelected ? 'rgba(30, 58, 95, 0.08)' : i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.02)'}
                    className={styles.row}
                    onClick={() => onSpanSelect?.(span.span_id)}
                  />
                  
                  {/* Label */}
                  <text
                    x={span.depth * 12 + 8}
                    y={barY + 8}
                    className={styles.label}
                    onClick={() => onSpanSelect?.(span.span_id)}
                  >
                    {span.name.length > 20 ? span.name.slice(0, 20) + '…' : span.name}
                  </text>

                  {/* Bar */}
                  <Bar
                    x={barX}
                    y={barY}
                    width={barWidth}
                    height={16}
                    fill={spanTypeColors[span.type] || spanTypeColors.custom}
                    rx={2}
                    className={styles.bar}
                    onClick={() => onSpanSelect?.(span.span_id)}
                    onMouseMove={(e) => handleMouseMove(e, span)}
                    onMouseLeave={hideTooltip}
                  />

                  {/* Duration label (if bar is wide enough) */}
                  {barWidth > 50 && (
                    <text
                      x={barX + barWidth / 2}
                      y={barY + 12}
                      className={styles.durationLabel}
                      textAnchor="middle"
                    >
                      {formatDuration(span.duration_ms)}
                    </text>
                  )}
                </Group>
              );
            })}
          </Group>
        </svg>
      </div>

      {/* Tooltip */}
      {tooltipOpen && tooltipData && (
        <TooltipWithBounds
          left={tooltipLeft}
          top={tooltipTop}
          className={styles.tooltip}
        >
          <div className={styles.tooltipContent}>
            <strong>{tooltipData.name}</strong>
            <div className={styles.tooltipMeta}>
              <span>Type: {tooltipData.type}</span>
              <span>Duration: {formatDuration(tooltipData.duration_ms)}</span>
              {tooltipData.model && <span>Model: {tooltipData.model}</span>}
            </div>
          </div>
        </TooltipWithBounds>
      )}
    </div>
  );
}

