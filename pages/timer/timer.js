var app = getApp();
Page({
  data: { mode: 'sw', time: 0, display: '00:00.00', running: false, laps: [], cdMin: '5', cdSec: '0', cdRemain: 0, cdDisplay: '05:00', cdOn: false },
  _timer: null,
  switchTab: function(e) { this.stop(); this.setData({ mode: e.currentTarget.dataset.m }); },
  startSw: function() {
    if (this.data.running) { clearInterval(this._timer); this.setData({ running: false }); return; }
    var s = Date.now() - this.data.time; var self = this;
    this._timer = setInterval(function() { var t = Date.now() - s; self.setData({ time: t, display: self.fmt(t) }); }, 30);
    this.setData({ running: true });
  },
  lap: function() { if (!this.data.running) return; var l = this.data.laps; l.unshift({ n: l.length+1, t: this.fmt(this.data.time) }); this.setData({ laps: l }); },
  resetSw: function() { this.stop(); this.setData({ time:0, display:'00:00.00', laps:[] }); },
  fmt: function(ms) {
    var m = Math.floor(ms/60000); var s = Math.floor((ms%60000)/1000); var c = Math.floor((ms%1000)/10);
    return (m<10?'0':'')+m+':'+(s<10?'0':'')+s+'.'+(c<10?'0':'')+c;
  },
  inputMin: function(e) { this.setData({ cdMin: e.detail.value }); },
  inputSec: function(e) { this.setData({ cdSec: e.detail.value }); },
  startCd: function() {
    if (this.data.cdOn) { clearInterval(this._timer); this.setData({ cdOn: false }); return; }
    var r = this.data.cdRemain > 0 ? this.data.cdRemain : (parseInt(this.data.cdMin)||0)*60 + (parseInt(this.data.cdSec)||0);
    if (r <= 0) { wx.showToast({ title:'请设置时间', icon:'none' }); return; }
    var start = Date.now(); var sr = r; var self = this;
    this._timer = setInterval(function() {
      var left = Math.max(0, sr - Math.floor((Date.now()-start)/1000));
      self.setData({ cdRemain: left, cdDisplay: (Math.floor(left/60)<10?'0':'')+Math.floor(left/60)+':'+(left%60<10?'0':'')+(left%60) });
      if (left <= 0) { clearInterval(self._timer); self.setData({ cdOn:false }); wx.vibrateLong(); wx.showToast({ title:'时间到!', icon:'success' }); app.showInterstitialAd(); }
    }, 200);
    this.setData({ cdOn: true, cdRemain: r });
  },
  resetCd: function() { this.stop(); var t = (parseInt(this.data.cdMin)||0)*60+(parseInt(this.data.cdSec)||0); this.setData({ cdRemain:0, cdDisplay:(Math.floor(t/60)<10?'0':'')+Math.floor(t/60)+':'+(t%60<10?'0':'')+(t%60), cdOn:false }); },
  stop: function() { clearInterval(this._timer); this.setData({ running:false, cdOn:false }); },
  adError: function(e) { console.log('广告加载失败', e.detail); },
  onUnload: function() { clearInterval(this._timer); }
})
