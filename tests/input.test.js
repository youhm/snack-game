const test = require('node:test');
const assert = require('node:assert/strict');

const { getSwipeDirection } = require('../src/input/swipe');

test('swipe input returns dominant horizontal or vertical direction', () => {
  assert.equal(getSwipeDirection({ x: 0, y: 0 }, { x: 60, y: 10 }, 24), 'right');
  assert.equal(getSwipeDirection({ x: 50, y: 50 }, { x: 10, y: 55 }, 24), 'left');
  assert.equal(getSwipeDirection({ x: 10, y: 80 }, { x: 15, y: 20 }, 24), 'up');
  assert.equal(getSwipeDirection({ x: 10, y: 20 }, { x: 15, y: 80 }, 24), 'down');
});

test('swipe input ignores gestures below threshold', () => {
  assert.equal(getSwipeDirection({ x: 0, y: 0 }, { x: 10, y: 8 }, 24), null);
});
