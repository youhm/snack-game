function getSwipeDirection(start, end, threshold) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);

  if (Math.max(absX, absY) < threshold) {
    return null;
  }

  if (absX >= absY) {
    return dx > 0 ? 'right' : 'left';
  }

  return dy > 0 ? 'down' : 'up';
}

module.exports = {
  getSwipeDirection,
};
