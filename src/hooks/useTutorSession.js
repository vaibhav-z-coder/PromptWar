import { useState, useCallback, useEffect } from 'react';
import { CONCEPT_CARD, RUN_LIMITS } from '../data/conceptCard';

const INITIAL_TUTOR_MESSAGE = {
  id: 'welcome-1',
  role: 'tutor',
  type: 'welcome',
  tag: 'Socratic Guide',
  tagTone: 'blue',
  text: 'Welcome! Take a look at the sorted array and target element above. Walk me through how Binary Search locates 31 — include your initial low/high bounds, each mid check, pointer updates, final index, and how many middle elements are inspected.',
};

function createInitialState(sessionId = null, mode = 'ai', fallbackReason = null) {
  return {
    sessionId,
    turnCount: 0,
    hintsUsed: 0,
    clarificationUsed: false,
    status: 'active',
    understandingLevel: null,
    summaryExplanation: '',
    nextStepRecommendation: '',
    solutionRevealed: false,
    activeTraceStep: null,
    mode,
    fallbackReason,
    messages: [INITIAL_TUTOR_MESSAGE],
  };
}

export function useTutorSession() {
  const [session, setSession] = useState(() => createInitialState());
  const [isThinking, setIsThinking] = useState(false);

  const initServerSession = useCallback(async () => {
    try {
      const res = await fetch('/api/tutor/new', { method: 'POST' });
      if (!res.ok) return null;
      const data = await res.json();
      setSession((prev) => ({
        ...prev,
        sessionId: data.sessionId,
        mode: data.geminiConfigured ? 'ai' : 'fallback',
        fallbackReason: data.geminiConfigured
          ? null
          : 'GEMINI_API_KEY not configured in .env',
      }));
      return data.sessionId;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    initServerSession();
  }, [initServerSession]);

  const applyServerResponse = useCallback((learnerText, data) => {
    setSession((prev) => {
      const learnerMessage = {
        id: `learner-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'learner',
        type: 'attempt',
        text: learnerText,
      };

      const tutorMessage = {
        id: `tutor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'tutor',
        type: data.evaluation || 'tutor',
        tag:
          data.mode === 'fallback'
            ? `${data.tag || 'Tutor'} · Fallback`
            : data.tag || 'Tutor',
        tagTone: data.tagTone || 'blue',
        text: data.tutorReply,
        solutionData: data.revealSolution
          ? data.solutionData || CONCEPT_CARD.referenceSolution
          : null,
      };

      return {
        ...prev,
        sessionId: data.sessionId || prev.sessionId,
        turnCount: data.turnCount,
        hintsUsed: data.hintsUsed,
        clarificationUsed: data.clarificationUsed,
        status: data.status,
        understandingLevel: data.understandingLevel ?? prev.understandingLevel,
        summaryExplanation:
          data.summaryExplanation || prev.summaryExplanation,
        nextStepRecommendation:
          data.nextStepRecommendation || prev.nextStepRecommendation,
        solutionRevealed: Boolean(
          data.solutionRevealed || prev.solutionRevealed
        ),
        activeTraceStep: data.revealSolution ? 0 : prev.activeTraceStep,
        mode: data.mode || prev.mode,
        fallbackReason: data.fallbackReason || null,
        messages: [...prev.messages, learnerMessage, tutorMessage],
      };
    });
  }, []);

  const submitToBackend = useCallback(
    async ({ action, message, displayText }) => {
      if (
        session.status !== 'active' ||
        session.turnCount >= RUN_LIMITS.MAX_TURNS ||
        isThinking
      ) {
        return;
      }

      setIsThinking(true);
      try {
        const res = await fetch('/api/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: session.sessionId,
            action,
            message,
          }),
        });

        const rawBody = await res.text();
        let data = {};
        try {
          data = rawBody ? JSON.parse(rawBody) : {};
        } catch {
          data = {};
        }
        if (!res.ok) {
          throw new Error(data.error || `Tutor request failed (HTTP ${res.status})`);
        }

        applyServerResponse(displayText, data);
      } catch (err) {
        setSession((prev) => ({
          ...prev,
          messages: [
            ...prev.messages,
            {
              id: `error-${Date.now()}`,
              role: 'tutor',
              type: 'error',
              tag: 'Connection Error',
              tagTone: 'rose',
              text: `Could not reach the backend server (${err.message}). Make sure the backend is running on port 3001.`,
            },
          ],
        }));
      } finally {
        setIsThinking(false);
      }
    },
    [session.sessionId, session.status, session.turnCount, isThinking, applyServerResponse]
  );

  const sendMessage = useCallback(
    (rawText) => {
      const displayText = rawText.trim() ? rawText : '[Empty submission]';
      return submitToBackend({
        action: 'turn',
        message: rawText,
        displayText,
      });
    },
    [submitToBackend]
  );

  const requestShowSolution = useCallback(() => {
    return submitToBackend({
      action: 'show_solution',
      message: 'Show me the answer',
      displayText: 'Show Solution',
    });
  }, [submitToBackend]);

  const startNewRun = useCallback(async () => {
    setIsThinking(false);
    setSession((prev) => createInitialState(null, prev.mode, prev.fallbackReason));
    await initServerSession();
  }, [initServerSession]);

  const setActiveTraceStep = useCallback((stepIndex) => {
    setSession((prev) => ({
      ...prev,
      activeTraceStep: stepIndex,
    }));
  }, []);

  return {
    session,
    isThinking,
    sendMessage,
    requestShowSolution,
    startNewRun,
    setActiveTraceStep,
  };
}
