const test = require('node:test');
const assert = require('node:assert/strict');

const { calculateLayout } = require('../src/render/layout');
const { DEFAULT_CONFIG } = require('../src/config/defaultConfig');

test('layout keeps board and controls visible on small screens', () => {
  const layout = calculateLayout(320, 568, DEFAULT_CONFIG);

  assert.equal(layout.board.cellSize > 0, true);
  assert.equal(layout.board.x >= 0, true);
  assert.equal(layout.board.y >= 0, true);
  assert.equal(layout.board.x + layout.board.width <= 320, true);
  assert.equal(layout.controls.up.y > layout.board.y + layout.board.height, true);
  assert.equal(layout.controls.down.y + layout.controls.down.height <= 568, true);
});

test('layout scales within safe bounds on larger screens', () => {
  const layout = calculateLayout(430, 932, DEFAULT_CONFIG);

  assert.equal(layout.board.width <= 430, true);
  assert.equal(layout.board.height <= 430, true);
  assert.equal(layout.controls.left.width >= 44, true);
});
