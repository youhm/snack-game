const {
  createInitialState,
  startGame,
  pauseGame,
  resumeGame,
  restartGame,
  queueDirection,
  tickGame,
} = require('./core/gameCore');
const { DEFAULT_CONFIG } = require('./config/defaultConfig');
const { createStorageAdapter } = require('./adapters/storage');
const { createFeedbackAdapter } = require('./adapters/feedback');
const { createShareAdapter } = require('./adapters/share');

function createGameApp(options = {}) {
  const config = options.config || DEFAULT_CONFIG;
  const storage = options.storage || createStorageAdapter(options.wx);
  const feedback = options.feedback || createFeedbackAdapter(options.wx);
  const share = options.share || createShareAdapter(options.wx);
  const now = options.now || Date.now;
  let lastPersistedBest = storage.getBestScore();
  let state = createInitialState(config, { bestScore: lastPersistedBest });
  let sessionStartedAt = null;

  function replaceState(nextState) {
    const previousEvent = state.lastEvent;
    state = nextState;
    handleEvent(state.lastEvent, previousEvent);
    return state;
  }

  function handleEvent(event, previousEvent) {
    if (!event || event === previousEvent) {
      return;
    }

    if (event.type === 'food_eaten') {
      feedback.play('eat');
      feedback.vibrate('light');
      return;
    }

    if (event.type === 'game_over') {
      feedback.play('game-over');
      feedback.vibrate('heavy');
      const wasBestScore = state.bestScore > lastPersistedBest;
      if (state.bestScore > lastPersistedBest) {
        storage.setBestScore(state.bestScore);
        lastPersistedBest = state.bestScore;
      }
      if (storage.addHistoryRecord) {
        const endedAt = now();
        storage.addHistoryRecord({
          score: state.score,
          isBestScore: wasBestScore,
          durationMs: Math.max(0, endedAt - (sessionStartedAt || endedAt)),
          foodsEaten: state.foodsEaten,
          fastestTickMs: state.tickMs,
          endedAt,
        });
      }
    }
  }

  return {
    getState() {
      return state;
    },
    start(initOptions = {}) {
      state = createInitialState(config, {
        ...initOptions,
        bestScore: storage.getBestScore(),
      });
      lastPersistedBest = state.bestScore;
      sessionStartedAt = now();
      return replaceState(startGame(state));
    },
    pause() {
      return replaceState(pauseGame(state));
    },
    resume() {
      return replaceState(resumeGame(state));
    },
    restart(initOptions = {}) {
      return replaceState(restartGame(state, config, initOptions));
    },
    direction(direction) {
      state = queueDirection(state, direction);
      return state;
    },
    step(stepOptions = {}) {
      return replaceState(tickGame(state, config, stepOptions));
    },
    share() {
      return share.share(state.score);
    },
    getHistoryRecords() {
      return storage.getHistoryRecords ? storage.getHistoryRecords() : [];
    },
    setScoreForTest(score) {
      state = {
        ...state,
        score,
      };
    },
  };
}

module.exports = {
  createGameApp,
};
