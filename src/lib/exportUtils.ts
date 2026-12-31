import { jsPDF } from 'jspdf';
import type {
  BriefRecord,
  ClarificationQuestion,
  RequirementItem,
  WorkspaceSettings,
} from '../types/brief.ts';

const VAGUE_TERM_REGEX =
  /\b(modern|simple|clean|user-friendly|professional|fast|seamless|scalable|as soon as possible|asap|quickly|urgently|soon|in a few days|immediately|right away|at the earliest)\b/i;

export interface ClassifiedExportLists {
  confirmed: RequirementItem[];
  unclear: RequirementItem[];
  missing: RequirementItem[];
  isAudienceInferred: boolean;
}

function isVagueConfirmedItem(item: RequirementItem): boolean {
  if (item.classification !== 'confirmed') return false;
  const evidenceMatches = item.evidence ? VAGUE_TERM_REGEX.test(item.evidence) : false;
  const descMatches = VAGUE_TERM_REGEX.test(item.description);
  // Keep genuinely vague timeline/quality statements in Unclear when exporting.
  return (
    (item.dimension === 'Timeline' && (evidenceMatches || descMatches)) ||
    (evidenceMatches && descMatches)
  );
}

/**
 * Single source of truth for Confirmed, Unclear, and Missing lists + counts
 * across both the Export Studio document preview and the downloaded PDF.
 * Ensures displayed counts always match the exact rendered lists 1-for-1.
 */
export function getClassifiedExportLists(record: BriefRecord): ClassifiedExportLists {
  const confirmed: RequirementItem[] = [];
  const unclear: RequirementItem[] = [];
  const missing: RequirementItem[] = [];

  for (const item of record.requirements) {
    if (item.classification === 'missing') {
      missing.push(item);
    } else if (item.classification === 'unclear') {
      unclear.push(item);
    } else if (isVagueConfirmedItem(item)) {
      unclear.push({
        ...item,
        classification: 'unclear',
        explanation:
          item.explanation ||
          'Contains a vague or subjective term that needs concrete client clarification before scoping.',
      });
    } else {
      confirmed.push(item);
    }
  }

  // Determine whether target audience is explicitly confirmed or an assumption/inference.
  const audienceValue = (record.composedBrief.targetAudience || '').trim();
  const hasExplicitAudience = confirmed.some(
    (item) => item.dimension === 'Audience' && item.confidence === 'Explicit'
  );
  const isAudienceInferred =
    Boolean(audienceValue) &&
    audienceValue.toLowerCase() !== 'to be confirmed' &&
    !hasExplicitAudience;

  return { confirmed, unclear, missing, isAudienceInferred };
}

function formatListBlock(items: string[], fallback = 'To Be Confirmed'): string {
  if (!items.length) return `• ${fallback}`;
  return items.map((item) => `• ${item}`).join('\n');
}

function formatInterpretationLine(text: string): string {
  const trimmed = text.trim();
  if (!trimmed || trimmed.toLowerCase() === 'to be confirmed') {
    return 'To Be Confirmed';
  }
  if (VAGUE_TERM_REGEX.test(trimmed) && !/assumption|to be confirmed|requires validation|clarification/i.test(trimmed)) {
    return `${trimmed} [Requires clarification / validation]`;
  }
  return trimmed;
}

export function formatBriefAsText(record: BriefRecord): string {
  const brief = record.composedBrief;
  const classified = getClassifiedExportLists(record);

  const lines: string[] = [
    brief.projectTitle.toUpperCase(),
    `Project Type: ${brief.projectType || 'To Be Confirmed'}`,
    `Prepared By: ${brief.preparedBy || 'To Be Confirmed'}`,
    `Client: ${brief.clientLabel || 'To Be Confirmed'}`,
    `Scope Classification: ${classified.confirmed.length} Confirmed · ${classified.unclear.length} Unclear · ${classified.missing.length} Missing`,
    `Updated: ${new Date(record.updatedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })}`,
    '',
    '────────────────────────────────────────────────────',
  ];

  let sectionIndex = 1;
  for (const section of brief.sections) {
    if (!section.included) continue;
    const heading = `${String(sectionIndex).padStart(2, '0')}. ${section.label}`;
    sectionIndex += 1;
    lines.push('', heading);

    switch (section.id) {
      case 'overview':
        lines.push(brief.overview || 'To Be Confirmed');
        break;
      case 'background':
        lines.push(brief.background || 'To Be Confirmed');
        break;
      case 'targetAudience': {
        const val = brief.targetAudience?.trim() || 'To Be Confirmed';
        lines.push(
          classified.isAudienceInferred
            ? `[Assumption — requires client validation] ${val}`
            : val
        );
        break;
      }
      case 'objectives':
        lines.push(formatListBlock(brief.objectives.map(formatInterpretationLine)));
        break;
      case 'confirmedRequirements':
        lines.push(
          formatListBlock(
            classified.confirmed.map((r) =>
              r.evidence ? `${r.description} (Evidence: "${r.evidence}")` : r.description
            )
          )
        );
        lines.push('', `${String(sectionIndex).padStart(2, '0')}. Unclear Requirements (Requiring Clarification)`);
        sectionIndex += 1;
        if (!classified.unclear.length) {
          lines.push('• None recorded');
        } else {
          for (const item of classified.unclear) {
            lines.push(
              `• ${item.description}\n  Original wording: ${
                item.evidence ? `"${item.evidence}"` : 'Not quoted directly'
              }\n  Reason: ${item.explanation || 'Requires further definition from client.'}`
            );
          }
        }
        break;
      case 'functionalRequirements':
        lines.push(formatListBlock(brief.functionalRequirements.map(formatInterpretationLine)));
        break;
      case 'nonFunctionalRequirements':
        lines.push(
          formatListBlock(brief.nonFunctionalRequirements.map(formatInterpretationLine))
        );
        break;
      case 'deliverables':
        lines.push(formatListBlock(brief.deliverables));
        break;
      case 'timeline':
        lines.push(formatListBlock(brief.timeline.map(formatInterpretationLine)));
        break;
      case 'constraints':
        lines.push(formatListBlock(brief.constraints));
        break;
      case 'assumptions': {
        const allAssumptions = [
          ...(classified.isAudienceInferred
            ? [`Target audience (inferred, requires validation): ${brief.targetAudience}`]
            : []),
          ...brief.assumptions,
        ];
        lines.push(formatListBlock(allAssumptions, 'None noted yet'));
        break;
      }
      case 'missingInformation':
        lines.push(
          formatListBlock(
            classified.missing.map((m) => m.description),
            'None identified'
          )
        );
        break;
      case 'openQuestions':
        lines.push(
          formatListBlock(
            record.questions.map((q) => `[${q.priority}] ${q.question}`),
            'To Be Confirmed'
          )
        );
        break;
    }
  }

  return lines.join('\n');
}

export function formatQuestionsAsText(
  projectTitle: string,
  questions: ClarificationQuestion[]
): string {
  const groups: Array<'Critical' | 'Important' | 'Optional'> = [
    'Critical',
    'Important',
    'Optional',
  ];
  const lines: string[] = [`Clarification Questions — ${projectTitle}`, ''];

  let counter = 1;
  for (const priority of groups) {
    const groupItems = questions.filter((q) => q.priority === priority);
    if (!groupItems.length) continue;
    lines.push(`${priority.toUpperCase()}`);
    for (const item of groupItems) {
      lines.push(`${counter}. ${item.question}`);
      counter += 1;
    }
    lines.push('');
  }

  if (counter === 1) {
    lines.push('No clarification questions listed.');
  }

  return lines.join('\n').trim();
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }
}

export function downloadBriefAsPdf(record: BriefRecord, settings: WorkspaceSettings): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const classified = getClassifiedExportLists(record);
  const brief = record.composedBrief;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 14;
  let y = 14;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage();
      y = 14;
    }
  };

  const addWrapped = (
    text: string,
    fontSize: number,
    color: [number, number, number],
    indent = 0,
    style: 'normal' | 'bold' | 'italic' = 'normal',
    lineSpacing = 0.4
  ) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, contentWidth - indent) as string[];
    const step = fontSize * lineSpacing;
    for (const line of lines) {
      ensureSpace(step + 1);
      doc.text(line, marginX + indent, y);
      y += step;
    }
  };

  const drawSectionHeading = (num: number, title: string, countTag?: string) => {
    ensureSpace(14);
    y += 1.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(16, 24, 40);
    doc.text(`${String(num).padStart(2, '0')}  ${title}`, marginX, y);
    if (countTag) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      doc.setTextColor(110, 115, 126);
      doc.text(countTag, pageWidth - marginX, y, { align: 'right' });
    }
    y += 1.5;
    doc.setDrawColor(222, 220, 212);
    doc.setLineWidth(0.25);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 4;
  };

  // Compact Editorial Masthead
  doc.setFillColor(16, 24, 40);
  doc.rect(marginX, y - 3.5, 14, 1.3, 'F');
  doc.setFillColor(199, 243, 107);
  doc.rect(marginX + 14, y - 3.5, 7, 1.3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 108, 122);
  doc.text('BRIEFREADY  ·  PROJECT BRIEF', marginX, y);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Generated ${new Date(record.updatedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })}`,
    pageWidth - marginX,
    y,
    { align: 'right' }
  );
  y += 6.5;

  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(16, 24, 40);
  const titleLines = doc.splitTextToSize(brief.projectTitle, contentWidth) as string[];
  for (const line of titleLines) {
    doc.text(line, marginX, y);
    y += 6.8;
  }
  y += 1;

  // Compact Metadata Strip (zero fabricated defaults)
  doc.setDrawColor(218, 215, 206);
  doc.setLineWidth(0.25);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 4.2;

  const metaCols = [
    { label: 'PROJECT TYPE', value: brief.projectType || 'To Be Confirmed' },
    { label: 'CLIENT', value: brief.clientLabel || 'To Be Confirmed' },
    { label: 'PREPARED BY', value: brief.preparedBy || settings.preparedBy },
    {
      label: 'DEADLINE',
      value: brief.timeline.some((t) => /\d{4}|\d{1,2}\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(t))
        ? 'See Timeline'
        : 'To Be Confirmed',
    },
  ];
  const colW = contentWidth / 4;
  metaCols.forEach((col, i) => {
    const cx = marginX + i * colW;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(125, 130, 140);
    doc.text(col.label, cx, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(16, 24, 40);
    const val = doc.splitTextToSize(col.value, colW - 3) as string[];
    doc.text(val[0] || 'To Be Confirmed', cx, y + 3.6);
  });
  y += 6;
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 4.5;

  // Scope Classification Summary Box — guaranteed 1:1 with rendered lists
  doc.setFillColor(246, 244, 239);
  doc.rect(marginX, y, contentWidth, 10.5, 'F');
  doc.setDrawColor(218, 215, 206);
  doc.rect(marginX, y, contentWidth, 10.5, 'S');
  const summaryCols = [
    { label: 'CONFIRMED REQUIREMENTS', count: classified.confirmed.length },
    { label: 'UNCLEAR (NEEDS CLARIFICATION)', count: classified.unclear.length },
    { label: 'MISSING INFORMATION', count: classified.missing.length },
  ];
  const sW = contentWidth / 3;
  summaryCols.forEach((sc, idx) => {
    const sx = marginX + idx * sW + 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.4);
    doc.setTextColor(105, 110, 122);
    doc.text(sc.label, sx, y + 4);
    doc.setFont('times', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(16, 24, 40);
    doc.text(`${sc.count} ${sc.count === 1 ? 'item' : 'items'}`, sx, y + 8.5);
  });
  y += 14;

  const writeBulletList = (items: string[], emptyLabel = 'To Be Confirmed') => {
    if (!items.length) {
      addWrapped(emptyLabel, 8.2, [120, 125, 136], 0, 'italic', 0.39);
      y += 2;
      return;
    }
    for (const item of items) {
      ensureSpace(4.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(16, 24, 40);
      doc.text('–', marginX + 0.5, y);
      addWrapped(item, 8.2, [35, 42, 56], 4, 'normal', 0.39);
      y += 0.6;
    }
    y += 1.6;
  };

  let num = 1;
  const includedIds = new Set(brief.sections.filter((s) => s.included).map((s) => s.id));

  // Overview & Background (compact)
  if (includedIds.has('overview')) {
    drawSectionHeading(num++, 'Project Overview');
    addWrapped(brief.overview?.trim() || 'To Be Confirmed', 8.2, [35, 42, 56], 0, 'normal', 0.4);
    y += 2.2;
  }

  if (includedIds.has('background')) {
    drawSectionHeading(num++, 'Background');
    const bgVal = brief.background?.trim() || 'To Be Confirmed';
    addWrapped(
      bgVal,
      8.2,
      bgVal === 'To Be Confirmed' ? [120, 125, 136] : [35, 42, 56],
      0,
      bgVal === 'To Be Confirmed' ? 'italic' : 'normal',
      0.4
    );
    y += 2.2;
  }

  if (includedIds.has('targetAudience')) {
    drawSectionHeading(
      num++,
      'Target Audience',
      classified.isAudienceInferred ? 'Assumption · Requires Validation' : undefined
    );
    const audVal = brief.targetAudience?.trim() || 'To Be Confirmed';
    if (classified.isAudienceInferred) {
      addWrapped(
        `${audVal}  — Inferred interpretation requiring client validation (not stated as a confirmed fact).`,
        8.1,
        [100, 74, 40],
        0,
        'italic',
        0.4
      );
    } else {
      addWrapped(
        audVal,
        8.2,
        audVal === 'To Be Confirmed' ? [120, 125, 136] : [35, 42, 56],
        0,
        audVal === 'To Be Confirmed' ? 'italic' : 'normal',
        0.4
      );
    }
    y += 2.2;
  }

  if (includedIds.has('objectives')) {
    drawSectionHeading(num++, 'Objectives');
    writeBulletList(brief.objectives.map(formatInterpretationLine));
  }

  // Confirmed Requirements — guaranteed count match
  if (includedIds.has('confirmedRequirements')) {
    drawSectionHeading(
      num++,
      'Confirmed Requirements',
      `${classified.confirmed.length} ${classified.confirmed.length === 1 ? 'item' : 'items'}`
    );
    writeBulletList(
      classified.confirmed.map((r) =>
        r.evidence ? `${r.description} ("${r.evidence}")` : r.description
      )
    );
  }

  // Dedicated Section: Unclear Requirements with Original Wording & Reason for Clarification
  drawSectionHeading(
    num++,
    'Unclear Requirements (Requiring Clarification)',
    `${classified.unclear.length} ${classified.unclear.length === 1 ? 'item' : 'items'}`
  );
  if (!classified.unclear.length) {
    addWrapped('No unclear requirements identified.', 8.2, [120, 125, 136], 0, 'italic', 0.39);
    y += 2;
  } else {
    for (const item of classified.unclear) {
      const reasonText = item.explanation?.trim() || 'Requires concrete definition from the client.';
      const wordingText = item.evidence?.trim()
        ? `Original wording: "${item.evidence.trim()}"`
        : 'Original wording: Not directly quoted';
      ensureSpace(11);
      doc.setFillColor(249, 247, 253);
      doc.setDrawColor(214, 208, 238);
      doc.setLineWidth(0.2);

      // Measure height so row never clips
      doc.setFontSize(8.1);
      const descLines = doc.splitTextToSize(item.description, contentWidth - 6) as string[];
      doc.setFontSize(7.3);
      const wordLines = doc.splitTextToSize(wordingText, contentWidth - 6) as string[];
      const reasonLines = doc.splitTextToSize(`Reason: ${reasonText}`, contentWidth - 6) as string[];
      const boxH =
        3.2 +
        descLines.length * 3.2 +
        wordLines.length * 2.9 +
        reasonLines.length * 2.9 +
        1.6;

      ensureSpace(boxH + 1.5);
      doc.rect(marginX, y - 2.3, contentWidth, boxH, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.1);
      doc.setTextColor(16, 24, 40);
      for (const line of descLines) {
        doc.text(line, marginX + 3, y);
        y += 3.2;
      }

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.3);
      doc.setTextColor(88, 72, 148);
      for (const line of wordLines) {
        doc.text(line, marginX + 3, y);
        y += 2.9;
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.3);
      doc.setTextColor(58, 64, 78);
      for (const line of reasonLines) {
        doc.text(line, marginX + 3, y);
        y += 2.9;
      }

      y += 2.8;
    }
    y += 1;
  }

  // Missing Information — guaranteed count match
  if (includedIds.has('missingInformation')) {
    drawSectionHeading(
      num++,
      'Missing Information',
      `${classified.missing.length} ${classified.missing.length === 1 ? 'item' : 'items'}`
    );
    writeBulletList(
      classified.missing.map((m) => m.description),
      'None identified'
    );
  }

  // Functional & Non-Functional (interpreted items explicitly tagged when containing vague terms)
  if (includedIds.has('functionalRequirements')) {
    drawSectionHeading(num++, 'Functional Requirements');
    writeBulletList(brief.functionalRequirements.map(formatInterpretationLine));
  }

  if (includedIds.has('nonFunctionalRequirements')) {
    drawSectionHeading(num++, 'Non-Functional Requirements');
    writeBulletList(brief.nonFunctionalRequirements.map(formatInterpretationLine));
  }

  if (includedIds.has('deliverables')) {
    drawSectionHeading(num++, 'Deliverables');
    writeBulletList(brief.deliverables);
  }

  if (includedIds.has('timeline')) {
    drawSectionHeading(num++, 'Timeline');
    writeBulletList(brief.timeline.map(formatInterpretationLine));
  }

  if (includedIds.has('constraints')) {
    drawSectionHeading(num++, 'Constraints');
    writeBulletList(brief.constraints);
  }

  // Assumptions Requiring Validation (explicitly includes inferred audience if applicable)
  if (includedIds.has('assumptions') || classified.isAudienceInferred) {
    const assumptionsList = [
      ...(classified.isAudienceInferred
        ? [
            `Target audience (inferred AI interpretation — requires client validation): ${brief.targetAudience}`,
          ]
        : []),
      ...brief.assumptions,
    ];
    drawSectionHeading(
      num++,
      'Assumptions Requiring Validation (Not Confirmed Facts)',
      `${assumptionsList.length} ${assumptionsList.length === 1 ? 'item' : 'items'}`
    );
    writeBulletList(
      assumptionsList,
      'No assumptions recorded. All unconfirmed items remain marked To Be Confirmed.'
    );
  }

  if (includedIds.has('openQuestions')) {
    drawSectionHeading(
      num++,
      'Open Clarification Questions',
      `${record.questions.length} ${record.questions.length === 1 ? 'item' : 'items'}`
    );
    writeBulletList(
      record.questions.map((q) => `[${q.priority}] ${q.question}`),
      'To Be Confirmed'
    );
  }

  // Footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(224, 222, 214);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageHeight - 10.5, pageWidth - marginX, pageHeight - 10.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(135, 140, 150);
    doc.text(
      settings.documentFooter || 'Prepared with BRIEFREADY — The Clarity Studio',
      marginX,
      pageHeight - 6.8
    );
    doc.text(`Page ${p} of ${pageCount}`, pageWidth - marginX, pageHeight - 6.8, {
      align: 'right',
    });
  }

  const slug = brief.projectTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);

  doc.save(`${slug || 'project-brief'}.pdf`);
}
