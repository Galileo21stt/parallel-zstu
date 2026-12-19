/* Separate interpretive layer, never merged into the OSM source.
 * Heights and architectural detail are NOT surveys. See SOURCES.md.
 */
'use strict';
globalThis.Study = (() => {
  const refs = {
    library:['信息中心开工方案，弧形、12 层及 55 m','2001','中 · 方案高度，非现状测量','https://news.zstu.edu.cn/info/1003/19206.htm'],
    labHeight:['第二综合实验楼开工，主楼 73.5 m、裙楼 22.5 m','2014','中 · 报道高度，未测量','https://news.zstu.edu.cn/info/1015/4001.htm'],
    lab:['第二综合实验楼验收，主 19 层、两裙 5 层','2014 / 2016','中 · 主裙关系，分界低','https://news.zstu.edu.cn/info/1015/4009.htm'],
    court:['教学庭院、连廊及层次，照片目测','2015 / 2024 发布资料','低 · 高度仅表现体量','https://www.zstu.edu.cn/info/1084/1224.htm'],
    mass:['公开平面加类型化体量，占位假设','2026 作品设定','低 · 未核实','https://www.openstreetmap.org/copyright'],
    axis:['南侧航拍，主轴、广场、绿化及水景相对关系','2024 发布','低 · 表现性简化','https://alumni.zstu.edu.cn/info/1099/2160.htm'],
    facade:['图书馆正面，网格、檐口及玻璃端部','2025 发布','低 · 尺寸示意','https://alumni.zstu.edu.cn/info/1099/2150.htm'],
    early:['下沙建设记录，信息中心、东西教学楼、广场初现与水面','2003','高 · 文字有据；形体低','https://news.zstu.edu.cn/info/1103/32692.htm']
  };
  const court=[11,12,13,14,20,21,22,23];
  const h={1:16,9:14,10:22,15:19,16:19,17:21,18:7,19:18,24:13,25:55,
    26:23,28:19,32:14,36:22,37:19,38:9,60:73.5,61:20,62:13,63:12,64:21,65:18};
  const entries=Array.from({length:65},(_,index)=>{
    const i=index+1,code='B'+String(i).padStart(2,'0');
    const source=i===25?'library':i===60?'lab':court.includes(i)?'court':'mass';
    const estimate=h[i]??(court.includes(i)?21:20);
    return [code,{estimate,source,verifiedHeight:false,...(i===60?{heightSource:'labHeight'}:{})}];
  });
  return {buildings:Object.fromEntries(entries),refs,
    details:{libraryCanopy:{h:14,source:'facade'},labWings:{h:22.5,source:'lab',heightSource:'labHeight'},
      axis:{source:'axis'},plaza:{source:'axis'},vegetation:{source:'axis'}}};
})();
