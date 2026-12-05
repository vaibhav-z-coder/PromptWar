import { useState } from 'react';
import { TopDock } from './components/TopDock';
import { ConceptCardPanel } from './components/ConceptCardPanel';
import { PracticeProblemStage } from './components/PracticeProblemStage';
import { TutoringCanvas } from './components/TutoringCanvas';
import { useTutorSession } from './hooks/useTutorSession';

export default function App() {
  const [showConceptCard, setShowConceptCard] = useState(true);
  const {
    session,
    isThinking,
    sendMessage,
    requestShowSolution,
    startNewRun,
    setActiveTraceStep,
  } = useTutorSession();

  return (
    <>
      <div className="spatial-backdrop" aria-hidden="true">
        <div className="spatial-orb spatial-orb-1" />
        <div className="spatial-orb spatial-orb-2" />
        <div className="spatial-orb spatial-orb-3" />
      </div>

      <div className="app-shell">
        <TopDock
          turnCount={session.turnCount}
          hintsUsed={session.hintsUsed}
          clarificationUsed={session.clarificationUsed}
          status={session.status}
          mode={session.mode}
          fallbackReason={session.fallbackReason}
          isThinking={isThinking}
          showConceptCard={showConceptCard}
          onToggleConceptCard={() => setShowConceptCard((prev) => !prev)}
          onShowSolution={requestShowSolution}
          onStartNewRun={startNewRun}
        />

        <main
          className={`workspace-grid ${
            showConceptCard ? '' : 'concept-collapsed'
          }`}
        >
          {showConceptCard && <ConceptCardPanel />}

          <div className="tutor-stage">
            <PracticeProblemStage
              solutionRevealed={session.solutionRevealed}
              activeTraceStep={session.activeTraceStep}
              onSelectTraceStep={setActiveTraceStep}
            />

            <TutoringCanvas
              session={session}
              isThinking={isThinking}
              onSendMessage={sendMessage}
              onStartNewRun={startNewRun}
            />
          </div>
        </main>
      </div>
    </>
  );
}
