var tools = [
  { id: 'health', name: '健康打卡', icon: '💚', desc: '每日健康习惯', bg: '#43b37f' },
  { id: 'bmi', name: 'BMI计算', icon: '🏃', desc: '身体质量指数', bg: '#FF6B6B' },
  { id: 'timer', name: '计时器', icon: '⏱', desc: '倒计时/秒表', bg: '#4ECDC4' },
  { id: 'dice', name: '掷骰子', icon: '🎲', desc: '骰子/硬币', bg: '#45B7D1' },
  { id: 'converter', name: '单位换算', icon: '🔄', desc: '长度重量温度', bg: '#96CEB4' },
  { id: 'random', name: '随机抽签', icon: '🎯', desc: '随机数/抽签', bg: '#C39BD3' },
  { id: 'date', name: '日期计算', icon: '📅', desc: '天数/倒数日', bg: '#DDA0DD' },
  { id: 'score', name: '记分板', icon: '📊', desc: '比赛计分', bg: '#98D8C8' },
  { id: 'ruler', name: '尺子', icon: '📏', desc: '屏幕测量', bg: '#F7DC6F' }
];

var app = getApp();

Page({
  data: {
    tools: tools,
    adEnabled: false,
    bannerAdId: ''
  },
  onLoad: function () {
    this.setData({
      adEnabled: app.globalData.adEnabled,
      bannerAdId: app.globalData.bannerAdId
    });
  },
  goTool: function (e) {
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/' + id + '/' + id });
  },
  goPhoto: function () {
    wx.navigateTo({ url: '/pages/photo/photo' });
  },
  adError: function (e) {
    console.log('广告加载失败', e.detail);
  },
  onShareAppMessage: function () {
    return { title: '日常工具箱 - 证件照制作 & 实用工具', path: '/pages/index/index' };
  }
});
