const DEFAULT_CONFIG = {
  board: {
    cols: 12,
    rows: 12,
  },
  snake: {
    initialLength: 3,
    initialDirection: 'right',
  },
  scoring: {
    food: 10,
  },
  difficulty: {
    initialTickMs: 180,
    minTickMs: 80,
    speedStepMs: 12,
    foodsPerSpeedUp: 3,
  },
  input: {
    swipeThreshold: 24,
  },
  layout: {
    safePadding: 16,
    headerHeight: 72,
    controlsGap: 18,
    controlSize: 56,
    minControlSize: 44,
  },
  theme: {
    background: '#050816',
    grid: '#12304a',
    snakeHead: '#38f8ff',
    snakeBody: '#18c7d9',
    food: '#ff4fd8',
    text: '#f7fbff',
    accent: '#a3ff12',
    overlay: 'rgba(5, 8, 22, 0.72)',
  },
};

module.exports = {
  DEFAULT_CONFIG,
};
