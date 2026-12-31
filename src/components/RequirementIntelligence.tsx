import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  HelpCircle,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  PriorityLevel,
  RequirementCategory,
  RequirementItem,
  ScopeDimensionKey,
} from '../types/brief.ts';

interface RequirementIntelligenceProps {
  requirements: RequirementItem[];
  showConfidenceIndicators: boolean;
  onUpdateRequirements: (next: RequirementItem[]) => void;
  initialCategory?: RequirementCategory | 'all';
  onInspectInCompare?: () => void;
}

const CATEGORIES: Array<{
  id: RequirementCategory;
  title: string;
  subtitle: string;
  headerBg: string;
  iconColor: string;
  badgeStyle: string;
  icon: typeof CheckCircle2;
}> = [
  {
    id: 'confirmed',
    title: 'Confirmed',
    subtitle: 'Explicitly stated and supported by exact client wording.',
    headerBg: 'bg-lime-accent/25 dark:bg-lime-accent/10',
    iconColor: 'text-navy dark:text-lime-accent',
    badgeStyle: 'bg-lime-accent/40 dark:bg-lime-accent/20 text-navy dark:text-lime-accent',
    icon: CheckCircle2,
  },
  {
    id: 'unclear',
    title: 'Unclear',
    subtitle: 'Mentioned vaguely — requires concrete client clarification.',
    headerBg: 'bg-lavender/45 dark:bg-lavender/12',
    iconColor: 'text-[#4F4196] dark:text-lavender',
    badgeStyle: 'bg-lavender/70 dark:bg-lavender/20 text-[#493A91] dark:text-lavender',
    icon: HelpCircle,
  },
  {
    id: 'missing',
    title: 'Missing',
    subtitle: 'Essential project details absent from the request.',
    headerBg: 'bg-coral/18 dark:bg-coral/12',
    iconColor: 'text-[#A5321C] dark:text-coral',
    badgeStyle: 'bg-coral/20 dark:bg-coral/20 text-[#A5321C] dark:text-coral',
    icon: AlertTriangle,
  },
];

const DIMENSIONS: ScopeDimensionKey[] = [
  'Objective',
  'Audience',
  'Features',
  'Deliverables',
  'Timeline',
  'Technical',
  'Constraints',
  'Responsibilities',
];

function priorityTone(priority: PriorityLevel): string {
  if (priority === 'High') {
    return 'bg-coral/15 text-[#A5321C] dark:text-coral';
  }
  if (priority === 'Medium') {
    return 'bg-lavender/50 dark:bg-lavender/15 text-[#493A91] dark:text-lavender';
  }
  return 'bg-ivory-deep dark:bg-charcoal text-navy/65 dark:text-ivory/60';
}

export function RequirementIntelligence({
  requirements,
  showConfidenceIndicators,
  onUpdateRequirements,
  initialCategory = 'all',
  onInspectInCompare,
}: RequirementIntelligenceProps) {
  const [activeCategory, setActiveCategory] = useState<RequirementCategory | 'all'>(
    initialCategory
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<RequirementCategory>('confirmed');
  const [newDimension, setNewDimension] = useState<ScopeDimensionKey>('Features');
  const [newPriority, setNewPriority] = useState<PriorityLevel>('Medium');
  const [newEvidence, setNewEvidence] = useState('');
  const [newAction, setNewAction] = useState('');

  const handleReclassify = (id: string, nextCategory: RequirementCategory) => {
    onUpdateRequirements(
      requirements.map((item) =>
        item.id === id
          ? {
              ...item,
              classification: nextCategory,
              confidence:
                nextCategory === 'missing'
                  ? 'Unstated'
                  : item.confidence === 'Unstated'
                  ? 'Inferred'
                  : item.confidence,
            }
          : item
      )
    );
  };

  const handleUpdateField = (id: string, patch: Partial<RequirementItem>) => {
    onUpdateRequirements(
      requirements.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleDelete = (id: string) => {
    onUpdateRequirements(requirements.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim()) return;
    const item: RequirementItem = {
      id: `manual-${Date.now()}`,
      description: newDesc.trim(),
      classification: newCategory,
      dimension: newDimension,
      priority: newPriority,
      evidence: newEvidence.trim(),
      explanation: 'Added manually during studio review.',
      confidence:
        newCategory === 'missing'
          ? 'Unstated'
          : newEvidence.trim()
          ? 'Explicit'
          : 'Inferred',
      suggestedAction: newAction.trim() || 'Confirm with client prior to kickoff.',
    };
    onUpdateRequirements([item, ...requirements]);
    setNewDesc('');
    setNewEvidence('');
    setNewAction('');
    setShowAddForm(false);
  };

  const categoriesToShow =
    activeCategory === 'all'
      ? CATEGORIES
      : CATEGORIES.filter((cat) => cat.id === activeCategory);

  return (
    <div className="space-y-6 animate-reveal">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-medium text-navy dark:text-ivory">
            Requirement Intelligence
          </h2>
          <p className="mt-1 text-sm text-navy/70 dark:text-ivory/70">
            Review every classification against source evidence. Move, edit, or remove
            any item to shape accurate scope.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="tablist"
            aria-label="Filter requirement category"
            className="inline-flex items-center gap-1 p-1 rounded-lg border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                activeCategory === 'all'
                  ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                  : 'text-navy/65 dark:text-ivory/65 hover:text-navy dark:hover:text-ivory'
              }`}
            >
              All ({requirements.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = requirements.filter((r) => r.classification === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer tabular-nums transition-colors ${
                    activeCategory === cat.id
                      ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                      : 'text-navy/65 dark:text-ivory/65 hover:text-navy dark:hover:text-ivory'
                  }`}
                >
                  {cat.title} ({count})
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy hover:opacity-90 rounded-md whitespace-nowrap cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Add Manual Requirement Form */}
      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-charcoal-surface p-6 space-y-4 studio-surface animate-reveal"
        >
          <p className="text-xs font-semibold text-navy dark:text-ivory">
            Add requirement or scoping gap
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block text-xs">
              <span className="text-muted-grey dark:text-ivory/60 mb-1 block">Category</span>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as RequirementCategory)}
                className="w-full px-3 py-2 bg-ivory/45 dark:bg-charcoal border border-navy/15 dark:border-ivory/15 rounded-md text-navy dark:text-ivory"
              >
                <option value="confirmed">Confirmed</option>
                <option value="unclear">Unclear</option>
                <option value="missing">Missing</option>
              </select>
            </label>
            <label className="block text-xs">
              <span className="text-muted-grey dark:text-ivory/60 mb-1 block">
                Scope dimension
              </span>
              <select
                value={newDimension}
                onChange={(e) => setNewDimension(e.target.value as ScopeDimensionKey)}
                className="w-full px-3 py-2 bg-ivory/45 dark:bg-charcoal border border-navy/15 dark:border-ivory/15 rounded-md text-navy dark:text-ivory"
              >
                {DIMENSIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs">
              <span className="text-muted-grey dark:text-ivory/60 mb-1 block">Priority</span>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                className="w-full px-3 py-2 bg-ivory/45 dark:bg-charcoal border border-navy/15 dark:border-ivory/15 rounded-md text-navy dark:text-ivory"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </label>
          </div>

          <input
            type="text"
            required
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Describe the requirement or missing detail..."
            className="w-full px-3.5 py-2.5 text-sm bg-ivory/45 dark:bg-charcoal border border-navy/15 dark:border-ivory/15 rounded-md text-navy dark:text-ivory"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={newEvidence}
              onChange={(e) => setNewEvidence(e.target.value)}
              placeholder="Optional verbatim quote from client text"
              className="w-full px-3.5 py-2 text-xs bg-ivory/45 dark:bg-charcoal border border-navy/15 dark:border-ivory/15 rounded-md text-navy dark:text-ivory"
            />
            <input
              type="text"
              value={newAction}
              onChange={(e) => setNewAction(e.target.value)}
              placeholder="Suggested next action"
              className="w-full px-3.5 py-2 text-xs bg-ivory/45 dark:bg-charcoal border border-navy/15 dark:border-ivory/15 rounded-md text-navy dark:text-ivory"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy rounded-md cursor-pointer"
            >
              Save Requirement
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-medium border border-navy/15 dark:border-ivory/15 rounded-md cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Three Distinct Category Sections */}
      <div className="space-y-6">
        {categoriesToShow.map((cat) => {
          const Icon = cat.icon;
          const items = requirements.filter((r) => r.classification === cat.id);
          return (
            <section
              key={cat.id}
              className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface overflow-hidden"
            >
              <div
                className={`px-6 py-4 border-b border-navy/10 dark:border-ivory/10 flex flex-wrap items-center justify-between gap-3 ${cat.headerBg}`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${cat.iconColor}`} />
                  <div>
                    <h3 className="font-display text-xl font-medium text-navy dark:text-ivory leading-tight">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-navy/70 dark:text-ivory/70 mt-0.5">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-md font-mono text-xs tabular-nums font-medium ${cat.badgeStyle}`}
                >
                  {items.length} {items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="p-8 text-sm text-muted-grey dark:text-ivory/55 text-center">
                  No items currently classified as {cat.title.toLowerCase()}.
                </div>
              ) : (
                <div className="divide-y divide-navy/8 dark:divide-ivory/8">
                  {items.map((item) => {
                    const isEditing = editingId === item.id;
                    return (
                      <article
                        key={item.id}
                        className="p-6 transition-colors hover:bg-ivory/40 dark:hover:bg-charcoal/30"
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <input
                              type="text"
                              value={item.description}
                              onChange={(e) =>
                                handleUpdateField(item.id, { description: e.target.value })
                              }
                              className="w-full px-3.5 py-2 text-sm font-medium bg-ivory/45 dark:bg-charcoal border border-navy/20 dark:border-ivory/20 rounded-md text-navy dark:text-ivory"
                            />
                            <textarea
                              rows={2}
                              value={item.explanation}
                              onChange={(e) =>
                                handleUpdateField(item.id, { explanation: e.target.value })
                              }
                              placeholder="Explanation"
                              className="w-full px-3.5 py-2 text-xs bg-ivory/45 dark:bg-charcoal border border-navy/20 dark:border-ivory/20 rounded-md text-navy dark:text-ivory"
                            />
                            <input
                              type="text"
                              value={item.suggestedAction}
                              onChange={(e) =>
                                handleUpdateField(item.id, {
                                  suggestedAction: e.target.value,
                                })
                              }
                              placeholder="Suggested next action"
                              className="w-full px-3.5 py-2 text-xs bg-ivory/45 dark:bg-charcoal border border-navy/20 dark:border-ivory/20 rounded-md text-navy dark:text-ivory"
                            />
                            <div className="flex flex-wrap items-center gap-3">
                              <select
                                value={item.dimension}
                                onChange={(e) =>
                                  handleUpdateField(item.id, {
                                    dimension: e.target.value as ScopeDimensionKey,
                                  })
                                }
                                className="px-2.5 py-1.5 text-xs bg-ivory/45 dark:bg-charcoal border border-navy/20 dark:border-ivory/20 rounded-md"
                              >
                                {DIMENSIONS.map((d) => (
                                  <option key={d} value={d}>
                                    {d}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={item.priority}
                                onChange={(e) =>
                                  handleUpdateField(item.id, {
                                    priority: e.target.value as PriorityLevel,
                                  })
                                }
                                className="px-2.5 py-1.5 text-xs bg-ivory/45 dark:bg-charcoal border border-navy/20 dark:border-ivory/20 rounded-md"
                              >
                                <option value="High">High priority</option>
                                <option value="Medium">Medium priority</option>
                                <option value="Low">Low priority</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="px-4 py-1.5 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy rounded-md cursor-pointer"
                              >
                                Done
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                            <div className="space-y-2.5 flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span
                                  className={`px-2 py-0.5 rounded-[4px] font-medium ${priorityTone(
                                    item.priority
                                  )}`}
                                >
                                  {item.priority}
                                </span>
                                <span className="font-medium text-navy/75 dark:text-ivory/75">
                                  {item.dimension}
                                </span>
                                {showConfidenceIndicators && (
                                  <>
                                    <span aria-hidden="true" className="text-muted-grey">
                                      ·
                                    </span>
                                    <span className="text-muted-grey dark:text-ivory/50">
                                      {item.confidence}
                                    </span>
                                  </>
                                )}
                              </div>

                              <p className="text-[15.5px] font-medium text-navy dark:text-ivory leading-snug">
                                {item.description}
                              </p>

                              {item.evidence && (
                                <div className="rounded-md bg-ivory/80 dark:bg-charcoal/80 border border-navy/8 dark:border-ivory/8 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs font-mono text-navy/80 dark:text-ivory/80">
                                    “{item.evidence}”
                                  </span>
                                  {onInspectInCompare && (
                                    <button
                                      type="button"
                                      onClick={onInspectInCompare}
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy dark:text-lime-accent hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                                    >
                                      <span>Inspect</span>
                                      <ArrowUpRight className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              )}

                              {item.explanation && (
                                <p className="text-[13px] leading-relaxed text-navy/70 dark:text-ivory/70">
                                  {item.explanation}
                                </p>
                              )}

                              <p className="text-xs text-navy/85 dark:text-ivory/85 pt-0.5">
                                <span className="font-medium text-muted-grey dark:text-ivory/50">
                                  Next action:{' '}
                                </span>
                                {item.suggestedAction}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <label className="sr-only" htmlFor={`reclass-${item.id}`}>
                                Reclassify requirement
                              </label>
                              <select
                                id={`reclass-${item.id}`}
                                value={item.classification}
                                onChange={(e) =>
                                  handleReclassify(
                                    item.id,
                                    e.target.value as RequirementCategory
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs font-medium bg-ivory/70 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory cursor-pointer hover:border-navy/30 transition-colors"
                              >
                                <option value="confirmed">Confirmed</option>
                                <option value="unclear">Unclear</option>
                                <option value="missing">Missing</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => setEditingId(item.id)}
                                aria-label="Edit requirement"
                                title="Edit requirement"
                                className="p-2 border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal hover:bg-ivory dark:hover:bg-charcoal-elevated rounded-md cursor-pointer transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(item.id)}
                                aria-label="Delete requirement"
                                title="Delete requirement"
                                className="p-2 border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal text-[#B53D26] dark:text-coral hover:bg-coral/10 rounded-md cursor-pointer transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
