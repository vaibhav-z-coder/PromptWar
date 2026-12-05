# Lumina — AI Learning Companion (*Teach, Don't Tell*)

An interactive Socratic AI tutor grounded in the **Binary Search Concept Card**. Instead of handing out answers immediately, Lumina evaluates learner attempts, detects specific misconceptions, asks at most one neutral clarifying question, provides up to two progressive hints, and concludes every 3-turn run with a calibrated understanding summary and next-step recommendation.

## Technology Stack

- **Frontend:** React 19, Vite 6, Lucide Icons, custom Apple Liquid Glass CSS (`backdrop-filter`, spatial refractive surfaces, WCAG AA contrast, `prefers-reduced-motion` support)
- **Backend:** Node.js, Express 4, `dotenv` (ESM)
- **AI Integration:** Google Gemini API (`gemini-2.5-flash` via `x-goog-api-key` header and strict `responseSchema` JSON output)
- **Testing:** Node built-in test runner (`node --test`)

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env` (see `.env.example`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   PORT=3001
   ```
3. Run both frontend (`http://localhost:5173`) and backend (`http://localhost:3001`) locally:
   ```bash
   npm run dev
   ```
4. Run automated tests and production build:
   ```bash
   npm test
   npm run build
   npm start
   ```

## AI Integration & Prompt Structure

- **Server-Side Proxy:** All Gemini requests run through `POST /api/tutor` on the Express server (`server/geminiClient.js`). API keys never enter browser bundles or client responses.
- **Concept Grounding:** The system prompt embeds the exact Binary Search Concept Card rules (`low = 0, high = n - 1`, `mid = floor((low + high) / 2)`, boundary updates, and the `[3, 8, 12, 17, 23, 31, 38, 42, 56]` target `31` reference reasoning).
- **Structured JSON Output:** Gemini returns a schema-validated JSON object (`assessment`, `detectedGap`, `tutorMessage`, `summaryExplanation`, `nextStepRecommendation`).
- **Prompt-Injection Defense:** Learner input is isolated as untrusted data, pre-screened for override/role-change patterns, and tutor replies are sanitized against instruction leakage.
- **Provider Fallback:** When `GEMINI_API_KEY` is unconfigured or the API fails/hits quota, the server switches to a clearly labelled **Provider Fallback** (`mode: 'fallback'`) rather than failing silently.

## Prescribed Interaction Flow (Server-Enforced)

`server/tutorEngine.js` enforces all limits in application state (`TutorSessionStore`):

1. **Maximum 3 Learner Turns:** Every submitted message (including empty, off-topic, and prompt-injection messages) consumes 1 turn. Turn 4+ is rejected with HTTP `400`.
2. **Maximum 1 Neutral Clarification:** Allowed only on Turn 1 when essential info is missing; caps remaining hints to `1` and does not lower the understanding level.
3. **Maximum 2 Progressive Hints:** Partial and incorrect attempts advance progressive hints targeting the learner's detected gap.
4. **Show Solution:** Clicking **Show Solution** or entering a plain solution request immediately reveals the worked trace table and ends the run as `Getting Started`. Prompt-injection attempts do not trigger Show Solution.
5. **Understanding Summary:** Assigns `Demonstrated Understanding` (0 hints), `Developing` (1+ hints), or `Getting Started` (solution revealed), plus a factual explanation and one personalized next step.
6. **Start New Run:** Calls `POST /api/tutor/new` to reset all server-side counters and conversation history.

## Known Limitations

- Sessions are stored in memory with TTL/capacity pruning (`500` sessions / `2` hours), so server restarts clear active runs.
- The optional coding execution extension is intentionally omitted to focus on the core Socratic written-explanation flow.
