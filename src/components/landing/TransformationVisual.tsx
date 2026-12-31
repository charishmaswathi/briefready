import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Pause, Play } from 'lucide-react';

type SignalKind = 'confirmed' | 'unclear' | 'missing';

interface TraceItem {
  id: string;
  kind: SignalKind;
  phrase: string | null;
  title: string;
  detail: string;
}

interface TransformationCase {
  id: string;
  label: string;
  sender: string;
  channel: string;
  subject: string;
  briefTitle: string;
  rawText: string;
  items: TraceItem[];
}

const TRANSFORMATION_CASES: TransformationCase[] = [
  {
    id: 'clothing',
    label: 'Clothing website',
    sender: 'Client · Apparel brand',
    channel: 'WhatsApp & email',
    subject: 'New clothing store website',
    briefTitle: 'Clothing Business E-Commerce Website',
    rawText:
      'We need a modern website for our clothing business. It should have a homepage, product page, contact page and payment facility. The website should be simple and mobile-friendly. We need it as soon as possible. Customers should be able to browse products and purchase them.',
    items: [
      {
        id: 'c-pages',
        kind: 'confirmed',
        phrase: 'homepage, product page, contact page and payment facility',
        title: 'Core pages & checkout facility',
        detail: 'Explicitly requested pages and online payment support.',
      },
      {
        id: 'c-mobile',
        kind: 'confirmed',
        phrase: 'mobile-friendly',
        title: 'Mobile-friendly responsive layout',
        detail: 'Explicit requirement for browsing and buying on phones.',
      },
      {
        id: 'u-modern',
        kind: 'unclear',
        phrase: 'modern',
        title: 'Subjective style: “modern”',
        detail: 'Needs visual references, tone, and brand guidelines.',
      },
      {
        id: 'u-simple',
        kind: 'unclear',
        phrase: 'simple',
        title: 'Undefined scope: “simple”',
        detail: 'Clarify navigation depth and checkout step count.',
      },
      {
        id: 'u-asap',
        kind: 'unclear',
        phrase: 'as soon as possible',
        title: 'Vague timeline: “as soon as possible”',
        detail: 'Preserved verbatim — never turned into a guessed date.',
      },
      {
        id: 'm-deadline',
        kind: 'missing',
        phrase: null,
        title: 'Exact project delivery date',
        detail: 'Ask: “What is the exact expected project delivery date?”',
      },
      {
        id: 'm-budget',
        kind: 'missing',
        phrase: null,
        title: 'Payment provider & budget range',
        detail: 'Gateway, currencies, shipping zones, and SKU count unstated.',
      },
    ],
  },
  {
    id: 'studio',
    label: 'Architecture studio',
    sender: 'Client · Architecture practice',
    channel: 'Forwarded email',
    subject: 'Website redo before spring press',
    briefTitle: 'Architecture Studio Portfolio Redesign',
    rawText:
      'Hey team, we need a clean website redo before our spring press push. Definitely need a residential portfolio gallery with filters, a partner bio page, and let our marketing lead swap photos herself. Most visitors come from Instagram on mobile. Can we launch ASAP?',
    items: [
      {
        id: 's-gallery',
        kind: 'confirmed',
        phrase: 'residential portfolio gallery with filters',
        title: 'Filterable residential portfolio',
        detail: 'Core showcase structure explicitly requested by client.',
      },
      {
        id: 's-cms',
        kind: 'confirmed',
        phrase: 'let our marketing lead swap photos herself',
        title: 'Self-serve photo editing',
        detail: 'Non-technical CMS editing for gallery assets.',
      },
      {
        id: 's-clean',
        kind: 'unclear',
        phrase: 'clean website redo',
        title: 'Subjective direction: “clean”',
        detail: 'Needs reference sites and approved typographic style.',
      },
      {
        id: 's-asap',
        kind: 'unclear',
        phrase: 'launch ASAP',
        title: 'Vague timeline: “launch ASAP”',
        detail: 'Unbounded urgency wording — exact date remains unstated.',
      },
      {
        id: 's-date',
        kind: 'missing',
        phrase: null,
        title: 'Exact project delivery date',
        detail: 'Ask: “What is the exact expected project delivery date?”',
      },
      {
        id: 's-assets',
        kind: 'missing',
        phrase: null,
        title: 'Photo library & copy ownership',
        detail: 'Final photography count, credits, and bios not confirmed.',
      },
    ],
  },
];

const SIGNAL_STYLES: Record<
  SignalKind,
  {
    label: string;
    colorHex: string;
    markClass: string;
    dotClass: string;
    activeRowClass: string;
    headerTextClass: string;
    chipActiveClass: string;
  }
> = {
  confirmed: {
    label: 'Confirmed',
    colorHex: '#C7F36B',
    markClass: 'bg-lime-accent text-navy font-medium',
    dotClass: 'bg-lime-accent',
    activeRowClass: 'bg-lime-accent/25 border-navy/30',
    headerTextClass: 'text-[#2D4A00]',
    chipActiveClass: 'bg-lime-accent text-navy border-lime-accent',
  },
  unclear: {
    label: 'Unclear',
    colorHex: '#DCD8F5',
    markClass: 'bg-lavender text-navy font-medium underline decoration-navy/40 underline-offset-4',
    dotClass: 'bg-lavender',
    activeRowClass: 'bg-lavender/55 border-navy/25',
    headerTextClass: 'text-[#3F337A]',
    chipActiveClass: 'bg-lavender text-navy border-lavender',
  },
  missing: {
    label: 'Missing',
    colorHex: '#FF8066',
    markClass: 'bg-coral/25 text-navy font-medium',
    dotClass: 'bg-coral',
    activeRowClass: 'bg-coral/16 border-coral/65',
    headerTextClass: 'text-[#9F311B]',
    chipActiveClass: 'bg-coral text-navy border-coral',
  },
};

function renderHighlightedRequest(
  text: string,
  items: TraceItem[],
  activeId: string,
  onSelect: (id: string) => void
) {
  const phraseItems = items
    .filter((i): i is TraceItem & { phrase: string } => Boolean(i.phrase))
    .map((item) => ({
      item,
      start: text.indexOf(item.phrase),
      end: text.indexOf(item.phrase) + item.phrase.length,
    }))
    .filter((entry) => entry.start !== -1)
    .sort((a, b) => a.start - b.start);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  for (const entry of phraseItems) {
    if (entry.start < cursor) continue;
    if (entry.start > cursor) {
      nodes.push(
        <span key={`txt-${cursor}`}>{text.slice(cursor, entry.start)}</span>
      );
    }
    const isActive = entry.item.id === activeId;
    const style = SIGNAL_STYLES[entry.item.kind];
    nodes.push(
      <button
        key={entry.item.id}
        type="button"
        onClick={() => onSelect(entry.item.id)}
        onMouseEnter={() => onSelect(entry.item.id)}
        className={`inline text-left rounded-[3px] px-1 py-[1px] transition-all duration-200 cursor-pointer break-words ${
          isActive
            ? `${style.markClass} ring-1 ring-navy/30`
            : entry.item.kind === 'confirmed'
              ? 'bg-lime-accent/35 text-navy hover:bg-lime-accent/65'
              : entry.item.kind === 'unclear'
                ? 'bg-lavender/55 text-navy hover:bg-lavender/85 underline decoration-navy/25 underline-offset-4'
                : 'bg-coral/20 text-navy hover:bg-coral/40'
        }`}
      >
        {text.slice(entry.start, entry.end)}
      </button>
    );
    cursor = entry.end;
  }

  if (cursor < text.length) {
    nodes.push(<span key={`txt-${cursor}`}>{text.slice(cursor)}</span>);
  }

  return nodes;
}

export function TransformationVisual({
  onAnalyseOwn,
}: {
  onAnalyseOwn: () => void;
}) {
  const [caseIndex, setCaseIndex] = useState(0);
  const currentCase = TRANSFORMATION_CASES[caseIndex];
  const [activeId, setActiveId] = useState<string>(currentCase.items[0].id);
  const [paused, setPaused] = useState(false);

  const activeItem =
    currentCase.items.find((i) => i.id === activeId) || currentCase.items[0];
  const activeKind: SignalKind = activeItem.kind;
  const activeIndex = currentCase.items.findIndex((i) => i.id === activeId);

  useEffect(() => {
    setActiveId(TRANSFORMATION_CASES[caseIndex].items[0].id);
  }, [caseIndex]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const list = TRANSFORMATION_CASES[caseIndex].items;
        const idx = list.findIndex((item) => item.id === prev);
        return list[(idx + 1) % list.length].id;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [paused, caseIndex]);

  const handleSelect = (id: string) => {
    setPaused(true);
    setActiveId(id);
  };

  const groups: { kind: SignalKind; items: TraceItem[] }[] = [
    {
      kind: 'confirmed',
      items: currentCase.items.filter((i) => i.kind === 'confirmed'),
    },
    {
      kind: 'unclear',
      items: currentCase.items.filter((i) => i.kind === 'unclear'),
    },
    {
      kind: 'missing',
      items: currentCase.items.filter((i) => i.kind === 'missing'),
    },
  ];

  return (
    <div
      className="relative w-full min-w-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Top interactive sample switcher bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-ivory/[0.07] border border-ivory/12 max-w-full overflow-x-auto">
          {TRANSFORMATION_CASES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCaseIndex(idx)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                caseIndex === idx
                  ? 'bg-lime-accent text-navy font-semibold'
                  : 'text-ivory/70 hover:text-ivory hover:bg-ivory/[0.06]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-ivory/65">
          <span className="hidden md:inline font-mono text-[11px] tabular-nums">
            0{activeIndex + 1} / 0{currentCase.items.length} · Click any highlighted phrase
          </span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume auto preview' : 'Pause auto preview'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-ivory/18 bg-ivory/[0.06] text-ivory hover:bg-ivory/[0.12] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {paused ? (
              <>
                <Play className="w-3 h-3" />
                <span>Play</span>
              </>
            ) : (
              <>
                <Pause className="w-3 h-3" />
                <span>Pause</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Three Connected Panels — Vertical stack on mobile/tablet, balanced 3-col on lg, full animated SVG bridge on xl */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_208px_minmax(0,1.06fr)] xl:grid-cols-[minmax(0,1fr)_268px_minmax(0,1.1fr)] gap-5 lg:gap-0 items-stretch w-full min-w-0">
        {/* PANEL 1: RAW REQUEST */}
        <article className="flex flex-col min-w-0 rounded-2xl bg-ivory text-navy border border-ivory/80 studio-paper p-5 sm:p-6 xl:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-navy/12">
            <span className="text-[11px] font-semibold tracking-[0.06em] text-navy/65 uppercase whitespace-nowrap">
              01 · Raw Request
            </span>
            <span className="text-[11px] text-navy/50">{currentCase.channel}</span>
          </div>

          <div className="pt-4 pb-2 min-w-0">
            <p className="text-sm font-semibold text-navy break-words">
              {currentCase.subject}
            </p>
            <p className="text-xs text-navy/55 mt-0.5">{currentCase.sender}</p>
          </div>

          <div className="mt-3 flex-1 flex flex-col justify-between gap-6 min-w-0">
            <p className="text-[14.5px] sm:text-[15px] xl:text-[15.5px] leading-[1.78] text-navy/92 font-sans break-words">
              “
              {renderHighlightedRequest(
                currentCase.rawText,
                currentCase.items,
                activeId,
                handleSelect
              )}
              ”
            </p>

            <div className="pt-4 border-t border-navy/12 space-y-2.5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-navy/75">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-lime-accent border border-navy/15 shrink-0" />
                  Confirmed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-lavender border border-navy/15 shrink-0" />
                  Unclear
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-coral shrink-0" />
                  Missing
                </span>
              </div>
              <p className="text-[11.5px] text-navy/60 leading-relaxed">
                Original message stays preserved verbatim for comparison inside Request vs Reality.
              </p>
            </div>
          </div>
        </article>

        {/* PANEL 2: AI INTELLIGENCE */}
        <div className="relative flex flex-col justify-between min-w-0 rounded-2xl lg:rounded-none border border-ivory/15 lg:border-0 bg-[#141E33] lg:bg-transparent px-4 py-6 lg:px-2 lg:py-4 xl:px-0 overflow-hidden">
          {/* Desktop wide SVG Animated Bezier Network (xl+) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 268 420"
            preserveAspectRatio="none"
            className="hidden xl:block absolute inset-0 w-full h-full pointer-events-none"
          >
            {/* Left incoming connectors */}
            <path
              d="M 0 112 C 50 112, 50 210, 102 210"
              fill="none"
              stroke={activeKind === 'confirmed' ? '#C7F36B' : '#F6F4EF'}
              strokeOpacity={activeKind === 'confirmed' ? 0.95 : 0.16}
              strokeWidth={activeKind === 'confirmed' ? 2.4 : 1.1}
              strokeDasharray={activeKind === 'confirmed' ? '7 6' : 'none'}
              className={activeKind === 'confirmed' ? 'animate-flow-dash' : ''}
            />
            <path
              d="M 0 210 C 44 210, 56 210, 102 210"
              fill="none"
              stroke={activeKind === 'unclear' ? '#DCD8F5' : '#F6F4EF'}
              strokeOpacity={activeKind === 'unclear' ? 0.95 : 0.16}
              strokeWidth={activeKind === 'unclear' ? 2.4 : 1.1}
              strokeDasharray={activeKind === 'unclear' ? '7 6' : 'none'}
              className={activeKind === 'unclear' ? 'animate-flow-dash' : ''}
            />
            <path
              d="M 0 308 C 50 308, 50 210, 102 210"
              fill="none"
              stroke={activeKind === 'missing' ? '#FF8066' : '#F6F4EF'}
              strokeOpacity={activeKind === 'missing' ? 0.95 : 0.16}
              strokeWidth={activeKind === 'missing' ? 2.4 : 1.1}
              strokeDasharray={activeKind === 'missing' ? '7 6' : 'none'}
              className={activeKind === 'missing' ? 'animate-flow-dash' : ''}
            />

            {/* Right outgoing branches */}
            <path
              d="M 102 210 C 160 210, 174 78, 268 78"
              fill="none"
              stroke={activeKind === 'confirmed' ? '#C7F36B' : '#F6F4EF'}
              strokeOpacity={activeKind === 'confirmed' ? 0.95 : 0.18}
              strokeWidth={activeKind === 'confirmed' ? 2.4 : 1.1}
              strokeDasharray={activeKind === 'confirmed' ? '7 6' : 'none'}
              className={activeKind === 'confirmed' ? 'animate-flow-dash' : ''}
            />
            <path
              d="M 102 210 C 160 210, 174 210, 268 210"
              fill="none"
              stroke={activeKind === 'unclear' ? '#DCD8F5' : '#F6F4EF'}
              strokeOpacity={activeKind === 'unclear' ? 0.95 : 0.18}
              strokeWidth={activeKind === 'unclear' ? 2.4 : 1.1}
              strokeDasharray={activeKind === 'unclear' ? '7 6' : 'none'}
              className={activeKind === 'unclear' ? 'animate-flow-dash' : ''}
            />
            <path
              d="M 102 210 C 160 210, 174 342, 268 342"
              fill="none"
              stroke={activeKind === 'missing' ? '#FF8066' : '#F6F4EF'}
              strokeOpacity={activeKind === 'missing' ? 0.95 : 0.18}
              strokeWidth={activeKind === 'missing' ? 2.4 : 1.1}
              strokeDasharray={activeKind === 'missing' ? '7 6' : 'none'}
              className={activeKind === 'missing' ? 'animate-flow-dash' : ''}
            />
          </svg>

          {/* Compact laptop SVG horizontal bridge (lg only) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 208 420"
            preserveAspectRatio="none"
            className="hidden lg:block xl:hidden absolute inset-0 w-full h-full pointer-events-none"
          >
            <line
              x1="0"
              y1="210"
              x2="208"
              y2="210"
              stroke={SIGNAL_STYLES[activeKind].colorHex}
              strokeOpacity="0.55"
              strokeWidth="1.75"
              strokeDasharray="6 6"
              className="animate-flow-dash"
            />
          </svg>

          {/* Header label */}
          <div className="relative z-10 text-center lg:pt-1">
            <span className="text-[11px] font-semibold tracking-[0.06em] text-ivory/65 uppercase">
              02 · AI Intelligence
            </span>
          </div>

          {/* Mobile down arrow */}
          <div className="lg:hidden flex justify-center my-2.5 text-ivory/45">
            <ArrowDown className="w-4 h-4" />
          </div>

          {/* Core Node + Classification Chips */}
          <div className="relative z-10 flex flex-col xl:flex-row items-center justify-center xl:justify-between gap-4 xl:gap-0 xl:px-2 my-auto">
            <div className="relative w-[120px] h-[120px] xl:w-[126px] xl:h-[126px] xl:ml-3 rounded-full bg-[#0C1220] border border-ivory/20 flex items-center justify-center shrink-0">
              <svg
                aria-hidden="true"
                viewBox="0 0 126 126"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <circle
                  cx="63"
                  cy="63"
                  r="55"
                  fill="none"
                  stroke="#F6F4EF"
                  strokeOpacity="0.18"
                  strokeWidth="1"
                  strokeDasharray="3 7"
                  className="animate-slow-orbit"
                />
                <circle
                  cx="63"
                  cy="63"
                  r="45"
                  fill="none"
                  stroke={SIGNAL_STYLES[activeKind].colorHex}
                  strokeOpacity="0.85"
                  strokeWidth="1.75"
                  strokeDasharray="48 106"
                  className="animate-slow-orbit-reverse"
                />
              </svg>

              <div className="relative text-center px-2">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="w-5 h-5 mx-auto mb-1 text-lime-accent"
                  fill="none"
                >
                  <rect
                    x="5"
                    y="5"
                    width="14"
                    height="14"
                    rx="2"
                    stroke="currentColor"
                    strokeOpacity="0.55"
                    strokeWidth="1.25"
                    transform="rotate(45 12 12)"
                  />
                  <line x1="12" y1="3" x2="12" y2="21" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
                  <line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
                  <circle cx="12" cy="12" r="2.75" fill="currentColor" />
                </svg>
                <p className="text-[11px] font-semibold tracking-wide text-ivory">
                  Clarity Core
                </p>
                <p className="mt-0.5 text-[10px] text-ivory/60">
                  {SIGNAL_STYLES[activeKind].label}
                </p>
              </div>
            </div>

            {/* Emerging Confirmed / Unclear / Missing classification switches */}
            <div className="flex flex-wrap lg:flex-col items-center xl:items-end justify-center gap-2 xl:gap-[94px] xl:mr-1 shrink-0">
              {(['confirmed', 'unclear', 'missing'] as SignalKind[]).map(
                (kind) => {
                  const isFocused = activeKind === kind;
                  const first = currentCase.items.find((i) => i.kind === kind);
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => first && handleSelect(first.id)}
                      className={`px-3 py-1.5 text-[10.5px] xl:text-[11px] font-semibold tracking-[0.04em] uppercase rounded-[4px] border transition-all duration-200 whitespace-nowrap cursor-pointer ${
                        isFocused
                          ? SIGNAL_STYLES[kind].chipActiveClass
                          : 'bg-[#101828] text-ivory/65 border-ivory/20 hover:border-ivory/45 hover:text-ivory'
                      }`}
                    >
                      {SIGNAL_STYLES[kind].label}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="lg:hidden flex justify-center mt-2.5 text-ivory/45">
            <ArrowDown className="w-4 h-4" />
          </div>

          <div className="relative z-10 text-center text-[11px] text-ivory/55 lg:pb-1 truncate px-2">
            {activeItem.phrase
              ? `Tracing “${activeItem.phrase.length > 22 ? `${activeItem.phrase.slice(0, 22)}…` : activeItem.phrase}”`
              : 'Surfacing unstated requirement'}
          </div>
        </div>

        {/* PANEL 3: CLEAR BRIEF */}
        <article className="flex flex-col min-w-0 rounded-2xl bg-white text-navy border border-white/90 studio-paper p-5 sm:p-6 xl:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-navy/12">
            <span className="text-[11px] font-semibold tracking-[0.06em] text-navy/65 uppercase whitespace-nowrap">
              03 · Clear Brief
            </span>
            <span className="text-[11px] font-mono text-navy/50">Structured</span>
          </div>

          <div className="pt-4 pb-2 min-w-0">
            <h2 className="font-display text-lg xl:text-xl font-medium text-navy leading-snug break-words">
              {currentCase.briefTitle}
            </h2>
          </div>

          <div className="mt-2 space-y-3.5 flex-1 min-w-0">
            {groups.map((group) => {
              const style = SIGNAL_STYLES[group.kind];
              return (
                <div key={group.kind} className="space-y-1.5 min-w-0">
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold tracking-[0.04em] uppercase ${style.headerTextClass}`}
                    >
                      <span
                        className={`w-2 h-2 rounded-[2px] shrink-0 ${style.dotClass} ${
                          group.kind !== 'missing' ? 'border border-navy/15' : ''
                        }`}
                      />
                      {style.label}
                    </span>
                    <span className="font-mono tabular-nums text-navy/45">
                      {group.items.length}
                    </span>
                  </div>

                  {group.items.map((item) => {
                    const isActive = item.id === activeId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        onMouseEnter={() => handleSelect(item.id)}
                        className={`w-full text-left rounded-lg border px-3 py-2 transition-all duration-200 cursor-pointer min-w-0 ${
                          isActive
                            ? style.activeRowClass
                            : 'border-navy/10 bg-ivory/45 hover:border-navy/25'
                        }`}
                      >
                        <p className="text-[12.5px] xl:text-[13px] font-semibold text-navy leading-snug break-words">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-navy/68 leading-relaxed break-words">
                          {item.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </article>
      </div>

      {/* Subtle footer caption under hero visual */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-ivory/60">
        <span>
          Illustrative sample transformation · Every finding traces back to original wording
        </span>
        <button
          type="button"
          onClick={onAnalyseOwn}
          className="inline-flex items-center gap-1.5 font-semibold text-lime-accent hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Analyse a real client request</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
