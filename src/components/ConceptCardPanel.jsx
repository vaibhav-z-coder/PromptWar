import { BookOpen, CheckCircle2, Compass } from 'lucide-react';
import { CONCEPT_CARD } from '../data/conceptCard';

export function ConceptCardPanel() {
  return (
    <aside className="inspector-column" aria-label="Binary Search Concept Card">
      <section className="glass-panel liquid-glass">
        <div className="panel-header">
          <div className="panel-title-group">
            <div className="panel-icon">
              <BookOpen size={16} />
            </div>
            <div>
              <h2 className="panel-title">{CONCEPT_CARD.title}</h2>
              <p className="panel-kicker">{CONCEPT_CARD.subtitle}</p>
            </div>
          </div>
          <span className="message-tag tag-blue">Source of Truth</span>
        </div>

        <p
          style={{
            margin: '0 0 10px',
            fontSize: '0.83rem',
            lineHeight: 1.54,
            color: 'var(--text-secondary)',
          }}
        >
          {CONCEPT_CARD.learningObjective}
        </p>

        <div className="concept-section-title">How Does It Work?</div>
        <div>
          {CONCEPT_CARD.steps.map((item) => (
            <div key={item.step} className="step-box">
              <div>
                <strong>{item.step}.</strong> {item.text}
              </div>
              {item.code && (
                <div style={{ marginTop: 5 }}>
                  <code className="code-inline">{item.code}</code>
                </div>
              )}
              {item.branches && (
                <ul className="concept-list" style={{ marginTop: 6 }}>
                  {item.branches.map((branch, idx) => (
                    <li key={idx}>{branch}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <div className="concept-section-title">Important Points</div>
        <ul className="concept-list">
          {CONCEPT_CARD.importantPoints.map((pt, idx) => (
            <li key={idx}>{pt}</li>
          ))}
        </ul>
      </section>

      <section className="glass-panel liquid-glass-subtle">
        <div className="panel-header" style={{ marginBottom: 8 }}>
          <div className="panel-title-group">
            <div
              className="panel-icon"
              style={{
                background: 'rgba(16, 185, 129, 0.12)',
                color: '#059669',
                borderColor: 'rgba(16, 185, 129, 0.22)',
              }}
            >
              <Compass size={16} />
            </div>
            <div>
              <h3 className="panel-title">Evaluation Checkpoints</h3>
              <p className="panel-kicker">What a complete answer demonstrates</p>
            </div>
          </div>
        </div>
        <ul
          style={{
            margin: 0,
            padding: 0,
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 7,
          }}
        >
          {CONCEPT_CARD.evaluationCheckpoints.map((cp, idx) => (
            <li
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 7,
                fontSize: '0.8rem',
                lineHeight: 1.44,
                color: 'var(--text-secondary)',
              }}
            >
              <CheckCircle2
                size={14}
                style={{
                  flexShrink: 0,
                  marginTop: 2,
                  color: 'var(--apple-blue)',
                }}
              />
              <span>{cp}</span>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
