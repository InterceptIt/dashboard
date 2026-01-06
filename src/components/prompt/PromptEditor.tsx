'use client';

import React, { useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import styles from './PromptEditor.module.css';

// Dynamically import Monaco to avoid SSR issues
const MonacoEditor = dynamic(
  () => import('@monaco-editor/react').then((mod) => mod.default),
  { ssr: false, loading: () => <div className={styles.loading}>Loading editor...</div> }
);

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  height?: string;
}

export function PromptEditor({
  value,
  onChange,
  readOnly = false,
  height = '400px',
}: PromptEditorProps) {
  const handleEditorDidMount = (editor: any, monaco: any) => {
    // Register custom language for prompt syntax
    monaco.languages.register({ id: 'intercept-prompt' });

    // Define tokenizer for variable highlighting
    monaco.languages.setMonarchTokensProvider('intercept-prompt', {
      tokenizer: {
        root: [
          // Variables: {{variable_name}}
          [/\{\{[a-zA-Z_][a-zA-Z0-9_]*\}\}/, 'variable'],
          // Macros: {{include:prompt-name}}
          [/\{\{include:[a-zA-Z_\-][a-zA-Z0-9_\-]*\}\}/, 'macro'],
          [/\{\{include:[a-zA-Z_\-][a-zA-Z0-9_\-]*:v\d+\}\}/, 'macro.versioned'],
          // Conditionals: {{#if}}, {{/if}}, {{else}}
          [/\{\{#(if|each|unless)\s+[a-zA-Z_][a-zA-Z0-9_]*\}\}/, 'conditional'],
          [/\{\{\/?(if|each|unless)\}\}/, 'conditional'],
          [/\{\{else\}\}/, 'conditional'],
          // Transforms: {{var | uppercase}}
          [/\{\{[a-zA-Z_][a-zA-Z0-9_]*\s*\|\s*[a-zA-Z_]+[^}]*\}\}/, 'transform'],
        ],
      },
    });

    // Define theme
    monaco.editor.defineTheme('intercept-pearl', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'variable', foreground: '7C3AED', fontStyle: 'bold' },
        { token: 'macro', foreground: '0891B2', fontStyle: 'bold' },
        { token: 'macro.versioned', foreground: '0891B2', fontStyle: 'bold italic' },
        { token: 'conditional', foreground: 'EA580C' },
        { token: 'transform', foreground: '059669' },
      ],
      colors: {
        'editor.background': '#FAFAF8',
        'editor.foreground': '#1A1A1A',
        'editor.lineHighlightBackground': '#F4F4F2',
        'editor.selectionBackground': '#E5E7EB',
        'editorLineNumber.foreground': '#9CA3AF',
        'editorCursor.foreground': '#1E3A5F',
      },
    });

    monaco.editor.setTheme('intercept-pearl');

    // Configure editor options
    editor.updateOptions({
      wordWrap: 'on',
      minimap: { enabled: false },
      lineNumbers: 'on',
      renderLineHighlight: 'line',
      scrollBeyondLastLine: false,
      fontSize: 14,
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      padding: { top: 16, bottom: 16 },
    });
  };

  return (
    <div className={styles.editor} style={{ height }}>
      <MonacoEditor
        language="intercept-prompt"
        value={value}
        onChange={(val) => onChange(val || '')}
        onMount={handleEditorDidMount}
        options={{
          readOnly,
          wordWrap: 'on',
          minimap: { enabled: false },
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        }}
      />
    </div>
  );
}
