import { useMemo, useState } from 'react';
import { ArrowRight, Copy, Download, Plus, Search, Trash2 } from 'lucide-react';
import type { BriefRecord, WorkspaceSettings } from '../types/brief.ts';
import { downloadBriefAsPdf } from '../lib/exportUtils.ts';

interface MyBriefsViewProps {
  briefs: BriefRecord[];
  settings: WorkspaceSettings;
  onNewAnalysis: () => void;
  onOpenBrief: (briefId: string) => void;
  onDuplicateBrief: (briefId: string) => void;
  onDeleteBrief: (briefId: string) => void;
}

export function MyBriefsView({
  briefs,
  settings,
  onNewAnalysis,
  onOpenBrief,
  onDuplicateBrief,
  onDeleteBrief,
}: MyBriefsViewProps) {
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'client' | 'sample'>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...briefs]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .filter((record) => {
        if (sourceFilter === 'sample' && !record.isSample) return false;
        if (sourceFilter === 'client' && record.isSample) return false;
        if (!q) return true;
        return (
          record.composedBrief.projectTitle.toLowerCase().includes(q) ||
          record.composedBrief.projectType.toLowerCase().includes(q) ||
          record.originalRequest.toLowerCase().includes(q)
        );
      });
  }, [briefs, query, sourceFilter]);

  return (
    <div className="max-w-[1140px] mx-auto space-y-7 animate-reveal">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-5 border-b border-navy/10 dark:border-ivory/10">
        <div>
          <p className="text-xs font-medium text-muted-grey dark:text-ivory/55 mb-2">
            Local Archive
          </p>
          <h1 className="font-display text-[clamp(2rem,3.4vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.025em] text-navy dark:text-ivory">
            My Briefs
          </h1>
          <p className="mt-2 text-[15px] text-navy/70 dark:text-ivory/70">
            Original client messages stay separated from every edited brief record.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewAnalysis}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy hover:opacity-90 transition-opacity rounded-md whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Analysis</span>
        </button>
      </div>

      {briefs.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted-grey absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, types, or wording..."
              aria-label="Search saved briefs"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-charcoal-surface border border-navy/12 dark:border-ivory/12 rounded-lg text-navy dark:text-ivory placeholder:text-muted-grey focus:outline-none focus:border-navy/40 dark:focus:border-lime-accent studio-surface"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter briefs"
            className="inline-flex items-center gap-1 p-1 rounded-lg border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface self-start sm:self-auto"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'client', label: 'Client' },
                { id: 'sample', label: 'Samples' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={sourceFilter === tab.id}
                onClick={() => setSourceFilter(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  sourceFilter === tab.id
                    ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                    : 'text-navy/65 dark:text-ivory/65 hover:text-navy dark:hover:text-ivory'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {briefs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-navy/20 dark:border-ivory/20 bg-white/70 dark:bg-charcoal-surface/50 p-12 text-center studio-surface">
          <h2 className="font-display text-2xl font-medium text-navy dark:text-ivory">
            Your brief archive is empty
          </h2>
          <p className="mt-2 text-sm text-navy/70 dark:text-ivory/70 max-w-md mx-auto">
            Completed analyses are saved automatically in local storage on this device.
          </p>
          <button
            type="button"
            onClick={onNewAnalysis}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy rounded-md cursor-pointer"
          >
            <span>Create First Brief</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface p-10 text-center studio-surface">
          <p className="text-sm text-navy/75 dark:text-ivory/75">
            No briefs match your current search or filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSourceFilter('all');
            }}
            className="mt-4 text-xs font-semibold text-navy dark:text-lime-accent underline underline-offset-4 cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((record) => {
            const confirmed = record.requirements.filter(
              (r) => r.classification === 'confirmed'
            ).length;
            const unclear = record.requirements.filter(
              (r) => r.classification === 'unclear'
            ).length;
            const missing = record.requirements.filter(
              (r) => r.classification === 'missing'
            ).length;
            const total = Math.max(1, confirmed + unclear + missing);
            const dateStr = new Date(record.updatedAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            const isConfirming = pendingDeleteId === record.id;

            return (
              <article
                key={record.id}
                className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface p-5 sm:p-6 studio-surface hover:border-navy/25 dark:hover:border-ivory/25 transition-all duration-150 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <button
                  type="button"
                  onClick={() => onOpenBrief(record.id)}
                  className="text-left flex-1 min-w-0 group cursor-pointer space-y-2.5"
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-grey dark:text-ivory/50">
                    <span>{record.composedBrief.projectType || 'Project Brief'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Updated {dateStr}</span>
                    {record.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Sample</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-xl font-medium text-navy dark:text-ivory group-hover:underline underline-offset-4 decoration-lime-accent decoration-2 truncate">
                    {record.composedBrief.projectTitle}
                  </h2>

                  <div className="flex flex-wrap items-center gap-4 pt-0.5">
                    <div className="w-32 h-1.5 rounded-full overflow-hidden flex bg-ivory-deep dark:bg-charcoal shrink-0">
                      {confirmed > 0 && (
                        <span
                          className="h-full bg-[#92C232] dark:bg-lime-accent"
                          style={{ width: `${(confirmed / total) * 100}%` }}
                        />
                      )}
                      {unclear > 0 && (
                        <span
                          className="h-full bg-[#9A8BE2] dark:bg-lavender"
                          style={{ width: `${(unclear / total) * 100}%` }}
                        />
                      )}
                      {missing > 0 && (
                        <span
                          className="h-full bg-coral"
                          style={{ width: `${(missing / total) * 100}%` }}
                        />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums">
                      <span className="text-navy/75 dark:text-ivory/75">
                        {confirmed} confirmed
                      </span>
                      <span className="text-[#5E4FA2] dark:text-lavender">
                        {unclear} unclear
                      </span>
                      <span className="text-[#A5321C] dark:text-coral">
                        {missing} missing
                      </span>
                    </div>
                  </div>
                </button>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {isConfirming ? (
                    <>
                      <span className="text-xs text-[#A5321C] dark:text-coral mr-1">
                        Delete brief?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteBrief(record.id);
                          setPendingDeleteId(null);
                        }}
                        className="px-3.5 py-1.5 text-xs font-semibold bg-[#B53D26] text-white rounded-md whitespace-nowrap cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(null)}
                        className="px-3.5 py-1.5 text-xs font-medium border border-navy/15 dark:border-ivory/20 rounded-md whitespace-nowrap cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenBrief(record.id)}
                        className="px-4 py-2 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy rounded-md whitespace-nowrap cursor-pointer hover:opacity-90 transition-opacity"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadBriefAsPdf(record, settings)}
                        title="Download PDF"
                        aria-label={`Download PDF for ${record.composedBrief.projectTitle}`}
                        className="p-2 border border-navy/12 dark:border-ivory/12 bg-ivory/40 dark:bg-charcoal hover:bg-ivory dark:hover:bg-charcoal-elevated rounded-md cursor-pointer transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateBrief(record.id)}
                        title="Duplicate brief"
                        aria-label={`Duplicate ${record.composedBrief.projectTitle}`}
                        className="p-2 border border-navy/12 dark:border-ivory/12 bg-ivory/40 dark:bg-charcoal hover:bg-ivory dark:hover:bg-charcoal-elevated rounded-md cursor-pointer transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(record.id)}
                        title="Delete brief"
                        aria-label={`Delete ${record.composedBrief.projectTitle}`}
                        className="p-2 border border-navy/12 dark:border-ivory/12 bg-ivory/40 dark:bg-charcoal text-[#A5321C] dark:text-coral hover:bg-coral/10 rounded-md cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
