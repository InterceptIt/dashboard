'use client';

import React from 'react';
import { Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import styles from './CodeBlock.module.css';

interface CodeBlockProps {
  content: string;
  language?: 'json' | 'text' | 'markdown';
  maxHeight?: number;
  showLineNumbers?: boolean;
  title?: string;
}

export function CodeBlock({
  content,
  language = 'text',
  maxHeight = 300,
  showLineNumbers = false,
  title,
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = content.split('\n');

  // Simple syntax highlighting for JSON
  const highlightJson = (text: string): React.ReactNode => {
    if (language !== 'json') return text;

    // Simple regex-based highlighting
    return text.split('\n').map((line, i) => {
      const highlighted = line
        .replace(/"([^"]+)":/g, '<span class="key">"$1"</span>:')
        .replace(/: "([^"]*)"/g, ': <span class="string">"$1"</span>')
        .replace(/: (\d+\.?\d*)/g, ': <span class="number">$1</span>')
        .replace(/: (true|false)/g, ': <span class="boolean">$1</span>')
        .replace(/: (null)/g, ': <span class="null">$1</span>');

      return (
        <div key={i} className={styles.line}>
          {showLineNumbers && <span className={styles.lineNumber}>{i + 1}</span>}
          <span dangerouslySetInnerHTML={{ __html: highlighted }} />
        </div>
      );
    });
  };

  return (
    <div className={styles.container}>
      {title && (
        <div className={styles.header}>
          <span className={styles.title}>{title}</span>
          <button className={styles.copyBtn} onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
      )}
      <div className={styles.content} style={{ maxHeight }}>
        <pre className={cn(styles.pre, styles[language])}>
          <code>{highlightJson(content)}</code>
        </pre>
      </div>
      {!title && (
        <button className={styles.copyBtnFloat} onClick={handleCopy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      )}
    </div>
  );
}

// JSON Viewer with collapsible sections
interface JsonViewerProps {
  data: unknown;
  maxHeight?: number;
  title?: string;
}

export function JsonViewer({ data, maxHeight = 300, title }: JsonViewerProps) {
  const content = React.useMemo(() => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  }, [data]);

  return (
    <CodeBlock
      content={content}
      language="json"
      maxHeight={maxHeight}
      title={title}
    />
  );
}

