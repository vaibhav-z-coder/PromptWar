import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
import { createApp } from '../index.js';
import { UNDERSTANDING_LEVELS } from '../conceptData.js';

function invokeApp(app, { method, url, body }) {
  return new Promise((resolve, reject) => {
    const payload = body !== undefined ? Buffer.from(JSON.stringify(body)) : null;
    const req = Readable.from(payload ? [payload] : []);
    req.method = method;
    req.url = url;
    req.headers = {
      'content-type': 'application/json',
      ...(payload ? { 'content-length': String(payload.length) } : {}),
    };
    req.socket = {};

    const resHeaders = {};
    const chunks = [];
    const res = new EventEmitter();
    res.statusCode = 200;
    res.setHeader = (k, v) => {
      resHeaders[k.toLowerCase()] = v;
    };
    res.getHeader = (k) => resHeaders[k.toLowerCase()];
    res.removeHeader = (k) => {
      delete resHeaders[k.toLowerCase()];
    };
    res.writeHead = (code, headers = {}) => {
      res.statusCode = code;
      for (const [k, v] of Object.entries(headers)) {
        resHeaders[k.toLowerCase()] = v;
      }
      return res;
    };
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      const text = Buffer.concat(chunks).toString('utf8');
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = text;
      }
      resolve({ status: res.statusCode, body: json });
    };

    app.handle(req, res, reject);
  });
}

test('Express API endpoints enforce run lifecycle and reset cleanly', async () => {
  const mockAI = async ({ learnerMessage }) => {
    if (learnerMessage.includes('mid = 4') && learnerMessage.includes('mid = 5')) {
      return {
        assessment: 'correct',
        detectedGap: '',
        tutorMessage: 'Great trace!',
        summaryExplanation: 'Correctly explained all steps.',
        nextStepRecommendation: 'Try tracing a missing target.',
      };
    }
    return {
      assessment: 'incorrect',
      detectedGap: 'Missing binary halving',
      tutorMessage: 'Hint 1: Calculate mid = floor((low + high) / 2).',
    };
  };

  const { app } = createApp({ aiEvaluator: mockAI });

  const health = await invokeApp(app, { method: 'GET', url: '/api/health' });
  assert.equal(health.status, 200);
  assert.equal(health.body.ok, true);

  const newSession = await invokeApp(app, { method: 'POST', url: '/api/tutor/new' });
  assert.equal(newSession.status, 200);
  assert.equal(newSession.body.turnCount, 0);
  assert.ok(newSession.body.sessionId);

  const t1 = await invokeApp(app, {
    method: 'POST',
    url: '/api/tutor',
    body: {
      sessionId: newSession.body.sessionId,
      action: 'turn',
      message: 'Check one by one',
    },
  });
  assert.equal(t1.status, 200);
  assert.equal(t1.body.turnCount, 1);
  assert.equal(t1.body.hintsUsed, 1);
  assert.equal(t1.body.status, 'active');

  const t2 = await invokeApp(app, {
    method: 'POST',
    url: '/api/tutor',
    body: {
      sessionId: newSession.body.sessionId,
      action: 'turn',
      message: 'low=0, high=8, mid = 4, mid = 6, mid = 5, 3 inspected',
    },
  });
  assert.equal(t2.status, 200);
  assert.equal(t2.body.turnCount, 2);
  assert.equal(t2.body.status, 'completed');
  assert.equal(t2.body.understandingLevel, UNDERSTANDING_LEVELS.DEVELOPING);

  const t3 = await invokeApp(app, {
    method: 'POST',
    url: '/api/tutor',
    body: {
      sessionId: newSession.body.sessionId,
      action: 'turn',
      message: 'Extra turn',
    },
  });
  assert.equal(t3.status, 400);
});
