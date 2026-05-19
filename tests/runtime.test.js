const test = require('node:test');
const assert = require('node:assert/strict');

const {
  shouldAdvanceTick,
  shouldRenderFrame,
  shouldResizeCanvas,
} = require('../src/runtime/frameLoop');

test('frame loop advances ticks only while playing and interval elapsed', () => {
  assert.equal(shouldAdvanceTick({ status: 'playing', tickMs: 180 }, 1180, 1000), true);
  assert.equal(shouldAdvanceTick({ status: 'playing', tickMs: 180 }, 1179, 1000), false);
  assert.equal(shouldAdvanceTick({ status: 'paused', tickMs: 180 }, 1400, 1000), false);
  assert.equal(shouldAdvanceTick({ status: 'ready', tickMs: 180 }, 1400, 1000), false);
});

test('frame loop renders only when dirty, countdown is active, or tick advanced', () => {
  assert.equal(shouldRenderFrame({ dirty: false, countdown: null, tickAdvanced: false }), false);
  assert.equal(shouldRenderFrame({ dirty: true, countdown: null, tickAdvanced: false }), true);
  assert.equal(shouldRenderFrame({ dirty: false, countdown: 2, tickAdvanced: false }), true);
  assert.equal(shouldRenderFrame({ dirty: false, countdown: null, tickAdvanced: true }), true);
  assert.equal(shouldRenderFrame({ dirty: false, countdown: null, tickAdvanced: false, idleElapsed: true }), true);
});

test('canvas resize is skipped when viewport size is unchanged', () => {
  assert.equal(shouldResizeCanvas({ width: 320, height: 568 }, { width: 320, height: 568 }), false);
  assert.equal(shouldResizeCanvas({ width: 320, height: 568 }, { width: 375, height: 568 }), true);
  assert.equal(shouldResizeCanvas(null, { width: 320, height: 568 }), true);
});
