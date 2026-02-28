var app = getApp();
Page({
  data: { len:15, marks:[], calibrated:false },
  onLoad: function() {
    var info = wx.getWindowInfo(); var dpr = info.pixelRatio||2;
    var ppi = 160*dpr; this._cmPerPx = 2.54/ppi; this._sh = info.windowHeight;
    this.setData({ len: Math.min(15, Math.floor(this._sh*this._cmPerPx)) }); this.gen();
  },
  gen: function() {
    var m=[], c=this._cmPerPx, l=this.data.len;
    for(var cm=0;cm<=l;cm++) {
      m.push({v:cm,px:cm/c,type:'cm'});
      for(var mm=1;mm<10&&cm<l;mm++) m.push({v:cm+mm/10,px:(cm+mm/10)/c,type:mm==5?'half':'mm'});
    }
    this.setData({marks:m});
  },
  setLen: function(e) { this.setData({len:parseInt(e.currentTarget.dataset.n)}); this.gen(); },
  calibrate: function() {
    var self=this;
    wx.showModal({ title:'校准', content:'用1元硬币(25mm)对准刻度，输入屏幕显示的mm数', editable:true, placeholderText:'如 26',
      success:function(r) { if(r.confirm&&r.content){ var d=parseFloat(r.content); if(!d||d<=0)return;
        self._cmPerPx = self._cmPerPx*(25/d); self.setData({calibrated:true, len:Math.min(self.data.len,Math.floor(self._sh*self._cmPerPx))}); self.gen();
        wx.showToast({title:'校准完成',icon:'success'});
        app.showInterstitialAd();
      }}
    });
  },
  adError: function(e) { console.log('广告加载失败', e.detail); }
})
