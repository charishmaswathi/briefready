import { useState } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';
import type { ClarificationQuestion, QuestionPriority } from '../types/brief.ts';
import { copyToClipboard, formatQuestionsAsText } from '../lib/exportUtils.ts';

interface QuestionBuilderProps {
  projectTitle: string;
  questions: ClarificationQuestion[];
  onUpdateQuestions: (next: ClarificationQuestion[]) => void;
}

const GROUPS: Array<{
  priority: QuestionPriority;
  label: string;
  description: string;
  headerBg: string;
  badgeStyle: string;
}> = [
  {
    priority: 'Critical',
    label: 'Critical',
    description: 'Decisions that block scope, architecture, or delivery.',
    headerBg: 'bg-coral/18 dark:bg-coral/12',
    badgeStyle: 'bg-coral/22 text-[#A5321C] dark:text-coral',
  },
  {
    priority: 'Important',
    label: 'Important',
    description: 'Answers that shape design, budget, or schedule.',
    headerBg: 'bg-lavender/45 dark:bg-lavender/12',
    badgeStyle: 'bg-lavender/70 text-[#493A91] dark:text-lavender',
  },
  {
    priority: 'Optional',
    label: 'Optional',
    description: 'Helpful refinements to confirm before or after kickoff.',
    headerBg: 'bg-ivory/80 dark:bg-charcoal/70',
    badgeStyle: 'bg-ivory-deep dark:bg-charcoal text-navy/70 dark:text-ivory/65',
  },
];

export function QuestionBuilder({
  projectTitle,
  questions,
  onUpdateQuestions,
}: QuestionBuilderProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newPriority, setNewPriority] = useState<QuestionPriority>('Critical');
  const [newRationale, setNewRationale] = useState('');

  const handleCopyOne = async (q: ClarificationQuestion) => {
    const ok = await copyToClipboard(q.question);
    if (ok) {
      setCopiedId(q.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const handleCopyAll = async () => {
    const text = formatQuestionsAsText(projectTitle, questions);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    const item: ClarificationQuestion = {
      id: `q-manual-${Date.now()}`,
      question: newQuestion.trim(),
      priority: newPriority,
      rationale: newRationale.trim() || 'Added during studio review.',
      relatedPhrase: '',
    };
    onUpdateQuestions([...questions, item]);
    setNewQuestion('');
    setNewRationale('');
  };

  const handleUpdate = (id: string, patch: Partial<ClarificationQuestion>) => {
    onUpdateQuestions(questions.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  };

  const handleDelete = (id: string) => {
    onUpdateQuestions(questions.filter((q) => q.id !== id));
  };

  return (
    <div className="space-y-6 animate-reveal">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-medium text-navy dark:text-ivory">
            Client Question Builder
          </h2>
          <p className="mt-1 text-sm text-navy/70 dark:text-ivory/70">
            Concise, prioritised follow-ups ready to paste into an email or discovery
            call agenda.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyAll}
          disabled={questions.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy hover:opacity-90 disabled:opacity-40 rounded-md whitespace-nowrap shrink-0 cursor-pointer shadow-sm self-start md:self-auto"
        >
          {copiedAll ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedAll ? 'All questions copied' : 'Copy all questions'}</span>
        </button>
      </div>

      {/* Add Question Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <label className="md:col-span-6 block text-xs">
          <span className="text-muted-grey dark:text-ivory/60 mb-1.5 block">
            Add clarification question
          </span>
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="e.g. What is the exact expected project delivery date?"
            className="w-full px-3.5 py-2.5 text-sm bg-ivory/45 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory focus:outline-none focus:border-navy/40 dark:focus:border-lime-accent"
          />
        </label>
        <label className="md:col-span-3 block text-xs">
          <span className="text-muted-grey dark:text-ivory/60 mb-1.5 block">Priority</span>
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as QuestionPriority)}
            className="w-full px-3 py-2.5 text-sm bg-ivory/45 dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md text-navy dark:text-ivory"
          >
            <option value="Critical">Critical</option>
            <option value="Important">Important</option>
            <option value="Optional">Optional</option>
          </select>
        </label>
        <button
          type="submit"
          className="md:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-navy/15 dark:border-ivory/15 bg-ivory/60 dark:bg-charcoal hover:bg-navy/5 dark:hover:bg-ivory/10 rounded-md cursor-pointer h-[42px] transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Question</span>
        </button>
      </form>

      {/* Priority Sections */}
      <div className="space-y-6">
        {GROUPS.map((group) => {
          const items = questions.filter((q) => q.priority === group.priority);
          return (
            <section
              key={group.priority}
              className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface overflow-hidden"
            >
              <div
                className={`px-6 py-4 border-b border-navy/10 dark:border-ivory/10 flex flex-wrap items-center justify-between gap-2 ${group.headerBg}`}
              >
                <div>
                  <h3 className="font-display text-xl font-medium text-navy dark:text-ivory">
                    {group.label}
                  </h3>
                  <p className="text-xs text-navy/70 dark:text-ivory/70 mt-0.5">
                    {group.description}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-md font-mono text-xs tabular-nums font-medium ${group.badgeStyle}`}
                >
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="p-6 text-xs text-muted-grey dark:text-ivory/50 text-center">
                  No {group.label.toLowerCase()} questions listed.
                </div>
              ) : (
                <div className="p-4 sm:p-5 space-y-3">
                  {items.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-lg border border-navy/10 dark:border-ivory/10 bg-ivory/35 dark:bg-charcoal/45 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors hover:border-navy/25 dark:hover:border-ivory/25"
                    >
                      <div className="flex-1 space-y-2 min-w-0">
                        <input
                          type="text"
                          value={item.question}
                          onChange={(e) =>
                            handleUpdate(item.id, { question: e.target.value })
                          }
                          aria-label="Edit clarification question"
                          className="w-full px-2.5 py-1.5 -mx-2.5 text-[15px] font-medium bg-transparent hover:bg-white/70 dark:hover:bg-charcoal focus:bg-white dark:focus:bg-charcoal border border-transparent focus:border-navy/20 dark:focus:border-lime-accent rounded-md text-navy dark:text-ivory focus:outline-none transition-colors"
                        />
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-grey dark:text-ivory/55">
                          {item.rationale && <span>{item.rationale}</span>}
                          {item.relatedPhrase && (
                            <span className="px-2 py-0.5 rounded-[4px] bg-white dark:bg-charcoal font-mono text-[11px] text-navy/75 dark:text-ivory/75 border border-navy/8 dark:border-ivory/8">
                              “{item.relatedPhrase}”
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <select
                          aria-label="Change question priority"
                          value={item.priority}
                          onChange={(e) =>
                            handleUpdate(item.id, {
                              priority: e.target.value as QuestionPriority,
                            })
                          }
                          className="px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-charcoal border border-navy/12 dark:border-ivory/12 rounded-md cursor-pointer"
                        >
                          <option value="Critical">Critical</option>
                          <option value="Important">Important</option>
                          <option value="Optional">Optional</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleCopyOne(item)}
                          title="Copy question"
                          aria-label="Copy individual question"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal hover:bg-ivory dark:hover:bg-charcoal-elevated rounded-md cursor-pointer transition-colors"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-navy dark:text-lime-accent" />
                              <span className="hidden sm:inline">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Copy</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          title="Delete question"
                          aria-label="Delete question"
                          className="p-1.5 border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal text-[#B53D26] dark:text-coral hover:bg-coral/10 rounded-md cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
