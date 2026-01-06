'use client';

import { useEffect, useCallback } from 'react';

interface ShortcutConfig {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  shift?: boolean;
  alt?: boolean;
  handler: () => void;
  enabled?: boolean;
}

export function useKeyboardShortcuts(shortcuts: ShortcutConfig[]) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    for (const shortcut of shortcuts) {
      if (shortcut.enabled === false) continue;

      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
      const ctrlMatch = shortcut.ctrl ? (event.ctrlKey || event.metaKey) : true;
      const metaMatch = shortcut.meta ? event.metaKey : true;
      const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey || shortcut.shift === undefined;
      const altMatch = shortcut.alt ? event.altKey : !event.altKey || shortcut.alt === undefined;

      // For shortcuts that require ctrl/meta, make sure it's pressed
      if (shortcut.ctrl && !event.ctrlKey && !event.metaKey) continue;
      if (shortcut.meta && !event.metaKey) continue;

      if (keyMatch && ctrlMatch && metaMatch && shiftMatch && altMatch) {
        event.preventDefault();
        shortcut.handler();
        return;
      }
    }
  }, [shortcuts]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

// Predefined shortcuts for the prompt editor
export function usePromptEditorShortcuts({
  onSave,
  onSaveWithMessage,
  onRun,
  onRunWithEstimate,
  onToggleDiff,
  onPrevVersion,
  onNextVersion,
  onDeploy,
  onCancel,
}: {
  onSave?: () => void;
  onSaveWithMessage?: () => void;
  onRun?: () => void;
  onRunWithEstimate?: () => void;
  onToggleDiff?: () => void;
  onPrevVersion?: () => void;
  onNextVersion?: () => void;
  onDeploy?: () => void;
  onCancel?: () => void;
}) {
  const shortcuts: ShortcutConfig[] = [
    { key: 's', ctrl: true, handler: onSave || (() => {}), enabled: !!onSave },
    { key: 's', ctrl: true, shift: true, handler: onSaveWithMessage || (() => {}), enabled: !!onSaveWithMessage },
    { key: 'Enter', ctrl: true, handler: onRun || (() => {}), enabled: !!onRun },
    { key: 'Enter', ctrl: true, shift: true, handler: onRunWithEstimate || (() => {}), enabled: !!onRunWithEstimate },
    { key: 'd', ctrl: true, handler: onToggleDiff || (() => {}), enabled: !!onToggleDiff },
    { key: '[', ctrl: true, handler: onPrevVersion || (() => {}), enabled: !!onPrevVersion },
    { key: ']', ctrl: true, handler: onNextVersion || (() => {}), enabled: !!onNextVersion },
    { key: 'd', ctrl: true, shift: true, handler: onDeploy || (() => {}), enabled: !!onDeploy },
    { key: 'Escape', handler: onCancel || (() => {}), enabled: !!onCancel },
  ];

  useKeyboardShortcuts(shortcuts);
}

// Predefined shortcuts for the playground
export function usePlaygroundShortcuts({
  onRun,
  onCancel,
  onReset,
}: {
  onRun?: () => void;
  onCancel?: () => void;
  onReset?: () => void;
}) {
  const shortcuts: ShortcutConfig[] = [
    { key: 'Enter', ctrl: true, handler: onRun || (() => {}), enabled: !!onRun },
    { key: 'Escape', handler: onCancel || (() => {}), enabled: !!onCancel },
    { key: 'r', ctrl: true, shift: true, handler: onReset || (() => {}), enabled: !!onReset },
  ];

  useKeyboardShortcuts(shortcuts);
}
