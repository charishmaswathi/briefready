import { useState } from 'react';
import { Check, Download, Trash2 } from 'lucide-react';
import type { BriefRecord, WorkspaceSettings } from '../types/brief.ts';
import { downloadJsonBackup } from '../lib/storage.ts';

interface SettingsViewProps {
  settings: WorkspaceSettings;
  briefs: BriefRecord[];
  onUpdateSettings: (next: WorkspaceSettings) => void;
  onClearAllBriefs: () => void;
}

export function SettingsView({
  settings,
  briefs,
  onUpdateSettings,
  onClearAllBriefs,
}: SettingsViewProps) {
  const [preparedBy, setPreparedBy] = useState(settings.preparedBy);
  const [documentFooter, setDocumentFooter] = useState(settings.documentFooter);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      preparedBy: preparedBy.trim() || 'The Clarity Studio',
      documentFooter: documentFooter.trim(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="max-w-[800px] mx-auto space-y-9 animate-reveal">
      <div className="pb-5 border-b border-navy/10 dark:border-ivory/10">
        <p className="text-xs font-medium text-muted-grey dark:text-ivory/55 mb-2">
          Workspace Preferences
        </p>
        <h1 className="font-display text-[clamp(2rem,3.4vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.025em] text-navy dark:text-ivory">
          Settings
        </h1>
        <p className="mt-2 text-[15px] text-navy/70 dark:text-ivory/70">
          Personalise appearance, PDF defaults, and local archive backups.
        </p>
      </div>

      {/* Appearance */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold tracking-wide text-navy/65 dark:text-ivory/65">
          Appearance
        </h2>
        <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface divide-y divide-navy/10 dark:divide-ivory/10 overflow-hidden">
          <div className="p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-navy dark:text-ivory">
                Interface theme
              </p>
              <p className="text-xs text-muted-grey dark:text-ivory/55 mt-1">
                Switch between Warm Ivory (light) and Deep Charcoal (dark).
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-navy/10 dark:border-ivory/10 bg-ivory dark:bg-charcoal">
              {(['light', 'dark'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, theme: mode })}
                  className={`px-4 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    settings.theme === mode
                      ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                      : 'text-navy/65 dark:text-ivory/65 hover:text-navy dark:hover:text-ivory'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-navy dark:text-ivory">
                Show confidence indicators
              </p>
              <p className="text-xs text-muted-grey dark:text-ivory/55 mt-1">
                Display Explicit, Inferred, or Unstated labels on requirement cards.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showConfidenceIndicators}
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  showConfidenceIndicators: !settings.showConfidenceIndicators,
                })
              }
              className={`px-4 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                settings.showConfidenceIndicators
                  ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy border-transparent'
                  : 'border-navy/20 dark:border-ivory/20 text-navy/75 dark:text-ivory/75'
              }`}
            >
              {settings.showConfidenceIndicators ? 'Shown' : 'Hidden'}
            </button>
          </div>
        </div>
      </section>

      {/* Document Defaults */}
      <form onSubmit={handleSave} className="space-y-3">
        <h2 className="text-xs font-semibold tracking-wide text-navy/65 dark:text-ivory/65">
          Document defaults
        </h2>
        <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface p-6 space-y-5">
          <div>
            <label
              htmlFor="prepared-by-input"
              className="block text-xs font-semibold text-navy dark:text-ivory mb-2"
            >
              Default “Prepared By” name
            </label>
            <input
              id="prepared-by-input"
              type="text"
              value={preparedBy}
              onChange={(e) => setPreparedBy(e.target.value)}
              placeholder="e.g. The Clarity Studio"
              className="w-full px-3.5 py-2.5 text-sm bg-ivory/45 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory focus:outline-none focus:border-navy/40 dark:focus:border-lime-accent"
            />
          </div>

          <div>
            <label
              htmlFor="doc-footer-input"
              className="block text-xs font-semibold text-navy dark:text-ivory mb-2"
            >
              Exported PDF footer line
            </label>
            <input
              id="doc-footer-input"
              type="text"
              value={documentFooter}
              onChange={(e) => setDocumentFooter(e.target.value)}
              placeholder="Prepared with BRIEFREADY"
              className="w-full px-3.5 py-2.5 text-sm bg-ivory/45 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory focus:outline-none focus:border-navy/40 dark:focus:border-lime-accent"
            />
          </div>

          <div className="flex items-center gap-4 pt-1">
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy rounded-md cursor-pointer hover:opacity-90 transition-opacity shadow-sm"
            >
              Save Defaults
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-navy/75 dark:text-lime-accent">
                <Check className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
          </div>
        </div>
      </form>

      {/* Local Data Management */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold tracking-wide text-navy/65 dark:text-ivory/65">
          Local storage management
        </h2>
        <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface divide-y divide-navy/10 dark:divide-ivory/10 overflow-hidden">
          <div className="p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-navy dark:text-ivory">
                Export local backup
              </p>
              <p className="text-xs text-muted-grey dark:text-ivory/55 mt-1 tabular-nums">
                Download all {briefs.length} saved {briefs.length === 1 ? 'brief' : 'briefs'} as JSON.
              </p>
            </div>
            <button
              type="button"
              disabled={briefs.length === 0}
              onClick={() => downloadJsonBackup(briefs)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-navy/15 dark:border-ivory/15 hover:bg-ivory dark:hover:bg-charcoal disabled:opacity-40 rounded-md cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>

          <div className="p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-navy dark:text-ivory">
                Clear all saved briefs
              </p>
              <p className="text-xs text-muted-grey dark:text-ivory/55 mt-1">
                Removes every locally stored brief from this browser.
              </p>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllBriefs();
                    setConfirmReset(false);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold bg-[#B53D26] text-white rounded-md cursor-pointer"
                >
                  Confirm clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3.5 py-2 text-xs font-medium border border-navy/20 dark:border-ivory/20 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={briefs.length === 0}
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-coral/50 text-[#A5321C] dark:text-coral hover:bg-coral/10 disabled:opacity-40 rounded-md cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear archive</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
