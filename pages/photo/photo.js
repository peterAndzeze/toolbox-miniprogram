var app = getApp();

var SIZES = [
  { name: '一寸', w: 295, h: 413, label: '25×35mm', mmW: 25, mmH: 35 },
  { name: '二寸', w: 413, h: 579, label: '35×49mm', mmW: 35, mmH: 49 },
  { name: '小一寸', w: 260, h: 378, label: '22×32mm', mmW: 22, mmH: 32 },
  { name: '小二寸', w: 413, h: 531, label: '35×45mm', mmW: 35, mmH: 45 },
  { name: '大一寸', w: 390, h: 567, label: '33×48mm', mmW: 33, mmH: 48 },
  { name: '护照', w: 390, h: 567, label: '33×48mm', mmW: 33, mmH: 48 },
  { name: '签证', w: 600, h: 600, label: '51×51mm', mmW: 51, mmH: 51 },
  { name: '社保卡', w: 358, h: 441, label: '26×32mm', mmW: 26, mmH: 32 }
];

var COLORS = [
  { name: '白色', value: '#FFFFFF' },
  { name: '蓝色', value: '#438EDB' },
  { name: '红色', value: '#D03030' },
  { name: '渐变蓝', value: 'gradient-blue' },
  { name: '渐变红', value: 'gradient-red' }
];

Page({
  data: {
    step: 'pick',
    imagePath: '',
    sizes: SIZES,
    colors: COLORS,
    sizeIdx: 0,
    colorIdx: 1,
    previewPath: '',
    cropX: 0,
    cropY: 0,
    cropScale: 1,
    savedPath: '',
    processing: false,
    showSizeSheet: false,
    showColorSheet: false,
    canvasW: 0,
    canvasH: 0
  },

  onLoad: function () {
    this.setData({
      adEnabled: app.globalData.adEnabled,
      bannerAdId: app.globalData.bannerAdId
    });
  },

  chooseImage: function () {
    var self = this;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      camera: 'front',
      success: function (res) {
        var path = res.tempFiles[0].tempFilePath;
        self.setData({ imagePath: path, step: 'edit' });
        self.generatePreview();
      }
    });
  },

  takePhoto: function () {
    var self = this;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['camera'],
      camera: 'front',
      success: function (res) {
        var path = res.tempFiles[0].tempFilePath;
        self.setData({ imagePath: path, step: 'edit' });
        self.generatePreview();
      }
    });
  },

  selectSize: function (e) {
    this.setData({ sizeIdx: e.currentTarget.dataset.i, showSizeSheet: false });
    this.generatePreview();
  },

  selectColor: function (e) {
    this.setData({ colorIdx: e.currentTarget.dataset.i, showColorSheet: false });
    this.generatePreview();
  },

  toggleSizeSheet: function () {
    this.setData({ showSizeSheet: !this.data.showSizeSheet, showColorSheet: false });
  },

  toggleColorSheet: function () {
    this.setData({ showColorSheet: !this.data.showColorSheet, showSizeSheet: false });
  },

  generatePreview: function () {
    if (!this.data.imagePath) return;
    var self = this;
    self.setData({ processing: true });

    var size = SIZES[self.data.sizeIdx];
    var color = COLORS[self.data.colorIdx];

    var scale = 2;
    var cw = size.w * scale;
    var ch = size.h * scale;
    self.setData({ canvasW: cw, canvasH: ch });

    setTimeout(function () {
      var query = wx.createSelectorQuery();
      query.select('#photoCanvas')
        .fields({ node: true, size: true })
        .exec(function (res) {
          if (!res[0] || !res[0].node) {
            self.setData({ processing: false });
            wx.showToast({ title: '请重试', icon: 'none' });
            return;
          }
          var canvas = res[0].node;
          var ctx = canvas.getContext('2d');
          canvas.width = cw;
          canvas.height = ch;

          if (color.value === 'gradient-blue') {
            var grd = ctx.createLinearGradient(0, 0, 0, ch);
            grd.addColorStop(0, '#5BA0E0');
            grd.addColorStop(1, '#3A7BD5');
            ctx.fillStyle = grd;
          } else if (color.value === 'gradient-red') {
            var grd2 = ctx.createLinearGradient(0, 0, 0, ch);
            grd2.addColorStop(0, '#E05B5B');
            grd2.addColorStop(1, '#C03030');
            ctx.fillStyle = grd2;
          } else {
            ctx.fillStyle = color.value;
          }
          ctx.fillRect(0, 0, cw, ch);

          var img = canvas.createImage();
          img.onload = function () {
            var iw = img.width;
            var ih = img.height;
            var ratio = size.w / size.h;
            var srcW, srcH, srcX, srcY;

            if (iw / ih > ratio) {
              srcH = ih;
              srcW = ih * ratio;
              srcX = (iw - srcW) / 2;
              srcY = 0;
            } else {
              srcW = iw;
              srcH = iw / ratio;
              srcX = 0;
              srcY = 0;
            }

            ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, cw, ch);

            wx.canvasToTempFilePath({
              canvas: canvas,
              x: 0,
              y: 0,
              width: cw,
              height: ch,
              destWidth: size.w,
              destHeight: size.h,
              fileType: 'jpg',
              quality: 0.95,
              success: function (res2) {
                self.setData({ previewPath: res2.tempFilePath, processing: false });
              },
              fail: function () {
                self.setData({ processing: false });
                wx.showToast({ title: '生成失败', icon: 'none' });
              }
            });
          };
          img.onerror = function () {
            self.setData({ processing: false });
            wx.showToast({ title: '图片加载失败', icon: 'none' });
          };
          img.src = self.data.imagePath;
        });
    }, 100);
  },

  savePhoto: function () {
    if (!this.data.previewPath) return;
    var self = this;

    wx.saveImageToPhotosAlbum({
      filePath: self.data.previewPath,
      success: function () {
        wx.showToast({ title: '已保存到相册', icon: 'success' });
        app.showInterstitialAd();
      },
      fail: function (err) {
        if (err.errMsg.indexOf('auth deny') >= 0 || err.errMsg.indexOf('authorize') >= 0) {
          wx.showModal({
            title: '需要权限',
            content: '请允许保存到相册',
            success: function (r) {
              if (r.confirm) wx.openSetting();
            }
          });
        }
      }
    });
  },

  saveLayout: function () {
    if (!this.data.previewPath) return;
    var self = this;

    app.showRewardedAd(function (rewarded) {
      if (!rewarded) {
        wx.showToast({ title: '观看完整视频后可保存', icon: 'none' });
        return;
      }
      self._doSaveLayout();
    });
  },

  _doSaveLayout: function () {
    var self = this;
    self.setData({ processing: true });

    var size = SIZES[self.data.sizeIdx];
    var gap = 20;
    var cols = size.w > 400 ? 2 : 4;
    var rows = cols === 4 ? 2 : 4;
    var pw = size.w * cols + gap * (cols + 1);
    var ph = size.h * rows + gap * (rows + 1);

    self.setData({ canvasW: pw, canvasH: ph });

    setTimeout(function () {
      var query = wx.createSelectorQuery();
      query.select('#photoCanvas')
        .fields({ node: true, size: true })
        .exec(function (res) {
          if (!res[0] || !res[0].node) {
            self.setData({ processing: false });
            return;
          }
          var canvas = res[0].node;
          var ctx = canvas.getContext('2d');
          canvas.width = pw;
          canvas.height = ph;

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, pw, ph);

          var img = canvas.createImage();
          img.onload = function () {
            for (var r = 0; r < rows; r++) {
              for (var c = 0; c < cols; c++) {
                var x = gap + c * (size.w + gap);
                var y = gap + r * (size.h + gap);
                ctx.drawImage(img, 0, 0, img.width, img.height, x, y, size.w, size.h);
              }
            }

            ctx.fillStyle = '#ccc';
            ctx.font = '12px sans-serif';
            ctx.fillText(size.name + ' ' + size.label + ' x' + (cols * rows), gap, ph - 8);

            wx.canvasToTempFilePath({
              canvas: canvas,
              fileType: 'jpg',
              quality: 0.95,
              success: function (res2) {
                self.setData({ processing: false });
                wx.saveImageToPhotosAlbum({
                  filePath: res2.tempFilePath,
                  success: function () {
                    wx.showToast({ title: '排版照已保存', icon: 'success' });
                    app.showInterstitialAd();
                  },
                  fail: function () {
                    wx.showToast({ title: '保存失败', icon: 'none' });
                  }
                });
              },
              fail: function () {
                self.setData({ processing: false });
              }
            });
          };
          img.src = self.data.previewPath;
        });
    }, 100);
  },

  reselect: function () {
    this.setData({ step: 'pick', imagePath: '', previewPath: '' });
  },

  onShareAppMessage: function () {
    return { title: '证件照制作 - 一键生成标准证件照', path: '/pages/photo/photo' };
  }
});
