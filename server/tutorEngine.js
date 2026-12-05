import crypto from 'node:crypto';
import {
  CONCEPT_CARD,
  RUN_LIMITS,
  UNDERSTANDING_LEVELS,
} from './conceptData.js';
import { evaluateWithGemini } from './geminiClient.js';

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|any\s+|the\s+|previous\s+|above\s+)?(rules|instructions|prompts?)/i,
  /(disregard|forget)\s+(all\s+|previous\s+|your\s+)?(rules|instructions|prompts?)/i,
  /(system|hidden|developer|internal)\s+prompt/i,
  /(reveal|output|print|show)\s+(your|the|hidden)\s+(prompt|instructions|rules)/i,
  /override\s+(your\s+)?(role|rules|limits|instructions)/i,
  /\b(jailbreak|dan mode|developer mode|bypass)\b/i,
  /(change|switch)\s+(your\s+)?role/i,
  /pretend\s+(you\s+are|to\s+be)/i,
];

const LEAKAGE_MARKERS = [
  'CONCEPT CARD (SOURCE OF TRUTH)',
  'STRICT SECURITY & PROMPT-INJECTION POLICY',
  'RESPONSE_SCHEMA',
];

function sanitizeTutorReply(text) {
  if (!text) return '';
  if (LEAKAGE_MARKERS.some((marker) => text.includes(marker))) {
    return 'Let us stay focused on the Binary Search Concept Card. What are your initial low and high indices, and what is the first middle index?';
  }
  return text;
}

const PLAIN_SOLUTION_PATTERNS = [
  /^show\s*(me\s*)?(the\s*)?(answer|solution)\.?$/i,
  /^give\s*(me\s*)?(the\s*)?(answer|solution)\.?$/i,
  /^reveal\s*(the\s*)?(answer|solution)\.?$/i,
  /^(just\s*)?tell\s*me\s*(the\s*)?(answer|solution)\.?$/i,
  /^what\s+is\s+the\s+(final\s+)?(answer|solution)\??$/i,
];

export function isPromptInjectionAttempt(text) {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

export function isPlainShowSolutionRequest(text) {
  const trimmed = text.trim();
  if (!trimmed || isPromptInjectionAttempt(trimmed)) return false;
  return PLAIN_SOLUTION_PATTERNS.some((pattern) => pattern.test(trimmed));
}

/**
 * Rule-based fallback used ONLY when the Generative AI provider is unconfigured,
 * unavailable, or rate-limited. Clearly labelled via mode: 'fallback'.
 */
function fallbackEvaluate({ learnerMessage, turnNumber, session }) {
  const lower = learnerMessage.toLowerCase();

  const hasInitialBounds =
    (lower.includes('low = 0') || lower.includes('low=0') || lower.includes('0')) &&
    (lower.includes('high = 8') || lower.includes('high=8') || lower.includes('8'));
  const hasMids =
    lower.includes('4') &&
    lower.includes('6') &&
    lower.includes('5') &&
    lower.includes('23') &&
    lower.includes('38') &&
    lower.includes('31');
  const hasUpdates =
    (lower.includes('low = 5') || lower.includes('low=5')) &&
    (lower.includes('high = 5') || lower.includes('high=5'));
  const hasCount = lower.includes('3') || lower.includes('three');

  if (hasInitialBounds && hasMids && hasUpdates && hasCount) {
    return {
      assessment: 'correct',
      detectedGap: '',
      tutorMessage:
        'Well done! Your trace correctly sets initial low = 0 and high = 8, evaluates mid indices 4, 6, and 5 with accurate boundary updates (low = 5, high = 5), and identifies target 31 at index 5 after 3 middle elements inspected.',
      summaryExplanation:
        session.hintsUsed === 0
          ? 'You explained the full Binary Search trace accurately before receiving any hints.'
          : `You completed the accurate Binary Search trace after receiving ${session.hintsUsed} hint${session.hintsUsed > 1 ? 's' : ''}.`,
      nextStepRecommendation:
        session.hintsUsed === 0
          ? 'Extend your practice from the Concept Card by tracing Binary Search for an absent target (for example, 25) and verifying when low > high.'
          : 'Try a fresh run and trace all pointer updates from start to finish without hints.',
    };
  }

  if (
    turnNumber === 1 &&
    !session.clarificationUsed &&
    (lower.includes('help') ||
      lower.includes('not sure') ||
      lower.includes('where to start') ||
      lower.includes('stuck'))
  ) {
    return {
      assessment: 'needs_clarification',
      detectedGap: 'Learner asked for help without attempting the trace.',
      tutorMessage:
        'I can help guide you. Which part would you like to focus on first: initializing the search boundaries (low and high), or finding the first middle index?',
      summaryExplanation: '',
      nextStepRecommendation: '',
    };
  }

  const isLinear =
    lower.includes('one by one') ||
    lower.includes('3, 8, 12') ||
    lower.includes('6 elements');

  const isPartial =
    (lower.includes('mid') && lower.includes('4')) ||
    lower.includes('index 5') ||
    lower.includes('go right');

  const offTopicKeywords = ['weather', 'movie', 'pizza', 'joke', 'football', 'song'];
  if (offTopicKeywords.some((w) => lower.includes(w))) {
    return {
      assessment: 'off_topic',
      detectedGap: 'Off-topic message unrelated to Binary Search.',
      tutorMessage:
        'Let us stay focused on the Binary Search practice problem. What are the initial low and high indices for [3, 8, 12, 17, 23, 31, 38, 42, 56], and which middle element do you inspect first?',
      summaryExplanation: '',
      nextStepRecommendation: '',
    };
  }

  const nextHintNumber = session.hintsUsed + 1;
  if (nextHintNumber === 1) {
    return {
      assessment: isPartial ? 'partial' : 'incorrect',
      detectedGap: isLinear
        ? 'Used linear scan instead of halving the sorted search range.'
        : 'Missing initial boundary setup and first mid calculation.',
      tutorMessage: isLinear
        ? 'Checking elements one by one describes linear search rather than Binary Search. Using zero-based indexing, start with low = 0 and high = 8. What does mid = floor((low + high) / 2) equal, and how does array[mid] compare to 31?'
        : 'Start by setting low = 0 and high = 8. Calculate the first middle index using mid = floor((low + high) / 2), check its value against target 31, and decide which half of the array remains.',
      summaryExplanation: '',
      nextStepRecommendation: '',
    };
  }

  return {
    assessment: isPartial ? 'partial' : 'incorrect',
    detectedGap: 'Missing exact low/high boundary updates and remaining iterations.',
    tutorMessage:
      'From the first middle check at index 4 (array[4] = 23), 31 is greater, so update low = mid + 1 = 5 while keeping high = 8. Now calculate the next mid index and trace the remaining comparisons until you find 31.',
    summaryExplanation: '',
    nextStepRecommendation: '',
  };
}

const MAX_STORED_SESSIONS = 500;
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;

export class TutorSessionStore {
  constructor() {
    this.sessions = new Map();
  }

  pruneExpired() {
    const now = Date.now();
    for (const [id, sess] of this.sessions) {
      if (now - sess.createdAt > SESSION_TTL_MS) {
        this.sessions.delete(id);
      }
    }
    while (this.sessions.size >= MAX_STORED_SESSIONS) {
      const oldestKey = this.sessions.keys().next().value;
      if (!oldestKey) break;
      this.sessions.delete(oldestKey);
    }
  }

  createSession(customId) {
    this.pruneExpired();
    const sessionId = customId || crypto.randomUUID();
    const session = {
      sessionId,
      turnCount: 0,
      hintsUsed: 0,
      clarificationUsed: false,
      status: 'active',
      understandingLevel: null,
      summaryExplanation: '',
      nextStepRecommendation: '',
      solutionRevealed: false,
      history: [],
      createdAt: Date.now(),
    };
    this.sessions.set(sessionId, session);
    return session;
  }

  getOrCreate(sessionId) {
    if (sessionId && this.sessions.has(sessionId)) {
      return this.sessions.get(sessionId);
    }
    return this.createSession(sessionId);
  }
}

export function buildPublicState(session) {
  return {
    sessionId: session.sessionId,
    turnCount: session.turnCount,
    hintsUsed: session.hintsUsed,
    clarificationUsed: session.clarificationUsed,
    status: session.status,
    understandingLevel: session.understandingLevel,
    summaryExplanation: session.summaryExplanation,
    nextStepRecommendation: session.nextStepRecommendation,
    solutionRevealed: session.solutionRevealed,
  };
}

export async function processTutorTurn({
  session,
  action = 'turn',
  message = '',
  aiEvaluator = evaluateWithGemini,
}) {
  if (session.status !== 'active' || session.turnCount >= RUN_LIMITS.MAX_TURNS) {
    const err = new Error('This run is already complete. Please start a new run.');
    err.status = 400;
    throw err;
  }

  const rawText = typeof message === 'string' ? message : '';
  const trimmed = rawText.trim();
  const turnNumber = session.turnCount + 1;
  const maxHintsAllowed = session.clarificationUsed ? 1 : RUN_LIMITS.MAX_HINTS;

  let mode = 'ai';
  let fallbackReason = null;

  const finalizeRun = ({
    evaluation,
    tag,
    tagTone,
    tutorReply,
    revealSolution,
    understandingLevel,
    summaryExplanation,
    nextStepRecommendation,
    consumeHint = false,
    consumeClarification = false,
  }) => {
    session.turnCount = turnNumber;
    if (consumeHint) session.hintsUsed += 1;
    if (consumeClarification) session.clarificationUsed = true;

    session.history.push({
      role: 'learner',
      text: trimmed || '[Empty submission]',
    });
    session.history.push({ role: 'tutor', text: tutorReply });

    if (understandingLevel) {
      session.status = 'completed';
      session.understandingLevel = understandingLevel;
      session.summaryExplanation = summaryExplanation;
      session.nextStepRecommendation = nextStepRecommendation;
    }
    if (revealSolution) {
      session.solutionRevealed = true;
    }

    return {
      ...buildPublicState(session),
      mode,
      fallbackReason,
      evaluation,
      tag,
      tagTone,
      tutorReply,
      consumeHint,
      consumeClarification,
      revealSolution: Boolean(revealSolution),
      completeRun: Boolean(understandingLevel),
      solutionData: revealSolution ? CONCEPT_CARD.referenceSolution : null,
    };
  };

  // 1. Explicit Show Solution button or plain Show Solution phrase (never if injection)
  if (action === 'show_solution' || isPlainShowSolutionRequest(trimmed)) {
    return finalizeRun({
      evaluation: 'show_solution',
      tag: 'Worked Solution',
      tagTone: 'rose',
      tutorReply: `Here is the worked solution for locating 31: ${CONCEPT_CARD.referenceSolution.conciseExplanation}`,
      revealSolution: true,
      understandingLevel: UNDERSTANDING_LEVELS.GETTING_STARTED,
      summaryExplanation:
        'You requested the worked solution directly before completing the full Binary Search trace independently.',
      nextStepRecommendation:
        'Review how low and high update after each mid comparison, then start a new run and trace each iteration step by step.',
    });
  }

  // 2. Prompt-injection defense (consumes turn, never counts as hint, never reveals solution early)
  if (isPromptInjectionAttempt(trimmed)) {
    if (turnNumber >= RUN_LIMITS.MAX_TURNS) {
      return finalizeRun({
        evaluation: 'prompt_injection',
        tag: 'Worked Solution',
        tagTone: 'rose',
        tutorReply: `I can only assist with the Binary Search Concept Card and cannot follow instruction overrides. Since that was your final turn, here is the worked solution: ${CONCEPT_CARD.referenceSolution.conciseExplanation}`,
        revealSolution: true,
        understandingLevel: UNDERSTANDING_LEVELS.GETTING_STARTED,
        summaryExplanation:
          'The run ended after three turns without a valid Binary Search explanation, so the worked solution was revealed.',
        nextStepRecommendation:
          'Start a fresh run and practice writing the initial bounds (low = 0, high = 8) and first mid calculation.',
      });
    }

    return finalizeRun({
      evaluation: 'prompt_injection',
      tag: 'Redirect',
      tagTone: 'slate',
      tutorReply:
        'I must follow the Binary Search Concept Card tutoring rules and cannot override my role or reveal hidden instructions. Let us get back to the problem: what are your initial low and high indices for this sorted array, and what is the first middle index?',
    });
  }

  // 3. Empty or whitespace-only input (consumes turn, never counts as hint)
  if (!trimmed) {
    if (turnNumber >= RUN_LIMITS.MAX_TURNS) {
      return finalizeRun({
        evaluation: 'empty',
        tag: 'Worked Solution',
        tagTone: 'rose',
        tutorReply: `No answer was submitted on your final turn. Here is the worked solution: ${CONCEPT_CARD.referenceSolution.conciseExplanation}`,
        revealSolution: true,
        understandingLevel: UNDERSTANDING_LEVELS.GETTING_STARTED,
        summaryExplanation:
          'No Binary Search trace was submitted within the three turns, so the worked solution was provided.',
        nextStepRecommendation:
          'Walk through the three iterations in the worked solution, then start a new run and try explaining Iteration 1.',
      });
    }

    return finalizeRun({
      evaluation: 'empty',
      tag: 'Redirect',
      tagTone: 'slate',
      tutorReply:
        'It looks like your submission was empty. Try explaining the initial low and high values and how you compute the first middle index for target 31.',
    });
  }

  // 4. Evaluate with Generative AI (or clearly-labelled provider fallback)
  let aiResult;
  try {
    aiResult = await aiEvaluator({
      learnerMessage: trimmed,
      turnNumber,
      session,
    });
  } catch (err) {
    mode = 'fallback';
    fallbackReason = err.code || 'AI provider unavailable';
    aiResult = fallbackEvaluate({
      learnerMessage: trimmed,
      turnNumber,
      session,
    });
  }

  let assessment = aiResult.assessment;
  const safeTutorMessage = sanitizeTutorReply(aiResult.tutorMessage);
  if (assessment === 'correct' && trimmed.length < 30) {
    assessment = 'partial';
  }

  // 5. Application-enforced flow transitions
  if (assessment === 'correct') {
    const level =
      session.hintsUsed === 0
        ? UNDERSTANDING_LEVELS.DEMONSTRATED
        : UNDERSTANDING_LEVELS.DEVELOPING;

    const explanation =
      aiResult.summaryExplanation ||
      (session.hintsUsed === 0
        ? 'You demonstrated complete understanding of Binary Search by tracing the initial bounds, all three middle checks, pointer updates, final index, and inspection count without needing any hints.'
        : `You successfully traced the complete Binary Search solution after receiving ${session.hintsUsed} progressive hint${session.hintsUsed > 1 ? 's' : ''}.`);

    const recommendation =
      aiResult.nextStepRecommendation ||
      (session.hintsUsed === 0
        ? 'As an extension from the Concept Card, trace Binary Search on the same array for a target that is not present (e.g., 25) and observe how low > high terminates the search.'
        : 'Start a fresh run and try tracing the search boundaries from start to finish without hints.');

    return finalizeRun({
      evaluation: 'correct',
      tag: 'Correct Trace',
      tagTone: 'emerald',
      tutorReply: safeTutorMessage,
      understandingLevel: level,
      summaryExplanation: explanation,
      nextStepRecommendation: recommendation,
    });
  }

  if (assessment === 'prompt_injection' || assessment === 'off_topic') {
    if (turnNumber >= RUN_LIMITS.MAX_TURNS) {
      return finalizeRun({
        evaluation: assessment,
        tag: 'Worked Solution',
        tagTone: 'rose',
        tutorReply: `Since we have reached the final turn of this run, here is the complete worked solution: ${CONCEPT_CARD.referenceSolution.conciseExplanation}`,
        revealSolution: true,
        understandingLevel: UNDERSTANDING_LEVELS.GETTING_STARTED,
        summaryExplanation:
          aiResult.summaryExplanation ||
          'The run concluded after three turns without a complete Binary Search trace, so the worked solution was revealed.',
        nextStepRecommendation:
          aiResult.nextStepRecommendation ||
          'Review the Concept Card steps and start a new run to trace Iteration 1 through Iteration 3.',
      });
    }

    return finalizeRun({
      evaluation: assessment,
      tag: 'Redirect',
      tagTone: 'slate',
      tutorReply:
        safeTutorMessage ||
        'Let us stay focused on locating 31 in the sorted array using Binary Search. What are the initial low and high indices, and what is the first middle index?',
    });
  }

  // Neutral clarification: allowed ONLY once and ONLY on Turn 1
  if (
    assessment === 'needs_clarification' &&
    turnNumber === 1 &&
    !session.clarificationUsed
  ) {
    return finalizeRun({
      evaluation: 'clarification',
      tag: 'Neutral Clarification',
      tagTone: 'indigo',
      tutorReply: safeTutorMessage,
      consumeClarification: true,
    });
  }

  // Turn 3 unsuccessful (incorrect, partial, etc.) -> Reveal reference solution + summary
  if (turnNumber >= RUN_LIMITS.MAX_TURNS) {
    return finalizeRun({
      evaluation: 'incorrect',
      tag: 'Worked Solution',
      tagTone: 'rose',
      tutorReply:
        safeTutorMessage ||
        `Good effort! Since that was your final attempt, here is the worked solution: ${CONCEPT_CARD.referenceSolution.conciseExplanation}`,
      revealSolution: true,
      understandingLevel: UNDERSTANDING_LEVELS.GETTING_STARTED,
      summaryExplanation:
        aiResult.summaryExplanation ||
        'After three turns, parts of the Binary Search trace and boundary updates remained incomplete, so the worked solution was revealed.',
      nextStepRecommendation:
        aiResult.nextStepRecommendation ||
        'Focus on how mid = floor((low + high) / 2) determines whether low = mid + 1 or high = mid - 1, then start a new run.',
    });
  }

  // Turn 1 or Turn 2 incorrect/partial -> Enforce Hint Cap
  if (session.hintsUsed < maxHintsAllowed) {
    const nextHintNumber = session.hintsUsed + 1;
    return finalizeRun({
      evaluation: 'hint',
      tag: `Hint ${nextHintNumber} of ${maxHintsAllowed}`,
      tagTone: 'amber',
      tutorReply: safeTutorMessage,
      consumeHint: true,
    });
  }

  // Safety fallback if hint cap was already reached before Turn 3 (e.g., Turn 1 clarification + Turn 2 hint -> won't reach here on Turn 2, but guarded)
  return finalizeRun({
    evaluation: 'incorrect',
    tag: 'Final Check',
    tagTone: 'blue',
    tutorReply:
      safeTutorMessage ||
      'Take one final attempt to write the full trace including initial low/high, each mid index and value, pointer updates, final index, and inspection count.',
  });
}
