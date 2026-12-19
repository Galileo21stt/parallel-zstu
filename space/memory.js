/* AI-assisted reading, edited at authoring time. These are semantic anchors,
 * not a hidden photograph, photogrammetry, measurements or model inference in
 * the browser. The unreviewed guesses are deliberately not geometry inputs.
 * See SOURCES.md and the immutable first observation in the development log. */
'use strict';
globalThis.Wenyi=(()=>{
  const evidence={
    title:'绿荫丛中教学楼（1988年摄）',
    original:'https://alumni.zstu.edu.cn/info/1087/1084.htm',
    published:'2014-07-11',
    jpegSHA256:'0ffded69e49e55314c42cbe5122e8951a26e940888e3448dd9b3c47d73fea6bf',
    comparison:[
      ['另照 · 1 号楼','https://alumni.zstu.edu.cn/info/1087/1095.htm'],
      ['另照 · 1997 主楼','https://alumni.zstu.edu.cn/info/1087/1091.htm']
    ],
    // Coarse readings in the 800 x 600 publication frame, origin upper left.
    // The x extent of the row overlaps the steps in the IMAGE. Not a path test.
    tree:[593,575],lights:[[81,542],[753,555]],
    row:[[138,542],[706,523]],steps:[235,513],
    eave:[77,190], window:[270,221], edgeOfEvidence:359,
    visible:'树冠遮住楼的右侧。横向车列在画面里与台阶下沿重叠。',
    withdrawn:'不设定正中入口，不给车列中间预留轴线。不借别栋楼的窗和大门。',
    uncertain:'树后立面、楼号、尺度和通道宽度未核。图上重叠不能证明堵门。'
  };
  // One possible parallel projection. The light angle, feet, camera and depth
  // are working assumptions. They model visibility, not an inverse survey.
  const unit=18,baseY=500,pitch=9,yaw=-18;
  const a=yaw*Math.PI/180,q=pitch*Math.PI/180;
  const c=Math.cos(a),s=Math.sin(a);
  function floor([u,v]){
    const dx=(u-400)/unit,d=(v-baseY)/(unit*Math.sin(q));
    return [c*dx+s*d,0,c*d-s*dx];
  }
  function wall([u,v]){
    const x=(u-400)/(unit*c);
    return [x,((baseY-v)/unit+x*s*Math.sin(q))/Math.cos(q),0];
  }
  const tree=floor(evidence.tree),lights=evidence.lights.map(floor);
  const row=evidence.row.map(floor),step=floor(evidence.steps);
  const eave=wall(evidence.eave),windowCenter=wall(evidence.window);
  const edge=wall([evidence.edgeOfEvidence,0])[0];
  const aim={look:[0,(baseY-300)/(unit*Math.cos(q)),0],yaw,pitch,span:49,vertical:36.4};
  // Anchor the labels to the model. Both views use the same world coordinates.
  function views(removed){
    const foreground=removed?['树后留白',[5.1,9,0]]:['前景大树',[tree[0],10,tree[2]]];
    return [
      {aim,tags:[['照片可见的檐口',[eave[0]+4,eave[1],.44]],foreground]},
      {aim:{look:[-7,4,9],yaw:-32,pitch:54,span:57,vertical:41},
       tags:[['台阶前的车列',[row[0][0]+7,1.35,row[0][2]-.31]],foreground]}
    ];
  }
  return {evidence,tree,lights,row,step,eave,windowCenter,edge,views};
})();
