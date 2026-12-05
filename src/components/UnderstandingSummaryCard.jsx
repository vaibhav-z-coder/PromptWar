import { Award, ArrowRight, RotateCcw } from 'lucide-react';
import { UNDERSTANDING_LEVELS } from '../data/conceptCard';

function getLevelMeta(level) {
  switch (level) {
    case UNDERSTANDING_LEVELS.DEMONSTRATED:
      return {
        tagClass: 'tag-emerald',
        accent: '#059669',
        bg: 'rgba(16, 185, 129, 0.12)',
      };
    case UNDERSTANDING_LEVELS.DEVELOPING:
      return {
        tagClass: 'tag-amber',
        accent: '#d97706',
        bg: 'rgba(245, 158, 11, 0.12)',
      };
    default:
      return {
        tagClass: 'tag-indigo',
        accent: '#4f46e5',
        bg: 'rgba(99, 102, 241, 0.12)',
      };
  }
}

export function UnderstandingSummaryCard({
  understandingLevel,
  summaryExplanation,
  nextStepRecommendation,
  onStartNewRun,
}) {
  const meta = getLevelMeta(understandingLevel);

  return (
    <div className="summary-card" role="region" aria-label="Understanding Summary">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              display: 'grid',
              placeItems: 'center',
              background: meta.bg,
              color: meta.accent,
            }}
          >
            <Award size={19} />
          </div>
          <div>
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-muted)',
              }}
            >
              Understanding Summary
            </div>
            <div style={{ fontSize: '1.02rem', fontWeight: 700 }}>
              {understandingLevel}
            </div>
          </div>
        </div>

        <span className={`message-tag ${meta.tagClass}`}>Run Complete</span>
      </div>

      <p
        style={{
          margin: '0 0 12px',
          fontSize: '0.88rem',
          lineHeight: 1.55,
          color: 'var(--text-secondary)',
        }}
      >
        {summaryExplanation}
      </p>

      <div
        style={{
          padding: '12px 14px',
          borderRadius: 16,
          background: 'rgba(255, 255, 255, 0.75)',
          border: '1px solid rgba(15, 23, 42, 0.07)',
          marginBottom: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.74rem',
            fontWeight: 700,
            color: 'var(--apple-blue)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: 4,
          }}
        >
          <ArrowRight size={13} />
          <span>Personalised Next Step</span>
        </div>
        <div
          style={{
            fontSize: '0.85rem',
            lineHeight: 1.5,
            color: 'var(--text-primary)',
          }}
        >
          {nextStepRecommendation}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          className="glass-button glass-button-primary"
          style={{ padding: '9px 18px' }}
          onClick={onStartNewRun}
        >
          <RotateCcw size={15} />
          <span>Start New Run</span>
        </button>
      </div>
    </div>
  );
}
