const test = require('node:test');
const assert = require('node:assert/strict');

const {
  createInitialState,
  startGame,
  pauseGame,
  resumeGame,
  restartGame,
  queueDirection,
  tickGame,
  spawnFood,
  calculateTickMs,
} = require('../src/core/gameCore');
const { DEFAULT_CONFIG } = require('../src/config/defaultConfig');

test('core lifecycle transitions between ready, playing, paused, and game_over', () => {
  let state = createInitialState(DEFAULT_CONFIG, { bestScore: 20, food: { x: 8, y: 8 } });

  assert.equal(state.status, 'ready');
  assert.equal(state.bestScore, 20);

  state = startGame(state);
  assert.equal(state.status, 'playing');

  state = pauseGame(state);
  assert.equal(state.status, 'paused');

  state = resumeGame(state);
  assert.equal(state.status, 'playing');

  state = {
    ...state,
    status: 'game_over',
    score: 30,
    bestScore: 30,
  };
  state = restartGame(state, DEFAULT_CONFIG, { food: { x: 5, y: 5 } });

  assert.equal(state.status, 'playing');
  assert.equal(state.score, 0);
  assert.equal(state.bestScore, 30);
  assert.deepEqual(state.food, { x: 5, y: 5 });
});

test('core movement advances one grid cell and rejects direct reversal', () => {
  let state = createInitialState(DEFAULT_CONFIG, { food: { x: 8, y: 8 } });
  state = startGame(state);
  state = queueDirection(state, 'left');
  state = tickGame(state, DEFAULT_CONFIG);

  assert.deepEqual(state.snake[0], { x: 7, y: 5 });
  assert.equal(state.direction, 'right');
  assert.equal(state.status, 'playing');
});

test('core eating grows snake, increases score, and respawns food on an empty cell', () => {
  const config = { ...DEFAULT_CONFIG, board: { cols: 12, rows: 12 } };
  let state = createInitialState(config, { food: { x: 7, y: 5 } });
  state = startGame(state);
  state = tickGame(state, config, { random: () => 0.99 });

  assert.equal(state.score, 10);
  assert.equal(state.snake.length, config.snake.initialLength + 1);
  assert.equal(state.food.x >= 0 && state.food.x < config.board.cols, true);
  assert.equal(state.food.y >= 0 && state.food.y < config.board.rows, true);
  assert.equal(state.snake.some((segment) => segment.x === state.food.x && segment.y === state.food.y), false);
  assert.equal(state.lastEvent.type, 'food_eaten');
});

test('core collision with wall and self enters game over and updates best score', () => {
  const config = { ...DEFAULT_CONFIG, board: { cols: 4, rows: 4 } };
  let wallState = createInitialState(config, {
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
    ],
    food: { x: 0, y: 0 },
    bestScore: 0,
  });
  wallState = startGame(wallState);
  wallState = { ...wallState, score: 40 };
  wallState = tickGame(wallState, config);

  assert.equal(wallState.status, 'game_over');
  assert.equal(wallState.bestScore, 40);
  assert.equal(wallState.lastEvent.type, 'game_over');
  assert.equal(wallState.lastEvent.reason, 'wall');

  let selfState = createInitialState(config, {
    snake: [
      { x: 2, y: 1 },
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ],
    direction: 'down',
    food: { x: 0, y: 0 },
  });
  selfState = startGame(selfState);
  selfState = queueDirection(selfState, 'left');
  selfState = tickGame(selfState, config);

  assert.equal(selfState.status, 'game_over');
  assert.equal(selfState.lastEvent.reason, 'self');
});

test('core difficulty speeds up after food thresholds but never exceeds the maximum speed', () => {
  const config = {
    ...DEFAULT_CONFIG,
    difficulty: {
      initialTickMs: 180,
      minTickMs: 90,
      speedStepMs: 30,
      foodsPerSpeedUp: 2,
    },
  };

  let state = createInitialState(config, { food: { x: 7, y: 5 } });
  state = startGame(state);
  state = tickGame(state, config, { nextFood: { x: 8, y: 5 } });
  assert.equal(state.tickMs, 180);

  state = tickGame(state, config, { nextFood: { x: 9, y: 5 } });
  assert.equal(state.tickMs, 150);

  assert.equal(calculateTickMs(config, 4), 120);
  assert.equal(calculateTickMs(config, 6), 90);
  assert.equal(calculateTickMs(config, 99), 90);
});

test('spawnFood chooses only empty cells', () => {
  const food = spawnFood(
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ],
    { cols: 2, rows: 2 },
    () => 0
  );

  assert.deepEqual(food, { x: 1, y: 1 });
});
