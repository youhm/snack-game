const test = require('node:test');
const assert = require('node:assert/strict');

const { hitDirectionControl, hitActionControl } = require('../src/ui/controls');

test('direction control hit testing returns the tapped direction', () => {
  const controls = {
    up: { x: 100, y: 100, width: 50, height: 50 },
    left: { x: 40, y: 160, width: 50, height: 50 },
    down: { x: 100, y: 160, width: 50, height: 50 },
    right: { x: 160, y: 160, width: 50, height: 50 },
  };

  assert.equal(hitDirectionControl({ x: 110, y: 110 }, controls), 'up');
  assert.equal(hitDirectionControl({ x: 170, y: 170 }, controls), 'right');
  assert.equal(hitDirectionControl({ x: 10, y: 10 }, controls), null);
});

test('action control hit testing returns start, history, close, and pause actions', () => {
  const actions = {
    start: { x: 80, y: 200, width: 160, height: 48 },
    history: { x: 80, y: 260, width: 160, height: 48 },
    closeHistory: { x: 250, y: 80, width: 40, height: 40 },
    pause: { x: 260, y: 20, width: 44, height: 44 },
  };

  assert.equal(hitActionControl({ x: 100, y: 220 }, actions), 'start');
  assert.equal(hitActionControl({ x: 100, y: 280 }, actions), 'history');
  assert.equal(hitActionControl({ x: 260, y: 90 }, actions), 'closeHistory');
  assert.equal(hitActionControl({ x: 280, y: 40 }, actions), 'pause');
  assert.equal(hitActionControl({ x: 10, y: 10 }, actions), null);
});
