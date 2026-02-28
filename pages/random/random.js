var app = getApp();
Page({
  data: { mode:'num', min:'1', max:'100', count:'1', nums:[], anim:false, drawInput:'', items:[], drawResult:'', drawAnim:false },
  switchTab: function(e) { this.setData({ mode:e.currentTarget.dataset.m }); },
  inputMin: function(e) { this.setData({ min:e.detail.value }); },
  inputMax: function(e) { this.setData({ max:e.detail.value }); },
  inputCount: function(e) { this.setData({ count:e.detail.value }); },
  gen: function() {
    var lo=parseInt(this.data.min)||0, hi=parseInt(this.data.max)||100, n=Math.min(parseInt(this.data.count)||1,20);
    if(lo>hi){ wx.showToast({title:'最小值不能大于最大值',icon:'none'}); return; }
    this.setData({ anim:true }); wx.vibrateShort(); var c=0,self=this;
    var t=setInterval(function(){ var r=[]; for(var i=0;i<n;i++) r.push(Math.floor(Math.random()*(hi-lo+1))+lo);
      self.setData({nums:r}); c++; if(c>=12){ clearInterval(t); self.setData({anim:false}); app.showInterstitialAd(); }
    },60);
  },
  inputDraw: function(e) { this.setData({ drawInput:e.detail.value }); },
  addItem: function() { var t=this.data.drawInput.trim(); if(!t){wx.showToast({title:'请输入',icon:'none'});return;} var l=this.data.items; l.push(t); this.setData({items:l,drawInput:''}); },
  removeItem: function(e) { var l=this.data.items; l.splice(e.currentTarget.dataset.i,1); this.setData({items:l}); },
  preset: function(e) {
    var p = { lunch:['火锅','烧烤','麻辣烫','快餐','面条','饺子','盖浇饭','沙拉'], yesno:['做','不做','再想想'], week:['周一','周二','周三','周四','周五','周六','周日'] };
    this.setData({ items: p[e.currentTarget.dataset.t]||[], drawResult:'' });
  },
  draw: function() {
    var l=this.data.items; if(l.length<2){wx.showToast({title:'至少2个选项',icon:'none'});return;}
    this.setData({drawAnim:true,drawResult:''}); wx.vibrateShort(); var c=0,self=this;
    var t=setInterval(function(){ self.setData({drawResult:l[Math.floor(Math.random()*l.length)]}); c++; if(c>=18){clearInterval(t);self.setData({drawAnim:false});wx.vibrateShort();app.showInterstitialAd();} },80);
  },
  clearItems: function() { this.setData({items:[],drawResult:''}); },
  adError: function(e) { console.log('广告加载失败', e.detail); }
})
