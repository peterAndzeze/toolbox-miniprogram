var unitData = {
  length: { units:['毫米','厘米','米','千米','英寸','英尺','英里'], base:[0.001,0.01,1,1000,0.0254,0.3048,1609.344] },
  weight: { units:['克','千克','吨','磅','盎司','斤'], base:[0.001,1,1000,0.453592,0.0283495,0.5] },
  temp: { units:['摄氏度C','华氏度F','开尔文K'], special:true }
};
Page({
  data: { cat:'length', cats:['length','weight','temp'], catNames:['长度','重量','温度'], units:[], from:0, to:1, val:'', result:'' },
  onLoad: function() { this.load(); },
  switchCat: function(e) { this.setData({ cat:e.currentTarget.dataset.c, from:0, to:1, val:'', result:'' }); this.load(); },
  load: function() { this.setData({ units: unitData[this.data.cat].units }); },
  changeFrom: function(e) { this.setData({ from:parseInt(e.detail.value) }); this.calc(); },
  changeTo: function(e) { this.setData({ to:parseInt(e.detail.value) }); this.calc(); },
  input: function(e) { this.setData({ val:e.detail.value }); this.calc(); },
  swap: function() { this.setData({ from:this.data.to, to:this.data.from, val:this.data.result }); this.calc(); },
  calc: function() {
    var v = parseFloat(this.data.val); if(isNaN(v)){ this.setData({ result:'' }); return; }
    var c = this.data.cat, f = this.data.from, t = this.data.to, r;
    if(c=='temp') {
      var cel = f==0?v : f==1?(v-32)*5/9 : v-273.15;
      r = t==0?cel : t==1?cel*9/5+32 : cel+273.15;
    } else { var d=unitData[c]; r = v*d.base[f]/d.base[t]; }
    this.setData({ result: Math.abs(r)>=1e6||( Math.abs(r)<0.001&&r!==0) ? r.toExponential(4) : parseFloat(r.toFixed(6))+'' });
  },
  adError: function(e) { console.log('广告加载失败', e.detail); }
})
