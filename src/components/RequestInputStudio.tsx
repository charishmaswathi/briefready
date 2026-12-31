import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Check, RotateCcw, Sparkles } from 'lucide-react';
import { SAMPLE_REQUESTS } from '../data/samples.ts';
import {
  MAX_REQUEST_LENGTH,
  MIN_REQUEST_LENGTH,
  createBriefRecord,
  normalizeAnalysisPayload,
  validateClientRequestInput,
} from '../lib/validation.ts';
import type { BriefRecord } from '../types/brief.ts';

interface RequestInputStudioProps {
  preparedBy: string;
  onAnalysisComplete: (record: BriefRecord) => void;
}

const ANALYSIS_STEPS = [
  'Reading original client wording without rewriting it',
  'Extracting explicit requirements and project details',
  'Flagging vague terms and missing deadlines',
  'Drafting client questions and structured brief',
];

export function RequestInputStudio({
  preparedBy,
  onAnalysisComplete,
}: RequestInputStudioProps) {
  const [clientLabel, setClientLabel] = useState('');
  const [requestText, setRequestText] = useState('');
  const [isSampleInput, setIsSampleInput] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!isAnalysing) {
      setActiveStep(0);
      setElapsedSeconds(0);
      return;
    }
    const stepTimer = window.setInterval(() => {
      setActiveStep((prev) => (prev < ANALYSIS_STEPS.length - 1 ? prev + 1 : prev));
    }, 2400);
    const secondTimer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      window.clearInterval(stepTimer);
      window.clearInterval(secondTimer);
    };
  }, [isAnalysing]);

  const charCount = requestText.length;
  const isOverLimit = charCount > MAX_REQUEST_LENGTH;
  const progressPct = Math.min(100, (charCount / MAX_REQUEST_LENGTH) * 100);

  const handleLoadSample = (sampleText: string, sampleTitle: string) => {
    setRequestText(sampleText);
    setClientLabel(sampleTitle);
    setIsSampleInput(true);
    setValidationError(null);
    setApiError(null);
  };

  const handleClear = () => {
    setClientLabel('');
    setRequestText('');
    setIsSampleInput(false);
    setValidationError(null);
    setApiError(null);
  };

  const runAnalysis = async () => {
    setApiError(null);
    const error = validateClientRequestInput(requestText);
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError(null);
    setIsAnalysing(true);

    try {
      const response = await fetch('/api/analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestText }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        analysis?: unknown;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          payload.error || 'The analysis request could not be completed. Please try again.'
        );
      }

      if (!payload.analysis) {
        throw new Error('No analysis data was returned from the server.');
      }

      const validatedAnalysis = normalizeAnalysisPayload(payload.analysis);
      const newRecord = createBriefRecord(
        requestText,
        validatedAnalysis,
        preparedBy,
        isSampleInput,
        clientLabel
      );
      onAnalysisComplete(newRecord);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach the analysis service. Please check your connection and retry.';
      setApiError(message);
    } finally {
      setIsAnalysing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAnalysis();
  };

  return (
    <div className="max-w-[1140px] mx-auto space-y-7 animate-reveal">
      <div className="pb-5 border-b border-navy/10 dark:border-ivory/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-muted-grey dark:text-ivory/55 mb-2">
            Request Input Studio
          </p>
          <h1 className="font-display text-[clamp(2rem,3.4vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.025em] text-navy dark:text-ivory">
            Let’s understand the request.
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-navy/70 dark:text-ivory/70 max-w-2xl">
            Paste raw emails, chat threads, or meeting notes. Your original wording stays
            preserved verbatim so every finding remains auditable.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Primary Input Form */}
        <div className="lg:col-span-8 space-y-4">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-xl border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal-surface studio-surface overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-navy/10 dark:border-ivory/10 flex flex-wrap items-center justify-between gap-3 bg-ivory/55 dark:bg-charcoal/50">
              <div className="flex items-center gap-2 text-xs">
                <label
                  htmlFor="client-request-editor"
                  className="font-semibold text-navy dark:text-ivory"
                >
                  Original client request
                </label>
                {isSampleInput && (
                  <>
                    <span aria-hidden="true" className="text-muted-grey">·</span>
                    <span className="text-muted-grey dark:text-ivory/55">
                      Sample loaded
                    </span>
                  </>
                )}
              </div>
              <span
                className={`text-xs font-mono tabular-nums ${
                  isOverLimit
                    ? 'text-[#B53D26] dark:text-coral font-medium'
                    : 'text-muted-grey dark:text-ivory/55'
                }`}
              >
                {charCount.toLocaleString()} / {MAX_REQUEST_LENGTH.toLocaleString()}
              </span>
            </div>

            {/* Thin progress hairline */}
            <div className="h-[2px] w-full bg-navy/5 dark:bg-ivory/5">
              <div
                className={`h-full transition-all duration-200 ${
                  isOverLimit
                    ? 'bg-coral'
                    : charCount >= MIN_REQUEST_LENGTH
                    ? 'bg-[#86B32D] dark:bg-lime-accent'
                    : 'bg-navy/25 dark:bg-ivory/25'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="px-6 pt-5 pb-2">
              <label
                htmlFor="client-label-input"
                className="block text-xs font-medium text-muted-grey dark:text-ivory/55 mb-1.5"
              >
                Client or reference label (optional)
              </label>
              <input
                id="client-label-input"
                type="text"
                value={clientLabel}
                disabled={isAnalysing}
                onChange={(e) => setClientLabel(e.target.value)}
                placeholder="e.g. Harbor Apparel — Email thread"
                className="w-full px-3.5 py-2.5 text-sm bg-ivory/45 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory placeholder:text-muted-grey/75 dark:placeholder:text-ivory/35 focus:outline-none focus:border-navy/40 dark:focus:border-lime-accent disabled:opacity-60 transition-colors"
              />
            </div>

            <textarea
              id="client-request-editor"
              value={requestText}
              disabled={isAnalysing}
              onChange={(e) => {
                setRequestText(e.target.value);
                if (isSampleInput) setIsSampleInput(false);
                if (validationError) setValidationError(null);
                if (apiError) setApiError(null);
              }}
              rows={11}
              placeholder={`Paste client emails, Slack notes, or project descriptions here...\n\nExample: "We need a modern website for our clothing business. It should have a homepage, product page, contact page and payment facility. The website should be simple and mobile-friendly. We need it as soon as possible."`}
              className="w-full px-6 py-4 bg-white dark:bg-charcoal-surface text-[15px] leading-relaxed text-navy dark:text-ivory placeholder:text-muted-grey/75 dark:placeholder:text-ivory/35 focus:outline-none resize-y min-h-[250px] disabled:opacity-60"
            />

            <div className="px-6 py-4 border-t border-navy/10 dark:border-ivory/10 bg-ivory/40 dark:bg-charcoal/40 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={(!requestText && !clientLabel) || isAnalysing}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-navy/15 dark:border-ivory/15 bg-white dark:bg-charcoal-surface text-navy/80 dark:text-ivory/80 hover:bg-navy/5 dark:hover:bg-ivory/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors rounded-md whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
                <span className="hidden sm:inline text-xs text-muted-grey dark:text-ivory/50 tabular-nums">
                  Min {MIN_REQUEST_LENGTH} chars
                </span>
              </div>

              <button
                type="submit"
                disabled={isAnalysing}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy hover:opacity-90 disabled:opacity-60 disabled:cursor-wait transition-all rounded-md whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                {isAnalysing ? (
                  <>
                    <span className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    <span>Analysing Request…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Analyse Request</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {validationError && (
            <div
              role="alert"
              className="flex items-start gap-3 px-4 py-3.5 border border-coral/50 bg-coral/10 text-navy dark:text-ivory rounded-lg text-sm"
            >
              <AlertCircle className="w-4 h-4 text-[#B53D26] dark:text-coral shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          {apiError && (
            <div
              role="alert"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-4 border border-coral/60 bg-coral/10 text-navy dark:text-ivory rounded-lg text-sm"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-[#B53D26] dark:text-coral shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
              <button
                type="button"
                onClick={() => void runAnalysis()}
                className="px-3.5 py-1.5 text-xs font-semibold border border-navy/20 dark:border-ivory/25 bg-white dark:bg-charcoal-surface rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {isAnalysing && (
            <div
              aria-live="polite"
              className="rounded-xl border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal-surface p-6 studio-surface animate-reveal"
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <p className="text-xs font-semibold text-navy dark:text-ivory">
                  Analysing client requirements
                </p>
                <span className="font-mono text-xs tabular-nums text-muted-grey dark:text-ivory/50">
                  {elapsedSeconds}s elapsed
                </span>
              </div>
              <ol className="space-y-3">
                {ANALYSIS_STEPS.map((label, idx) => {
                  const isCurrent = idx === activeStep;
                  const isDone = idx < activeStep;
                  return (
                    <li
                      key={label}
                      className={`flex items-center gap-3 text-sm transition-all duration-200 ${
                        isCurrent
                          ? 'text-navy dark:text-ivory font-medium'
                          : isDone
                          ? 'text-navy/65 dark:text-ivory/65'
                          : 'text-muted-grey/60 dark:text-ivory/30'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono shrink-0 ${
                          isDone
                            ? 'bg-lime-accent/40 dark:bg-lime-accent/20 text-navy dark:text-lime-accent'
                            : isCurrent
                            ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                            : 'border border-navy/15 dark:border-ivory/15'
                        }`}
                      >
                        {isDone ? <Check className="w-3 h-3" /> : idx + 1}
                      </span>
                      <span>{label}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>

        {/* Right: Sample Library Rail */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white/80 dark:bg-charcoal-surface/75 p-5 studio-surface space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-navy dark:text-ivory">
                Sample requests
              </h2>
              <span className="text-[11px] text-muted-grey dark:text-ivory/50">
                Labelled examples
              </span>
            </div>
            <p className="text-xs leading-relaxed text-navy/65 dark:text-ivory/65">
              Load a sample message to preview how BriefReady classifies vague terms and
              missing deadlines.
            </p>
            <div className="space-y-2.5 pt-1">
              {SAMPLE_REQUESTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isAnalysing}
                  onClick={() => handleLoadSample(sample.text, sample.label)}
                  className="w-full text-left p-3.5 rounded-lg border border-navy/10 dark:border-ivory/10 bg-ivory/45 dark:bg-charcoal hover:border-navy/35 dark:hover:border-lime-accent/55 hover:bg-white dark:hover:bg-charcoal-elevated transition-all duration-150 cursor-pointer disabled:opacity-50"
                >
                  <span className="block text-[11px] text-muted-grey dark:text-ivory/50 mb-1">
                    {sample.channel}
                  </span>
                  <span className="block text-sm font-semibold text-navy dark:text-ivory">
                    {sample.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
