import { Target, Layers } from 'lucide-react';
import { CONCEPT_CARD } from '../data/conceptCard';

export function PracticeProblemStage({
  solutionRevealed,
  activeTraceStep,
  onSelectTraceStep,
}) {
  const { array, target, prompt, requirements } = CONCEPT_CARD.practiceProblem;
  const iterations = CONCEPT_CARD.referenceSolution.iterations;
  const currentStep =
    solutionRevealed && activeTraceStep !== null
      ? iterations[activeTraceStep]
      : null;

  return (
    <section
      className="problem-stage liquid-glass-strong"
      aria-label="Practice Problem"
    >
      <div className="problem-header">
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.73rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--apple-blue)',
              marginBottom: 4,
            }}
          >
            <Layers size={13} />
            <span>Practice Problem · Always Visible</span>
          </div>
          <h2
            style={{
              margin: 0,
              fontSize: '1.08rem',
              fontWeight: 650,
              letterSpacing: '-0.02em',
            }}
          >
            {prompt}
          </h2>
        </div>

        <div className="target-badge">
          <Target size={17} color="#007aff" />
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
            }}
          >
            Target Element
          </span>
          <span className="target-value">{target}</span>
        </div>
      </div>

      {/* Out-of-Bounds Glass Array Tiles */}
      <div className="array-dock" role="list" aria-label="Sorted Array">
        {array.map((value, idx) => {
          const isLow = currentStep && currentStep.low === idx;
          const isMid = currentStep && currentStep.mid === idx;
          const isHigh = currentStep && currentStep.high === idx;
          const isOutOfRange =
            currentStep && (idx < currentStep.low || idx > currentStep.high);
          const isFound =
            currentStep &&
            isMid &&
            currentStep.arrayMid === target &&
            idx === 5;

          const tileClass = [
            'array-tile',
            isFound ? 'is-found' : isMid ? 'is-mid' : '',
            isOutOfRange ? 'is-discarded' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div key={idx} className={tileClass} role="listitem">
              {(isLow || isMid || isHigh) && (
                <div className="pointer-badges">
                  {isLow && <span className="pointer-chip low">low</span>}
                  {isMid && <span className="pointer-chip mid">mid</span>}
                  {isHigh && <span className="pointer-chip high">high</span>}
                </div>
              )}
              <span className="array-val">{value}</span>
              <span className="array-idx">idx {idx}</span>
            </div>
          );
        })}
      </div>

      {/* Post-solution interactive visual step inspector */}
      {solutionRevealed && (
        <div
          style={{
            marginTop: 10,
            padding: '10px 12px',
            borderRadius: 16,
            background: 'rgba(255,255,255,0.62)',
            border: '1px solid rgba(255,255,255,0.88)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span
            style={{
              fontSize: '0.77rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
            }}
          >
            Visual Trace Replay:{' '}
            {currentStep ? (
              <span style={{ color: 'var(--text-primary)' }}>
                Iteration {currentStep.iteration} — {currentStep.decision}
              </span>
            ) : (
              'Select an iteration'
            )}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            {iterations.map((iter, i) => (
              <button
                key={iter.iteration}
                type="button"
                className={`glass-button ${activeTraceStep === i ? 'glass-button-primary' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                onClick={() => onSelectTraceStep(i)}
              >
                Iter {iter.iteration}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="requirements-pills" aria-label="Response checklist">
        {requirements.map((req, index) => (
          <span key={index} className="req-chip">
            <span className="req-num">{index + 1}</span>
            <span>{req}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
