const BEST_SCORE_KEY = 'snake.bestScore';
const HISTORY_KEY = 'snake.historyRecords';
const HISTORY_LIMIT = 10;

function createStorageAdapter(wxLike) {
  return {
    getBestScore() {
      try {
        const value = wxLike && wxLike.getStorageSync ? wxLike.getStorageSync(BEST_SCORE_KEY) : 0;
        return Number.isFinite(Number(value)) ? Number(value) : 0;
      } catch (error) {
        return 0;
      }
    },
    setBestScore(score) {
      try {
        if (wxLike && wxLike.setStorageSync) {
          wxLike.setStorageSync(BEST_SCORE_KEY, score);
        }
      } catch (error) {
        // Local storage failures should not interrupt gameplay.
      }
    },
    getHistoryRecords() {
      try {
        const value = wxLike && wxLike.getStorageSync ? wxLike.getStorageSync(HISTORY_KEY) : [];
        return Array.isArray(value) ? value.slice(0, HISTORY_LIMIT) : [];
      } catch (error) {
        return [];
      }
    },
    addHistoryRecord(record) {
      try {
        if (!wxLike || !wxLike.setStorageSync) return;
        const current = this.getHistoryRecords();
        wxLike.setStorageSync(HISTORY_KEY, [record, ...current].slice(0, HISTORY_LIMIT));
      } catch (error) {
        // History is helpful but non-critical.
      }
    },
  };
}

module.exports = {
  BEST_SCORE_KEY,
  HISTORY_KEY,
  HISTORY_LIMIT,
  createStorageAdapter,
};
