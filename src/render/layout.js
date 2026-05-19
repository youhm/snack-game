function calculateLayout(width, height, config) {
  const safe = config.layout.safePadding;
  const headerHeight = config.layout.headerHeight;
  const gap = config.layout.controlsGap;
  const maxBoardWidth = width - safe * 2;
  const availableHeight = height - headerHeight - safe * 2 - gap - config.layout.controlSize * 2;
  const boardPixelSize = Math.max(
    config.board.cols,
    Math.min(maxBoardWidth, availableHeight, width)
  );
  const cellSize = Math.floor(boardPixelSize / Math.max(config.board.cols, config.board.rows));
  const boardWidth = cellSize * config.board.cols;
  const boardHeight = cellSize * config.board.rows;
  const board = {
    x: Math.floor((width - boardWidth) / 2),
    y: headerHeight,
    width: boardWidth,
    height: boardHeight,
    cellSize,
  };

  const controlSize = Math.max(config.layout.minControlSize, Math.min(config.layout.controlSize, Math.floor(width / 5)));
  const centerX = Math.floor(width / 2 - controlSize / 2);
  const controlsTop = board.y + board.height + gap;
  const sideOffset = controlSize + 10;
  const controls = {
    up: rect(centerX, controlsTop, controlSize),
    left: rect(centerX - sideOffset, controlsTop + controlSize + 8, controlSize),
    right: rect(centerX + sideOffset, controlsTop + controlSize + 8, controlSize),
    down: rect(centerX, controlsTop + controlSize + 8, controlSize),
  };
  const actions = {
    start: {
      x: Math.floor(width / 2 - 82),
      y: Math.floor(height / 2 + 12),
      width: 164,
      height: 46,
    },
    history: {
      x: Math.floor(width / 2 - 82),
      y: Math.floor(height / 2 + 70),
      width: 164,
      height: 46,
    },
    closeHistory: {
      x: width - safe - 44,
      y: safe + 54,
      width: 40,
      height: 40,
    },
    pause: {
      x: width - safe - 50,
      y: safe,
      width: 50,
      height: 40,
    },
  };

  return {
    width,
    height,
    header: {
      x: safe,
      y: safe,
      width: width - safe * 2,
      height: headerHeight - safe,
    },
    board,
    controls,
    actions,
  };
}

function rect(x, y, size) {
  return {
    x,
    y,
    width: size,
    height: size,
  };
}

module.exports = {
  calculateLayout,
};
