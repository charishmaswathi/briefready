export type RequirementCategory = 'confirmed' | 'unclear' | 'missing';
export type PriorityLevel = 'High' | 'Medium' | 'Low';
export type QuestionPriority = 'Critical' | 'Important' | 'Optional';
export type ScopeDimensionKey =
  | 'Objective'
  | 'Audience'
  | 'Features'
  | 'Deliverables'
  | 'Timeline'
  | 'Technical'
  | 'Constraints'
  | 'Responsibilities';

export interface RequirementItem {
  id: string;
  description: string;
  classification: RequirementCategory;
  evidence: string;
  explanation: string;
  priority: PriorityLevel;
  confidence: 'Explicit' | 'Inferred' | 'Unstated';
  suggestedAction: string;
  dimension: ScopeDimensionKey;
}

export interface AmbiguityFlag {
  id: string;
  phrase: string;
  reason: string;
  suggestedClarification: string;
}

export interface ClarificationQuestion {
  id: string;
  question: string;
  priority: QuestionPriority;
  rationale: string;
  relatedPhrase: string;
}

export interface BriefAnalysis {
  projectTitle: string;
  projectType: string;
  projectOverview: string;
  background: string;
  targetAudience: string;
  objectives: string[];
  confirmedRequirements: RequirementItem[];
  unclearRequirements: RequirementItem[];
  missingInformation: RequirementItem[];
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  deliverables: string[];
  constraints: string[];
  timeline: string[];
  technicalRequirements: string[];
  responsibilities: string[];
  assumptions: string[];
  ambiguityFlags: AmbiguityFlag[];
  clarificationQuestions: ClarificationQuestion[];
  scopeSummary: string;
}

export interface BriefSectionConfig {
  id:
    | 'overview'
    | 'background'
    | 'objectives'
    | 'targetAudience'
    | 'confirmedRequirements'
    | 'functionalRequirements'
    | 'nonFunctionalRequirements'
    | 'deliverables'
    | 'timeline'
    | 'constraints'
    | 'assumptions'
    | 'missingInformation'
    | 'openQuestions';
  label: string;
  included: boolean;
}

export interface ComposedBrief {
  projectTitle: string;
  projectType: string;
  overview: string;
  background: string;
  objectives: string[];
  targetAudience: string;
  confirmedRequirements: string[];
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  deliverables: string[];
  timeline: string[];
  constraints: string[];
  assumptions: string[];
  missingInformation: string[];
  openQuestions: string[];
  sections: BriefSectionConfig[];
  preparedBy: string;
  clientLabel: string;
}

export interface BriefRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  /** Strictly preserved verbatim client input — never mutated during brief editing. */
  originalRequest: string;
  /** Latest structured requirement intelligence (supports user reclassification). */
  requirements: RequirementItem[];
  ambiguityFlags: AmbiguityFlag[];
  questions: ClarificationQuestion[];
  scopeSummary: string;
  /** Editable composed document, clearly separated from originalRequest. */
  composedBrief: ComposedBrief;
  /** Snapshot of the initial AI output so users can inspect or restore baseline values. */
  baselineAnalysis: BriefAnalysis;
  isSample?: boolean;
}

export interface WorkspaceSettings {
  theme: 'light' | 'dark';
  preparedBy: string;
  documentFooter: string;
  showConfidenceIndicators: boolean;
}

export const DEFAULT_SECTION_ORDER: BriefSectionConfig[] = [
  { id: 'overview', label: 'Project Overview', included: true },
  { id: 'background', label: 'Background', included: true },
  { id: 'objectives', label: 'Objectives', included: true },
  { id: 'targetAudience', label: 'Target Audience', included: true },
  { id: 'confirmedRequirements', label: 'Confirmed Requirements', included: true },
  { id: 'functionalRequirements', label: 'Functional Requirements', included: true },
  { id: 'nonFunctionalRequirements', label: 'Non-Functional Requirements', included: true },
  { id: 'deliverables', label: 'Deliverables', included: true },
  { id: 'timeline', label: 'Timeline', included: true },
  { id: 'constraints', label: 'Constraints', included: true },
  { id: 'assumptions', label: 'Assumptions Requiring Validation', included: true },
  { id: 'missingInformation', label: 'Missing Information', included: true },
  { id: 'openQuestions', label: 'Open Questions', included: true },
];
