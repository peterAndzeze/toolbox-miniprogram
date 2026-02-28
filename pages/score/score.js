var app = getApp();
Page({
  data: { players:[], showAdd:false, newName:'', history:[] },
  onLoad: function() { this.setData({ players: wx.getStorageSync('score_players')||[] }); },
  toggleAdd: function() { this.setData({ showAdd:!this.data.showAdd, newName:'' }); },
  inputName: function(e) { this.setData({ newName:e.detail.value }); },
  addPlayer: function() {
    var n=this.data.newName.trim(); if(!n){wx.showToast({title:'请输入名称',icon:'none'});return;}
    var l=this.data.players; l.push({name:n,score:0,id:Date.now()}); this.setData({players:l,showAdd:false,newName:''}); this.save();
  },
  removePlayer: function(e) { var l=this.data.players.filter(function(p){return p.id!==e.currentTarget.dataset.id;}); this.setData({players:l}); this.save(); },
  addScore: function(e) {
    var id=e.currentTarget.dataset.id, v=parseInt(e.currentTarget.dataset.v), l=this.data.players;
    for(var i=0;i<l.length;i++) if(l[i].id===id){ l[i].score+=v; var h=this.data.history;
      h.unshift({name:l[i].name,d:(v>0?'+':'')+v,s:l[i].score}); if(h.length>30)h.pop(); this.setData({players:l,history:h}); break; }
    this.save();
    app.showInterstitialAd();
  },
  resetAll: function() { wx.showModal({title:'确认归零?',success:function(r){if(r.confirm){var l=this.data.players.map(function(p){return{name:p.name,score:0,id:p.id};}); this.setData({players:l,history:[]}); this.save();}}.bind(this)}); },
  clearAll: function() { wx.showModal({title:'确认清空?',success:function(r){if(r.confirm){this.setData({players:[],history:[]}); this.save();}}.bind(this)}); },
  save: function() { wx.setStorageSync('score_players',this.data.players); },
  adError: function(e) { console.log('广告加载失败', e.detail); }
})
