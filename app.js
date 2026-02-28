App({
  globalData: {
    adEnabled: false,
    bannerAdId: '',
    interstitialAdId: '',
    rewardedAdId: ''
  },
  interstitialAd: null,
  rewardedAd: null,
  adShowCount: 0,

  onLaunch: function () {
    if (this.globalData.adEnabled) {
      if (this.globalData.interstitialAdId && wx.createInterstitialAd) {
        this.interstitialAd = wx.createInterstitialAd({
          adUnitId: this.globalData.interstitialAdId
        });
        this.interstitialAd.onError(function (err) {
          console.log('插屏广告加载失败', err);
        });
      }
      if (this.globalData.rewardedAdId && wx.createRewardedVideoAd) {
        this.rewardedAd = wx.createRewardedVideoAd({
          adUnitId: this.globalData.rewardedAdId
        });
        this.rewardedAd.onError(function (err) {
          console.log('激励视频加载失败', err);
        });
      }
    }
  },

  showInterstitialAd: function () {
    if (!this.globalData.adEnabled) return;
    this.adShowCount++;
    if (this.adShowCount >= 3 && this.interstitialAd) {
      this.adShowCount = 0;
      this.interstitialAd.show().catch(function (err) {
        console.log('插屏广告显示失败', err);
      });
    }
  },

  showRewardedAd: function (callback) {
    if (!this.globalData.adEnabled || !this.rewardedAd) {
      if (callback) callback(true);
      return;
    }
    var self = this;
    var onClose = function (res) {
      self.rewardedAd.offClose(onClose);
      if (res && res.isEnded) {
        if (callback) callback(true);
      } else {
        if (callback) callback(false);
      }
    };
    self.rewardedAd.onClose(onClose);
    self.rewardedAd.show().catch(function () {
      self.rewardedAd.load().then(function () {
        self.rewardedAd.show();
      }).catch(function () {
        if (callback) callback(true);
      });
    });
  }
});
