import {
  ArrowRight,
  CheckCircle2,
  FileStack,
  HelpCircle,
  Plus,
} from 'lucide-react';
import type { BriefRecord } from '../types/brief.ts';

interface OverviewViewProps {
  briefs: BriefRecord[];
  onNewAnalysis: () => void;
  onOpenBrief: (briefId: string) => void;
  onOpenArchive: () => void;
}

const STUDIO_GUIDANCE = [
  {
    index: '01',
    title: 'Paste conversations raw',
    detail:
      'Emails, chat messages, and rushed notes reveal ambiguity better than rewritten summaries.',
  },
  {
    index: '02',
    title: 'Verify every quoted line',
    detail:
      'Inspect highlighted source text inside Request vs Reality before sharing any commitment.',
  },
  {
    index: '03',
    title: 'Leave gaps honest',
    detail:
      'Keep vague terms marked Unclear and missing fields marked To Be Confirmed until validated.',
  },
];

function MiniScopeBar({
  confirmed,
  unclear,
  missing,
}: {
  confirmed: number;
  unclear: number;
  missing: number;
}) {
  const total = confirmed + unclear + missing;
  if (total === 0) return null;
  return (
    <div
      className="h-1.5 w-full rounded-full overflow-hidden flex bg-ivory-deep dark:bg-charcoal"
      aria-label={`${confirmed} confirmed, ${unclear} unclear, ${missing} missing`}
    >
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
  );
}

export function OverviewView({
  briefs,
  onNewAnalysis,
  onOpenBrief,
  onOpenArchive,
}: OverviewViewProps) {
  const totalBriefs = briefs.length;
  const completedAnalyses = briefs.filter(
    (b) => b.requirements && b.requirements.length > 0
  ).length;
  const pendingClarifications = briefs.reduce((sum, b) => {
    const openReqs = b.requirements.filter(
      (r) => r.classification === 'unclear' || r.classification === 'missing'
    ).length;
    return sum + openReqs;
  }, 0);
  const totalQuestions = briefs.reduce((sum, b) => sum + b.questions.length, 0);

  const recentBriefs = [...briefs]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  return (
    <div className="max-w-[1140px] mx-auto space-y-8 animate-reveal">
      {/* Editorial Welcome Hero */}
      <section className="relative overflow-hidden rounded-xl bg-navy dark:bg-charcoal-surface border border-navy/10 dark:border-ivory/10 text-ivory studio-surface">
        <div className="studio-grid-dark absolute inset-0 opacity-60 pointer-events-none" />
        <div className="relative p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-medium tracking-[0.06em] text-lime-accent">
              The Clarity Studio
            </p>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.025em] text-ivory">
              Less guessing. More building.
            </h1>
            <p className="text-[15px] leading-relaxed text-ivory/75 max-w-xl">
              Transform scattered client messages into structured, evidence-backed
              project briefs. Every assumption stays separated from confirmed scope.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onNewAnalysis}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-lime-accent text-navy hover:brightness-95 transition-all rounded-md whitespace-nowrap cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" strokeWidth={2.2} />
              <span>New Analysis</span>
            </button>
            {briefs.length > 0 && (
              <button
                type="button"
                onClick={onOpenArchive}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border border-ivory/20 text-ivory hover:bg-ivory/10 transition-colors rounded-md whitespace-nowrap cursor-pointer"
              >
                <span>Open Archive</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Real Computed KPI Strip */}
      <section aria-label="Workspace summary" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface p-6 studio-surface flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-muted-grey dark:text-ivory/55">
              Total briefs
            </span>
            <span className="w-8 h-8 rounded-md bg-ivory dark:bg-charcoal flex items-center justify-center text-navy/70 dark:text-ivory/70">
              <FileStack className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="font-display text-4xl font-medium tabular-nums text-navy dark:text-ivory">
              {totalBriefs}
            </p>
            <p className="mt-1.5 text-xs text-muted-grey dark:text-ivory/50">
              Saved locally in this browser
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface p-6 studio-surface flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-muted-grey dark:text-ivory/55">
              Completed analyses
            </span>
            <span className="w-8 h-8 rounded-md bg-lime-accent/35 dark:bg-lime-accent/15 flex items-center justify-center text-navy dark:text-lime-accent">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="font-display text-4xl font-medium tabular-nums text-navy dark:text-ivory">
              {completedAnalyses}
            </p>
            <p className="mt-1.5 text-xs text-muted-grey dark:text-ivory/50">
              Structured requirement reports ready
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface p-6 studio-surface flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-muted-grey dark:text-ivory/55">
              Pending clarifications
            </span>
            <span className="w-8 h-8 rounded-md bg-lavender/60 dark:bg-lavender/15 flex items-center justify-center text-[#4F4196] dark:text-lavender">
              <HelpCircle className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="font-display text-4xl font-medium tabular-nums text-navy dark:text-ivory">
              {pendingClarifications}
            </p>
            <p className="mt-1.5 text-xs text-muted-grey dark:text-ivory/50 tabular-nums">
              Across unclear &amp; missing items · {totalQuestions}{' '}
              {totalQuestions === 1 ? 'question' : 'questions'}
            </p>
          </div>
        </div>
      </section>

      {/* Recent Projects */}
      <section aria-labelledby="recent-projects-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="recent-projects-heading"
            className="text-sm font-semibold text-navy dark:text-ivory"
          >
            Recent projects
          </h2>
          {briefs.length > 0 && (
            <button
              type="button"
              onClick={onOpenArchive}
              className="inline-flex items-center gap-1 text-xs font-medium text-navy/70 dark:text-ivory/70 hover:text-navy dark:hover:text-lime-accent transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>View all ({briefs.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {recentBriefs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-navy/20 dark:border-ivory/20 bg-white/75 dark:bg-charcoal-surface/55 p-10 sm:p-14 text-center studio-surface">
            <div className="mx-auto w-12 h-12 rounded-lg bg-ivory dark:bg-charcoal border border-navy/10 dark:border-ivory/10 flex items-center justify-center text-navy/65 dark:text-ivory/70 mb-5">
              <FileStack className="w-5 h-5" />
            </div>
            <h3 className="font-display text-2xl font-medium text-navy dark:text-ivory">
              No projects analysed yet
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-navy/70 dark:text-ivory/70 max-w-md mx-auto">
              Paste your first client email, chat thread, or project note inside New
              Analysis—or test a clearly labelled sample request in one click.
            </p>
            <button
              type="button"
              onClick={onNewAnalysis}
              className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy hover:opacity-90 transition-opacity rounded-md whitespace-nowrap cursor-pointer"
            >
              <span>Analyse First Request</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentBriefs.map((record) => {
              const confirmed = record.requirements.filter(
                (r) => r.classification === 'confirmed'
              ).length;
              const unclear = record.requirements.filter(
                (r) => r.classification === 'unclear'
              ).length;
              const missing = record.requirements.filter(
                (r) => r.classification === 'missing'
              ).length;
              const updatedLabel = new Date(record.updatedAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              });

              return (
                <button
                  key={record.id}
                  type="button"
                  onClick={() => onOpenBrief(record.id)}
                  className="group text-left rounded-lg border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface p-5 studio-surface hover:border-navy/30 dark:hover:border-lime-accent/55 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-5 cursor-pointer"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-grey dark:text-ivory/50">
                      <span className="truncate">
                        {record.composedBrief.projectType || 'Project Brief'}
                      </span>
                      <span className="font-mono tabular-nums shrink-0">{updatedLabel}</span>
                    </div>
                    <h3 className="font-display text-lg font-medium leading-snug text-navy dark:text-ivory line-clamp-2 group-hover:underline underline-offset-4 decoration-lime-accent decoration-2">
                      {record.composedBrief.projectTitle}
                    </h3>
                    {record.isSample && (
                      <p className="text-[11px] text-muted-grey dark:text-ivory/45">
                        Sample request
                      </p>
                    )}
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-navy/8 dark:border-ivory/8">
                    <MiniScopeBar
                      confirmed={confirmed}
                      unclear={unclear}
                      missing={missing}
                    />
                    <div className="flex items-center justify-between text-[11px] tabular-nums">
                      <div className="flex items-center gap-2.5 text-navy/70 dark:text-ivory/70">
                        <span>{confirmed} C</span>
                        <span className="text-[#5E4FA2] dark:text-lavender">{unclear} U</span>
                        <span className="text-[#B53D26] dark:text-coral">{missing} M</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-navy/35 dark:text-ivory/35 group-hover:text-navy dark:group-hover:text-lime-accent group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Subtle Workflow Principles */}
      <section aria-labelledby="guidance-heading" className="pt-2">
        <div className="rounded-lg border border-navy/10 dark:border-ivory/10 bg-white/70 dark:bg-charcoal-surface/55 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-navy/10 dark:divide-ivory/10">
          {STUDIO_GUIDANCE.map((item) => (
            <div key={item.index} className="p-6">
              <span className="font-mono text-xs tabular-nums text-navy/45 dark:text-lime-accent/80">
                {item.index}
              </span>
              <h3 className="mt-2.5 text-sm font-semibold text-navy dark:text-ivory">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-navy/68 dark:text-ivory/68">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
