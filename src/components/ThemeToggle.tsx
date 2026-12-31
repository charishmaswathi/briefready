import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  theme: 'light' | 'dark';
  onToggle: () => void;
  compact?: boolean;
}

export function ThemeToggle({ theme, onToggle, compact = false }: ThemeToggleProps) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`inline-flex items-center justify-center gap-2 border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal-surface text-navy/80 dark:text-ivory/85 hover:text-navy dark:hover:text-ivory hover:border-navy/25 dark:hover:border-ivory/25 transition-all duration-150 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
        compact ? 'w-9 h-9' : 'px-3 py-2 text-xs font-medium'
      }`}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      {!compact && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}
