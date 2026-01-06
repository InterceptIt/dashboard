'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Clock, Tag, GitBranch } from 'lucide-react';
import { Badge } from '@/components/core';
import { formatRelativeTime } from '@/lib/utils';
import type { Prompt } from '@/types';
import styles from './PromptCard.module.css';

interface PromptCardProps {
  prompt: Prompt;
}

export function PromptCard({ prompt }: PromptCardProps) {
  return (
    <Link href={`/prompts/${prompt.prompt_id}`} className={styles.card}>
      <div className={styles.main}>
        <div className={styles.header}>
          <span className={styles.name}>{prompt.display_name || prompt.name}</span>
          <Badge variant="outline" size="sm">
            <GitBranch size={10} />
            v{prompt.current_version}
          </Badge>
        </div>
        
        {prompt.description && (
          <p className={styles.description}>{prompt.description}</p>
        )}

        <div className={styles.meta}>
          <span className={styles.metaItem}>
            <Clock size={12} />
            {formatRelativeTime(prompt.updated_at)}
          </span>
          {prompt.tags && prompt.tags.length > 0 && (
            <span className={styles.metaItem}>
              <Tag size={12} />
              {prompt.tags.slice(0, 2).join(', ')}
              {prompt.tags.length > 2 && ` +${prompt.tags.length - 2}`}
            </span>
          )}
        </div>
      </div>

      <div className={styles.arrow}>
        <ChevronRight size={16} />
      </div>
    </Link>
  );
}
