function shouldAdvanceTick(state, now, lastTickAt) {
  return state.status === 'playing' && now - lastTickAt >= state.tickMs;
}

function shouldRenderFrame({ dirty, countdown, tickAdvanced }) {
  return Boolean(dirty || countdown !== null || tickAdvanced);
}

function shouldResizeCanvas(previousSize, nextSize) {
  return (
    !previousSize ||
    previousSize.width !== nextSize.width ||
    previousSize.height !== nextSize.height
  );
}

module.exports = {
  shouldAdvanceTick,
  shouldRenderFrame,
  shouldResizeCanvas,
};
