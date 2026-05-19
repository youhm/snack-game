function createFeedbackAdapter(wxLike) {
  return {
    play(name) {
      if (!wxLike || !wxLike.createInnerAudioContext) {
        return;
      }
      try {
        const audio = wxLike.createInnerAudioContext();
        audio.src = `assets/audio/${name}.mp3`;
        audio.play();
      } catch (error) {
        // Feedback is optional; unsupported audio should not break gameplay.
      }
    },
    vibrate(type = 'light') {
      if (!wxLike || !wxLike.vibrateShort) {
        return;
      }
      try {
        wxLike.vibrateShort({ type });
      } catch (error) {
        // Some devices do not support vibration.
      }
    },
  };
}

module.exports = {
  createFeedbackAdapter,
};
