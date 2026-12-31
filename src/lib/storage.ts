import type { BriefRecord, WorkspaceSettings } from '../types/brief.ts';

const BRIEFS_STORAGE_KEY = 'briefready_records_v1';
const SETTINGS_STORAGE_KEY = 'briefready_settings_v1';

export const DEFAULT_SETTINGS: WorkspaceSettings = {
  theme: 'light',
  preparedBy: 'The Clarity Studio',
  documentFooter: 'Prepared with BRIEFREADY — Requirement Intelligence Document',
  showConfidenceIndicators: true,
};

export function loadBriefRecords(): BriefRecord[] {
  try {
    const raw = localStorage.getItem(BRIEFS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BriefRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveBriefRecords(records: BriefRecord[]): void {
  try {
    localStorage.setItem(BRIEFS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Storage quota or privacy mode fallback — caller keeps in-memory state.
  }
}

export function loadWorkspaceSettings(): WorkspaceSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<WorkspaceSettings>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      preparedBy:
        typeof parsed.preparedBy === 'string' && parsed.preparedBy.trim()
          ? parsed.preparedBy
          : DEFAULT_SETTINGS.preparedBy,
      documentFooter:
        typeof parsed.documentFooter === 'string'
          ? parsed.documentFooter
          : DEFAULT_SETTINGS.documentFooter,
      showConfidenceIndicators:
        typeof parsed.showConfidenceIndicators === 'boolean'
          ? parsed.showConfidenceIndicators
          : DEFAULT_SETTINGS.showConfidenceIndicators,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveWorkspaceSettings(settings: WorkspaceSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage write failure in restricted contexts.
  }
}

export function clearAllBriefRecords(): void {
  try {
    localStorage.removeItem(BRIEFS_STORAGE_KEY);
  } catch {
    // Ignore.
  }
}

export function downloadJsonBackup(records: BriefRecord[]): void {
  const payload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      application: 'BRIEFREADY',
      count: records.length,
      briefs: records,
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `briefready-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
