var app = getApp();
Page({
  data: { height: '', weight: '', done: false, bmi: '', level: '', tip: '', color: '', history: [] },
  onLoad: function() {
    this.setData({ history: wx.getStorageSync('bmi_history') || [] });
  },
  inputH: function(e) { this.setData({ height: e.detail.value }); },
  inputW: function(e) { this.setData({ weight: e.detail.value }); },
  calc: function() {
    var h = parseFloat(this.data.height);
    var w = parseFloat(this.data.weight);
    if (!h || !w || h <= 0 || w <= 0) { wx.showToast({ title: '请输入有效数值', icon: 'none' }); return; }
    var bmi = (w / (h / 100 * h / 100)).toFixed(1);
    var level, tip, color;
    if (bmi < 18.5) { level = '偏瘦'; tip = '建议增加营养摄入'; color = '#45B7D1'; }
    else if (bmi < 24) { level = '正常'; tip = '身材标准，继续保持'; color = '#4ECDC4'; }
    else if (bmi < 28) { level = '偏胖'; tip = '建议控制饮食多运动'; color = '#F39C12'; }
    else { level = '肥胖'; tip = '建议咨询医生制定计划'; color = '#FF6B6B'; }
    this.setData({ done: true, bmi: bmi, level: level, tip: tip, color: color });
    var list = this.data.history;
    list.unshift({ bmi: bmi, level: level, date: new Date().toLocaleDateString() });
    if (list.length > 10) list = list.slice(0, 10);
    this.setData({ history: list });
    wx.setStorageSync('bmi_history', list);
    // 触发插屏广告
    app.showInterstitialAd();
  },
  reset: function() { this.setData({ height: '', weight: '', done: false }); },
  adError: function(e) { console.log('广告加载失败', e.detail); }
})
