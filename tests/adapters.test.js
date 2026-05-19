const test = require('node:test');
const assert = require('node:assert/strict');

const { createStorageAdapter } = require('../src/adapters/storage');
const { createFeedbackAdapter } = require('../src/adapters/feedback');
const { createShareAdapter } = require('../src/adapters/share');

test('storage adapter reads and writes best score through wx local storage', () => {
  const store = new Map();
  const wx = {
    getStorageSync: (key) => store.get(key),
    setStorageSync: (key, value) => store.set(key, value),
  };
  const storage = createStorageAdapter(wx);

  assert.equal(storage.getBestScore(), 0);
  storage.setBestScore(120);
  assert.equal(storage.getBestScore(), 120);
});

test('storage adapter stores only the 10 most recent detailed history records', () => {
  const store = new Map();
  const wx = {
    getStorageSync: (key) => store.get(key),
    setStorageSync: (key, value) => store.set(key, value),
  };
  const storage = createStorageAdapter(wx);

  for (let index = 0; index < 12; index += 1) {
    storage.addHistoryRecord({
      score: index * 10,
      isBestScore: index === 11,
      durationMs: 1000 + index,
      foodsEaten: index,
      fastestTickMs: 180 - index,
      endedAt: 10000 + index,
    });
  }

  const records = storage.getHistoryRecords();
  assert.equal(records.length, 10);
  assert.equal(records[0].score, 110);
  assert.equal(records[9].score, 20);
});

test('feedback adapter silently skips unsupported wx methods', () => {
  const calls = [];
  const feedback = createFeedbackAdapter({
    vibrateShort: ({ type }) => calls.push(type),
  });

  feedback.play('eat');
  feedback.vibrate('light');

  assert.deepEqual(calls, ['light']);
});

test('share adapter exposes default share payload', () => {
  const share = createShareAdapter();

  assert.deepEqual(share.getSharePayload(80), {
    title: '我在霓虹贪吃蛇拿到了 80 分',
    query: 'from=share',
  });
});
