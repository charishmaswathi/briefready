import { z } from 'zod';
import type { BriefAnalysis, BriefRecord, ComposedBrief, RequirementItem } from '../types/brief.ts';
import { DEFAULT_SECTION_ORDER } from '../types/brief.ts';

export const MIN_REQUEST_LENGTH = 25;
export const MAX_REQUEST_LENGTH = 12000;

export const ScopeDimensionEnum = z.enum([
  'Objective',
  'Audience',
  'Features',
  'Deliverables',
  'Timeline',
  'Technical',
  'Constraints',
  'Responsibilities',
]);

const PriorityEnum = z.enum(['High', 'Medium', 'Low']);
const QuestionPriorityEnum = z.enum(['Critical', 'Important', 'Optional']);
const ConfidenceEnum = z.enum(['Explicit', 'Inferred', 'Unstated']);

const RawRequirementSchema = z.object({
  description: z.string().min(1),
  evidence: z.string().default(''),
  explanation: z.string().default(''),
  priority: PriorityEnum.catch('Medium'),
  confidence: ConfidenceEnum.catch('Inferred'),
  suggestedAction: z.string().default('Confirm with client before scoping.'),
  dimension: ScopeDimensionEnum.catch('Features'),
});

const RawAmbiguitySchema = z.object({
  phrase: z.string().min(1),
  reason: z.string().min(1),
  suggestedClarification: z.string().default('Ask for measurable criteria.'),
});

const RawQuestionSchema = z.object({
  question: z.string().min(1),
  priority: QuestionPriorityEnum.catch('Important'),
  rationale: z.string().default(''),
  relatedPhrase: z.string().default(''),
});

export const RawAnalysisSchema = z.object({
  projectTitle: z.string().default('Untitled Project Brief'),
  projectType: z.string().default('To Be Confirmed'),
  projectOverview: z.string().default('To Be Confirmed'),
  background: z.string().default('To Be Confirmed'),
  targetAudience: z.string().default('To Be Confirmed'),
  objectives: z.array(z.string()).default([]),
  confirmedRequirements: z.array(RawRequirementSchema).default([]),
  unclearRequirements: z.array(RawRequirementSchema).default([]),
  missingInformation: z.array(RawRequirementSchema).default([]),
  functionalRequirements: z.array(z.string()).default([]),
  nonFunctionalRequirements: z.array(z.string()).default([]),
  deliverables: z.array(z.string()).default([]),
  constraints: z.array(z.string()).default([]),
  timeline: z.array(z.string()).default([]),
  technicalRequirements: z.array(z.string()).default([]),
  responsibilities: z.array(z.string()).default([]),
  assumptions: z.array(z.string()).default([]),
  ambiguityFlags: z.array(RawAmbiguitySchema).default([]),
  clarificationQuestions: z.array(RawQuestionSchema).default([]),
  scopeSummary: z.string().default('Scope requires further review with the client.'),
});

function makeId(prefix: string, index: number): string {
  return `${prefix}-${index + 1}-${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeAnalysisPayload(raw: unknown): BriefAnalysis {
  const parsed = RawAnalysisSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error('The AI response did not match the expected project brief format.');
  }

  const data = parsed.data;
  const cleanStr = (val: string) => val.trim() || 'To Be Confirmed';
  const cleanArr = (arr: string[]) => arr.map((item) => item.trim()).filter(Boolean);

  const mapReq = (
    items: z.infer<typeof RawRequirementSchema>[],
    classification: 'confirmed' | 'unclear' | 'missing',
    prefix: string
  ): RequirementItem[] =>
    items.map((item, idx) => ({
      id: makeId(prefix, idx),
      description: item.description.trim(),
      classification,
      evidence: item.evidence.trim(),
      explanation: item.explanation.trim(),
      priority: item.priority,
      confidence:
        classification === 'confirmed'
          ? item.confidence === 'Unstated'
            ? 'Explicit'
            : item.confidence
          : classification === 'missing'
            ? 'Unstated'
            : item.confidence,
      suggestedAction: item.suggestedAction.trim() || 'Verify details with the client.',
      dimension: item.dimension,
    }));

  return {
    projectTitle: cleanStr(data.projectTitle),
    projectType: cleanStr(data.projectType),
    projectOverview: cleanStr(data.projectOverview),
    background: cleanStr(data.background),
    targetAudience: cleanStr(data.targetAudience),
    objectives: cleanArr(data.objectives),
    confirmedRequirements: mapReq(data.confirmedRequirements, 'confirmed', 'conf'),
    unclearRequirements: mapReq(data.unclearRequirements, 'unclear', 'uncl'),
    missingInformation: mapReq(data.missingInformation, 'missing', 'miss'),
    functionalRequirements: cleanArr(data.functionalRequirements),
    nonFunctionalRequirements: cleanArr(data.nonFunctionalRequirements),
    deliverables: cleanArr(data.deliverables),
    constraints: cleanArr(data.constraints),
    timeline: cleanArr(data.timeline),
    technicalRequirements: cleanArr(data.technicalRequirements),
    responsibilities: cleanArr(data.responsibilities),
    assumptions: cleanArr(data.assumptions),
    ambiguityFlags: data.ambiguityFlags.map((flag, idx) => ({
      id: makeId('amb', idx),
      phrase: flag.phrase.trim(),
      reason: flag.reason.trim(),
      suggestedClarification: flag.suggestedClarification.trim(),
    })),
    clarificationQuestions: data.clarificationQuestions.map((q, idx) => ({
      id: makeId('q', idx),
      question: q.question.trim(),
      priority: q.priority,
      rationale: q.rationale.trim(),
      relatedPhrase: q.relatedPhrase.trim(),
    })),
    scopeSummary: cleanStr(data.scopeSummary),
  };
}

export function buildComposedBrief(
  analysis: BriefAnalysis,
  preparedBy = 'Clarity Studio'
): ComposedBrief {
  const missingList = analysis.missingInformation.map((m) => m.description);
  const openQuestionList = analysis.clarificationQuestions.map((q) => q.question);

  return {
    projectTitle: analysis.projectTitle || 'Untitled Project Brief',
    projectType: analysis.projectType || 'To Be Confirmed',
    overview: analysis.projectOverview || 'To Be Confirmed',
    background: analysis.background || 'To Be Confirmed',
    objectives: analysis.objectives,
    targetAudience: analysis.targetAudience || 'To Be Confirmed',
    confirmedRequirements: analysis.confirmedRequirements.map((r) => r.description),
    functionalRequirements: analysis.functionalRequirements,
    nonFunctionalRequirements: analysis.nonFunctionalRequirements,
    deliverables: analysis.deliverables,
    timeline: analysis.timeline,
    constraints: analysis.constraints,
    assumptions: analysis.assumptions,
    missingInformation: missingList,
    openQuestions: openQuestionList,
    sections: DEFAULT_SECTION_ORDER.map((section) => ({ ...section })),
    preparedBy: preparedBy.trim() || 'Clarity Studio',
    clientLabel: 'To Be Confirmed',
  };
}

export function createBriefRecord(
  originalRequest: string,
  analysis: BriefAnalysis,
  preparedBy = 'Clarity Studio',
  isSample = false,
  clientLabel?: string
): BriefRecord {
  const now = new Date().toISOString();
  const requirements: RequirementItem[] = [
    ...analysis.confirmedRequirements,
    ...analysis.unclearRequirements,
    ...analysis.missingInformation,
  ];
  const composedBrief = buildComposedBrief(analysis, preparedBy);
  if (clientLabel && clientLabel.trim()) {
    composedBrief.clientLabel = clientLabel.trim();
  }

  return {
    id: `br-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
    updatedAt: now,
    originalRequest,
    requirements,
    ambiguityFlags: analysis.ambiguityFlags,
    questions: analysis.clarificationQuestions,
    scopeSummary: analysis.scopeSummary,
    composedBrief,
    baselineAnalysis: analysis,
    isSample,
  };
}

export function validateClientRequestInput(rawText: string): string | null {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return 'Paste a client email, chat thread, or project note before analysing.';
  }
  if (trimmed.length < MIN_REQUEST_LENGTH) {
    return `Please provide at least ${MIN_REQUEST_LENGTH} characters so there is enough context to analyse.`;
  }
  if (trimmed.length > MAX_REQUEST_LENGTH) {
    return `Requests are limited to ${MAX_REQUEST_LENGTH.toLocaleString()} characters. Please trim repetitive threads or analyse one section at a time.`;
  }
  return null;
}

const VAGUE_TIME_PATTERNS: RegExp[] = [
  /\bas soon as possible\b/i,
  /\basap\b/i,
  /\bin a few days\b/i,
  /\bat the earliest\b/i,
  /\bright away\b/i,
  /\burgently\b/i,
  /\bquickly\b/i,
  /\bsoon\b/i,
  /\bimmediately\b/i,
];

const EXACT_DEADLINE_QUESTION = 'What is the exact expected project delivery date?';

/**
 * Extracts exact verbatim vague timeline expressions from the client request
 * preserving original casing and avoiding nested duplicates (e.g. "as soon as possible" over "soon").
 */
export function findVagueTimePhrases(originalRequest: string): string[] {
  const matchedRanges: Array<{ start: number; end: number; phrase: string }> = [];

  for (const pattern of VAGUE_TIME_PATTERNS) {
    const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`;
    const regex = new RegExp(pattern.source, flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(originalRequest)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const overlaps = matchedRanges.some(
        (existing) => !(end <= existing.start || start >= existing.end)
      );
      if (!overlaps) {
        matchedRanges.push({ start, end, phrase: match[0] });
      }
    }
  }

  matchedRanges.sort((a, b) => a.start - b.start);

  const uniqueByLower = new Set<string>();
  const results: string[] = [];
  for (const item of matchedRanges) {
    const key = item.phrase.toLowerCase();
    if (!uniqueByLower.has(key)) {
      uniqueByLower.add(key);
      results.push(item.phrase);
    }
  }
  return results;
}

/**
 * Guarantees consistent deadline/timeline classification across all project requests:
 * - Preserves each vague time phrase verbatim as evidence
 * - Classifies it as UNCLEAR (never CONFIRMED)
 * - Logs the exact project deadline as MISSING
 * - Ensures the exact clarification question is included without inventing dates
 */
export function enforceVagueDeadlineRules(
  originalRequest: string,
  analysis: BriefAnalysis
): BriefAnalysis {
  const phrases = findVagueTimePhrases(originalRequest);
  if (phrases.length === 0) {
    return analysis;
  }

  const lowerPhrases = phrases.map((p) => p.toLowerCase());
  const containsVaguePhrase = (text: string): boolean => {
    const lower = text.toLowerCase();
    return lowerPhrases.some((p) => lower.includes(p));
  };

  // 1. Move any confirmed item containing a vague timeline phrase, or subjective quality terms ("modern", "simple", etc.), into unclearRequirements.
  const subjectiveTermPattern = /\b(modern|simple|clean|user-friendly|fast|professional|seamless|scalable|minimal|intuitive)\b/i;
  const remainingConfirmed: RequirementItem[] = [];
  const demotedToUnclear: RequirementItem[] = [];
  for (const item of analysis.confirmedRequirements) {
    const hasVagueTimeline =
      item.dimension === 'Timeline' &&
      (containsVaguePhrase(item.evidence) || containsVaguePhrase(item.description));
    const isSolelyVagueQuality =
      subjectiveTermPattern.test(item.evidence || '') &&
      item.description.trim().split(/\s+/).length <= 12 &&
      subjectiveTermPattern.test(item.description);

    if (hasVagueTimeline) {
      const matched =
        phrases.find(
          (p) =>
            item.evidence.toLowerCase().includes(p.toLowerCase()) ||
            item.description.toLowerCase().includes(p.toLowerCase())
        ) || phrases[0];
      demotedToUnclear.push({
        ...item,
        classification: 'unclear',
        evidence: item.evidence || matched,
        confidence: 'Inferred',
        priority: 'High',
        dimension: 'Timeline',
        explanation:
          item.explanation ||
          `The phrase "${matched}" signals urgency without defining an exact delivery date or milestone schedule.`,
        suggestedAction: EXACT_DEADLINE_QUESTION,
      });
    } else if (isSolelyVagueQuality) {
      demotedToUnclear.push({
        ...item,
        classification: 'unclear',
        confidence: 'Inferred',
        explanation:
          item.explanation ||
          'Subjective or vague qualifier requires measurable criteria and visual or functional examples from the client.',
        suggestedAction: 'Ask the client for concrete criteria or reference examples.',
      });
    } else {
      remainingConfirmed.push(item);
    }
  }

  const nextUnclear: RequirementItem[] = [...demotedToUnclear, ...analysis.unclearRequirements];

  // Ensure every matched vague phrase has an explicit UNCLEAR requirement with verbatim evidence.
  for (const phrase of phrases) {
    const alreadyCovered = nextUnclear.some(
      (item) =>
        item.dimension === 'Timeline' &&
        (item.evidence.toLowerCase().includes(phrase.toLowerCase()) ||
          item.description.toLowerCase().includes(phrase.toLowerCase()))
    );
    if (!alreadyCovered) {
      nextUnclear.unshift({
        id: `uncl-tl-${Math.random().toString(36).slice(2, 8)}`,
        description: `Timeline urgency stated as "${phrase}" without a concrete deadline.`,
        classification: 'unclear',
        evidence: phrase,
        explanation: `The phrase "${phrase}" communicates urgency but does not specify a calendar date, review window, or delivery milestone.`,
        priority: 'High',
        confidence: 'Explicit',
        suggestedAction: EXACT_DEADLINE_QUESTION,
        dimension: 'Timeline',
      });
    }
  }

  // 2. Ensure every matched vague phrase is flagged in ambiguityFlags.
  const nextAmbiguityFlags = [...analysis.ambiguityFlags];
  for (const phrase of phrases) {
    const alreadyFlagged = nextAmbiguityFlags.some(
      (flag) => flag.phrase.toLowerCase() === phrase.toLowerCase()
    );
    if (!alreadyFlagged) {
      nextAmbiguityFlags.unshift({
        id: `amb-tl-${Math.random().toString(36).slice(2, 8)}`,
        phrase,
        reason: 'Expresses urgency without defining an exact calendar deadline or delivery window.',
        suggestedClarification: EXACT_DEADLINE_QUESTION,
      });
    }
  }

  // 3. Ensure the exact project deadline is explicitly listed in missingInformation.
  const nextMissing = [...analysis.missingInformation];
  const hasMissingDeadline = nextMissing.some(
    (item) =>
      item.dimension === 'Timeline' &&
      /\b(deadline|delivery date|launch date|completion date|due date|exact date)\b/i.test(
        item.description
      )
  );
  if (!hasMissingDeadline) {
    nextMissing.unshift({
      id: `miss-tl-${Math.random().toString(36).slice(2, 8)}`,
      description: 'Exact project delivery deadline is not specified.',
      classification: 'missing',
      evidence: '',
      explanation: `Although the client wrote "${phrases[0]}", no concrete delivery date or milestone schedule was provided. Do not estimate or invent a date.`,
      priority: 'High',
      confidence: 'Unstated',
      suggestedAction: EXACT_DEADLINE_QUESTION,
      dimension: 'Timeline',
    });
  }

  // 4. Ensure the exact clarification question is present as Critical.
  const nextQuestions = [...analysis.clarificationQuestions];
  const existingQIndex = nextQuestions.findIndex(
    (q) => q.question.trim().toLowerCase() === EXACT_DEADLINE_QUESTION.toLowerCase()
  );
  if (existingQIndex === -1) {
    nextQuestions.unshift({
      id: `q-tl-${Math.random().toString(36).slice(2, 8)}`,
      question: EXACT_DEADLINE_QUESTION,
      priority: 'Critical',
      rationale: `Replaces vague timing ("${phrases.join('", "')}") with a firm delivery date before scoping.`,
      relatedPhrase: phrases[0],
    });
  } else {
    nextQuestions[existingQIndex] = {
      ...nextQuestions[existingQIndex],
      priority: 'Critical',
      relatedPhrase: nextQuestions[existingQIndex].relatedPhrase || phrases[0],
    };
  }

  return {
    ...analysis,
    confirmedRequirements: remainingConfirmed,
    unclearRequirements: nextUnclear,
    missingInformation: nextMissing,
    ambiguityFlags: nextAmbiguityFlags,
    clarificationQuestions: nextQuestions,
  };
}
