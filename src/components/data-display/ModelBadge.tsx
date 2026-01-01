'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import styles from './ModelBadge.module.css';

interface ModelBadgeProps {
  model: string;
  provider?: string;
  size?: 'sm' | 'md';
  showProvider?: boolean;
}

const providerColors: Record<string, string> = {
  openai: 'var(--model-openai)',
  anthropic: 'var(--model-anthropic)',
  google: 'var(--model-google)',
  azure: 'var(--model-azure)',
  default: 'var(--model-custom)',
};

function getProviderFromModel(model: string): string {
  const modelLower = model.toLowerCase();
  if (modelLower.includes('gpt') || modelLower.includes('davinci') || modelLower.includes('ada')) {
    return 'openai';
  }
  if (modelLower.includes('claude')) {
    return 'anthropic';
  }
  if (modelLower.includes('gemini') || modelLower.includes('palm')) {
    return 'google';
  }
  return 'default';
}

function getShortModelName(model: string): string {
  // Shorten common model names
  const mappings: Record<string, string> = {
    'gpt-4-turbo': 'GPT-4T',
    'gpt-4-turbo-preview': 'GPT-4T',
    'gpt-4': 'GPT-4',
    'gpt-4o': 'GPT-4o',
    'gpt-4o-mini': 'GPT-4o-m',
    'gpt-3.5-turbo': 'GPT-3.5',
    'claude-3-opus': 'Claude 3 Opus',
    'claude-3-sonnet': 'Claude 3 Sonnet',
    'claude-3-haiku': 'Claude 3 Haiku',
    'claude-2': 'Claude 2',
    'gemini-pro': 'Gemini Pro',
    'gemini-1.5-pro': 'Gemini 1.5',
    'text-embedding-ada-002': 'Ada',
    'text-embedding-3-small': 'Embed-3s',
    'text-embedding-3-large': 'Embed-3l',
  };

  const modelLower = model.toLowerCase();
  for (const [key, value] of Object.entries(mappings)) {
    if (modelLower.includes(key.toLowerCase())) {
      return value;
    }
  }

  return model.length > 12 ? model.substring(0, 12) + '…' : model;
}

export function ModelBadge({
  model,
  provider,
  size = 'md',
  showProvider = false,
}: ModelBadgeProps) {
  const detectedProvider = provider || getProviderFromModel(model);
  const color = providerColors[detectedProvider] || providerColors.default;
  const shortName = getShortModelName(model);

  return (
    <span
      className={cn(styles.badge, styles[size])}
      style={{ '--model-color': color } as React.CSSProperties}
    >
      <span className={styles.dot} />
      <span className={styles.name}>{shortName}</span>
      {showProvider && <span className={styles.provider}>{detectedProvider}</span>}
    </span>
  );
}

