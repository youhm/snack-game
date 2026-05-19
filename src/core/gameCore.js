const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function clonePoint(point) {
  return { x: point.x, y: point.y };
}

function pointsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}

function isOpposite(a, b) {
  if (!a || !b) return false;
  return DIRECTIONS[a].x + DIRECTIONS[b].x === 0 && DIRECTIONS[a].y + DIRECTIONS[b].y === 0;
}

function createDefaultSnake(config) {
  const head = {
    x: Math.floor(config.board.cols / 2),
    y: Math.floor((config.board.rows - 1) / 2),
  };
  return Array.from({ length: config.snake.initialLength }, (_, index) => ({
    x: head.x - index,
    y: head.y,
  }));
}

function createInitialState(config, options = {}) {
  const snake = (options.snake || createDefaultSnake(config)).map(clonePoint);
  const direction = options.direction || config.snake.initialDirection;
  const food = options.food ? clonePoint(options.food) : spawnFood(snake, config.board, options.random);

  return {
    status: 'ready',
    snake,
    direction,
    pendingDirection: null,
    food,
    score: 0,
    bestScore: options.bestScore || 0,
    foodsEaten: 0,
    tickMs: config.difficulty.initialTickMs,
    lastEvent: null,
  };
}

function startGame(state) {
  if (state.status !== 'ready' && state.status !== 'game_over') return state;
  return {
    ...state,
    status: 'playing',
    lastEvent: null,
  };
}

function pauseGame(state) {
  if (state.status !== 'playing') return state;
  return {
    ...state,
    status: 'paused',
    lastEvent: { type: 'paused' },
  };
}

function resumeGame(state) {
  if (state.status !== 'paused') return state;
  return {
    ...state,
    status: 'playing',
    lastEvent: { type: 'resumed' },
  };
}

function restartGame(state, config, options = {}) {
  return startGame(
    createInitialState(config, {
      ...options,
      bestScore: state.bestScore,
    })
  );
}

function queueDirection(state, direction) {
  if (!DIRECTIONS[direction]) return state;
  const current = state.pendingDirection || state.direction;
  if (isOpposite(current, direction)) {
    return {
      ...state,
      pendingDirection: null,
    };
  }
  return {
    ...state,
    pendingDirection: direction,
  };
}

function tickGame(state, config, options = {}) {
  if (state.status !== 'playing') return state;

  const direction = state.pendingDirection || state.direction;
  const vector = DIRECTIONS[direction];
  const head = state.snake[0];
  const nextHead = {
    x: head.x + vector.x,
    y: head.y + vector.y,
  };

  const wallHit =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= config.board.cols ||
    nextHead.y >= config.board.rows;

  if (wallHit) {
    return toGameOver(state, direction, 'wall');
  }

  const ateFood = pointsEqual(nextHead, state.food);
  const bodyForCollision = ateFood ? state.snake : state.snake.slice(0, -1);
  if (bodyForCollision.some((segment) => pointsEqual(segment, nextHead))) {
    return toGameOver(state, direction, 'self');
  }

  const snake = ateFood
    ? [nextHead, ...state.snake.map(clonePoint)]
    : [nextHead, ...state.snake.slice(0, -1).map(clonePoint)];

  if (!ateFood) {
    return {
      ...state,
      snake,
      direction,
      pendingDirection: null,
      lastEvent: null,
    };
  }

  const score = state.score + config.scoring.food;
  const foodsEaten = state.foodsEaten + 1;
  const tickMs = calculateTickMs(config, foodsEaten);
  const food = options.nextFood ? clonePoint(options.nextFood) : spawnFood(snake, config.board, options.random);

  return {
    ...state,
    snake,
    direction,
    pendingDirection: null,
    food,
    score,
    foodsEaten,
    tickMs,
    lastEvent: {
      type: 'food_eaten',
      score,
      food,
    },
  };
}

function toGameOver(state, direction, reason) {
  const bestScore = Math.max(state.bestScore, state.score);
  return {
    ...state,
    direction,
    pendingDirection: null,
    status: 'game_over',
    bestScore,
    lastEvent: {
      type: 'game_over',
      reason,
      score: state.score,
      bestScore,
    },
  };
}

function calculateTickMs(config, foodsEaten) {
  const difficulty = config.difficulty;
  const steps = Math.floor(foodsEaten / difficulty.foodsPerSpeedUp);
  return Math.max(difficulty.minTickMs, difficulty.initialTickMs - steps * difficulty.speedStepMs);
}

function spawnFood(snake, board, random = Math.random) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const emptyCells = [];
  for (let y = 0; y < board.rows; y += 1) {
    for (let x = 0; x < board.cols; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        emptyCells.push({ x, y });
      }
    }
  }
  if (emptyCells.length === 0) {
    return null;
  }
  const index = Math.min(emptyCells.length - 1, Math.floor(random() * emptyCells.length));
  return emptyCells[index];
}

module.exports = {
  DIRECTIONS,
  createInitialState,
  startGame,
  pauseGame,
  resumeGame,
  restartGame,
  queueDirection,
  tickGame,
  spawnFood,
  calculateTickMs,
};
