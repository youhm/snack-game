const test = require('node:test');
const assert = require('node:assert/strict');

const { createGameApp } = require('../src/GameApp');
const { DEFAULT_CONFIG } = require('../src/config/defaultConfig');

test('game app wires core events to feedback and pauses ticks', () => {
  const feedbackCalls = [];
  const app = createGameApp({
    config: DEFAULT_CONFIG,
    storage: {
      getBestScore: () => 0,
      setBestScore: () => {},
    },
    feedback: {
      play: (name) => feedbackCalls.push(`play:${name}`),
      vibrate: (type) => feedbackCalls.push(`vibrate:${type}`),
    },
  });

  app.start({ food: { x: 7, y: 5 } });
  app.step({ nextFood: { x: 8, y: 5 } });

  assert.equal(app.getState().score, 10);
  assert.deepEqual(feedbackCalls, ['play:eat', 'vibrate:light']);

  app.pause();
  const pausedHead = app.getState().snake[0];
  app.step();

  assert.deepEqual(app.getState().snake[0], pausedHead);
});

test('game app persists best score when game over improves it', () => {
  const saved = [];
  const records = [];
  const config = { ...DEFAULT_CONFIG, board: { cols: 4, rows: 4 } };
  const app = createGameApp({
    config,
    now: (() => {
      const values = [1000, 4600];
      return () => values.shift() || 4600;
    })(),
    storage: {
      getBestScore: () => 5,
      setBestScore: (score) => saved.push(score),
      getHistoryRecords: () => records,
      addHistoryRecord: (record) => records.unshift(record),
    },
    feedback: {
      play: () => {},
      vibrate: () => {},
    },
  });

  app.start({
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
    ],
    food: { x: 0, y: 0 },
  });
  app.setScoreForTest(30);
  app.step();

  assert.equal(app.getState().status, 'game_over');
  assert.deepEqual(saved, [30]);
  assert.equal(records.length, 1);
  assert.equal(records[0].score, 30);
  assert.equal(records[0].isBestScore, true);
  assert.equal(records[0].durationMs, 3600);
  assert.equal(records[0].foodsEaten, 0);
  assert.equal(records[0].fastestTickMs, config.difficulty.initialTickMs);
  assert.equal(typeof records[0].endedAt, 'number');
});

test('game app exposes recent history records from storage', () => {
  const history = [{ score: 80, durationMs: 5000 }];
  const app = createGameApp({
    storage: {
      getBestScore: () => 0,
      setBestScore: () => {},
      getHistoryRecords: () => history,
      addHistoryRecord: () => {},
    },
  });

  assert.deepEqual(app.getHistoryRecords(), history);
});
