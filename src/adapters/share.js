function createShareAdapter(wxLike) {
  return {
    getSharePayload(score = 0) {
      return {
        title: `我在霓虹贪吃蛇拿到了 ${score} 分`,
        query: 'from=share',
      };
    },
    share(score = 0) {
      const payload = this.getSharePayload(score);
      if (wxLike && wxLike.shareAppMessage) {
        wxLike.shareAppMessage(payload);
      }
      return payload;
    },
  };
}

module.exports = {
  createShareAdapter,
};
