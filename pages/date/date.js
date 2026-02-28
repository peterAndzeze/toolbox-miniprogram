var app = getApp();
Page({
  data: { mode:'diff', startDate:'', endDate:'', diffR:null, cds:[], showAdd:false, newTitle:'', newDate:'' },
  onLoad: function() {
    var t = this.fmtDate(new Date());
    this.setData({ startDate:t, endDate:t, newDate:t });
    this.loadCds();
  },
  onShow: function() { this.loadCds(); },
  switchTab: function(e) { this.setData({ mode:e.currentTarget.dataset.m }); },
  onStartChange: function(e) { this.setData({ startDate:e.detail.value }); },
  onEndChange: function(e) { this.setData({ endDate:e.detail.value }); },
  calcDiff: function() {
    var s=new Date(this.data.startDate), e=new Date(this.data.endDate);
    var d = Math.round((e-s)/(864e5)), a=Math.abs(d);
    this.setData({ diffR:{ days:d, abs:a, weeks:Math.floor(a/7), hours:a*24 } });
    app.showInterstitialAd();
  },
  toggleAdd: function() { this.setData({ showAdd:!this.data.showAdd, newTitle:'' }); },
  inputTitle: function(e) { this.setData({ newTitle:e.detail.value }); },
  onNewDate: function(e) { this.setData({ newDate:e.detail.value }); },
  addCd: function() {
    var t=this.data.newTitle.trim(); if(!t){wx.showToast({title:'请输入名称',icon:'none'});return;}
    var l=wx.getStorageSync('countdowns')||[]; l.push({title:t,date:this.data.newDate,id:Date.now()});
    wx.setStorageSync('countdowns',l); this.setData({showAdd:false,newTitle:''}); this.loadCds();
  },
  removeCd: function(e) {
    var l=wx.getStorageSync('countdowns')||[]; l=l.filter(function(c){return c.id!==e.currentTarget.dataset.id;});
    wx.setStorageSync('countdowns',l); this.loadCds();
  },
  loadCds: function() {
    var l=wx.getStorageSync('countdowns')||[], today=new Date(); today.setHours(0,0,0,0);
    var r=l.map(function(c){ var t=new Date(c.date); t.setHours(0,0,0,0); var d=Math.round((t-today)/864e5);
      return {title:c.title,date:c.date,id:c.id,days:d,abs:Math.abs(d),label:d>0?'还有':d<0?'已过':'今天'}; });
    r.sort(function(a,b){return a.days-b.days;}); this.setData({cds:r});
  },
  fmtDate: function(d) { return d.getFullYear()+'-'+(d.getMonth()<9?'0':'')+(d.getMonth()+1)+'-'+(d.getDate()<10?'0':'')+d.getDate(); },
  adError: function(e) { console.log('广告加载失败', e.detail); }
})
