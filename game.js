const { createGameApp } = require('./src/GameApp');
const { DEFAULT_CONFIG } = require('./src/config/defaultConfig');
const { renderGame } = require('./src/render/renderer');
const { calculateLayout } = require('./src/render/layout');
const { getSwipeDirection } = require('./src/input/swipe');
const { hitDirectionControl, hitActionControl } = require('./src/ui/controls');
const {
  shouldAdvanceTick,
  shouldRenderFrame,
  shouldResizeCanvas,
} = require('./src/runtime/frameLoop');

const wxApi = typeof wx !== 'undefined' ? wx : null;
const canvas = wxApi && wxApi.createCanvas ? wxApi.createCanvas() : null;
const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
const app = createGameApp({ wx: wxApi, config: DEFAULT_CONFIG });

let touchStart = null;
let lastTickAt = Date.now();
let countdown = null;
let layout = null;
let historyOpen = false;
let dirty = true;
let cachedSize = null;
let historyRecords = app.getHistoryRecords();
let lastRenderAt = 0;
const IDLE_RENDER_MS = 500;

function getCanvasSize() {
  if (cachedSize) {
    return cachedSize;
  }
  if (wxApi && wxApi.getSystemInfoSync) {
    const info = wxApi.getSystemInfoSync();
    cachedSize = {
      width: info.windowWidth,
      height: info.windowHeight,
    };
    return cachedSize;
  }
  cachedSize = {
    width: canvas ? canvas.width : 320,
    height: canvas ? canvas.height : 568,
  };
  return cachedSize;
}

function render() {
  if (!ctx) return;
  const size = getCanvasSize();
  if (canvas && shouldResizeCanvas({ width: canvas.width, height: canvas.height }, size)) {
    canvas.width = size.width;
    canvas.height = size.height;
  }
  layout = renderGame(ctx, app.getState(), {
    width: size.width,
    height: size.height,
    config: DEFAULT_CONFIG,
    historyOpen,
    historyRecords,
  });

  if (countdown !== null) {
    drawCountdown(ctx, size.width, size.height, countdown);
  }
  lastRenderAt = Date.now();
}

function drawCountdown(context, width, height, value) {
  context.fillStyle = DEFAULT_CONFIG.theme.overlay;
  context.fillRect(0, 0, width, height);
  context.fillStyle = DEFAULT_CONFIG.theme.accent;
  context.font = '48px sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(String(value), width / 2, height / 2);
}

function requestNextFrame(callback) {
  if (canvas && canvas.requestAnimationFrame) {
    canvas.requestAnimationFrame(callback);
    return;
  }
  setTimeout(callback, 16);
}

function loop() {
  const state = app.getState();
  const now = Date.now();
  let tickAdvanced = false;
  if (shouldAdvanceTick(state, now, lastTickAt)) {
    app.step();
    lastTickAt = now;
    tickAdvanced = true;
    dirty = true;
    if (app.getState().status === 'game_over') {
      historyRecords = app.getHistoryRecords();
    }
  }
  const idleElapsed = now - lastRenderAt >= IDLE_RENDER_MS;
  if (shouldRenderFrame({ dirty, countdown, tickAdvanced, idleElapsed })) {
    render();
    dirty = false;
  }
  requestNextFrame(loop);
}

function startWithCountdown() {
  if (countdown !== null) return;
  countdown = 3;
  render();
  const timer = setInterval(() => {
    countdown -= 1;
    if (countdown <= 0) {
      clearInterval(timer);
      countdown = null;
      app.start();
      historyRecords = app.getHistoryRecords();
      lastTickAt = Date.now();
      dirty = true;
      render();
      return;
    }
    render();
  }, 600);
}

function handleTap(point) {
  const state = app.getState();
  const size = getCanvasSize();
  const currentLayout = layout || calculateLayout(size.width, size.height, DEFAULT_CONFIG);
  const action = hitActionControl(point, currentLayout.actions);

  if (historyOpen) {
    if (action === 'closeHistory') {
      historyOpen = false;
      dirty = true;
      render();
    }
    return;
  }

  if (action === 'history' && state.status === 'ready') {
    historyOpen = true;
    dirty = true;
    render();
    return;
  }

  if (action === 'start' && (state.status === 'ready' || state.status === 'game_over')) {
    startWithCountdown();
    return;
  }

  if (action === 'pause' && state.status === 'playing') {
    app.pause();
    dirty = true;
    render();
    return;
  }

  const direction = hitDirectionControl(point, currentLayout.controls);

  if (direction) {
    app.direction(direction);
    dirty = true;
    return;
  }

  if (point.y < DEFAULT_CONFIG.layout.headerHeight) {
    if (state.status === 'playing') {
      app.pause();
      dirty = true;
    } else if (state.status === 'paused') {
      app.resume();
      lastTickAt = Date.now();
      dirty = true;
    }
    render();
    return;
  }

  if (state.status === 'game_over') {
    startWithCountdown();
  }
}

function normalizeTouch(event) {
  const touch = event.changedTouches && event.changedTouches[0];
  if (!touch) return null;
  return {
    x: touch.clientX,
    y: touch.clientY,
  };
}

if (wxApi) {
  wxApi.onTouchStart((event) => {
    touchStart = normalizeTouch(event);
  });

  wxApi.onTouchEnd((event) => {
    const end = normalizeTouch(event);
    if (!touchStart || !end) return;
    const direction = getSwipeDirection(touchStart, end, DEFAULT_CONFIG.input.swipeThreshold);
    if (direction) {
      app.direction(direction);
    } else {
      handleTap(end);
    }
    touchStart = null;
  });

  if (wxApi.onShareAppMessage) {
    wxApi.onShareAppMessage(() => app.share());
  }
}

requestNextFrame(loop);
