'use client';

import React from 'react';
import { MessageSquare } from 'lucide-react';
import styles from './CommitMessageInput.module.css';

interface CommitMessageInputProps {
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  placeholder?: string;
}

export function CommitMessageInput({
  value,
  onChange,
  maxLength = 200,
  placeholder = 'Describe your changes...',
}: CommitMessageInputProps) {
  const charCount = value.length;
  const isWarning = charCount > maxLength * 0.8;
  const isError = charCount > maxLength;

  return (
    <div className={styles.container}>
      <MessageSquare size={16} className={styles.icon} />
      <input
        type="text"
        className={styles.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength + 10}
      />
      <span 
        className={`${styles.charCount} ${isWarning ? styles.warning : ''} ${isError ? styles.error : ''}`}
      >
        {charCount}/{maxLength}
      </span>
    </div>
  );
}
