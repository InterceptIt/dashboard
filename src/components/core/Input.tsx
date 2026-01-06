'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import styles from './Input.module.css';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, icon, iconPosition = 'left', id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className={styles.wrapper}>
        {label && (
          <label htmlFor={inputId} className={styles.label}>
            {label}
          </label>
        )}
        <div className={cn(styles.inputWrapper, error && styles.hasError)}>
          {icon && iconPosition === 'left' && (
            <span className={styles.icon}>{icon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              styles.input,
              icon && iconPosition === 'left' && styles.hasLeftIcon,
              icon && iconPosition === 'right' && styles.hasRightIcon,
              className
            )}
            {...props}
          />
          {icon && iconPosition === 'right' && (
            <span className={cn(styles.icon, styles.iconRight)}>{icon}</span>
          )}
        </div>
        {error && <span className={styles.error}>{error}</span>}
        {helperText && !error && <span className={styles.helperText}>{helperText}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';

