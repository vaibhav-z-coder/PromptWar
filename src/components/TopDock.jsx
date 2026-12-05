import {
  BookOpen,
  Eye,
  RotateCcw,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { RUN_LIMITS } from '../data/conceptCard';

export function TopDock({
  turnCount,
  hintsUsed,
  clarificationUsed,
  status,
  mode,
  fallbackReason,
  isThinking,
  showConceptCard,
  onToggleConceptCard,
  onShowSolution,
  onStartNewRun,
}) {
  const maxHintsAllowed = clarificationUsed ? 1 : RUN_LIMITS.MAX_HINTS;

  return (
    <header className="top-dock liquid-glass-strong">
      <div className="brand-cluster">
        <div className="brand-orb" aria-hidden="true">
          <Sparkles size={19} strokeWidth={2.2} />
        </div>
        <div>
          <h1 className="brand-title">
            Lumina
            <span
              className="message-tag tag-blue"
              style={{ fontSize: '0.67rem', padding: '2px 8px' }}
            >
              Teach, Don&apos;t Tell
            </span>
            <span
              className={`message-tag ${mode === 'ai' ? 'tag-emerald' : 'tag-amber'}`}
              style={{ fontSize: '0.66rem', padding: '2px 8px' }}
              title={
                mode === 'ai'
                  ? 'Powered by Gemini AI backend'
                  : `Provider fallback active: ${fallbackReason || 'Add GEMINI_API_KEY in .env'}`
              }
            >
              {mode === 'ai' ? 'Live Gemini AI' : 'Provider Fallback'}
            </span>
          </h1>
          <p className="brand-subtitle">
            Interactive Binary Search Companion · Socratic 3-Turn Flow
          </p>
        </div>
      </div>

      <div className="telemetry-strip" aria-label="Run progress limits">
        <div className="telemetry-pill glass-pill">
          <span
            className="telemetry-dot"
            style={{
              background:
                turnCount >= RUN_LIMITS.MAX_TURNS ? '#f43f5e' : '#007aff',
            }}
          />
          <span>
            Turn {turnCount} / {RUN_LIMITS.MAX_TURNS}
          </span>
        </div>

        <div className="telemetry-pill glass-pill">
          <span
            className="telemetry-dot"
            style={{
              background: hintsUsed >= maxHintsAllowed ? '#f59e0b' : '#10b981',
            }}
          />
          <span>
            Hints {hintsUsed} / {maxHintsAllowed}
          </span>
        </div>

        <div className="telemetry-pill glass-pill">
          <span
            className="telemetry-dot"
            style={{
              background: clarificationUsed ? '#6366f1' : '#94a3b8',
            }}
          />
          <span>
            Clarification {clarificationUsed ? 1 : 0} / {RUN_LIMITS.MAX_CLARIFICATIONS}
          </span>
        </div>
      </div>

      <div className="action-strip">
        <button
          type="button"
          className="glass-button"
          style={{ padding: '8px 13px' }}
          onClick={onToggleConceptCard}
          aria-pressed={showConceptCard}
        >
          {showConceptCard ? (
            <PanelLeftClose size={15} />
          ) : (
            <PanelLeftOpen size={15} />
          )}
          <span>{showConceptCard ? 'Hide Card' : 'Concept Card'}</span>
        </button>

        <button
          type="button"
          className="glass-button"
          style={{ padding: '8px 13px' }}
          onClick={onShowSolution}
          disabled={status !== 'active' || isThinking}
          title="Triggers the worked solution immediately and ends this run"
        >
          <Eye size={15} />
          <span>Show Solution</span>
        </button>

        <button
          type="button"
          className={`glass-button ${status === 'completed' ? 'glass-button-primary' : ''}`}
          style={{ padding: '8px 14px' }}
          onClick={onStartNewRun}
        >
          <RotateCcw size={15} />
          <span>Start New Run</span>
        </button>
      </div>
    </header>
  );
}
