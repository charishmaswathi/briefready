import { useState } from 'react';
import { Check, Eye, EyeOff, Pencil, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import type {
  BriefAnalysis,
  BriefSectionConfig,
  ComposedBrief,
} from '../types/brief.ts';
import { buildComposedBrief } from '../lib/validation.ts';

interface BriefComposerProps {
  composedBrief: ComposedBrief;
  baselineAnalysis: BriefAnalysis;
  preparedBy: string;
  onSaveBrief: (next: ComposedBrief) => void;
}

type ListSectionKey =
  | 'objectives'
  | 'confirmedRequirements'
  | 'functionalRequirements'
  | 'nonFunctionalRequirements'
  | 'deliverables'
  | 'timeline'
  | 'constraints'
  | 'assumptions'
  | 'missingInformation'
  | 'openQuestions';

export function BriefComposer({
  composedBrief,
  baselineAnalysis,
  preparedBy,
  onSaveBrief,
}: BriefComposerProps) {
  const [draft, setDraft] = useState<ComposedBrief>(composedBrief);
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [newItemInputs, setNewItemInputs] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);

  const patchDraft = (patch: Partial<ComposedBrief>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setDirty(true);
    setSavedNotice(false);
  };

  const toggleSection = (sectionId: BriefSectionConfig['id']) => {
    patchDraft({
      sections: draft.sections.map((s) =>
        s.id === sectionId ? { ...s, included: !s.included } : s
      ),
    });
  };

  const updateListItem = (key: ListSectionKey, idx: number, value: string) => {
    const updated = [...draft[key]];
    updated[idx] = value;
    patchDraft({ [key]: updated } as Partial<ComposedBrief>);
  };

  const removeListItem = (key: ListSectionKey, idx: number) => {
    const updated = draft[key].filter((_, i) => i !== idx);
    patchDraft({ [key]: updated } as Partial<ComposedBrief>);
  };

  const addListItem = (key: ListSectionKey) => {
    const text = (newItemInputs[key] || '').trim();
    if (!text) return;
    patchDraft({ [key]: [...draft[key], text] } as Partial<ComposedBrief>);
    setNewItemInputs((prev) => ({ ...prev, [key]: '' }));
  };

  const handleSave = () => {
    onSaveBrief({
      ...draft,
      projectTitle: draft.projectTitle.trim() || 'Untitled Project Brief',
      projectType: draft.projectType.trim() || 'To Be Confirmed',
      overview: draft.overview.trim() || 'To Be Confirmed',
      background: draft.background.trim() || 'To Be Confirmed',
      targetAudience: draft.targetAudience.trim() || 'To Be Confirmed',
      clientLabel: draft.clientLabel.trim() || 'To Be Confirmed',
      preparedBy: draft.preparedBy.trim() || preparedBy,
    });
    setDirty(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const handleRestoreBaseline = () => {
    const fresh = buildComposedBrief(baselineAnalysis, preparedBy);
    setDraft(fresh);
    onSaveBrief(fresh);
    setDirty(false);
    setShowRestoreConfirm(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`composer-sec-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const includedSections = draft.sections.filter((s) => s.included);
  const excludedSections = draft.sections.filter((s) => !s.included);

  const renderSectionValuePreview = (sectionId: BriefSectionConfig['id']) => {
    if (
      sectionId === 'overview' ||
      sectionId === 'background' ||
      sectionId === 'targetAudience'
    ) {
      const value = draft[sectionId]?.trim() || 'To Be Confirmed';
      return (
        <p
          className={`text-[15px] leading-relaxed ${
            value === 'To Be Confirmed'
              ? 'italic text-muted-grey dark:text-ivory/50'
              : 'text-navy/85 dark:text-ivory/85'
          }`}
        >
          {value}
        </p>
      );
    }

    const items = draft[sectionId as ListSectionKey];
    if (!items.length) {
      return (
        <p className="text-[15px] italic text-muted-grey dark:text-ivory/50">
          To Be Confirmed
        </p>
      );
    }
    return (
      <ul className="space-y-2 text-[15px] leading-relaxed text-navy/85 dark:text-ivory/85">
        {items.map((item, i) => (
          <li key={`${sectionId}-${i}`} className="flex items-baseline gap-3">
            <span className="font-mono text-xs text-muted-grey">–</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="space-y-6 animate-reveal">
      {/* Editor Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-medium text-navy dark:text-ivory">
            Brief Composer
          </h2>
          <p className="mt-1 text-sm text-navy/70 dark:text-ivory/70">
            Edit your fourteen-section project specification like a living document.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="tablist"
            aria-label="Composer mode"
            className="inline-flex items-center gap-1 p-1 rounded-lg border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'edit'}
              onClick={() => setMode('edit')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                mode === 'edit'
                  ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                  : 'text-navy/65 dark:text-ivory/65'
              }`}
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'preview'}
              onClick={() => setMode('preview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                mode === 'preview'
                  ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                  : 'text-navy/65 dark:text-ivory/65'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Preview</span>
            </button>
          </div>

          {!showRestoreConfirm ? (
            <button
              type="button"
              onClick={() => setShowRestoreConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal-surface hover:bg-ivory dark:hover:bg-charcoal rounded-md cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset draft</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleRestoreBaseline}
                className="px-3 py-2 text-xs font-semibold bg-[#B53D26] text-white rounded-md cursor-pointer"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setShowRestoreConfirm(false)}
                className="px-3 py-2 text-xs border border-navy/20 dark:border-ivory/20 rounded-md cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy hover:opacity-90 rounded-md cursor-pointer whitespace-nowrap shadow-sm"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savedNotice ? 'Saved' : dirty ? 'Save changes' : 'Save'}</span>
          </button>
        </div>
      </div>

      {mode === 'preview' ? (
        <article className="max-w-[820px] mx-auto rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-paper p-8 md:p-14 space-y-10">
          <header className="pb-8 border-b border-navy/15 dark:border-ivory/15 space-y-4">
            <div className="flex items-center gap-2 text-xs text-muted-grey dark:text-ivory/55">
              <span>Project Brief</span>
              <span aria-hidden="true">·</span>
              <span>{draft.projectType || 'To Be Confirmed'}</span>
            </div>
            <h1 className="font-display text-[clamp(2rem,3.5vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.02em] text-navy dark:text-ivory">
              {draft.projectTitle || 'Untitled Project Brief'}
            </h1>
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-muted-grey dark:text-ivory/50">Client</p>
                <p className="font-medium text-navy dark:text-ivory mt-0.5">
                  {draft.clientLabel || 'To Be Confirmed'}
                </p>
              </div>
              <div>
                <p className="text-muted-grey dark:text-ivory/50">Prepared by</p>
                <p className="font-medium text-navy dark:text-ivory mt-0.5">
                  {draft.preparedBy || preparedBy}
                </p>
              </div>
              <div>
                <p className="text-muted-grey dark:text-ivory/50">Original source</p>
                <p className="font-medium text-navy dark:text-ivory mt-0.5">
                  Preserved separately
                </p>
              </div>
            </div>
          </header>

          <div className="space-y-9">
            {includedSections.map((section, idx) => (
              <section key={section.id} className="space-y-2.5">
                <h2 className="flex items-baseline gap-3 pb-2 border-b border-navy/10 dark:border-ivory/10">
                  <span className="font-mono text-xs tabular-nums text-muted-grey">
                    {String(idx + 2).padStart(2, '0')}
                  </span>
                  <span className="font-display text-lg font-medium text-navy dark:text-ivory">
                    {section.label}
                  </span>
                </h2>
                {renderSectionValuePreview(section.id)}
              </section>
            ))}
          </div>
        </article>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Document Sheet Editor */}
          <div className="xl:col-span-9 rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-paper divide-y divide-navy/10 dark:divide-ivory/10 overflow-hidden">
            {/* Section 01: Title & Metadata */}
            <article id="composer-sec-title" className="p-6 sm:p-8 space-y-5 scroll-mt-24">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs tabular-nums text-muted-grey">01</span>
                <h3 className="font-display text-xl font-medium text-navy dark:text-ivory">
                  Project Title &amp; Metadata
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block md:col-span-2 text-xs">
                  <span className="text-muted-grey dark:text-ivory/60 mb-1.5 block">
                    Project title
                  </span>
                  <input
                    type="text"
                    value={draft.projectTitle}
                    onChange={(e) => patchDraft({ projectTitle: e.target.value })}
                    className="w-full px-4 py-3 font-display text-xl bg-ivory/40 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory focus:outline-none focus:border-navy/40 dark:focus:border-lime-accent"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-muted-grey dark:text-ivory/60 mb-1.5 block">
                    Project type
                  </span>
                  <input
                    type="text"
                    value={draft.projectType}
                    onChange={(e) => patchDraft({ projectType: e.target.value })}
                    placeholder="To Be Confirmed"
                    className="w-full px-3.5 py-2.5 text-sm bg-ivory/40 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory focus:outline-none focus:border-navy/40 dark:focus:border-lime-accent"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-muted-grey dark:text-ivory/60 mb-1.5 block">
                    Client name
                  </span>
                  <input
                    type="text"
                    value={draft.clientLabel}
                    onChange={(e) => patchDraft({ clientLabel: e.target.value })}
                    placeholder="To Be Confirmed"
                    className="w-full px-3.5 py-2.5 text-sm bg-ivory/40 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory focus:outline-none focus:border-navy/40 dark:focus:border-lime-accent"
                  />
                </label>
              </div>
            </article>

            {includedSections.map((section, idx) => {
              const sectionNum = String(idx + 2).padStart(2, '0');
              const isText =
                section.id === 'overview' ||
                section.id === 'background' ||
                section.id === 'targetAudience';

              return (
                <article
                  key={section.id}
                  id={`composer-sec-${section.id}`}
                  className="p-6 sm:p-8 space-y-4 scroll-mt-24"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="flex items-baseline gap-3">
                      <span className="font-mono text-xs tabular-nums text-muted-grey dark:text-ivory/50">
                        {sectionNum}
                      </span>
                      <span className="font-display text-xl font-medium text-navy dark:text-ivory">
                        {section.label}
                      </span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleSection(section.id)}
                      className="inline-flex items-center gap-1.5 text-xs text-muted-grey hover:text-[#B53D26] dark:hover:text-coral transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </button>
                  </div>

                  {isText ? (
                    <textarea
                      rows={3}
                      value={draft[section.id]}
                      onChange={(e) =>
                        patchDraft({
                          [section.id]: e.target.value,
                        } as Partial<ComposedBrief>)
                      }
                      placeholder="To Be Confirmed"
                      className="w-full px-4 py-3 text-sm leading-relaxed bg-ivory/40 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory placeholder:italic placeholder:text-muted-grey focus:outline-none focus:border-navy/40 dark:focus:border-lime-accent"
                    />
                  ) : (
                    <div className="space-y-2.5">
                      {draft[section.id as ListSectionKey].length === 0 && (
                        <p className="text-xs italic text-muted-grey dark:text-ivory/50 px-1">
                          Empty — exported as “To Be Confirmed”.
                        </p>
                      )}
                      {draft[section.id as ListSectionKey].map((item, i) => (
                        <div key={`${section.id}-item-${i}`} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={item}
                            onChange={(e) =>
                              updateListItem(section.id as ListSectionKey, i, e.target.value)
                            }
                            className="flex-1 px-3.5 py-2 text-sm bg-ivory/40 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory focus:outline-none focus:border-navy/40 dark:focus:border-lime-accent"
                          />
                          <button
                            type="button"
                            onClick={() => removeListItem(section.id as ListSectionKey, i)}
                            aria-label="Remove item"
                            className="p-2 text-muted-grey hover:text-[#B53D26] dark:hover:text-coral cursor-pointer rounded-md hover:bg-coral/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}

                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={newItemInputs[section.id] || ''}
                          onChange={(e) =>
                            setNewItemInputs((prev) => ({
                              ...prev,
                              [section.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addListItem(section.id as ListSectionKey);
                            }
                          }}
                          placeholder={`Add entry to ${section.label.toLowerCase()}...`}
                          className="flex-1 px-3.5 py-2 text-xs bg-white dark:bg-charcoal border border-dashed border-navy/20 dark:border-ivory/20 rounded-md text-navy dark:text-ivory placeholder:text-muted-grey focus:outline-none focus:border-navy/45 dark:focus:border-lime-accent"
                        />
                        <button
                          type="button"
                          onClick={() => addListItem(section.id as ListSectionKey)}
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-navy/15 dark:border-ivory/15 hover:bg-ivory dark:hover:bg-charcoal rounded-md cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Sticky Document Outline Rail (Desktop) */}
          <aside className="hidden xl:block xl:col-span-3 sticky top-20 space-y-4">
            <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white/85 dark:bg-charcoal-surface/80 p-5 studio-surface space-y-3">
              <p className="text-xs font-semibold text-navy dark:text-ivory">
                Document outline
              </p>
              <nav className="space-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => scrollToSection('title')}
                  className="w-full text-left px-2.5 py-1.5 rounded-md text-navy/70 dark:text-ivory/70 hover:bg-ivory dark:hover:bg-charcoal hover:text-navy dark:hover:text-ivory flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span className="font-mono text-[10px] text-muted-grey">01</span>
                  <span className="truncate">Title &amp; Metadata</span>
                </button>
                {includedSections.map((sec, idx) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className="w-full text-left px-2.5 py-1.5 rounded-md text-navy/70 dark:text-ivory/70 hover:bg-ivory dark:hover:bg-charcoal hover:text-navy dark:hover:text-ivory flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span className="font-mono text-[10px] text-muted-grey">
                      {String(idx + 2).padStart(2, '0')}
                    </span>
                    <span className="truncate">{sec.label}</span>
                  </button>
                ))}
              </nav>
            </div>

            {excludedSections.length > 0 && (
              <div className="rounded-xl border border-dashed border-navy/20 dark:border-ivory/20 p-4 space-y-2.5">
                <p className="text-[11px] font-medium text-muted-grey dark:text-ivory/55">
                  Hidden sections
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {excludedSections.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => toggleSection(sec.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border border-navy/15 dark:border-ivory/15 bg-white dark:bg-charcoal-surface rounded-md cursor-pointer hover:border-navy/40"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{sec.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Hidden Sections Restore on Smaller Screens */}
          {excludedSections.length > 0 && (
            <div className="xl:hidden rounded-lg border border-dashed border-navy/20 dark:border-ivory/20 p-4 flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-grey dark:text-ivory/60 mr-1">
                Hidden sections:
              </span>
              {excludedSections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-navy/15 dark:border-ivory/15 bg-white dark:bg-charcoal-surface rounded-md cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{sec.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
