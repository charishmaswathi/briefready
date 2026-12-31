import { useMemo, useState } from 'react';
import { Check, Copy, Download, Printer } from 'lucide-react';
import type { BriefRecord, WorkspaceSettings } from '../types/brief.ts';
import {
  copyToClipboard,
  downloadBriefAsPdf,
  formatBriefAsText,
  formatQuestionsAsText,
  getClassifiedExportLists,
} from '../lib/exportUtils.ts';

interface ExportStudioProps {
  record: BriefRecord;
  settings: WorkspaceSettings;
}

const VAGUE_TERM_REGEX =
  /\b(modern|simple|clean|user-friendly|professional|fast|seamless|scalable|as soon as possible|asap|quickly|urgently|soon|in a few days|immediately|right away|at the earliest)\b/i;

export function ExportStudio({ record, settings }: ExportStudioProps) {
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [copiedQuestions, setCopiedQuestions] = useState(false);
  const [pdfNotice, setPdfNotice] = useState(false);

  const brief = record.composedBrief;
  const classified = useMemo(() => getClassifiedExportLists(record), [record]);
  const includedIds = useMemo(
    () => new Set(brief.sections.filter((s) => s.included).map((s) => s.id)),
    [brief.sections]
  );

  const handleCopyBrief = async () => {
    const ok = await copyToClipboard(formatBriefAsText(record));
    if (ok) {
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2000);
    }
  };

  const handleCopyQuestions = async () => {
    const ok = await copyToClipboard(
      formatQuestionsAsText(brief.projectTitle, record.questions)
    );
    if (ok) {
      setCopiedQuestions(true);
      window.setTimeout(() => setCopiedQuestions(false), 2000);
    }
  };

  const handleDownloadPdf = () => {
    downloadBriefAsPdf(record, settings);
    setPdfNotice(true);
    window.setTimeout(() => setPdfNotice(false), 2400);
  };

  const handlePrint = () => {
    window.print();
  };

  const renderBulletItems = (items: string[], emptyLabel = 'To Be Confirmed', flagVague = false) => {
    if (!items.length) {
      return <p className="italic text-muted-grey">{emptyLabel}</p>;
    }
    return (
      <ul className="space-y-1.5">
        {items.map((item, idx) => {
          const needsFlag =
            flagVague &&
            VAGUE_TERM_REGEX.test(item) &&
            !/assumption|to be confirmed|requires validation|clarification/i.test(item);
          return (
            <li key={`${idx}-${item.slice(0, 12)}`} className="flex items-baseline gap-2.5">
              <span className="font-mono text-xs text-muted-grey">–</span>
              <span>
                {item}
                {needsFlag && (
                  <span className="ml-2 text-xs italic text-[#5E4FA2] dark:text-lavender">
                    (Requires clarification)
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    );
  };

  const deadlineValue = brief.timeline.some((t) =>
    /\d{4}|\d{1,2}\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(t)
  )
    ? 'See Timeline'
    : 'To Be Confirmed';

  let sectionNum = 1;
  const nextNum = () => String(sectionNum++).padStart(2, '0');

  const assumptionsList = [
    ...(classified.isAudienceInferred
      ? [
          `Target audience (inferred AI interpretation — requires client validation): ${brief.targetAudience}`,
        ]
      : []),
    ...brief.assumptions,
  ];

  return (
    <div className="space-y-8 animate-reveal">
      <div className="no-print space-y-5">
        <div>
          <h2 className="font-display text-2xl font-medium text-navy dark:text-ivory">
            Export Studio
          </h2>
          <p className="mt-1 text-sm text-navy/70 dark:text-ivory/70">
            Download the formatted PDF, copy plain text, or print directly. Summary
            counts always match every displayed section below.
          </p>
        </div>

        {/* Elevated Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="flex flex-col items-start gap-4 p-5 rounded-xl bg-navy text-ivory dark:bg-lime-accent dark:text-navy hover:opacity-92 hover:-translate-y-0.5 transition-all duration-200 text-left cursor-pointer shadow-sm"
          >
            <span className="w-9 h-9 rounded-md bg-ivory/12 dark:bg-navy/12 flex items-center justify-center">
              {pdfNotice ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            </span>
            <div>
              <span className="block text-sm font-semibold">
                {pdfNotice ? 'PDF downloaded' : 'Download PDF'}
              </span>
              <span className="block text-xs opacity-75 mt-0.5">
                Compact A4 brief + unclear log
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={handleCopyBrief}
            className="flex flex-col items-start gap-4 p-5 rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface hover:border-navy/35 dark:hover:border-lime-accent/60 hover:-translate-y-0.5 text-left cursor-pointer transition-all duration-200"
          >
            <span className="w-9 h-9 rounded-md bg-ivory dark:bg-charcoal flex items-center justify-center text-navy dark:text-ivory">
              {copiedBrief ? (
                <Check className="w-4 h-4 text-navy dark:text-lime-accent" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </span>
            <div>
              <span className="block text-sm font-semibold text-navy dark:text-ivory">
                {copiedBrief ? 'Brief copied' : 'Copy entire brief'}
              </span>
              <span className="block text-xs text-muted-grey dark:text-ivory/55 mt-0.5">
                All sections + unclear list
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={handleCopyQuestions}
            className="flex flex-col items-start gap-4 p-5 rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface hover:border-navy/35 dark:hover:border-lime-accent/60 hover:-translate-y-0.5 text-left cursor-pointer transition-all duration-200"
          >
            <span className="w-9 h-9 rounded-md bg-ivory dark:bg-charcoal flex items-center justify-center text-navy dark:text-ivory">
              {copiedQuestions ? (
                <Check className="w-4 h-4 text-navy dark:text-lime-accent" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </span>
            <div>
              <span className="block text-sm font-semibold text-navy dark:text-ivory">
                {copiedQuestions ? 'Questions copied' : 'Copy questions'}
              </span>
              <span className="block text-xs text-muted-grey dark:text-ivory/55 mt-0.5 tabular-nums">
                {record.questions.length} grouped items
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex flex-col items-start gap-4 p-5 rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface hover:border-navy/35 dark:hover:border-lime-accent/60 hover:-translate-y-0.5 text-left cursor-pointer transition-all duration-200"
          >
            <span className="w-9 h-9 rounded-md bg-ivory dark:bg-charcoal flex items-center justify-center text-navy dark:text-ivory">
              <Printer className="w-4 h-4" />
            </span>
            <div>
              <span className="block text-sm font-semibold text-navy dark:text-ivory">
                Print document
              </span>
              <span className="block text-xs text-muted-grey dark:text-ivory/55 mt-0.5">
                Print-optimised A4 sheet
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Elevated Paper Preview Sheet */}
      <article className="print-surface max-w-[840px] mx-auto rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-paper p-8 md:p-12 space-y-6 text-navy dark:text-ivory">
        <header className="space-y-4 pb-5 border-b border-navy/20 dark:border-ivory/20">
          <div className="flex items-center justify-between gap-4 text-xs text-muted-grey dark:text-ivory/55">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-1.5 w-6 rounded-full overflow-hidden">
                <span className="w-4 bg-navy dark:bg-ivory" />
                <span className="w-2 bg-lime-accent" />
              </span>
              <span className="font-semibold tracking-wide text-navy dark:text-ivory">
                BRIEFREADY · Project Brief
              </span>
            </div>
            <span className="tabular-nums">
              Generated{' '}
              {new Date(record.updatedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>

          <h1 className="font-display text-3xl md:text-4xl font-medium leading-[1.1] tracking-[-0.02em]">
            {brief.projectTitle}
          </h1>

          <div className="grid grid-cols-2 sm:grid-cols-4 rounded-lg border border-navy/10 dark:border-ivory/10 divide-x divide-y sm:divide-y-0 divide-navy/10 dark:divide-ivory/10 text-xs overflow-hidden">
            <div className="p-3 bg-ivory/35 dark:bg-charcoal/40">
              <p className="text-muted-grey dark:text-ivory/50">Project type</p>
              <p className="font-medium mt-1">{brief.projectType || 'To Be Confirmed'}</p>
            </div>
            <div className="p-3 bg-ivory/35 dark:bg-charcoal/40">
              <p className="text-muted-grey dark:text-ivory/50">Client</p>
              <p className="font-medium mt-1">{brief.clientLabel || 'To Be Confirmed'}</p>
            </div>
            <div className="p-3 bg-ivory/35 dark:bg-charcoal/40">
              <p className="text-muted-grey dark:text-ivory/50">Prepared by</p>
              <p className="font-medium mt-1">{brief.preparedBy || settings.preparedBy}</p>
            </div>
            <div className="p-3 bg-ivory/35 dark:bg-charcoal/40">
              <p className="text-muted-grey dark:text-ivory/50">Deadline</p>
              <p className="font-medium mt-1">{deadlineValue}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 rounded-lg bg-ivory/75 dark:bg-charcoal/70 border border-navy/10 dark:border-ivory/10 divide-x divide-navy/10 dark:divide-ivory/10 text-xs overflow-hidden">
            <div className="p-3">
              <p className="text-muted-grey dark:text-ivory/55">Confirmed</p>
              <p className="font-display text-lg font-medium tabular-nums mt-0.5">
                {classified.confirmed.length}{' '}
                {classified.confirmed.length === 1 ? 'item' : 'items'}
              </p>
            </div>
            <div className="p-3">
              <p className="text-muted-grey dark:text-ivory/55">Unclear</p>
              <p className="font-display text-lg font-medium tabular-nums mt-0.5 text-[#5E4FA2] dark:text-lavender">
                {classified.unclear.length}{' '}
                {classified.unclear.length === 1 ? 'item' : 'items'}
              </p>
            </div>
            <div className="p-3">
              <p className="text-muted-grey dark:text-ivory/55">Missing</p>
              <p className="font-display text-lg font-medium tabular-nums mt-0.5 text-[#A5321C] dark:text-coral">
                {classified.missing.length}{' '}
                {classified.missing.length === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>
        </header>

        <div className="space-y-6 text-[14px] leading-relaxed">
          {includedIds.has('overview') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline gap-3 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="font-mono text-xs tabular-nums text-muted-grey">
                  {nextNum()}
                </span>
                <span className="font-display text-lg font-medium">Project Overview</span>
              </h2>
              <p className={brief.overview === 'To Be Confirmed' ? 'italic text-muted-grey' : ''}>
                {brief.overview?.trim() || 'To Be Confirmed'}
              </p>
            </section>
          )}

          {includedIds.has('background') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline gap-3 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="font-mono text-xs tabular-nums text-muted-grey">
                  {nextNum()}
                </span>
                <span className="font-display text-lg font-medium">Background</span>
              </h2>
              <p
                className={
                  !brief.background || brief.background === 'To Be Confirmed'
                    ? 'italic text-muted-grey'
                    : ''
                }
              >
                {brief.background?.trim() || 'To Be Confirmed'}
              </p>
            </section>
          )}

          {includedIds.has('targetAudience') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex flex-wrap items-baseline justify-between gap-2 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-xs tabular-nums text-muted-grey">
                    {nextNum()}
                  </span>
                  <span className="font-display text-lg font-medium">Target Audience</span>
                </span>
                {classified.isAudienceInferred && (
                  <span className="text-xs italic text-[#8A5A12] dark:text-[#F5B963]">
                    Assumption · Requires validation
                  </span>
                )}
              </h2>
              <p
                className={
                  classified.isAudienceInferred
                    ? 'italic text-[#6F4D1D] dark:text-[#F5D399]'
                    : !brief.targetAudience || brief.targetAudience === 'To Be Confirmed'
                    ? 'italic text-muted-grey'
                    : ''
                }
              >
                {brief.targetAudience?.trim() || 'To Be Confirmed'}
                {classified.isAudienceInferred
                  ? ' — Inferred interpretation requiring client validation (not stated as a confirmed fact).'
                  : ''}
              </p>
            </section>
          )}

          {includedIds.has('objectives') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline gap-3 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="font-mono text-xs tabular-nums text-muted-grey">
                  {nextNum()}
                </span>
                <span className="font-display text-lg font-medium">Objectives</span>
              </h2>
              {renderBulletItems(brief.objectives, 'To Be Confirmed', true)}
            </section>
          )}

          {includedIds.has('confirmedRequirements') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline justify-between gap-2 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-xs tabular-nums text-muted-grey">
                    {nextNum()}
                  </span>
                  <span className="font-display text-lg font-medium">
                    Confirmed Requirements
                  </span>
                </span>
                <span className="text-xs font-mono tabular-nums text-muted-grey">
                  {classified.confirmed.length}{' '}
                  {classified.confirmed.length === 1 ? 'item' : 'items'}
                </span>
              </h2>
              {renderBulletItems(
                classified.confirmed.map((r) =>
                  r.evidence ? `${r.description} ("${r.evidence}")` : r.description
                )
              )}
            </section>
          )}

          <section className="space-y-2.5">
            <h2 className="flex items-baseline justify-between gap-2 pb-1 border-b border-navy/10 dark:border-ivory/10">
              <span className="flex items-baseline gap-3">
                <span className="font-mono text-xs tabular-nums text-muted-grey">
                  {nextNum()}
                </span>
                <span className="font-display text-lg font-medium">
                  Unclear Requirements (Requiring Clarification)
                </span>
              </span>
              <span className="text-xs font-mono tabular-nums text-muted-grey">
                {classified.unclear.length}{' '}
                {classified.unclear.length === 1 ? 'item' : 'items'}
              </span>
            </h2>
            {classified.unclear.length === 0 ? (
              <p className="italic text-muted-grey">No unclear requirements identified.</p>
            ) : (
              <div className="space-y-2.5">
                {classified.unclear.map((item) => (
                  <div
                    key={item.id}
                    className="print-avoid-break p-3.5 rounded-lg border border-lavender/80 dark:border-lavender/25 bg-lavender/22 dark:bg-lavender/10 space-y-1"
                  >
                    <p className="font-medium text-navy dark:text-ivory text-[13.5px]">
                      {item.description}
                    </p>
                    <p className="text-xs font-mono text-[#5E4FA2] dark:text-lavender">
                      Original wording:{' '}
                      {item.evidence ? `“${item.evidence}”` : 'Not directly quoted'}
                    </p>
                    <p className="text-xs text-navy/75 dark:text-ivory/75">
                      Reason:{' '}
                      {item.explanation || 'Requires concrete definition from the client.'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {includedIds.has('missingInformation') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline justify-between gap-2 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-xs tabular-nums text-muted-grey">
                    {nextNum()}
                  </span>
                  <span className="font-display text-lg font-medium">
                    Missing Information
                  </span>
                </span>
                <span className="text-xs font-mono tabular-nums text-muted-grey">
                  {classified.missing.length}{' '}
                  {classified.missing.length === 1 ? 'item' : 'items'}
                </span>
              </h2>
              {renderBulletItems(
                classified.missing.map((m) => m.description),
                'None identified'
              )}
            </section>
          )}

          {includedIds.has('functionalRequirements') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline gap-3 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="font-mono text-xs tabular-nums text-muted-grey">
                  {nextNum()}
                </span>
                <span className="font-display text-lg font-medium">
                  Functional Requirements
                </span>
              </h2>
              {renderBulletItems(brief.functionalRequirements, 'To Be Confirmed', true)}
            </section>
          )}

          {includedIds.has('nonFunctionalRequirements') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline gap-3 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="font-mono text-xs tabular-nums text-muted-grey">
                  {nextNum()}
                </span>
                <span className="font-display text-lg font-medium">
                  Non-Functional Requirements
                </span>
              </h2>
              {renderBulletItems(brief.nonFunctionalRequirements, 'To Be Confirmed', true)}
            </section>
          )}

          {includedIds.has('deliverables') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline gap-3 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="font-mono text-xs tabular-nums text-muted-grey">
                  {nextNum()}
                </span>
                <span className="font-display text-lg font-medium">Deliverables</span>
              </h2>
              {renderBulletItems(brief.deliverables)}
            </section>
          )}

          {includedIds.has('timeline') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline gap-3 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="font-mono text-xs tabular-nums text-muted-grey">
                  {nextNum()}
                </span>
                <span className="font-display text-lg font-medium">Timeline</span>
              </h2>
              {renderBulletItems(brief.timeline, 'To Be Confirmed', true)}
            </section>
          )}

          {includedIds.has('constraints') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline gap-3 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="font-mono text-xs tabular-nums text-muted-grey">
                  {nextNum()}
                </span>
                <span className="font-display text-lg font-medium">Constraints</span>
              </h2>
              {renderBulletItems(brief.constraints)}
            </section>
          )}

          {(includedIds.has('assumptions') || classified.isAudienceInferred) && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline justify-between gap-2 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-xs tabular-nums text-muted-grey">
                    {nextNum()}
                  </span>
                  <span className="font-display text-lg font-medium">
                    Assumptions Requiring Validation (Not Confirmed Facts)
                  </span>
                </span>
                <span className="text-xs font-mono tabular-nums text-muted-grey">
                  {assumptionsList.length}{' '}
                  {assumptionsList.length === 1 ? 'item' : 'items'}
                </span>
              </h2>
              {renderBulletItems(
                assumptionsList,
                'No assumptions recorded. Unconfirmed items remain marked To Be Confirmed.'
              )}
            </section>
          )}

          {includedIds.has('openQuestions') && (
            <section className="print-avoid-break space-y-1.5">
              <h2 className="flex items-baseline justify-between gap-2 pb-1 border-b border-navy/10 dark:border-ivory/10">
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-xs tabular-nums text-muted-grey">
                    {nextNum()}
                  </span>
                  <span className="font-display text-lg font-medium">
                    Open Clarification Questions
                  </span>
                </span>
                <span className="text-xs font-mono tabular-nums text-muted-grey">
                  {record.questions.length}{' '}
                  {record.questions.length === 1 ? 'item' : 'items'}
                </span>
              </h2>
              {renderBulletItems(
                record.questions.map((q) => `[${q.priority}] ${q.question}`),
                'To Be Confirmed'
              )}
            </section>
          )}
        </div>

        <footer className="pt-5 border-t border-navy/12 dark:border-ivory/12 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-grey dark:text-ivory/50">
          <span>{settings.documentFooter || 'Prepared with BRIEFREADY'}</span>
          <span>Original client request preserved separately</span>
        </footer>
      </article>
    </div>
  );
}
