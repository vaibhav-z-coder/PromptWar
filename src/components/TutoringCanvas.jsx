import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Lock } from 'lucide-react';
import { QUICK_SAMPLE_PROMPTS, RUN_LIMITS } from '../data/conceptCard';
import { UnderstandingSummaryCard } from './UnderstandingSummaryCard';

function SolutionTable({ solutionData }) {
  if (!solutionData) return null;
  return (
    <div style={{ marginTop: 12 }}>
      <table className="trace-table">
        <thead>
          <tr>
            <th>Iter</th>
            <th>Low</th>
            <th>High</th>
            <th>Mid</th>
            <th>Array[Mid]</th>
            <th>Decision</th>
          </tr>
        </thead>
        <tbody>
          {solutionData.iterations.map((row) => (
            <tr key={row.iteration}>
              <td>{row.iteration}</td>
              <td>
                <code className="code-inline">{row.low}</code>
              </td>
              <td>
                <code className="code-inline">{row.high}</code>
              </td>
              <td>
                <code className="code-inline">{row.mid}</code>
              </td>
              <td>
                <code className="code-inline">{row.arrayMid}</code>
              </td>
              <td>{row.decision}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p
        style={{
          margin: '10px 0 0',
          fontSize: '0.83rem',
          lineHeight: 1.5,
          color: 'var(--text-secondary)',
        }}
      >
        <strong>Final result:</strong> Target{' '}
        <code className="code-inline">{solutionData.finalResult.targetElement}</code>{' '}
        found at index{' '}
        <code className="code-inline">{solutionData.finalResult.foundAtIndex}</code>{' '}
        after inspecting{' '}
        <code className="code-inline">
          {solutionData.finalResult.middleElementsInspected}
        </code>{' '}
        middle elements.
      </p>
    </div>
  );
}

export function TutoringCanvas({
  session,
  isThinking,
  onSendMessage,
  onStartNewRun,
}) {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef(null);
  const isLocked =
    session.status !== 'active' || session.turnCount >= RUN_LIMITS.MAX_TURNS;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [session.messages, session.status, isThinking]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLocked || isThinking) return;
    const text = draft;
    setDraft('');
    onSendMessage(text);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <section
      className="chat-canvas liquid-glass"
      aria-label="Tutoring Conversation"
    >
      <div
        className="messages-scroll"
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        {session.messages.map((msg) => (
          <div key={msg.id} className={`message-row ${msg.role}`}>
            <div className="message-meta">
              <span>{msg.role === 'tutor' ? 'Lumina Tutor' : 'Learner'}</span>
              {msg.tag && (
                <span className={`message-tag tag-${msg.tagTone || 'blue'}`}>
                  {msg.tag}
                </span>
              )}
            </div>
            <div
              className={
                msg.role === 'tutor' ? 'bubble-tutor' : 'bubble-learner'
              }
            >
              <div>{msg.text}</div>
              {msg.solutionData && (
                <SolutionTable solutionData={msg.solutionData} />
              )}
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="message-row tutor">
            <div className="message-meta">
              <span>Lumina Tutor</span>
              <span className="message-tag tag-blue">Evaluating</span>
            </div>
            <div className="bubble-tutor" style={{ color: 'var(--text-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={14} /> Thinking through your explanation...
              </span>
            </div>
          </div>
        )}

        {session.status === 'completed' && session.understandingLevel && (
          <UnderstandingSummaryCard
            understandingLevel={session.understandingLevel}
            summaryExplanation={session.summaryExplanation}
            nextStepRecommendation={session.nextStepRecommendation}
            onStartNewRun={onStartNewRun}
          />
        )}
      </div>

      {/* Floating Out-of-Bounds Composer Dock */}
      <form className="composer-dock" onSubmit={handleSubmit}>
        <div className="quick-chips">
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 650,
              color: 'var(--text-muted)',
              marginRight: 2,
            }}
          >
            Quick Test Inputs:
          </span>
          {QUICK_SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              className="quick-chip"
              disabled={isLocked || isThinking}
              onClick={() => setDraft(sample.text)}
            >
              {sample.label}
            </button>
          ))}
        </div>

        <div className="composer-row">
          <textarea
            className="composer-textarea"
            aria-label="Your Binary Search explanation"
            rows={2}
            disabled={isLocked || isThinking}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isLocked
                ? 'This run is complete. Click "Start New Run" above to begin a fresh attempt.'
                : 'Explain how Binary Search locates 31 (Enter to send, Shift+Enter for new line)...'
            }
          />
          <button
            type="submit"
            className="send-circle"
            disabled={isLocked || isThinking}
            aria-label={isLocked ? 'Run completed' : 'Send attempt'}
            title={isLocked ? 'Run completed' : 'Submit turn'}
          >
            {isLocked ? <Lock size={16} /> : <Send size={17} />}
          </button>
        </div>
      </form>
    </section>
  );
}
