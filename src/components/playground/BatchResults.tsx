'use client';

import React, { useState, useMemo } from 'react';
import { Download, ChevronDown, ChevronUp, CheckCircle, XCircle, Eye } from 'lucide-react';
import { Button, Badge } from '@/components/core';
import styles from './BatchResults.module.css';

interface BatchResult {
  rowIndex: number;
  input: Record<string, string>;
  outputs: Record<string, {
    content: string;
    tokens: number;
    cost: number;
    latencyMs: number;
    error?: string;
  }>;
  expectedOutput?: string;
}

interface BatchResultsProps {
  results: BatchResult[];
  models: string[];
  onExport: () => void;
}

export function BatchResults({ results, models, onExport }: BatchResultsProps) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  const sortedResults = useMemo(() => {
    if (!sortColumn) return results;
    
    return [...results].sort((a, b) => {
      let aVal: any, bVal: any;
      
      if (sortColumn === 'rowIndex') {
        aVal = a.rowIndex;
        bVal = b.rowIndex;
      } else if (sortColumn.startsWith('output_')) {
        const model = sortColumn.replace('output_', '');
        aVal = a.outputs[model]?.content || '';
        bVal = b.outputs[model]?.content || '';
      } else {
        aVal = Object.values(a.input)[0] || '';
        bVal = Object.values(b.input)[0] || '';
      }
      
      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });
  }, [results, sortColumn, sortDirection]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const totalCost = results.reduce((sum, r) => {
    return sum + Object.values(r.outputs).reduce((s, o) => s + (o.cost || 0), 0);
  }, 0);

  const totalTokens = results.reduce((sum, r) => {
    return sum + Object.values(r.outputs).reduce((s, o) => s + (o.tokens || 0), 0);
  }, 0);

  const inputColumns = results[0] ? Object.keys(results[0].input) : [];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Results</h3>
          <p className={styles.subtitle}>
            {results.length} rows • {totalTokens.toLocaleString()} tokens • ${totalCost.toFixed(4)}
          </p>
        </div>
        <Button variant="secondary" onClick={onExport}>
          <Download size={14} />
          Export CSV
        </Button>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th 
                className={styles.sortable}
                onClick={() => handleSort('rowIndex')}
              >
                #
                {sortColumn === 'rowIndex' && (
                  sortDirection === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
                )}
              </th>
              <th 
                className={styles.sortable}
                onClick={() => handleSort('input')}
              >
                Input
                {sortColumn === 'input' && (
                  sortDirection === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
                )}
              </th>
              {models.map(model => (
                <th 
                  key={model}
                  className={styles.sortable}
                  onClick={() => handleSort(`output_${model}`)}
                >
                  {model}
                  {sortColumn === `output_${model}` && (
                    sortDirection === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
                  )}
                </th>
              ))}
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sortedResults.map((result) => (
              <React.Fragment key={result.rowIndex}>
                <tr className={expandedRow === result.rowIndex ? styles.expanded : ''}>
                  <td className={styles.rowIndex}>{result.rowIndex + 1}</td>
                  <td className={styles.inputCell}>
                    {Object.values(result.input)[0]?.substring(0, 50)}
                    {(Object.values(result.input)[0]?.length || 0) > 50 && '...'}
                  </td>
                  {models.map(model => {
                    const output = result.outputs[model];
                    return (
                      <td key={model} className={styles.outputCell}>
                        {output?.error ? (
                          <span className={styles.error}>Error</span>
                        ) : (
                          <>
                            {output?.content?.substring(0, 50)}
                            {(output?.content?.length || 0) > 50 && '...'}
                          </>
                        )}
                      </td>
                    );
                  })}
                  <td>
                    {Object.values(result.outputs).every(o => !o.error) ? (
                      <Badge variant="success" size="sm">
                        <CheckCircle size={10} />
                        OK
                      </Badge>
                    ) : (
                      <Badge variant="error" size="sm">
                        <XCircle size={10} />
                        Error
                      </Badge>
                    )}
                  </td>
                  <td>
                    <button
                      className={styles.expandButton}
                      onClick={() => setExpandedRow(
                        expandedRow === result.rowIndex ? null : result.rowIndex
                      )}
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
                {expandedRow === result.rowIndex && (
                  <tr className={styles.detailRow}>
                    <td colSpan={models.length + 4}>
                      <div className={styles.detailContent}>
                        <div className={styles.detailSection}>
                          <h4>Input</h4>
                          <pre>{JSON.stringify(result.input, null, 2)}</pre>
                        </div>
                        {models.map(model => {
                          const output = result.outputs[model];
                          return (
                            <div key={model} className={styles.detailSection}>
                              <h4>{model}</h4>
                              {output?.error ? (
                                <p className={styles.error}>{output.error}</p>
                              ) : (
                                <>
                                  <p className={styles.detailOutput}>{output?.content}</p>
                                  <div className={styles.detailMetrics}>
                                    <span>{output?.tokens} tokens</span>
                                    <span>${output?.cost.toFixed(4)}</span>
                                    <span>{((output?.latencyMs || 0) / 1000).toFixed(2)}s</span>
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
