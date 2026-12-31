import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Columns2,
  Download,
  FilePenLine,
  ListChecks,
  MessageSquareQuote,
  Radar,
  X,
} from 'lucide-react';
import type {
  BriefRecord,
  ClarificationQuestion,
  ComposedBrief,
  RequirementCategory,
  RequirementItem,
  WorkspaceSettings,
} from '../types/brief.ts';
import { RequestVsReality } from './RequestVsReality.tsx';
import { RequirementIntelligence } from './RequirementIntelligence.tsx';
import { ScopeRadar } from './ScopeRadar.tsx';
import { BriefComposer } from './BriefComposer.tsx';
import { QuestionBuilder } from './QuestionBuilder.tsx';
import { ExportStudio } from './ExportStudio.tsx';

type WorkbenchTab =
  | 'requirements'
  | 'compare'
  | 'radar'
  | 'composer'
  | 'questions'
  | 'export';

interface AnalysisWorkbenchProps {
  record: BriefRecord;
  settings: WorkspaceSettings;
  justAnalysed?: boolean;
  onDismissBanner?: () => void;
  onUpdateRecord: (updated: BriefRecord) => void;
  onBackToArchive: () => void;
}

const TABS: Array<{ id: WorkbenchTab; label: string; icon: typeof ListChecks }> = [
  { id: 'requirements', label: 'Requirements', icon: ListChecks },
  { id: 'compare', label: 'Request vs Reality', icon: Columns2 },
  { id: 'radar', label: 'Scope Radar', icon: Radar },
  { id: 'composer', label: 'Brief Composer', icon: FilePenLine },
  { id: 'questions', label: 'Questions', icon: MessageSquareQuote },
  { id: 'export', label: 'Export', icon: Download },
];

export function AnalysisWorkbench({
  record,
  settings,
  justAnalysed = false,
  onDismissBanner,
  onUpdateRecord,
  onBackToArchive,
}: AnalysisWorkbenchProps) {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('requirements');
  const [reqFilter, setReqFilter] = useState<RequirementCategory | 'all'>('all');

  useEffect(() => {
    setActiveTab('requirements');
    setReqFilter('all');
  }, [record.id]);

  const handleUpdateRequirements = (nextRequirements: RequirementItem[]) => {
    const confirmedDescriptions = nextRequirements
      .filter((r) => r.classification === 'confirmed')
      .map((r) => r.description);
    const missingDescriptions = nextRequirements
      .filter((r) => r.classification === 'missing')
      .map((r) => r.description);

    onUpdateRecord({
      ...record,
      updatedAt: new Date().toISOString(),
      requirements: nextRequirements,
      composedBrief: {
        ...record.composedBrief,
        confirmedRequirements: confirmedDescriptions,
        missingInformation: missingDescriptions,
      },
    });
  };

  const handleUpdateQuestions = (nextQuestions: ClarificationQuestion[]) => {
    onUpdateRecord({
      ...record,
      updatedAt: new Date().toISOString(),
      questions: nextQuestions,
      composedBrief: {
        ...record.composedBrief,
        openQuestions: nextQuestions.map((q) => q.question),
      },
    });
  };

  const handleSaveComposedBrief = (nextBrief: ComposedBrief) => {
    onUpdateRecord({
      ...record,
      updatedAt: new Date().toISOString(),
      composedBrief: nextBrief,
    });
  };

  const jumpToCategory = (category: RequirementCategory) => {
    setReqFilter(category);
    setActiveTab('requirements');
  };

  const confirmedCount = record.requirements.filter(
    (r) => r.classification === 'confirmed'
  ).length;
  const unclearCount = record.requirements.filter(
    (r) => r.classification === 'unclear'
  ).length;
  const missingCount = record.requirements.filter(
    (r) => r.classification === 'missing'
  ).length;

  return (
    <div className="max-w-[1200px] mx-auto space-y-6">
      {justAnalysed && (
        <div
          role="status"
          className="no-print flex flex-wrap items-start justify-between gap-4 px-5 py-4 border border-[#9EC646] dark:border-lime-accent/35 bg-lime-accent/25 dark:bg-lime-accent/10 rounded-lg animate-reveal"
        >
          <div className="flex items-start gap-3 text-sm text-navy dark:text-ivory">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-navy dark:text-lime-accent" />
            <p className="leading-snug">
              <strong>Analysis complete and saved locally.</strong> Review Confirmed,
              Unclear, and Missing requirements below, or jump straight to{' '}
              <button
                type="button"
                onClick={() => setActiveTab('compare')}
                className="underline underline-offset-4 font-semibold cursor-pointer"
              >
                Request vs Reality
              </button>
              ,{' '}
              <button
                type="button"
                onClick={() => setActiveTab('radar')}
                className="underline underline-offset-4 font-semibold cursor-pointer"
              >
                Scope Radar
              </button>
              , or{' '}
              <button
                type="button"
                onClick={() => setActiveTab('composer')}
                className="underline underline-offset-4 font-semibold cursor-pointer"
              >
                Brief Composer
              </button>
              .
            </p>
          </div>
          {onDismissBanner && (
            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Dismiss notice"
              className="p-1 rounded-md text-navy/60 dark:text-ivory/60 hover:bg-navy/5 dark:hover:bg-ivory/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Brief Header Card */}
      <div className="no-print space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToArchive}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-navy/65 dark:text-ivory/65 hover:text-navy dark:hover:text-ivory transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to My Briefs</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
            <button
              type="button"
              onClick={() => jumpToCategory('confirmed')}
              className="px-2.5 py-1 rounded-md bg-lime-accent/35 dark:bg-lime-accent/15 text-navy dark:text-lime-accent font-medium hover:brightness-95 transition-all cursor-pointer whitespace-nowrap"
            >
              {confirmedCount} Confirmed
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('unclear')}
              className="px-2.5 py-1 rounded-md bg-lavender/65 dark:bg-lavender/15 text-[#493A91] dark:text-lavender font-medium hover:brightness-95 transition-all cursor-pointer whitespace-nowrap"
            >
              {unclearCount} Unclear
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('missing')}
              className="px-2.5 py-1 rounded-md bg-coral/20 dark:bg-coral/15 text-[#A5321C] dark:text-coral font-medium hover:brightness-95 transition-all cursor-pointer whitespace-nowrap"
            >
              {missingCount} Missing
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-grey dark:text-ivory/50">
            <span>{record.composedBrief.projectType || 'Project Brief'}</span>
            {record.composedBrief.clientLabel &&
              record.composedBrief.clientLabel !== 'To Be Confirmed' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{record.composedBrief.clientLabel}</span>
                </>
              )}
            {record.isSample && (
              <>
                <span aria-hidden="true">·</span>
                <span>Sample request</span>
              </>
            )}
          </div>
          <h1 className="font-display text-[clamp(1.85rem,3vw,2.6rem)] font-medium leading-[1.1] tracking-[-0.025em] text-navy dark:text-ivory">
            {record.composedBrief.projectTitle}
          </h1>
        </div>

        {/* Segmented Tab Strip */}
        <div
          role="tablist"
          aria-label="Brief workbench sections"
          className="flex items-center gap-1 p-1 rounded-lg border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface overflow-x-auto max-w-full"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 rounded-md transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy shadow-[0_1px_2px_rgba(16,24,40,0.12)]'
                    : 'text-navy/65 dark:text-ivory/65 hover:text-navy dark:hover:text-ivory hover:bg-ivory dark:hover:bg-charcoal'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Module */}
      <div className="pt-1">
        {activeTab === 'requirements' && (
          <RequirementIntelligence
            key={`${record.id}-${reqFilter}`}
            requirements={record.requirements}
            initialCategory={reqFilter}
            showConfidenceIndicators={settings.showConfidenceIndicators}
            onUpdateRequirements={handleUpdateRequirements}
            onInspectInCompare={() => setActiveTab('compare')}
          />
        )}
        {activeTab === 'compare' && (
          <RequestVsReality
            originalRequest={record.originalRequest}
            requirements={record.requirements}
            ambiguityFlags={record.ambiguityFlags}
            showConfidenceIndicators={settings.showConfidenceIndicators}
          />
        )}
        {activeTab === 'radar' && (
          <ScopeRadar
            requirements={record.requirements}
            scopeSummary={record.scopeSummary}
          />
        )}
        {activeTab === 'composer' && (
          <BriefComposer
            composedBrief={record.composedBrief}
            baselineAnalysis={record.baselineAnalysis}
            preparedBy={settings.preparedBy}
            onSaveBrief={handleSaveComposedBrief}
          />
        )}
        {activeTab === 'questions' && (
          <QuestionBuilder
            projectTitle={record.composedBrief.projectTitle}
            questions={record.questions}
            onUpdateQuestions={handleUpdateQuestions}
          />
        )}
        {activeTab === 'export' && <ExportStudio record={record} settings={settings} />}
      </div>
    </div>
  );
}
