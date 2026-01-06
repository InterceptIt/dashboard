'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Clock, 
  DollarSign, 
  Hash, 
  Trophy,
  CheckCircle,
  XCircle,
  Copy
} from 'lucide-react';
import { Button, Badge } from '@/components/core';
import { usePlaygroundRun } from '@/lib/hooks';
import { formatRelativeTime } from '@/lib/utils';
import styles from './page.module.css';

export default function PlaygroundRunPage() {
  const params = useParams();
  const runId = params.runId as string;

  const { data: run, isLoading } = usePlaygroundRun(runId);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Loading run details...</div>
      </div>
    );
  }

  if (!run) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>Run not found</div>
      </div>
    );
  }

  const totalTokens = run.results?.reduce((sum, r) => sum + (r.usage?.totalTokens || 0), 0) || 0;
  const totalCost = run.results?.reduce((sum, r) => sum + (r.cost || 0), 0) || 0;
  const maxLatency = Math.max(...(run.results?.map(r => r.latencyMs || 0) || [0]));

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link href="/playground" className={styles.backLink}>
          <ArrowLeft size={16} />
          Back to Playground
        </Link>
      </div>

      <div className={styles.titleRow}>
        <div>
          <h1 className={styles.title}>Run Details</h1>
          <p className={styles.subtitle}>
            {run.prompt_id && `Prompt ${run.prompt_id.slice(0, 8)} • `}
            {formatRelativeTime(run.created_at)}
          </p>
        </div>
        <Badge variant={run.results?.length > 0 ? 'success' : 'warning'}>
          {run.results?.length > 0 ? (
            <><CheckCircle size={12} /> Completed</>
          ) : (
            <><XCircle size={12} /> Pending</>
          )}
        </Badge>
      </div>

      <div className={styles.summary}>
        <div className={styles.summaryItem}>
          <Hash size={16} />
          <span className={styles.summaryValue}>{totalTokens.toLocaleString()}</span>
          <span className={styles.summaryLabel}>Total Tokens</span>
        </div>
        <div className={styles.summaryItem}>
          <DollarSign size={16} />
          <span className={styles.summaryValue}>${totalCost.toFixed(4)}</span>
          <span className={styles.summaryLabel}>Total Cost</span>
        </div>
        <div className={styles.summaryItem}>
          <Clock size={16} />
          <span className={styles.summaryValue}>{(maxLatency / 1000).toFixed(2)}s</span>
          <span className={styles.summaryLabel}>Max Latency</span>
        </div>
        {run.winner_model && (
          <div className={styles.summaryItem}>
            <Trophy size={16} />
            <span className={styles.summaryValue}>{run.winner_model}</span>
            <span className={styles.summaryLabel}>Winner</span>
          </div>
        )}
      </div>

      {run.variables && Object.keys(run.variables).length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Variables</h2>
          <div className={styles.variablesGrid}>
            {Object.entries(run.variables).map(([key, value]) => (
              <div key={key} className={styles.variableCard}>
                <span className={styles.variableName}>{key}</span>
                <span className={styles.variableValue}>{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Results</h2>
        <div className={styles.resultsGrid}>
          {run.results?.map((result, index) => (
            <div 
              key={index} 
              className={`${styles.resultCard} ${run.winner_model === result.model ? styles.winner : ''}`}
            >
              <div className={styles.resultHeader}>
                <div className={styles.resultModel}>
                  <span className={styles.modelName}>{result.model}</span>
                  <span className={styles.modelProvider}>{result.provider}</span>
                </div>
                {run.winner_model === result.model && (
                  <Badge variant="warning" size="sm">
                    <Trophy size={10} /> Winner
                  </Badge>
                )}
              </div>

              <div className={styles.resultContent}>
                {result.error ? (
                  <p className={styles.errorText}>{result.error}</p>
                ) : (
                  <p className={styles.outputText}>{result.content}</p>
                )}
              </div>

              <div className={styles.resultFooter}>
                <div className={styles.resultMetrics}>
                  <span className={styles.metric}>
                    <Hash size={12} /> {result.usage?.totalTokens || 0} tokens
                  </span>
                  <span className={styles.metric}>
                    <DollarSign size={12} /> ${result.cost?.toFixed(4)}
                  </span>
                  <span className={styles.metric}>
                    <Clock size={12} /> {((result.latencyMs || 0) / 1000).toFixed(2)}s
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => copyToClipboard(result.content || '')}
                >
                  <Copy size={12} />
                  Copy
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
