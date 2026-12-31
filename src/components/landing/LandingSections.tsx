import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Columns2,
  Copy,
  FilePenLine,
  HelpCircle,
  Inbox,
  Layers,
  ListChecks,
  MessageSquareQuote,
  Radar,
  ScanSearch,
  TriangleAlert,
} from 'lucide-react';
import { loadBriefRecords } from '../../lib/storage.ts';
import type { BriefRecord } from '../../types/brief.ts';

function useScrollReveal() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

/* -------------------------------------------------------------------------- */
/*  1. Interactive Four-Stage Workflow: Capture -> Analyse -> Clarify -> Create*/
/* -------------------------------------------------------------------------- */

const WORKFLOW_STAGES = [
  {
    id: 'capture',
    index: '01',
    name: 'Capture',
    icon: Inbox,
    headline: 'Keep the client’s exact words untouched.',
    description:
      'Paste raw emails, WhatsApp notes, or call transcripts directly. BriefReady locks the original message verbatim for permanent traceability.',
  },
  {
    id: 'analyse',
    index: '02',
    name: 'Analyse',
    icon: ScanSearch,
    headline: 'Separate firm facts from risky wording.',
    description:
      'Every statement is checked for certainty. Subjective terms like “modern” and vague timelines like “ASAP” are flagged instead of guessed.',
  },
  {
    id: 'clarify',
    index: '03',
    name: 'Clarify',
    icon: MessageSquareQuote,
    headline: 'Ask sharp, prioritised questions early.',
    description:
      'Ambiguities and missing decisions generate courteous follow-up questions grouped by urgency, ready to copy as cards or a clean email draft.',
  },
  {
    id: 'create',
    index: '04',
    name: 'Create',
    icon: Layers,
    headline: 'Compose an honest, sign-off-ready brief.',
    description:
      'Edit a fourteen-section project specification where unknown dates or budgets openly read To Be Confirmed, then export a matched PDF.',
  },
] as const;

type WorkflowStageId = (typeof WORKFLOW_STAGES)[number]['id'];

export function WorkflowSection() {
  const [activeStage, setActiveStage] = useState<WorkflowStageId>('capture');
  const { ref, visible } = useScrollReveal();

  return (
    <section
      id="how-it-works"
      ref={ref}
      className={`border-b border-navy/10 dark:border-ivory/10 bg-ivory dark:bg-charcoal reveal-section ${
        visible ? 'is-visible' : ''
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-14">
          <div className="lg:col-span-7">
            <p className="text-xs font-mono tracking-[0.08em] text-muted-grey dark:text-ivory/55 mb-3">
              HOW BRIEFREADY WORKS
            </p>
            <h2 className="font-display text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.06] tracking-[-0.025em] text-navy dark:text-ivory">
              Capture, analyse, clarify, and create — in one calm flow.
            </h2>
          </div>
          <p className="lg:col-span-5 text-[15px] leading-relaxed text-navy/72 dark:text-ivory/72">
            Built around one editorial rule: never invent client commitments,
            deadlines, or budgets. Show what is known, and surface what still
            needs an answer.
          </p>
        </div>

        {/* Horizontal 4-stage interactive rail */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-navy/12 dark:border-ivory/12 mb-10">
          {WORKFLOW_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isActive = activeStage === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStage(stage.id)}
                className={`group flex items-center justify-between gap-2 px-4 sm:px-5 py-4 text-left transition-colors cursor-pointer ${
                  idx % 2 === 0 ? 'border-r border-navy/12 dark:border-ivory/12' : ''
                } ${
                  idx < 2 ? 'border-b lg:border-b-0 border-navy/12 dark:border-ivory/12' : ''
                } ${
                  idx < 3 ? 'lg:border-r lg:border-navy/12 lg:dark:border-ivory/12' : ''
                } ${
                  isActive
                    ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                    : 'hover:bg-navy/[0.04] dark:hover:bg-ivory/[0.05] text-navy dark:text-ivory'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      isActive
                        ? 'text-lime-accent dark:text-navy/70'
                        : 'text-muted-grey dark:text-ivory/50'
                    }`}
                  >
                    {stage.index}
                  </span>
                  <span className="font-display text-lg sm:text-xl font-medium truncate">
                    {stage.name}
                  </span>
                </div>
                <Icon
                  className={`hidden sm:block w-4 h-4 shrink-0 ${
                    isActive
                      ? 'text-lime-accent dark:text-navy'
                      : 'text-navy/45 dark:text-ivory/45 group-hover:text-navy dark:group-hover:text-ivory'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Stage interactive split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 divide-y divide-navy/10 dark:divide-ivory/10">
            {WORKFLOW_STAGES.map((stage) => {
              const isActive = activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(stage.id)}
                  className={`w-full text-left py-5 transition-opacity cursor-pointer ${
                    isActive ? 'opacity-100' : 'opacity-50 hover:opacity-85'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-muted-grey dark:text-ivory/55 mb-1.5">
                    <span>{stage.index}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans font-semibold text-navy dark:text-ivory">
                      {stage.name}
                    </span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-medium leading-snug text-navy dark:text-ivory">
                    {stage.headline}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy/75 dark:text-ivory/75">
                    {stage.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 flex">
            <div className="w-full rounded-2xl border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal-surface studio-paper p-6 sm:p-8 flex flex-col justify-between">
              {activeStage === 'capture' && (
                <div key="capture" className="animate-reveal flex flex-col h-full justify-between gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-navy/10 dark:border-ivory/10 text-xs text-muted-grey dark:text-ivory/55">
                      <span className="font-semibold text-navy dark:text-ivory">
                        01 · Immutable Source Document
                      </span>
                      <span>Saved verbatim</span>
                    </div>
                    <div className="mt-6 rounded-xl bg-ivory/80 dark:bg-charcoal border border-navy/10 dark:border-ivory/10 p-5 sm:p-6">
                      <p className="text-xs font-medium text-muted-grey dark:text-ivory/55 mb-3">
                        Forwarded client message
                      </p>
                      <p className="text-[15.5px] leading-[1.82] text-navy/90 dark:text-ivory/90 font-sans">
                        “We need a modern website for our clothing business. It should
                        have a homepage, product page, contact page and payment
                        facility. The website should be simple and mobile-friendly.
                        We need it as soon as possible. Customers should be able to
                        browse products and purchase them.”
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-navy/10 dark:border-ivory/10 text-xs text-muted-grey dark:text-ivory/55">
                    <span>Emails, chat notes, or discovery transcripts</span>
                    <button
                      type="button"
                      onClick={() => setActiveStage('analyse')}
                      className="inline-flex items-center gap-1.5 font-semibold text-navy dark:text-lime-accent hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Next: Analyse</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {activeStage === 'analyse' && (
                <div key="analyse" className="animate-reveal flex flex-col h-full justify-between gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-navy/10 dark:border-ivory/10 text-xs text-muted-grey dark:text-ivory/55">
                      <span className="font-semibold text-navy dark:text-ivory">
                        02 · Evidence-Grounded Analysis
                      </span>
                      <span>Zero invented facts</span>
                    </div>
                    <div className="mt-6 space-y-3">
                      <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-lime-accent/22 dark:bg-lime-accent/10 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                          <span className="font-semibold text-[#2D4A00] dark:text-lime-accent inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Confirmed
                          </span>
                          <span className="font-mono text-[11px] text-navy/60 dark:text-ivory/60">
                            “homepage, product page, contact page”
                          </span>
                        </div>
                        <p className="text-sm text-navy dark:text-ivory font-medium">
                          Explicit pages and payment facility committed in the source text.
                        </p>
                      </div>

                      <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-lavender/45 dark:bg-lavender/12 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                          <span className="font-semibold text-[#3F337A] dark:text-lavender inline-flex items-center gap-1.5">
                            <TriangleAlert className="w-3.5 h-3.5" />
                            Unclear
                          </span>
                          <span className="font-mono text-[11px] text-navy/60 dark:text-ivory/60">
                            “as soon as possible” · “modern” · “simple”
                          </span>
                        </div>
                        <p className="text-sm text-navy dark:text-ivory font-medium">
                          Vague timeline and subjective style words preserved verbatim for clarification.
                        </p>
                      </div>

                      <div className="rounded-xl border border-coral/35 bg-coral/12 dark:bg-coral/12 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                          <span className="font-semibold text-[#9F311B] dark:text-coral inline-flex items-center gap-1.5">
                            <HelpCircle className="w-3.5 h-3.5" />
                            Missing
                          </span>
                          <span className="text-[11px] text-navy/60 dark:text-ivory/60">
                            Silent gap
                          </span>
                        </div>
                        <p className="text-sm text-navy dark:text-ivory font-medium">
                          Exact delivery date, budget range, catalogue size, and payment gateway unstated.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-navy/10 dark:border-ivory/10 text-xs text-muted-grey dark:text-ivory/55">
                    <span>Fully editable inside Requirement Intelligence</span>
                    <button
                      type="button"
                      onClick={() => setActiveStage('clarify')}
                      className="inline-flex items-center gap-1.5 font-semibold text-navy dark:text-lime-accent hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Next: Clarify</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {activeStage === 'clarify' && (
                <div key="clarify" className="animate-reveal flex flex-col h-full justify-between gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-navy/10 dark:border-ivory/10 text-xs text-muted-grey dark:text-ivory/55">
                      <span className="font-semibold text-navy dark:text-ivory">
                        03 · Prioritised Client Questions
                      </span>
                      <span>Ready to send</span>
                    </div>
                    <div className="mt-6 space-y-3">
                      <div className="rounded-xl border border-coral/35 bg-coral/10 dark:bg-coral/12 p-4">
                        <p className="text-xs font-semibold text-[#9F311B] dark:text-coral mb-1">
                          Critical · Timeline
                        </p>
                        <p className="text-[15px] font-medium text-navy dark:text-ivory">
                          “What is the exact expected project delivery date?”
                        </p>
                      </div>
                      <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-ivory/75 dark:bg-charcoal p-4">
                        <p className="text-xs font-semibold text-[#9F311B] dark:text-coral mb-1">
                          Critical · Payments
                        </p>
                        <p className="text-[15px] font-medium text-navy dark:text-ivory">
                          “Which payment gateway and currencies should checkout support at launch?”
                        </p>
                      </div>
                      <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-lavender/35 dark:bg-lavender/12 p-4">
                        <p className="text-xs font-semibold text-[#3F337A] dark:text-lavender mb-1">
                          Important · Design direction
                        </p>
                        <p className="text-[15px] font-medium text-navy dark:text-ivory">
                          “Could you share 2–3 reference stores that match your vision for ‘modern’ and ‘simple’?”
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-navy/10 dark:border-ivory/10 text-xs text-muted-grey dark:text-ivory/55">
                    <span>Copy individually or send as a complete email draft</span>
                    <button
                      type="button"
                      onClick={() => setActiveStage('create')}
                      className="inline-flex items-center gap-1.5 font-semibold text-navy dark:text-lime-accent hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Next: Create</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {activeStage === 'create' && (
                <div key="create" className="animate-reveal flex flex-col h-full justify-between gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-navy/10 dark:border-ivory/10 text-xs text-muted-grey dark:text-ivory/55">
                      <span className="font-semibold text-navy dark:text-ivory">
                        04 · Fourteen-Section Brief & PDF Export
                      </span>
                      <span>Editable & matched</span>
                    </div>
                    <div className="mt-6 rounded-xl border border-navy/10 dark:border-ivory/10 bg-ivory/65 dark:bg-charcoal p-5 sm:p-6 space-y-4">
                      <div className="flex items-baseline justify-between gap-3 border-b border-navy/10 dark:border-ivory/10 pb-3">
                        <h4 className="font-display text-xl font-medium text-navy dark:text-ivory">
                          Clothing Business Website
                        </h4>
                        <span className="font-mono text-[11px] text-muted-grey dark:text-ivory/55 shrink-0">
                          Draft v1
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-[11px] font-medium text-muted-grey dark:text-ivory/55 mb-1">
                            Confirmed deliverables
                          </p>
                          <p className="text-navy dark:text-ivory">
                            Homepage, product page, contact page, payment checkout, mobile layout
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-muted-grey dark:text-ivory/55 mb-1">
                            Target delivery date
                          </p>
                          <p className="text-[#9F311B] dark:text-coral font-medium">
                            To Be Confirmed (client wrote “as soon as possible”)
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-muted-grey dark:text-ivory/55 mb-1">
                            Estimated budget
                          </p>
                          <p className="text-[#9F311B] dark:text-coral font-medium">
                            To Be Confirmed
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-muted-grey dark:text-ivory/55 mb-1">
                            Target audience
                          </p>
                          <p className="text-navy/85 dark:text-ivory/85">
                            Online clothing shoppers (inferred — requires validation)
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-navy/10 dark:border-ivory/10 text-xs text-muted-grey dark:text-ivory/55">
                    <span>Matched counts across Brief Composer, Questions, and PDF Export</span>
                    <button
                      type="button"
                      onClick={() => setActiveStage('capture')}
                      className="inline-flex items-center gap-1.5 font-semibold text-navy dark:text-lime-accent hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Replay steps</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. Live-Looking Product Preview (reads real saved brief when present)     */
/* -------------------------------------------------------------------------- */

type PreviewTab = 'requirements' | 'comparison' | 'radar' | 'brief' | 'questions';

const DEMO_PREVIEW = {
  title: 'Clothing Business E-Commerce Website',
  channel: 'Illustrative demo · Sample request',
  originalRequest:
    'We need a modern website for our clothing business. It should have a homepage, product page, contact page and payment facility. The website should be simple and mobile-friendly. We need it as soon as possible. Customers should be able to browse products and purchase them.',
  confirmed: [
    {
      title: 'Homepage, product page & contact page',
      quote: 'homepage, product page, contact page',
    },
    {
      title: 'Integrated payment facility',
      quote: 'payment facility',
    },
    {
      title: 'Mobile-friendly responsive experience',
      quote: 'mobile-friendly',
    },
    {
      title: 'Product browsing & purchase flow',
      quote: 'browse products and purchase them',
    },
  ],
  unclear: [
    {
      title: 'Subjective aesthetic direction (“modern”)',
      quote: 'modern',
      note: 'Requires brand references and visual examples.',
    },
    {
      title: 'Undefined simplicity bar (“simple”)',
      quote: 'simple',
      note: 'Clarify navigation depth and checkout steps.',
    },
    {
      title: 'Vague timeline (“as soon as possible”)',
      quote: 'as soon as possible',
      note: 'Not a concrete deadline; confirm exact launch date.',
    },
  ],
  missing: [
    {
      title: 'Exact expected project delivery date',
      note: 'Required before scheduling milestones.',
    },
    {
      title: 'Budget range and payment gateway preference',
      note: 'Needed to select Stripe, Razorpay, or alternative.',
    },
    {
      title: 'Initial catalogue size, sizing, and shipping zones',
      note: 'Affects product page variants and tax handling.',
    },
  ],
  questions: [
    {
      priority: 'Critical',
      text: 'What is the exact expected project delivery date?',
      linked: '“as soon as possible”',
    },
    {
      priority: 'Critical',
      text: 'Which payment gateway and currencies need to be supported at launch?',
      linked: '“payment facility”',
    },
    {
      priority: 'Important',
      text: 'Could you share 2–3 reference clothing stores that reflect what “modern” and “simple” mean to your brand?',
      linked: '“modern” · “simple”',
    },
  ],
  briefSummary:
    'A responsive e-commerce website enabling customers to browse apparel products and complete purchases online across core pages (homepage, product page, contact page). Timeline, budget, gateway, and visual references remain To Be Confirmed pending client alignment.',
  dimensions: [
    { label: 'Core pages', confirmed: 3, unclear: 0, missing: 0 },
    { label: 'Payments', confirmed: 1, unclear: 0, missing: 1 },
    { label: 'Visual style', confirmed: 0, unclear: 2, missing: 0 },
    { label: 'Timeline', confirmed: 0, unclear: 1, missing: 1 },
    { label: 'Budget', confirmed: 0, unclear: 0, missing: 1 },
    { label: 'Catalogue', confirmed: 1, unclear: 0, missing: 1 },
  ],
};

function buildPreviewFromRecord(record: BriefRecord) {
  const confirmedItems = record.requirements.filter(
    (r) => r.classification === 'confirmed'
  );
  const unclearItems = record.requirements.filter(
    (r) => r.classification === 'unclear'
  );
  const missingItems = record.requirements.filter(
    (r) => r.classification === 'missing'
  );

  const confirmed = confirmedItems.slice(0, 4).map((r) => ({
    title: r.description,
    quote: r.evidence || 'Confirmed in request',
  }));
  const unclear = unclearItems.slice(0, 4).map((r) => ({
    title: r.description,
    quote: r.evidence || r.description,
    note: r.explanation || 'Requires clarification with client.',
  }));
  const missing = missingItems.slice(0, 4).map((r) => ({
    title: r.description,
    note: r.explanation || 'Not stated in original request.',
  }));
  const questions = record.questions.slice(0, 4).map((q) => ({
    priority: q.priority,
    text: q.question,
    linked: q.relatedPhrase || q.rationale,
  }));

  const dimKeys = Array.from(
    new Set(record.requirements.map((r) => r.dimension))
  ).slice(0, 6);

  const dimensions =
    dimKeys.length > 0
      ? dimKeys.map((key) => {
          const matching = record.requirements.filter((r) => r.dimension === key);
          return {
            label: key,
            confirmed: matching.filter((r) => r.classification === 'confirmed').length,
            unclear: matching.filter((r) => r.classification === 'unclear').length,
            missing: matching.filter((r) => r.classification === 'missing').length,
          };
        })
      : DEMO_PREVIEW.dimensions;

  return {
    title: record.composedBrief.projectTitle,
    channel: 'From your saved workspace',
    originalRequest: record.originalRequest,
    confirmed,
    unclear,
    missing,
    questions,
    briefSummary: record.composedBrief.overview || record.scopeSummary,
    dimensions,
    confirmedCount: confirmedItems.length,
    unclearCount: unclearItems.length,
    missingCount: missingItems.length,
  };
}

export function ProductPreviewSection({
  onOpenWorkspace,
}: {
  onOpenWorkspace: (initialView?: 'overview' | 'new') => void;
}) {
  const savedBrief = useMemo(() => {
    const records = loadBriefRecords();
    return records.length > 0 ? records[0] : null;
  }, []);

  const [sourceMode, setSourceMode] = useState<'demo' | 'saved'>('demo');
  const [tab, setTab] = useState<PreviewTab>('requirements');
  const { ref, visible } = useScrollReveal();

  const data = useMemo(() => {
    if (sourceMode === 'saved' && savedBrief) {
      return buildPreviewFromRecord(savedBrief);
    }
    return DEMO_PREVIEW;
  }, [sourceMode, savedBrief]);

  const PREVIEW_TABS: { id: PreviewTab; label: string; icon: typeof ListChecks }[] = [
    { id: 'requirements', label: 'Requirements', icon: ListChecks },
    { id: 'comparison', label: 'Request vs Reality', icon: Columns2 },
    { id: 'radar', label: 'Scope Radar', icon: Radar },
    { id: 'brief', label: 'Brief', icon: FilePenLine },
    { id: 'questions', label: 'Questions', icon: MessageSquareQuote },
  ];

  return (
    <section
      id="preview"
      ref={ref}
      className={`border-t border-navy/10 dark:border-ivory/10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28 reveal-section ${
        visible ? 'is-visible' : ''
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-muted-grey dark:text-ivory/55 mb-3">
            Inside the workspace
          </p>
          <h2 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.09] tracking-[-0.025em] text-navy dark:text-ivory">
            One calm surface for every scoping decision.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {savedBrief && (
            <div className="flex items-center gap-1 p-1 rounded-lg bg-navy/[0.05] dark:bg-ivory/[0.06] border border-navy/10 dark:border-ivory/10">
              <button
                type="button"
                onClick={() => setSourceMode('demo')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sourceMode === 'demo'
                    ? 'bg-white dark:bg-charcoal-elevated text-navy dark:text-ivory studio-surface'
                    : 'text-navy/60 dark:text-ivory/60 hover:text-navy dark:hover:text-ivory'
                }`}
              >
                Illustrative demo
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('saved')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sourceMode === 'saved'
                    ? 'bg-white dark:bg-charcoal-elevated text-navy dark:text-ivory studio-surface'
                    : 'text-navy/60 dark:text-ivory/60 hover:text-navy dark:hover:text-ivory'
                }`}
              >
                Your saved brief
              </button>
            </div>
          )}
          <span className="text-xs text-muted-grey dark:text-ivory/55">
            {data.channel}
          </span>
        </div>
      </div>

      {/* Product Frame */}
      <div className="rounded-2xl border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal-surface studio-paper overflow-hidden">
        {/* Top bar of workspace frame */}
        <div className="px-5 sm:px-7 py-4 border-b border-navy/10 dark:border-ivory/10 bg-ivory/65 dark:bg-charcoal/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-grey dark:text-ivory/50">
              Project brief preview
            </p>
            <h3 className="font-display text-xl font-medium text-navy dark:text-ivory truncate">
              {data.title}
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs tabular-nums shrink-0">
            <span className="inline-flex items-center gap-1.5 text-[#2D4A00] dark:text-lime-accent font-medium">
              <span className="w-2 h-2 rounded-[2px] bg-lime-accent border border-navy/15" />
              {data.confirmed.length} Confirmed
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#3F337A] dark:text-lavender font-medium">
              <span className="w-2 h-2 rounded-[2px] bg-lavender border border-navy/15" />
              {data.unclear.length} Unclear
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#9F311B] dark:text-coral font-medium">
              <span className="w-2 h-2 rounded-[2px] bg-coral" />
              {data.missing.length} Missing
            </span>
          </div>
        </div>

        {/* Segmented tab bar */}
        <div className="px-5 sm:px-7 border-b border-navy/10 dark:border-ivory/10 overflow-x-auto">
          <div className="flex items-center gap-1 min-w-max py-2">
            {PREVIEW_TABS.map((t) => {
              const Icon = t.icon;
              const isActive = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                      : 'text-navy/65 dark:text-ivory/65 hover:text-navy dark:hover:text-ivory hover:bg-navy/[0.04] dark:hover:bg-ivory/[0.06]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive tab body */}
        <div className="p-6 sm:p-8 min-h-[320px]">
          {tab === 'requirements' && (
            <div key="req" className="animate-reveal grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#2D4A00] dark:text-lime-accent pb-2 border-b border-navy/10 dark:border-ivory/10">
                  Confirmed ({data.confirmed.length})
                </p>
                {data.confirmed.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-navy/10 dark:border-ivory/10 bg-lime-accent/18 dark:bg-lime-accent/10 p-3.5"
                  >
                    <p className="text-sm font-medium text-navy dark:text-ivory">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] font-mono text-navy/60 dark:text-ivory/60 truncate">
                      “{item.quote}”
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#3F337A] dark:text-lavender pb-2 border-b border-navy/10 dark:border-ivory/10">
                  Unclear ({data.unclear.length})
                </p>
                {data.unclear.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-navy/10 dark:border-ivory/10 bg-lavender/40 dark:bg-lavender/12 p-3.5"
                  >
                    <p className="text-sm font-medium text-navy dark:text-ivory">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-navy/68 dark:text-ivory/68">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#9F311B] dark:text-coral pb-2 border-b border-navy/10 dark:border-ivory/10">
                  Missing ({data.missing.length})
                </p>
                {data.missing.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-coral/35 bg-coral/10 dark:bg-coral/10 p-3.5"
                  >
                    <p className="text-sm font-medium text-navy dark:text-ivory">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-navy/68 dark:text-ivory/68">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'comparison' && (
            <div key="cmp" className="animate-reveal grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-ivory/60 dark:bg-charcoal p-5">
                <p className="text-xs font-semibold text-navy dark:text-ivory mb-3">
                  Original client request (locked)
                </p>
                <p className="text-[15px] leading-[1.8] text-navy/85 dark:text-ivory/85">
                  “{data.originalRequest}”
                </p>
              </div>
              <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-elevated p-5 space-y-3">
                <p className="text-xs font-semibold text-navy dark:text-ivory">
                  Structured interpretation
                </p>
                <p className="text-sm text-navy/80 dark:text-ivory/80 leading-relaxed">
                  {data.briefSummary}
                </p>
                <div className="pt-3 border-t border-navy/10 dark:border-ivory/10 text-xs text-navy/70 dark:text-ivory/70">
                  Notice how BriefReady refuses to convert vague phrases into invented delivery dates or budget figures.
                </div>
              </div>
            </div>
          )}

          {tab === 'radar' && (
            <div key="rad" className="animate-reveal space-y-4">
              <p className="text-sm text-navy/70 dark:text-ivory/70 max-w-2xl">
                Proportional distribution across scoping dimensions using real item counts — no fabricated readiness percentages.
              </p>
              <div className="divide-y divide-navy/10 dark:divide-ivory/10 border-t border-b border-navy/10 dark:border-ivory/10">
                {data.dimensions.map((dim) => {
                  const total = Math.max(dim.confirmed + dim.unclear + dim.missing, 1);
                  return (
                    <div
                      key={dim.label}
                      className="grid grid-cols-12 items-center gap-4 py-3.5 text-sm"
                    >
                      <span className="col-span-4 sm:col-span-3 font-medium text-navy dark:text-ivory">
                        {dim.label}
                      </span>
                      <div className="col-span-5 sm:col-span-6 h-2.5 rounded-full overflow-hidden flex bg-navy/[0.06] dark:bg-ivory/[0.08]">
                        {dim.confirmed > 0 && (
                          <div
                            className="bg-lime-accent h-full"
                            style={{ width: `${(dim.confirmed / total) * 100}%` }}
                          />
                        )}
                        {dim.unclear > 0 && (
                          <div
                            className="bg-lavender h-full"
                            style={{ width: `${(dim.unclear / total) * 100}%` }}
                          />
                        )}
                        {dim.missing > 0 && (
                          <div
                            className="bg-coral h-full"
                            style={{ width: `${(dim.missing / total) * 100}%` }}
                          />
                        )}
                      </div>
                      <span className="col-span-3 text-right font-mono text-xs tabular-nums text-muted-grey dark:text-ivory/60">
                        {dim.confirmed} / {dim.unclear} / {dim.missing}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-muted-grey dark:text-ivory/50 text-right font-mono">
                Confirmed / Unclear / Missing items
              </p>
            </div>
          )}

          {tab === 'brief' && (
            <div key="brf" className="animate-reveal max-w-3xl space-y-5">
              <div className="pb-4 border-b border-navy/10 dark:border-ivory/10">
                <p className="text-xs text-muted-grey dark:text-ivory/55 mb-1">
                  Executive summary
                </p>
                <p className="font-display text-2xl font-medium text-navy dark:text-ivory">
                  {data.title}
                </p>
              </div>
              <p className="text-[15px] leading-relaxed text-navy/85 dark:text-ivory/85">
                {data.briefSummary}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
                <div className="rounded-lg border border-navy/10 dark:border-ivory/10 p-4">
                  <p className="text-[11px] font-medium text-muted-grey dark:text-ivory/55 mb-1">
                    Project deadline
                  </p>
                  <p className="font-medium text-[#9F311B] dark:text-coral">
                    To Be Confirmed
                  </p>
                </div>
                <div className="rounded-lg border border-navy/10 dark:border-ivory/10 p-4">
                  <p className="text-[11px] font-medium text-muted-grey dark:text-ivory/55 mb-1">
                    Export parity
                  </p>
                  <p className="font-medium text-navy dark:text-ivory">
                    Matching counts in Brief & PDF
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'questions' && (
            <div key="que" className="animate-reveal space-y-3 max-w-3xl">
              {data.questions.map((q, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-ivory/45 dark:bg-charcoal p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs mb-1.5">
                      <span
                        className={`font-semibold ${
                          q.priority === 'Critical'
                            ? 'text-[#9F311B] dark:text-coral'
                            : 'text-[#3F337A] dark:text-lavender'
                        }`}
                      >
                        {q.priority}
                      </span>
                      <span aria-hidden="true" className="text-muted-grey">·</span>
                      <span className="font-mono text-[11px] text-muted-grey dark:text-ivory/55">
                        {q.linked}
                      </span>
                    </div>
                    <p className="text-[15px] font-medium text-navy dark:text-ivory leading-snug">
                      {q.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Preview footer */}
        <div className="px-5 sm:px-7 py-3.5 border-t border-navy/10 dark:border-ivory/10 bg-ivory/45 dark:bg-charcoal/50 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-muted-grey dark:text-ivory/55">
            {sourceMode === 'saved' && savedBrief
              ? 'Displaying your most recent saved workspace brief'
              : 'Illustrative preview using the built-in clothing business sample'}
          </span>
          <button
            type="button"
            onClick={() => onOpenWorkspace('overview')}
            className="inline-flex items-center gap-1.5 font-semibold text-navy dark:text-lime-accent hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open full workspace</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Three Differentiators: Requirement Intelligence, Scope Radar, Q Builder*/
/* -------------------------------------------------------------------------- */

const RADAR_DIMENSIONS = [
  {
    id: 'goals',
    label: 'Goals',
    status: 'confirmed' as const,
    radius: 0.84,
    summary: 'Primary goal clearly stated: sell clothing online to browsing customers.',
  },
  {
    id: 'deliverables',
    label: 'Pages',
    status: 'confirmed' as const,
    radius: 0.9,
    summary: 'Homepage, product page, contact page, and payment checkout confirmed.',
  },
  {
    id: 'mobile',
    label: 'Mobile',
    status: 'confirmed' as const,
    radius: 0.78,
    summary: 'Responsive mobile-friendly layout explicitly required.',
  },
  {
    id: 'style',
    label: 'Brand & UI',
    status: 'unclear' as const,
    radius: 0.45,
    summary: '“Modern” and “simple” require visual references before design begins.',
  },
  {
    id: 'timeline',
    label: 'Timeline',
    status: 'unclear' as const,
    radius: 0.34,
    summary: 'Client wrote “as soon as possible” — exact delivery date is missing.',
  },
  {
    id: 'budget',
    label: 'Budget',
    status: 'missing' as const,
    radius: 0.18,
    summary: 'No budget range or commercial approval path stated.',
  },
  {
    id: 'payments',
    label: 'Payments',
    status: 'unclear' as const,
    radius: 0.48,
    summary: 'Payment facility requested; provider, tax, and refund rules unstated.',
  },
  {
    id: 'content',
    label: 'Assets',
    status: 'missing' as const,
    radius: 0.22,
    summary: 'Product photos, copywriting, SKU counts, and sizing charts not specified.',
  },
];

const LANDING_QUESTIONS = [
  {
    id: 'q1',
    priority: 'Critical',
    context: '“as soon as possible”',
    text: 'What is the exact expected project delivery date?',
  },
  {
    id: 'q2',
    priority: 'Critical',
    context: '“payment facility”',
    text: 'Which payment gateway, currencies, and shipping regions should checkout support at launch?',
  },
  {
    id: 'q3',
    priority: 'Important',
    context: '“modern” · “simple”',
    text: 'Which two or three existing clothing stores best represent the visual direction you have in mind?',
  },
  {
    id: 'q4',
    priority: 'Optional',
    context: 'Catalogue setup',
    text: 'How many products and size/color variants will be ready when the store launches?',
  },
];

export function DifferentiatorsSection({
  onOpenWorkspace,
}: {
  onOpenWorkspace: (initialView?: 'overview' | 'new') => void;
}) {
  const [selectedDimId, setSelectedDimId] = useState('timeline');
  const [questionMode, setQuestionMode] = useState<'cards' | 'email'>('cards');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const r1 = useScrollReveal();
  const r2 = useScrollReveal();
  const r3 = useScrollReveal();

  const selectedDim =
    RADAR_DIMENSIONS.find((d) => d.id === selectedDimId) || RADAR_DIMENSIONS[0];

  const emailDraftText = `Hi team,\n\nThanks for sending over the details for your clothing business website. Before we lock scope and schedule, could you confirm a few quick points?\n\n${LANDING_QUESTIONS.map(
    (q, i) => `${i + 1}. ${q.text}`
  ).join('\n')}\n\nOnce confirmed, we will send back the finalized project brief for sign-off.`;

  const handleCopyOne = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard restrictions in headless contexts
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleCopyAll = async () => {
    const payload =
      questionMode === 'email'
        ? emailDraftText
        : LANDING_QUESTIONS.map(
            (q, i) => `${i + 1}. [${q.priority}] ${q.text}`
          ).join('\n');
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedAll(true);
    window.setTimeout(() => setCopiedAll(false), 1800);
  };

  // SVG Radar geometry
  const cx = 190;
  const cy = 190;
  const maxR = 132;
  const angleFor = (idx: number) =>
    (Math.PI * 2 * idx) / RADAR_DIMENSIONS.length - Math.PI / 2;

  const polygonPoints = RADAR_DIMENSIONS.map((d, i) => {
    const a = angleFor(i);
    const x = cx + Math.cos(a) * maxR * d.radius;
    const y = cy + Math.sin(a) * maxR * d.radius;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div id="capabilities">
      {/* Differentiator 01: Requirement Intelligence */}
      <section
        ref={r1.ref}
        className={`border-t border-navy/10 dark:border-ivory/10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28 reveal-section ${
          r1.visible ? 'is-visible' : ''
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-mono tabular-nums text-muted-grey dark:text-ivory/55 mb-3">
              01 · Requirement Intelligence
            </p>
            <h2 className="font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.02em] text-navy dark:text-ivory">
              Every sentence classified with its proof attached.
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-navy/75 dark:text-ivory/75">
              Rather than summarizing a vague email into a confident paragraph,
              BriefReady separates confirmed facts, ambiguous phrasing, and
              missing decisions — and preserves exact client wording as evidence.
            </p>
            <ul className="mt-7 space-y-3 text-sm text-navy/80 dark:text-ivory/80 border-t border-navy/10 dark:border-ivory/10 pt-6">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 w-2 h-2 rounded-[2px] bg-lime-accent border border-navy/15 shrink-0" />
                <span>Flags vague time phrases like “ASAP” or “soon” without inventing dates.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 w-2 h-2 rounded-[2px] bg-lavender border border-navy/15 shrink-0" />
                <span>Marks subjective words like “modern” and “simple” for clarification.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 w-2 h-2 rounded-[2px] bg-coral shrink-0" />
                <span>Lists missing business decisions so nothing gets assumed silently.</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-navy/10 dark:border-ivory/12 bg-white dark:bg-charcoal-surface studio-paper p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between text-xs pb-3 border-b border-navy/10 dark:border-ivory/10">
                <span className="font-semibold text-navy dark:text-ivory">
                  Evidence ledger
                </span>
                <span className="text-muted-grey dark:text-ivory/50">
                  Illustrative excerpt
                </span>
              </div>

              <div className="rounded-xl bg-lime-accent/22 dark:bg-lime-accent/10 border border-navy/10 dark:border-ivory/10 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                  <span className="font-semibold text-[#2D4A00] dark:text-lime-accent">
                    Confirmed · Functional requirement
                  </span>
                  <span className="font-mono text-[11px] text-navy/60 dark:text-ivory/60">
                    “payment facility”
                  </span>
                </div>
                <p className="text-sm font-medium text-navy dark:text-ivory">
                  Customers must be able to pay online through an integrated checkout.
                </p>
              </div>

              <div className="rounded-xl bg-lavender/45 dark:bg-lavender/14 border border-navy/10 dark:border-ivory/10 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                  <span className="font-semibold text-[#3F337A] dark:text-lavender">
                    Unclear · Timeline risk
                  </span>
                  <span className="font-mono text-[11px] text-navy/60 dark:text-ivory/60">
                    “as soon as possible”
                  </span>
                </div>
                <p className="text-sm font-medium text-navy dark:text-ivory">
                  Preserved verbatim as an unbounded deadline — not converted into an estimated date.
                </p>
              </div>

              <div className="rounded-xl bg-coral/12 border border-coral/35 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                  <span className="font-semibold text-[#9F311B] dark:text-coral">
                    Missing · Exact delivery date
                  </span>
                  <span className="text-[11px] text-navy/60 dark:text-ivory/60">
                    Not stated
                  </span>
                </div>
                <p className="text-sm font-medium text-navy dark:text-ivory">
                  Triggers clarification question: “What is the exact expected project delivery date?”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Differentiator 02: Scope Radar (High-contrast Midnight Navy Band) */}
      <section
        ref={r2.ref}
        className={`relative bg-navy dark:bg-[#0E131D] text-ivory studio-grid-dark border-t border-b border-ivory/10 reveal-section ${
          r2.visible ? 'is-visible' : ''
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col items-center min-w-0">
              <div className="w-full max-w-[420px]">
                <svg
                  viewBox="-24 -12 428 404"
                  role="img"
                  aria-label="Interactive eight-dimension scope radar preview"
                  className="w-full h-auto overflow-visible"
                >
                  {/* Concentric hairline rings */}
                  {[0.33, 0.66, 1].map((scale) => (
                    <polygon
                      key={scale}
                      points={RADAR_DIMENSIONS.map((_, i) => {
                        const a = angleFor(i);
                        return `${(cx + Math.cos(a) * maxR * scale).toFixed(1)},${(
                          cy +
                          Math.sin(a) * maxR * scale
                        ).toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#F6F4EF"
                      strokeOpacity={scale === 1 ? 0.22 : 0.1}
                      strokeWidth="1"
                    />
                  ))}

                  {/* Subtle precision calibration arc */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={maxR + 10}
                    fill="none"
                    stroke="#C7F36B"
                    strokeOpacity="0.28"
                    strokeWidth="1.25"
                    strokeDasharray="34 260"
                    className="animate-slow-orbit"
                  />

                  {/* Spokes */}
                  {RADAR_DIMENSIONS.map((d, i) => {
                    const a = angleFor(i);
                    const x2 = cx + Math.cos(a) * maxR;
                    const y2 = cy + Math.sin(a) * maxR;
                    const isSelected = d.id === selectedDimId;
                    return (
                      <line
                        key={d.id}
                        x1={cx}
                        y1={cy}
                        x2={x2}
                        y2={y2}
                        stroke={isSelected ? '#C7F36B' : '#F6F4EF'}
                        strokeOpacity={isSelected ? 0.85 : 0.14}
                        strokeWidth={isSelected ? 1.6 : 1}
                      />
                    );
                  })}

                  {/* Filled radar footprint */}
                  <polygon
                    points={polygonPoints}
                    fill="#C7F36B"
                    fillOpacity="0.16"
                    stroke="#C7F36B"
                    strokeWidth="2"
                  />

                  {/* Interactive nodes & labels */}
                  {RADAR_DIMENSIONS.map((d, i) => {
                    const a = angleFor(i);
                    const nx = cx + Math.cos(a) * maxR * d.radius;
                    const ny = cy + Math.sin(a) * maxR * d.radius;
                    const lx = cx + Math.cos(a) * (maxR + 30);
                    const ly = cy + Math.sin(a) * (maxR + 30);
                    const fill =
                      d.status === 'confirmed'
                        ? '#C7F36B'
                        : d.status === 'unclear'
                          ? '#DCD8F5'
                          : '#FF8066';
                    const isSelected = d.id === selectedDimId;

                    return (
                      <g
                        key={d.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedDimId(d.id)}
                        onMouseEnter={() => setSelectedDimId(d.id)}
                      >
                        <circle
                          cx={nx}
                          cy={ny}
                          r={isSelected ? 9 : 6}
                          fill={fill}
                          stroke="#101828"
                          strokeWidth="2"
                        />
                        <text
                          x={lx}
                          y={ly + 4}
                          textAnchor="middle"
                          fill={isSelected ? '#FFFFFF' : 'rgba(246,244,239,0.72)'}
                          fontSize="11.5"
                          fontWeight={isSelected ? 600 : 400}
                        >
                          {d.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Active dimension readout */}
                <div className="mt-4 rounded-xl border border-ivory/15 bg-ivory/[0.06] p-4">
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span className="font-semibold text-ivory">
                      {selectedDim.label}
                    </span>
                    <span
                      className={`font-medium capitalize ${
                        selectedDim.status === 'confirmed'
                          ? 'text-lime-accent'
                          : selectedDim.status === 'unclear'
                            ? 'text-lavender'
                            : 'text-coral'
                      }`}
                    >
                      {selectedDim.status}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-ivory/78">
                    {selectedDim.summary}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-mono tabular-nums text-lime-accent/90 mb-3">
                02 · Scope Radar
              </p>
              <h2 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.09] tracking-[-0.025em] text-ivory">
                Spot blind spots before the sprint starts.
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-ivory/78 max-w-xl">
                Eight core scoping dimensions rendered at a glance. Select any
                spoke on the radar to see why a project looks ready on the
                surface while timeline, budget, or asset decisions remain empty.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-4 border-t border-ivory/15 pt-7 text-sm">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime-accent">
                    <span className="w-2 h-2 rounded-[2px] bg-lime-accent" />
                    Confirmed
                  </span>
                  <p className="mt-1.5 text-xs text-ivory/65 leading-relaxed">
                    Stated plainly in the client’s own words.
                  </p>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-lavender">
                    <span className="w-2 h-2 rounded-[2px] bg-lavender" />
                    Unclear
                  </span>
                  <p className="mt-1.5 text-xs text-ivory/65 leading-relaxed">
                    Mentioned with vague or subjective phrasing.
                  </p>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-coral">
                    <span className="w-2 h-2 rounded-[2px] bg-coral" />
                    Missing
                  </span>
                  <p className="mt-1.5 text-xs text-ivory/65 leading-relaxed">
                    Essential decision absent from the message.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Differentiator 03: Client Question Builder */}
      <section
        ref={r3.ref}
        className={`max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28 reveal-section ${
          r3.visible ? 'is-visible' : ''
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs font-mono tabular-nums text-muted-grey dark:text-ivory/55 mb-3">
              03 · Client Question Builder
            </p>
            <h2 className="font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.02em] text-navy dark:text-ivory">
              Send sharper questions in one click.
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-navy/75 dark:text-ivory/75">
              Every ambiguity and missing detail automatically generates a
              courteous, prioritised question grouped by urgency — ready to
              copy directly into your follow-up email.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md bg-navy text-ivory dark:bg-lime-accent dark:text-navy hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedAll ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>
                      {questionMode === 'email'
                        ? 'Copied email draft'
                        : 'Copied all questions'}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>
                      {questionMode === 'email'
                        ? 'Copy email draft'
                        : 'Copy all questions'}
                    </span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onOpenWorkspace('new')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy dark:text-lime-accent hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Generate for your brief</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-navy/[0.05] dark:bg-ivory/[0.06] border border-navy/10 dark:border-ivory/10">
                <button
                  type="button"
                  onClick={() => setQuestionMode('cards')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    questionMode === 'cards'
                      ? 'bg-white dark:bg-charcoal-elevated text-navy dark:text-ivory studio-surface'
                      : 'text-navy/60 dark:text-ivory/60 hover:text-navy dark:hover:text-ivory'
                  }`}
                >
                  Question cards
                </button>
                <button
                  type="button"
                  onClick={() => setQuestionMode('email')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    questionMode === 'email'
                      ? 'bg-white dark:bg-charcoal-elevated text-navy dark:text-ivory studio-surface'
                      : 'text-navy/60 dark:text-ivory/60 hover:text-navy dark:hover:text-ivory'
                  }`}
                >
                  Client email draft
                </button>
              </div>
              <span className="text-xs text-muted-grey dark:text-ivory/50">
                {questionMode === 'cards'
                  ? 'Grouped by priority'
                  : 'Ready to paste into your email'}
              </span>
            </div>

            {questionMode === 'cards' ? (
              <div key="q-cards" className="animate-reveal space-y-3.5">
                {LANDING_QUESTIONS.map((q) => {
                  const isCopied = copiedId === q.id;
                  return (
                    <article
                      key={q.id}
                      className="rounded-xl border border-navy/10 dark:border-ivory/12 bg-white dark:bg-charcoal-surface studio-surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                          <span
                            className={`font-semibold ${
                              q.priority === 'Critical'
                                ? 'text-[#9F311B] dark:text-coral'
                                : q.priority === 'Important'
                                  ? 'text-[#3F337A] dark:text-lavender'
                                  : 'text-navy/60 dark:text-ivory/60'
                            }`}
                          >
                            {q.priority}
                          </span>
                          <span aria-hidden="true" className="text-muted-grey">·</span>
                          <span className="font-mono text-[11px] text-muted-grey dark:text-ivory/55">
                            {q.context}
                          </span>
                        </div>
                        <p className="text-[15px] font-medium text-navy dark:text-ivory leading-relaxed">
                          {q.text}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyOne(q.id, q.text)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-navy/12 dark:border-ivory/14 bg-ivory/60 dark:bg-charcoal text-navy dark:text-ivory hover:bg-ivory dark:hover:bg-charcoal-elevated transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#2D4A00] dark:text-lime-accent" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div
                key="q-email"
                className="animate-reveal rounded-2xl border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal-surface studio-paper overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-navy/10 dark:border-ivory/10 bg-ivory/65 dark:bg-charcoal/70 text-xs space-y-1">
                  <p className="text-navy dark:text-ivory font-semibold">
                    Subject: Quick clarifications before we finalize your project brief
                  </p>
                  <p className="text-muted-grey dark:text-ivory/55">
                    Formatted from {LANDING_QUESTIONS.length} flagged clarifications
                  </p>
                </div>
                <pre className="p-5 sm:p-6 text-sm leading-[1.75] text-navy/88 dark:text-ivory/88 font-sans whitespace-pre-wrap break-words">
                  {emailDraftText}
                </pre>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
