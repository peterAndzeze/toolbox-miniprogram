var app = getApp();
Page({
  data: { mode:'dice', count:1, results:[], total:0, rolling:false, coinResult:'', coinIcon:'', flipping:false, history:[] },
  switchTab: function(e) { this.setData({ mode:e.currentTarget.dataset.m }); },
  setCount: function(e) { this.setData({ count:parseInt(e.currentTarget.dataset.n) }); },
  roll: function() {
    if (this.data.rolling) return; this.setData({ rolling:true }); wx.vibrateShort();
    var c=0; var self=this; var n=this.data.count;
    var t = setInterval(function() {
      var r=[]; for(var i=0;i<n;i++) r.push(Math.floor(Math.random()*6)+1);
      self.setData({ results:r }); c++;
      if(c>=10){ clearInterval(t); var s=0; for(var j=0;j<r.length;j++) s+=r[j];
        self.setData({ total:s, rolling:false });
        self.addLog('掷'+n+'个骰子', r.join('+')+' = '+s);
        app.showInterstitialAd();
      }
    }, 80);
  },
  flip: function() {
    if (this.data.flipping) return; this.setData({ flipping:true, coinResult:'' }); wx.vibrateShort();
    var c=0; var self=this;
    var t = setInterval(function() { self.setData({ coinIcon: c%2==0?'O':'X' }); c++;
      if(c>=12){ clearInterval(t); var r=Math.random()<0.5?'正面':'反面';
        self.setData({ coinResult:r, coinIcon:r=='正面'?'O':'X', flipping:false });
        self.addLog('抛硬币', r);
        app.showInterstitialAd();
      }
    }, 100);
  },
  addLog: function(a,r) { var h=this.data.history; var d=new Date(); h.unshift({ a:a,r:r,t:(d.getHours()<10?'0':'')+d.getHours()+':'+(d.getMinutes()<10?'0':'')+d.getMinutes() }); if(h.length>20)h.pop(); this.setData({ history:h }); },
  clearLog: function() { this.setData({ history:[] }); },
  adError: function(e) { console.log('广告加载失败', e.detail); }
})
