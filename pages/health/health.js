var defaultTasks = [
  { id: 'water1', name: '喝水 第1杯', icon: '💧', group: 'water' },
  { id: 'water2', name: '喝水 第2杯', icon: '💧', group: 'water' },
  { id: 'water3', name: '喝水 第3杯', icon: '💧', group: 'water' },
  { id: 'water4', name: '喝水 第4杯', icon: '💧', group: 'water' },
  { id: 'water5', name: '喝水 第5杯', icon: '💧', group: 'water' },
  { id: 'water6', name: '喝水 第6杯', icon: '💧', group: 'water' },
  { id: 'water7', name: '喝水 第7杯', icon: '💧', group: 'water' },
  { id: 'water8', name: '喝水 第8杯', icon: '💧', group: 'water' },
  { id: 'exercise', name: '运动30分钟', icon: '🏃', group: 'move' },
  { id: 'stand', name: '站立休息', icon: '🧍', group: 'move' },
  { id: 'fruit', name: '吃水果', icon: '🍎', group: 'eat' },
  { id: 'sleep', name: '23点前睡觉', icon: '😴', group: 'rest' },
  { id: 'eye', name: '眼保健操', icon: '👁', group: 'rest' },
  { id: 'walk', name: '饭后散步', icon: '🚶', group: 'move' }
];

function getToday() {
  var d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate();
}

function calcStreak(records) {
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var streak = 0;
  for (var i = 0; i < 365; i++) {
    var d = new Date(today); d.setDate(d.getDate() - i);
    var key = d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate();
    var rec = records[key];
    if (rec && rec.length > 0) { streak++; } else if (i > 0) { break; }
  }
  return streak;
}

Page({
  data: {
    today: '',
    tasks: [],
    done: [],
    total: 0,
    doneCount: 0,
    percent: 0,
    streak: 0,
    waterCount: 0,
    waterTotal: 8,
    motivate: '',
    weekDays: [],
    showCustom: false,
    customName: ''
  },

  onLoad: function () {
    var today = getToday();
    var records = wx.getStorageSync('health_records') || {};
    var done = records[today] || [];
    var customTasks = wx.getStorageSync('health_custom_tasks') || [];
    var allTasks = defaultTasks.concat(customTasks);
    var tasks = allTasks.map(function (t) {
      return { id: t.id, name: t.name, icon: t.icon, group: t.group, checked: done.indexOf(t.id) >= 0 };
    });
    var doneCount = done.length;
    var total = tasks.length;
    var waterDone = 0;
    for (var i = 0; i < done.length; i++) { if (done[i].indexOf('water') === 0) waterDone++; }

    this.setData({
      today: today,
      tasks: tasks,
      done: done,
      total: total,
      doneCount: doneCount,
      percent: total > 0 ? Math.round(doneCount / total * 100) : 0,
      streak: calcStreak(records),
      waterCount: waterDone,
      motivate: this.getMotivate(doneCount, total),
      weekDays: this.getWeekDays(records)
    });
  },

  onShow: function () {
    this.onLoad();
  },

  toggle: function (e) {
    var id = e.currentTarget.dataset.id;
    var records = wx.getStorageSync('health_records') || {};
    var today = this.data.today;
    var done = records[today] || [];
    var idx = done.indexOf(id);
    if (idx >= 0) {
      done.splice(idx, 1);
    } else {
      done.push(id);
      wx.vibrateShort();
    }
    records[today] = done;
    wx.setStorageSync('health_records', records);

    var tasks = this.data.tasks.map(function (t) {
      return { id: t.id, name: t.name, icon: t.icon, group: t.group, checked: done.indexOf(t.id) >= 0 };
    });
    var doneCount = done.length;
    var total = tasks.length;
    var waterDone = 0;
    for (var i = 0; i < done.length; i++) { if (done[i].indexOf('water') === 0) waterDone++; }

    this.setData({
      tasks: tasks,
      done: done,
      doneCount: doneCount,
      percent: total > 0 ? Math.round(doneCount / total * 100) : 0,
      streak: calcStreak(records),
      waterCount: waterDone,
      motivate: this.getMotivate(doneCount, total),
      weekDays: this.getWeekDays(records)
    });

    if (doneCount === total && total > 0) {
      wx.showToast({ title: '今日全部完成!', icon: 'success' });
    }
  },

  getMotivate: function (done, total) {
    if (total === 0) return '添加任务开始打卡吧';
    var p = done / total;
    if (p === 0) return '新的一天，从第一个打卡开始';
    if (p < 0.3) return '不错的开始，继续加油';
    if (p < 0.6) return '已经完成一半啦，坚持';
    if (p < 1) return '马上就全部完成了';
    return '太棒了，今日满分!';
  },

  getWeekDays: function (records) {
    var result = [];
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var labels = ['日', '一', '二', '三', '四', '五', '六'];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(today); d.setDate(d.getDate() - i);
      var key = d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate();
      var rec = records[key] || [];
      result.push({
        label: labels[d.getDay()],
        date: d.getDate(),
        done: rec.length > 0,
        isToday: i === 0
      });
    }
    return result;
  },

  toggleCustom: function () {
    this.setData({ showCustom: !this.data.showCustom, customName: '' });
  },

  inputCustom: function (e) {
    this.setData({ customName: e.detail.value });
  },

  addCustomTask: function () {
    var name = this.data.customName.trim();
    if (!name) { wx.showToast({ title: '请输入任务名', icon: 'none' }); return; }
    var customs = wx.getStorageSync('health_custom_tasks') || [];
    var id = 'custom_' + Date.now();
    customs.push({ id: id, name: name, icon: '✅', group: 'custom' });
    wx.setStorageSync('health_custom_tasks', customs);
    this.setData({ showCustom: false, customName: '' });
    this.onLoad();
  },

  removeCustom: function (e) {
    var id = e.currentTarget.dataset.id;
    var customs = wx.getStorageSync('health_custom_tasks') || [];
    customs = customs.filter(function (t) { return t.id !== id; });
    wx.setStorageSync('health_custom_tasks', customs);
    // 同时从今日记录中移除
    var records = wx.getStorageSync('health_records') || {};
    var today = this.data.today;
    var done = records[today] || [];
    done = done.filter(function (d) { return d !== id; });
    records[today] = done;
    wx.setStorageSync('health_records', records);
    this.onLoad();
  },

  onShareAppMessage: function () {
    return {
      title: '我在坚持健康打卡，已连续' + this.data.streak + '天',
      path: '/pages/health/health'
    };
  }
})
