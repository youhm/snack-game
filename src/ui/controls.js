function hitDirectionControl(point, controls) {
  for (const direction of ['up', 'left', 'down', 'right']) {
    const rect = controls[direction];
    if (rect && containsPoint(point, rect)) {
      return direction;
    }
  }
  return null;
}

function hitActionControl(point, actions) {
  for (const action of ['start', 'history', 'closeHistory', 'pause', 'resume']) {
    const rect = actions[action];
    if (rect && containsPoint(point, rect)) {
      return action;
    }
  }
  return null;
}

function containsPoint(point, rect) {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

module.exports = {
  hitDirectionControl,
  hitActionControl,
  containsPoint,
};
