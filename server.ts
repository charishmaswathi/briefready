import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  MAX_REQUEST_LENGTH,
  MIN_REQUEST_LENGTH,
  enforceVagueDeadlineRules,
  normalizeAnalysisPayload,
} from './src/lib/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ANALYSIS_SYSTEM_INSTRUCTION = `You are a senior product strategist and requirements analyst working inside BRIEFREADY — The Clarity Studio.
Your job is to examine raw, unstructured, ambiguous client requests (emails, chat messages, project notes) and extract an honest, structured requirement intelligence report without inventing facts.

Strict integrity rules:
1. NEVER invent, assume, or hallucinate requirements, audiences, budgets, deadlines, tech stacks, or deliverables that are not in the client's text.
2. When a detail (such as projectType, background, targetAudience, timeline, constraints, deliverables) is not stated in the request, set string values to "To Be Confirmed" and leave unsupported arrays empty (or list the gap in missingInformation).
3. Separate every requirement cleanly into:
   - confirmedRequirements: Explicitly stated details directly supported by an exact verbatim phrase quoted from the original request in "evidence".
   - unclearRequirements: Details mentioned by the client that are ambiguous, subjective, or insufficiently defined. Quote the exact vague phrase in "evidence" and explain why it needs clarification.
   - missingInformation: Crucial scoping information absent from the request (for example: budget, launch deadline, user roles, technical integrations, content ownership, acceptance criteria, success metrics). Set "evidence" to "" and confidence to "Unstated".
4. Identify vague or subjective expressions in ambiguityFlags (such as "modern", "user-friendly", "simple", "fast", "professional", "clean", "ASAP", "soon", "affordable", "best-in-class", "scalable", "seamless") only when they actually appear verbatim in the request. Quote the exact phrase verbatim in "phrase".
5. Write concise, specific, non-repetitive clarificationQuestions ordered by business risk:
   - Critical: Decisions that block scope, architecture, or delivery.
   - Important: Decisions that strongly affect UX, timeline, or cost.
   - Optional: Refinements useful after initial kickoff.
6. Every "evidence" string for confirmedRequirements, unclearRequirements, and every "phrase" in ambiguityFlags MUST be an exact case-matching substring copied verbatim from the client request so the UI can highlight it in place.
7. DEADLINE & TIMELINE DETECTION (MANDATORY FOR ALL PROJECT REQUESTS):
   Whenever the client uses vague time or urgency expressions such as "ASAP", "as soon as possible", "quickly", "urgently", "soon", "in a few days", "right away", "immediately", or "at the earliest":
   - Preserve the exact verbatim phrase from the client request as "evidence".
   - Classify that phrase under unclearRequirements (dimension: "Timeline") — NEVER under confirmedRequirements.
   - Flag the exact phrase in ambiguityFlags.
   - Explicitly add an entry to missingInformation stating that the exact project delivery deadline is not specified (dimension: "Timeline", evidence: "", confidence: "Unstated", priority: "High").
   - Include this exact clarification question under clarificationQuestions with priority "Critical": "What is the exact expected project delivery date?"
   - NEVER invent a calendar date, week count, or estimated deadline in timeline, objectives, scopeSummary, or any requirement description.
8. Never include fake completion percentages, arbitrary numeric readiness scores, or fabricated client names in scopeSummary. Write a calm, transparent 2-3 sentence prose summary of what is clear vs. what still needs client confirmation.
9. Each requirement item must specify its "dimension" from: "Objective", "Audience", "Features", "Deliverables", "Timeline", "Technical", "Constraints", "Responsibilities".
10. Always respond strictly in valid JSON matching the requested schema.`;

const REQUIREMENT_ITEM_SCHEMA = {
  type: 'object',
  properties: {
    description: {
      type: 'string',
      description: 'Concise requirement or gap statement grounded in the request.',
    },
    evidence: {
      type: 'string',
      description: 'Exact verbatim substring copied from the client request, or empty string if missing.',
    },
    explanation: {
      type: 'string',
      description: 'Clear reasoning for why this is classified as confirmed, unclear, or missing.',
    },
    priority: {
      type: 'string',
      enum: ['High', 'Medium', 'Low'],
    },
    confidence: {
      type: 'string',
      enum: ['Explicit', 'Inferred', 'Unstated'],
    },
    suggestedAction: {
      type: 'string',
      description: 'One practical next step for the project team or client.',
    },
    dimension: {
      type: 'string',
      enum: [
        'Objective',
        'Audience',
        'Features',
        'Deliverables',
        'Timeline',
        'Technical',
        'Constraints',
        'Responsibilities',
      ],
    },
  },
  required: [
    'description',
    'evidence',
    'explanation',
    'priority',
    'confidence',
    'suggestedAction',
    'dimension',
  ],
};

const ANALYSIS_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    projectTitle: { type: 'string' },
    projectType: { type: 'string' },
    projectOverview: { type: 'string' },
    background: { type: 'string' },
    targetAudience: { type: 'string' },
    objectives: { type: 'array', items: { type: 'string' } },
    confirmedRequirements: { type: 'array', items: REQUIREMENT_ITEM_SCHEMA },
    unclearRequirements: { type: 'array', items: REQUIREMENT_ITEM_SCHEMA },
    missingInformation: { type: 'array', items: REQUIREMENT_ITEM_SCHEMA },
    functionalRequirements: { type: 'array', items: { type: 'string' } },
    nonFunctionalRequirements: { type: 'array', items: { type: 'string' } },
    deliverables: { type: 'array', items: { type: 'string' } },
    constraints: { type: 'array', items: { type: 'string' } },
    timeline: { type: 'array', items: { type: 'string' } },
    technicalRequirements: { type: 'array', items: { type: 'string' } },
    responsibilities: { type: 'array', items: { type: 'string' } },
    assumptions: { type: 'array', items: { type: 'string' } },
    ambiguityFlags: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          phrase: { type: 'string' },
          reason: { type: 'string' },
          suggestedClarification: { type: 'string' },
        },
        required: ['phrase', 'reason', 'suggestedClarification'],
      },
    },
    clarificationQuestions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          priority: { type: 'string', enum: ['Critical', 'Important', 'Optional'] },
          rationale: { type: 'string' },
          relatedPhrase: { type: 'string' },
        },
        required: ['question', 'priority', 'rationale', 'relatedPhrase'],
      },
    },
    scopeSummary: { type: 'string' },
  },
  required: [
    'projectTitle',
    'projectType',
    'projectOverview',
    'background',
    'targetAudience',
    'objectives',
    'confirmedRequirements',
    'unclearRequirements',
    'missingInformation',
    'functionalRequirements',
    'nonFunctionalRequirements',
    'deliverables',
    'constraints',
    'timeline',
    'technicalRequirements',
    'responsibilities',
    'assumptions',
    'ambiguityFlags',
    'clarificationQuestions',
    'scopeSummary',
  ],
};

function sanitizeClientText(input: string): string {
  // Strip control characters except newlines and tabs; preserve original wording verbatim.
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

function parseModelJson(rawText: string): unknown {
  const trimmed = rawText.trim();
  const unwrapped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(unwrapped);
}

async function callGeminiWithRetry(promptText: string, maxAttempts = 2) {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: ANALYSIS_SYSTEM_INSTRUCTION,
        input: `Analyse the following unstructured client request. Quote verbatim phrases from inside the request delimiters only.\n\n<CLIENT_REQUEST>\n${promptText}\n</CLIENT_REQUEST>`,
        generation_config: { thinking_level: 'medium' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_RESPONSE_SCHEMA,
        },
      });
      return interaction;
    } catch (error) {
      lastError = error;
      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? Number((error as { status?: unknown }).status)
          : 0;
      const retryable = status === 429 || status >= 500 || status === 0;
      if (!retryable || attempt === maxAttempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, attempt * 800));
    }
  }
  throw lastError;
}

const app = express();
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post('/api/analyse', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'The AI analysis service is not configured yet. Please check Settings > Secrets in your host environment.',
      });
      return;
    }

    const body = req.body as { requestText?: unknown };
    if (typeof body?.requestText !== 'string') {
      res.status(400).json({ error: 'Invalid request payload. Provide plain text to analyse.' });
      return;
    }

    const cleaned = sanitizeClientText(body.requestText);
    if (!cleaned || cleaned.length < MIN_REQUEST_LENGTH) {
      res.status(400).json({
        error: `Please provide at least ${MIN_REQUEST_LENGTH} characters describing the client request.`,
      });
      return;
    }
    if (cleaned.length > MAX_REQUEST_LENGTH) {
      res.status(400).json({
        error: `Request exceeds the ${MAX_REQUEST_LENGTH.toLocaleString()}-character limit.`,
      });
      return;
    }

    // Note: intentionally never log client message content.
    const interaction = await callGeminiWithRetry(cleaned);
    const rawOutput = interaction.output_text;

    if (!rawOutput || typeof rawOutput !== 'string') {
      res.status(502).json({
        error: 'The analysis engine returned an empty response. Please try running the analysis again.',
      });
      return;
    }

    let parsedJson: unknown;
    try {
      parsedJson = parseModelJson(rawOutput);
    } catch {
      res.status(502).json({
        error: 'The analysis response could not be parsed cleanly. Please try again.',
      });
      return;
    }

    try {
      const normalized = normalizeAnalysisPayload(parsedJson);
      const enforced = enforceVagueDeadlineRules(cleaned, normalized);
      res.json({ analysis: enforced });
    } catch (validationErr) {
      const message =
        validationErr instanceof Error
          ? validationErr.message
          : 'Incomplete analysis returned. Please try again.';
      res.status(502).json({ error: message });
    }
  } catch (error) {
    const status =
      typeof error === 'object' && error !== null && 'status' in error
        ? Number((error as { status?: unknown }).status)
        : 500;
    const messageText = error instanceof Error ? error.message : '';

    if (status === 401 || status === 403 || /PERMISSION_DENIED|API_KEY_INVALID/i.test(messageText)) {
      res.status(403).json({
        error: 'Unable to authenticate with the AI service. Please verify the API key in Settings > Secrets.',
      });
      return;
    }
    if (status === 429 || /RESOURCE_EXHAUSTED/i.test(messageText)) {
      res.status(429).json({
        error: 'Rate limit reached for the AI service. Please wait a moment and try again.',
      });
      return;
    }

    res.status(502).json({
      error: 'The analysis request could not be completed right now. Please try again in a moment.',
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req: Request, res: Response) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'API route not found.' });
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BRIEFREADY server listening on port ${PORT}`);
  });
}

startServer().catch(() => {
  console.error('Failed to start BRIEFREADY server.');
  process.exit(1);
});
