const test = require('node:test');
const assert = require('node:assert/strict');

const { renderGame } = require('../src/render/renderer');
const { createInitialState } = require('../src/core/gameCore');
const { DEFAULT_CONFIG } = require('../src/config/defaultConfig');

test('renderer draws board, score, snake, food, and state overlay', () => {
  const calls = [];
  const ctx = createMockContext(calls);
  const state = {
    ...createInitialState(DEFAULT_CONFIG, { food: { x: 8, y: 5 }, bestScore: 20 }),
    status: 'paused',
    score: 10,
  };

  renderGame(ctx, state, {
    width: 320,
    height: 568,
    config: DEFAULT_CONFIG,
  });

  assert.equal(calls.some((call) => call[0] === 'fillRect'), true);
  assert.equal(calls.some((call) => call[0] === 'fillText' && call[1].includes('10')), true);
  assert.equal(calls.some((call) => call[0] === 'fillText' && call[1].includes('暂停')), true);
});

test('renderer draws start page actions in ready state', () => {
  const calls = [];
  const ctx = createMockContext(calls);
  const state = createInitialState(DEFAULT_CONFIG, { food: { x: 8, y: 5 }, bestScore: 20 });

  renderGame(ctx, state, {
    width: 320,
    height: 568,
    config: DEFAULT_CONFIG,
    historyRecords: [{ score: 40, durationMs: 3200, foodsEaten: 4, fastestTickMs: 150, endedAt: 1000 }],
  });

  assert.equal(calls.some((call) => call[0] === 'fillText' && call[1] === '开始游戏'), true);
  assert.equal(calls.some((call) => call[0] === 'fillText' && call[1] === '历史记录'), true);
  assert.equal(calls.some((call) => call[0] === 'fillText' && call[1].includes('最近')), true);
});

test('renderer draws detailed history panel', () => {
  const calls = [];
  const ctx = createMockContext(calls);
  const state = createInitialState(DEFAULT_CONFIG, { food: { x: 8, y: 5 }, bestScore: 20 });

  renderGame(ctx, state, {
    width: 320,
    height: 568,
    config: DEFAULT_CONFIG,
    historyOpen: true,
    historyRecords: [
      {
        score: 80,
        isBestScore: true,
        durationMs: 6500,
        foodsEaten: 8,
        fastestTickMs: 120,
        endedAt: 1000,
      },
    ],
  });

  assert.equal(calls.some((call) => call[0] === 'fillText' && call[1] === '历史记录'), true);
  assert.equal(calls.some((call) => call[0] === 'fillText' && call[1].includes('80')), true);
  assert.equal(calls.some((call) => call[0] === 'fillText' && call[1].includes('食物 8')), true);
});

function createMockContext(calls) {
  return {
    set fillStyle(value) {
      calls.push(['fillStyle', value]);
    },
    set strokeStyle(value) {
      calls.push(['strokeStyle', value]);
    },
    set lineWidth(value) {
      calls.push(['lineWidth', value]);
    },
    set font(value) {
      calls.push(['font', value]);
    },
    set textAlign(value) {
      calls.push(['textAlign', value]);
    },
    set textBaseline(value) {
      calls.push(['textBaseline', value]);
    },
    fillRect: (...args) => calls.push(['fillRect', ...args]),
    strokeRect: (...args) => calls.push(['strokeRect', ...args]),
    clearRect: (...args) => calls.push(['clearRect', ...args]),
    fillText: (...args) => calls.push(['fillText', ...args]),
    beginPath: () => calls.push(['beginPath']),
    arc: (...args) => calls.push(['arc', ...args]),
    fill: () => calls.push(['fill']),
  };
}
