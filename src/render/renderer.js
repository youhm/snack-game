const { calculateLayout } = require('./layout');

function renderGame(ctx, state, options) {
  const { width, height, config } = options;
  const layout = calculateLayout(width, height, config);
  const theme = config.theme;
  const historyRecords = options.historyRecords || [];

  call(ctx, 'clearRect', 0, 0, width, height);
  set(ctx, 'fillStyle', theme.background);
  call(ctx, 'fillRect', 0, 0, width, height);

  drawHeader(ctx, state, layout, theme);
  drawBoard(ctx, state, layout.board, config);
  if (state.status === 'playing') {
    drawControls(ctx, layout.controls, theme);
    drawButton(ctx, layout.actions.pause, '暂停', theme);
  } else if (state.status === 'ready') {
    drawStartPage(ctx, width, height, layout, theme, state, historyRecords);
  } else {
    drawControls(ctx, layout.controls, theme);
  }

  if (state.status === 'paused') {
    drawOverlay(ctx, width, height, theme, '暂停');
  } else if (state.status === 'game_over') {
    drawOverlay(ctx, width, height, theme, '游戏结束');
  }

  if (options.historyOpen) {
    drawHistoryPanel(ctx, width, height, layout, theme, historyRecords);
  }

  return layout;
}

function drawHeader(ctx, state, layout, theme) {
  set(ctx, 'fillStyle', theme.text);
  set(ctx, 'font', '18px sans-serif');
  set(ctx, 'textAlign', 'left');
  set(ctx, 'textBaseline', 'middle');
  call(ctx, 'fillText', `分数 ${state.score}`, layout.header.x, layout.header.y + 18);
  call(ctx, 'fillText', `最高 ${state.bestScore}`, layout.header.x, layout.header.y + 44);
}

function drawBoard(ctx, state, board, config) {
  const theme = config.theme;
  set(ctx, 'strokeStyle', theme.grid);
  set(ctx, 'lineWidth', 1);
  call(ctx, 'strokeRect', board.x, board.y, board.width, board.height);

  for (let x = 0; x <= config.board.cols; x += 1) {
    const lineX = board.x + x * board.cellSize;
    drawLine(ctx, lineX, board.y, lineX, board.y + board.height, theme.grid);
  }
  for (let y = 0; y <= config.board.rows; y += 1) {
    const lineY = board.y + y * board.cellSize;
    drawLine(ctx, board.x, lineY, board.x + board.width, lineY, theme.grid);
  }

  state.snake.forEach((segment, index) => {
    drawCell(ctx, board, segment, index === 0 ? theme.snakeHead : theme.snakeBody, 3);
  });

  if (state.food) {
    drawFood(ctx, board, state.food, theme.food);
  }
}

function drawControls(ctx, controls, theme) {
  const labels = {
    up: '↑',
    left: '←',
    down: '↓',
    right: '→',
  };
  for (const direction of Object.keys(labels)) {
    const rect = controls[direction];
    set(ctx, 'fillStyle', 'rgba(56, 248, 255, 0.14)');
    call(ctx, 'fillRect', rect.x, rect.y, rect.width, rect.height);
    set(ctx, 'strokeStyle', theme.snakeHead);
    call(ctx, 'strokeRect', rect.x, rect.y, rect.width, rect.height);
    set(ctx, 'fillStyle', theme.text);
    set(ctx, 'font', '22px sans-serif');
    set(ctx, 'textAlign', 'center');
    set(ctx, 'textBaseline', 'middle');
    call(ctx, 'fillText', labels[direction], rect.x + rect.width / 2, rect.y + rect.height / 2);
  }
}

function drawStartPage(ctx, width, height, layout, theme, state, historyRecords) {
  set(ctx, 'fillStyle', 'rgba(5, 8, 22, 0.78)');
  call(ctx, 'fillRect', 0, 0, width, height);
  set(ctx, 'fillStyle', theme.snakeHead);
  set(ctx, 'font', '28px sans-serif');
  set(ctx, 'textAlign', 'center');
  set(ctx, 'textBaseline', 'middle');
  call(ctx, 'fillText', '霓虹贪吃蛇', width / 2, height / 2 - 92);
  set(ctx, 'fillStyle', theme.text);
  set(ctx, 'font', '16px sans-serif');
  call(ctx, 'fillText', `最高分 ${state.bestScore}`, width / 2, height / 2 - 52);
  const latest = historyRecords[0];
  if (latest) {
    call(ctx, 'fillText', `最近 ${latest.score} 分 · ${formatDuration(latest.durationMs)}`, width / 2, height / 2 - 24);
  } else {
    call(ctx, 'fillText', '最近暂无记录', width / 2, height / 2 - 24);
  }
  drawButton(ctx, layout.actions.start, '开始游戏', theme);
  drawButton(ctx, layout.actions.history, '历史记录', theme);
}

function drawHistoryPanel(ctx, width, height, layout, theme, historyRecords) {
  set(ctx, 'fillStyle', 'rgba(5, 8, 22, 0.94)');
  call(ctx, 'fillRect', 0, 0, width, height);
  set(ctx, 'fillStyle', theme.accent);
  set(ctx, 'font', '24px sans-serif');
  set(ctx, 'textAlign', 'center');
  set(ctx, 'textBaseline', 'middle');
  call(ctx, 'fillText', '历史记录', width / 2, 82);
  drawButton(ctx, layout.actions.closeHistory, '×', theme);

  set(ctx, 'fillStyle', theme.text);
  set(ctx, 'font', '13px sans-serif');
  set(ctx, 'textAlign', 'left');
  const records = historyRecords.slice(0, 10);
  if (records.length === 0) {
    call(ctx, 'fillText', '还没有完成过一局。', 28, 132);
    return;
  }
  records.forEach((record, index) => {
    const y = 126 + index * 38;
    const best = record.isBestScore ? ' 新纪录' : '';
    call(ctx, 'fillText', `${index + 1}. ${record.score}分${best} · ${formatDuration(record.durationMs)}`, 24, y);
    call(ctx, 'fillText', `食物 ${record.foodsEaten} · 最快 ${record.fastestTickMs}ms · ${formatEndedAt(record.endedAt)}`, 24, y + 18);
  });
}

function drawButton(ctx, rect, label, theme) {
  set(ctx, 'fillStyle', 'rgba(56, 248, 255, 0.16)');
  call(ctx, 'fillRect', rect.x, rect.y, rect.width, rect.height);
  set(ctx, 'strokeStyle', theme.snakeHead);
  call(ctx, 'strokeRect', rect.x, rect.y, rect.width, rect.height);
  set(ctx, 'fillStyle', theme.text);
  set(ctx, 'font', label.length > 2 ? '16px sans-serif' : '20px sans-serif');
  set(ctx, 'textAlign', 'center');
  set(ctx, 'textBaseline', 'middle');
  call(ctx, 'fillText', label, rect.x + rect.width / 2, rect.y + rect.height / 2);
}

function drawOverlay(ctx, width, height, theme, text) {
  set(ctx, 'fillStyle', theme.overlay);
  call(ctx, 'fillRect', 0, 0, width, height);
  set(ctx, 'fillStyle', theme.accent);
  set(ctx, 'font', '26px sans-serif');
  set(ctx, 'textAlign', 'center');
  set(ctx, 'textBaseline', 'middle');
  call(ctx, 'fillText', text, width / 2, height / 2);
}

function formatDuration(durationMs) {
  const seconds = Math.round((durationMs || 0) / 1000);
  return `${seconds}s`;
}

function formatEndedAt(endedAt) {
  if (!endedAt) return '';
  const date = new Date(endedAt);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${month}-${day} ${hour}:${minute}`;
}

function drawCell(ctx, board, point, color, inset) {
  const x = board.x + point.x * board.cellSize + inset;
  const y = board.y + point.y * board.cellSize + inset;
  const size = Math.max(1, board.cellSize - inset * 2);
  set(ctx, 'fillStyle', color);
  call(ctx, 'fillRect', x, y, size, size);
}

function drawFood(ctx, board, point, color) {
  const radius = Math.max(3, board.cellSize * 0.32);
  const centerX = board.x + point.x * board.cellSize + board.cellSize / 2;
  const centerY = board.y + point.y * board.cellSize + board.cellSize / 2;
  set(ctx, 'fillStyle', color);
  call(ctx, 'beginPath');
  call(ctx, 'arc', centerX, centerY, radius, 0, Math.PI * 2);
  call(ctx, 'fill');
}

function drawLine(ctx, x1, y1, x2, y2, color) {
  if (!ctx.moveTo || !ctx.lineTo || !ctx.stroke) return;
  set(ctx, 'strokeStyle', color);
  call(ctx, 'beginPath');
  call(ctx, 'moveTo', x1, y1);
  call(ctx, 'lineTo', x2, y2);
  call(ctx, 'stroke');
}

function set(ctx, key, value) {
  try {
    ctx[key] = value;
  } catch (error) {
    // Mock and constrained contexts may reject optional drawing state.
  }
}

function call(ctx, method, ...args) {
  if (ctx && typeof ctx[method] === 'function') {
    ctx[method](...args);
  }
}

module.exports = {
  renderGame,
};
