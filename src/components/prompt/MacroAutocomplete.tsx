'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FileText, Folder } from 'lucide-react';
import styles from './MacroAutocomplete.module.css';

interface MacroSuggestion {
  name: string;
  folder?: string;
  preview?: string;
  version?: number;
}

interface MacroAutocompleteProps {
  suggestions: MacroSuggestion[];
  position: { top: number; left: number };
  onSelect: (macro: MacroSuggestion) => void;
  onClose: () => void;
  visible: boolean;
}

export function MacroAutocomplete({
  suggestions,
  position,
  onSelect,
  onClose,
  visible,
}: MacroAutocompleteProps) {
  const [search, setSearch] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredSuggestions = suggestions.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.folder?.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (visible && inputRef.current) {
      inputRef.current.focus();
    }
    setSearch('');
    setHighlightedIndex(0);
  }, [visible]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [search]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          Math.min(prev + 1, filteredSuggestions.length - 1)
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredSuggestions[highlightedIndex]) {
          onSelect(filteredSuggestions[highlightedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        onClose();
        break;
      case 'Tab':
        e.preventDefault();
        if (filteredSuggestions[highlightedIndex]) {
          onSelect(filteredSuggestions[highlightedIndex]);
        }
        break;
    }
  }, [filteredSuggestions, highlightedIndex, onSelect, onClose]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (visible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      className={styles.container}
      style={{ top: position.top, left: position.left }}
    >
      <input
        ref={inputRef}
        type="text"
        className={styles.searchInput}
        placeholder="Search macros..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={handleKeyDown}
      />

      <div className={styles.header}>
        <h4 className={styles.title}>Available Macros</h4>
      </div>

      <div className={styles.list}>
        {filteredSuggestions.length === 0 ? (
          <div className={styles.empty}>No macros found</div>
        ) : (
          filteredSuggestions.map((suggestion, index) => (
            <button
              key={suggestion.name}
              type="button"
              className={`${styles.item} ${index === highlightedIndex ? styles.highlighted : ''}`}
              onClick={() => onSelect(suggestion)}
              onMouseEnter={() => setHighlightedIndex(index)}
            >
              <div className={styles.icon}>
                <FileText size={14} />
              </div>
              <div className={styles.info}>
                <p className={styles.name}>{suggestion.name}</p>
                {suggestion.folder && (
                  <span className={styles.folder}>
                    <Folder size={10} /> {suggestion.folder}
                  </span>
                )}
                {suggestion.preview && (
                  <span className={styles.preview}>{suggestion.preview}</span>
                )}
              </div>
            </button>
          ))
        )}
      </div>

      <div className={styles.hint}>
        <kbd>↑</kbd><kbd>↓</kbd> to navigate, <kbd>Enter</kbd> to select, <kbd>Esc</kbd> to close
      </div>
    </div>
  );
}
