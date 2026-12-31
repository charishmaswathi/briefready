import { useMemo, useState } from 'react';
import { AlertCircle, Lock } from 'lucide-react';
import type { AmbiguityFlag, RequirementItem } from '../types/brief.ts';

interface RequestVsRealityProps {
  originalRequest: string;
  requirements: RequirementItem[];
  ambiguityFlags: AmbiguityFlag[];
  showConfidenceIndicators: boolean;
}

interface HighlightSpan {
  start: number;
  end: number;
  kind: 'confirmed' | 'unclear' | 'ambiguity';
  targetId: string;
  label: string;
}

function findNonOverlappingSpans(
  source: string,
  requirements: RequirementItem[],
  ambiguityFlags: AmbiguityFlag[]
): HighlightSpan[] {
  const candidates: HighlightSpan[] = [];
  const lowerSource = source.toLowerCase();

  for (const req of requirements) {
    if (!req.evidence || req.classification === 'missing') continue;
    const target = req.evidence.trim();
    if (target.length < 3) continue;
    const idx = lowerSource.indexOf(target.toLowerCase());
    if (idx !== -1) {
      candidates.push({
        start: idx,
        end: idx + target.length,
        kind: req.classification === 'confirmed' ? 'confirmed' : 'unclear',
        targetId: req.id,
        label: req.description,
      });
    }
  }

  for (const flag of ambiguityFlags) {
    const target = flag.phrase.trim();
    if (target.length < 2) continue;
    const idx = lowerSource.indexOf(target.toLowerCase());
    if (idx !== -1) {
      candidates.push({
        start: idx,
        end: idx + target.length,
        kind: 'ambiguity',
        targetId: flag.id,
        label: flag.reason,
      });
    }
  }

  candidates.sort((a, b) => {
    const lenDiff = b.end - b.start - (a.end - a.start);
    return lenDiff !== 0 ? lenDiff : a.start - b.start;
  });

  const accepted: HighlightSpan[] = [];
  for (const cand of candidates) {
    const overlaps = accepted.some(
      (existing) => !(cand.end <= existing.start || cand.start >= existing.end)
    );
    if (!overlaps) {
      accepted.push(cand);
    }
  }

  return accepted.sort((a, b) => a.start - b.start);
}

export function RequestVsReality({
  originalRequest,
  requirements,
  ambiguityFlags,
  showConfidenceIndicators,
}: RequestVsRealityProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterKind, setFilterKind] = useState<'all' | 'confirmed' | 'unclear' | 'ambiguity'>('all');

  const spans = useMemo(
    () => findNonOverlappingSpans(originalRequest, requirements, ambiguityFlags),
    [originalRequest, requirements, ambiguityFlags]
  );

  const visibleRequirements = useMemo(() => {
    if (filterKind === 'ambiguity') return [];
    if (filterKind === 'all') {
      return requirements.filter((r) => r.classification !== 'missing');
    }
    return requirements.filter((r) => r.classification === filterKind);
  }, [requirements, filterKind]);

  const visibleAmbiguities = useMemo(() => {
    if (filterKind === 'confirmed' || filterKind === 'unclear') return [];
    return ambiguityFlags;
  }, [ambiguityFlags, filterKind]);

  const renderAnnotatedText = () => {
    if (!spans.length) {
      return (
        <p className="text-[15px] leading-[1.8] text-navy/90 dark:text-ivory/90 whitespace-pre-wrap">
          {originalRequest}
        </p>
      );
    }

    const parts: React.ReactNode[] = [];
    let cursor = 0;

    spans.forEach((span, idx) => {
      if (span.start > cursor) {
        parts.push(
          <span key={`txt-${idx}`}>{originalRequest.slice(cursor, span.start)}</span>
        );
      }

      const isActive = selectedId === span.targetId;
      const isDimmed = filterKind !== 'all' && filterKind !== span.kind;
      const slice = originalRequest.slice(span.start, span.end);

      let highlightStyle = '';
      if (span.kind === 'confirmed') {
        highlightStyle = isActive
          ? 'bg-lime-accent text-navy ring-2 ring-navy/40 dark:ring-ivory/70 font-medium'
          : 'bg-lime-accent/45 dark:bg-lime-accent/25 text-navy dark:text-ivory hover:bg-lime-accent/80 dark:hover:bg-lime-accent/40';
      } else if (span.kind === 'unclear') {
        highlightStyle = isActive
          ? 'bg-lavender text-navy ring-2 ring-[#5E4FA2]/50 font-medium'
          : 'bg-lavender/75 dark:bg-lavender/25 text-navy dark:text-ivory hover:bg-lavender dark:hover:bg-lavender/40';
      } else {
        highlightStyle = isActive
          ? 'bg-coral/40 text-navy dark:text-ivory ring-2 ring-coral font-medium'
          : 'bg-coral/20 dark:bg-coral/25 text-navy dark:text-ivory underline decoration-coral decoration-2 underline-offset-4 hover:bg-coral/35';
      }

      parts.push(
        <button
          key={`hl-${span.targetId}-${idx}`}
          type="button"
          onClick={() => setSelectedId(isActive ? null : span.targetId)}
          title={span.label}
          className={`inline text-left px-1 py-0.5 rounded-[4px] transition-all duration-150 cursor-pointer ${highlightStyle} ${
            isDimmed ? 'opacity-25' : 'opacity-100'
          }`}
        >
          {slice}
        </button>
      );
      cursor = span.end;
    });

    if (cursor < originalRequest.length) {
      parts.push(<span key="txt-end">{originalRequest.slice(cursor)}</span>);
    }

    return (
      <div className="text-[15px] leading-[1.9] text-navy/90 dark:text-ivory/90 whitespace-pre-wrap">
        {parts}
      </div>
    );
  };

  const missingCount = requirements.filter((r) => r.classification === 'missing').length;

  return (
    <div className="space-y-6 animate-reveal">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-medium text-navy dark:text-ivory">
            Request vs Reality
          </h2>
          <p className="mt-1 text-sm text-navy/70 dark:text-ivory/70">
            Compare the untouched client wording directly against structured interpretation
            and misunderstanding alerts.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter highlights"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface self-start"
        >
          {(
            [
              { id: 'all', label: 'All links' },
              { id: 'confirmed', label: 'Confirmed' },
              { id: 'unclear', label: 'Unclear' },
              { id: 'ambiguity', label: 'Ambiguities' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filterKind === tab.id}
              onClick={() => {
                setFilterKind(tab.id);
                setSelectedId(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                filterKind === tab.id
                  ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                  : 'text-navy/65 dark:text-ivory/65 hover:text-navy dark:hover:text-ivory'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Split Comparison Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Original Unchanged Request */}
        <section className="lg:col-span-6 rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface overflow-hidden lg:sticky lg:top-20">
          <div className="px-5 py-3.5 border-b border-navy/10 dark:border-ivory/10 bg-ivory/65 dark:bg-charcoal/55 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-navy dark:text-ivory">
              <Lock className="w-3.5 h-3.5 text-muted-grey" />
              <span>Original client request</span>
            </div>
            <span className="text-[11px] text-muted-grey dark:text-ivory/50">
              Verbatim · Locked
            </span>
          </div>
          <div className="p-6 max-h-[640px] overflow-y-auto">{renderAnnotatedText()}</div>
          <div className="px-5 py-3 border-t border-navy/10 dark:border-ivory/10 bg-ivory/45 dark:bg-charcoal/45 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-navy/70 dark:text-ivory/70">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-[3px] bg-lime-accent/70 inline-block" />
              Confirmed
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-[3px] bg-lavender inline-block" />
              Unclear
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-[3px] bg-coral/40 underline inline-block" />
              Potential misunderstanding
            </span>
          </div>
        </section>

        {/* RIGHT: AI Interpretation & Potential Misunderstandings */}
        <section className="lg:col-span-6 space-y-4">
          {visibleAmbiguities.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#A5321C] dark:text-coral">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Potential misunderstandings ({visibleAmbiguities.length})</span>
              </div>
              {visibleAmbiguities.map((flag) => {
                const isSelected = selectedId === flag.id;
                return (
                  <button
                    key={flag.id}
                    type="button"
                    onClick={() => setSelectedId(isSelected ? null : flag.id)}
                    className={`w-full text-left p-4 rounded-lg border transition-all duration-150 cursor-pointer studio-surface ${
                      isSelected
                        ? 'border-coral bg-coral/12 dark:bg-coral/15'
                        : 'border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface hover:border-coral/60'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs mb-1.5">
                      <span className="px-2 py-0.5 rounded-[4px] bg-coral/20 text-[#A5321C] dark:text-coral font-mono font-medium">
                        “{flag.phrase}”
                      </span>
                      <span className="text-muted-grey dark:text-ivory/50">
                        Needs clarification
                      </span>
                    </div>
                    <p className="text-sm text-navy dark:text-ivory leading-relaxed">
                      {flag.reason}
                    </p>
                    <p className="mt-2 text-xs text-navy/65 dark:text-ivory/65">
                      Ask instead: {flag.suggestedClarification}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {visibleRequirements.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <p className="text-xs font-semibold text-navy/65 dark:text-ivory/65">
                AI interpretation ({visibleRequirements.length})
              </p>
              {visibleRequirements.map((req) => {
                const isSelected = selectedId === req.id;
                const isConfirmed = req.classification === 'confirmed';
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => setSelectedId(isSelected ? null : req.id)}
                    className={`w-full text-left p-5 rounded-lg border transition-all duration-150 cursor-pointer studio-surface ${
                      isSelected
                        ? isConfirmed
                          ? 'border-navy dark:border-lime-accent bg-lime-accent/20 dark:bg-lime-accent/10'
                          : 'border-[#5E4FA2] dark:border-lavender bg-lavender/35 dark:bg-lavender/15'
                        : 'border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface hover:border-navy/30 dark:hover:border-ivory/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                      <span
                        className={`px-2 py-0.5 rounded-[4px] font-medium ${
                          isConfirmed
                            ? 'bg-lime-accent/45 dark:bg-lime-accent/20 text-navy dark:text-lime-accent'
                            : 'bg-lavender/75 dark:bg-lavender/20 text-[#493A91] dark:text-lavender'
                        }`}
                      >
                        {isConfirmed ? 'Confirmed' : 'Unclear'}
                      </span>
                      <span className="text-muted-grey dark:text-ivory/55">{req.dimension}</span>
                      {showConfidenceIndicators && (
                        <>
                          <span aria-hidden="true" className="text-muted-grey">·</span>
                          <span className="text-muted-grey dark:text-ivory/50">
                            {req.confidence}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-[15px] font-medium text-navy dark:text-ivory leading-snug">
                      {req.description}
                    </p>
                    {req.evidence && (
                      <p className="mt-2.5 text-xs font-mono text-navy/75 dark:text-ivory/75 bg-ivory/75 dark:bg-charcoal/75 px-3 py-2 rounded-md">
                        “{req.evidence}”
                      </p>
                    )}
                    <p className="mt-2.5 text-xs leading-relaxed text-navy/70 dark:text-ivory/70">
                      {req.explanation}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {missingCount > 0 && filterKind === 'all' && (
            <div className="p-4 rounded-lg border border-dashed border-navy/20 dark:border-ivory/20 text-xs text-navy/70 dark:text-ivory/70 leading-relaxed">
              <strong className="font-semibold text-navy dark:text-ivory tabular-nums">
                {missingCount} missing {missingCount === 1 ? 'detail' : 'details'}
              </strong>{' '}
              do not appear inside the original request because they were never stated.
              Inspect them inside <strong>Requirements</strong> or <strong>Scope Radar</strong>.
            </div>
          )}

          {visibleRequirements.length === 0 && visibleAmbiguities.length === 0 && (
            <div className="p-8 rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface text-sm text-muted-grey dark:text-ivory/55 text-center">
              No linked items in this filter view.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
