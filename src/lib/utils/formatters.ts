// =============================================================================
// Intercept Dashboard - Formatting Utilities
// =============================================================================

/**
 * Format a number as compact notation (e.g., 1.2K, 3.4M)
 */
export function formatCompact(value: number | string | undefined | null): string {
  if (value === undefined || value === null || value === '') return '0';
  
  const numValue = typeof value === 'string' ? parseFloat(value) : Number(value);
  
  if (isNaN(numValue) || numValue === 0) return '0';
  
  const absValue = Math.abs(numValue);
  
  if (absValue >= 1_000_000_000) {
    return `${(numValue / 1_000_000_000).toFixed(1)}B`;
  }
  if (absValue >= 1_000_000) {
    return `${(numValue / 1_000_000).toFixed(1)}M`;
  }
  if (absValue >= 1_000) {
    return `${(numValue / 1_000).toFixed(1)}K`;
  }
  
  return Math.round(numValue).toString();
}

/**
 * Format a number as currency (USD)
 */
export function formatCurrency(value: number | string | undefined | null, precision: number = 2): string {
  if (value === undefined || value === null || value === '') return '$0.00';
  
  const numValue = typeof value === 'string' ? parseFloat(value) : Number(value);
  
  if (isNaN(numValue) || numValue === 0) return '$0.00';
  
  // For very small amounts, show more precision
  if (Math.abs(numValue) < 0.01) {
    return `$${numValue.toFixed(4)}`;
  }
  
  return `$${numValue.toFixed(precision)}`;
}

/**
 * Format duration in milliseconds to human-readable format
 */
export function formatDuration(ms: number | string | undefined | null): string {
  if (ms === undefined || ms === null || ms === '') return '—';
  
  const numMs = typeof ms === 'string' ? parseFloat(ms) : Number(ms);
  
  if (isNaN(numMs)) return '—';
  
  if (numMs < 1) {
    return '<1ms';
  }
  if (numMs < 1000) {
    return `${Math.round(numMs)}ms`;
  }
  if (numMs < 60_000) {
    return `${(numMs / 1000).toFixed(1)}s`;
  }
  if (numMs < 3_600_000) {
    const minutes = Math.floor(numMs / 60_000);
    const seconds = Math.floor((numMs % 60_000) / 1000);
    return `${minutes}m ${seconds}s`;
  }
  
  const hours = Math.floor(numMs / 3_600_000);
  const minutes = Math.floor((numMs % 3_600_000) / 60_000);
  return `${hours}h ${minutes}m`;
}

/**
 * Format a relative time (e.g., "2 min ago")
 */
export function formatRelativeTime(date: Date | string | undefined | null): string {
  if (!date) return '—';
  
  const now = new Date();
  const then = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(then.getTime())) return '—';
  
  const diffMs = now.getTime() - then.getTime();
  
  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (seconds < 5) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return then.toLocaleDateString();
}

/**
 * Format a timestamp for display
 */
export function formatTimestamp(date: Date | string | undefined | null): string {
  if (!date) return '—';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) return '—';
  
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

/**
 * Format a full datetime for display
 */
export function formatDateTime(date: Date | string | undefined | null): string {
  if (!date) return '—';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) return '—';
  
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/**
 * Format percentage
 */
export function formatPercentage(value: number | string | undefined | null, precision: number = 1): string {
  if (value === undefined || value === null || value === '') return '0%';
  
  const numValue = typeof value === 'string' ? parseFloat(value) : Number(value);
  
  if (isNaN(numValue)) return '0%';
  
  return `${numValue.toFixed(precision)}%`;
}

/**
 * Format token count with type breakdown
 */
export function formatTokens(prompt: number | string, completion: number | string): string {
  const p = typeof prompt === 'string' ? parseFloat(prompt) : Number(prompt) || 0;
  const c = typeof completion === 'string' ? parseFloat(completion) : Number(completion) || 0;
  const total = p + c;
  return `${formatCompact(total)} (${formatCompact(p)}/${formatCompact(c)})`;
}

/**
 * Truncate a string with ellipsis
 */
export function truncate(str: string | undefined | null, maxLength: number = 50): string {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 1)}…`;
}

/**
 * Format a trace/span ID for display (short version)
 */
export function formatId(id: string | undefined | null): string {
  if (!id) return '—';
  if (id.length <= 8) return id;
  return id.slice(0, 8);
}

/**
 * Format bytes to human-readable format
 */
export function formatBytes(bytes: number | string | undefined | null): string {
  if (bytes === undefined || bytes === null || bytes === '') return '0 B';
  
  const numBytes = typeof bytes === 'string' ? parseFloat(bytes) : Number(bytes);
  
  if (isNaN(numBytes) || numBytes === 0) return '0 B';
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let unitIndex = 0;
  let value = Math.abs(numBytes);
  
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex++;
  }
  
  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}
