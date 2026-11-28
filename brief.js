'use strict';

const notes = [
  [
    "先用摄像头的掌心、胸口和眼睛解释人怎样控制游戏，再看索尼角色怎样独立打球、两台电脑怎样同局、运动怎样变成食物份量。",
    "直接翻页进入运动馆赛道。",
    [
      "src/vision/poseTracker.ts",
      "src/mirror/capture.ts"
    ],
    "约 15 秒"
  ],
  [
    "六个站点可以原地查看。今天从体感挑战、小贝和对战擂台讲起，最后把一次运动记录带回赛后厨房。",
    "点感兴趣的站点，再用右箭头进入掌心实验。",
    [
      "src/pages/LobbyPage.tsx"
    ],
    "约 20 秒"
  ],
  [
    "全身姿态模型估计 33 个身体关键点。挥球从中取左腕 15、左食指 19、左小指 17；右手对应 16、20、18。以手腕为锚点，分别加上两个指尖方向的短位移。每个方向最多采用 28% 的有限长度向量，并随指尖可信程度减弱。指尖都不可靠时仍有手腕可用。手腕可信度低于 0.5 时，项目把这只手的掌心标为无效。 两掌都有效时，游戏取两掌中点作为原始控制位置。",
    "依次挡住食指、两指和手腕。请同学解释最后两种情况为什么一个仍有黄点，另一个没有。 固定左掌，把右掌移 60 个单位，中点只移 30 个。",
    [
      "src/vision/poseTracker.ts#L237",
      "src/vision/swingStability.ts#L14",
      "src/vision/swingStability.ts#L51"
    ],
    "约 60 秒"
  ],
  [
    "肩 11、12 和髋 23、24 各取一个中点。从肩到髋走 30%，横纵坐标都做同样的插值。图中只列纵坐标，画面向下数值增大。髋不可靠时，原算法在归一化坐标里按肩宽的 36% 从肩中点向下估算。任意一肩不可靠，本次胸口无效。",
    "先挥臂，再下蹲，比较粉点的高度。勾选裁掉髋部，观察切换成肩宽估算后，哪条测量线还能画出来。",
    [
      "src/vision/poseTracker.ts#L157",
      "src/config/gameConfig.ts"
    ],
    "约 65 秒"
  ],
  [
    "摄像头面部模型分别估计左右眼的闭合分数。半眨的示例为 0.40，乘 1.35 得 0.54，角色开度为 0.46。打开镜像会交换两侧。摄像头同时可提供头部方向，项目用它带动转头；这条链路没有估算玩家注视屏幕上的哪一点。大厅的“左右张望”另由动作进度驱动角色眼球和头部。",
    "先切半眨，再开关镜像。切到小贝自己张望，比较动作前段和后段的眼球与转头方向。",
    [
      "src/mirror/motion.ts#L72",
      "src/mirror/PagePet.tsx#L241",
      "src/mirror/petIdle.ts#L24"
    ],
    "约 70 秒"
  ],
  [
    "这是电脑对手自己的挥球场。决策器从还没吃掉的豆里选离自己最近的一颗。3D 演员按目标距离和高度选动作，由虚拟相机把动画中的双掌和胸口投影回赛场。课件用两张真实角色姿态和三颗教学豆，最后把挥击定格的控制点传给原项目挥球引擎，读取实际得分。真人和对手各记各的分。",
    "先让学生在三颗豆里找最近的一颗，再点挥向目标。请学生预测分数，最后点查看判分。",
    [
      "src/engine/computerRival.ts#L59",
      "src/sports/SportsActor.ts#L325",
      "src/modes/swing/swingMode.ts#L243"
    ],
    "约 65 秒"
  ],
  [
    "这页由浏览器离线演示原项目的联机协议。游戏的联机版通过六位房间码组队。两人准备后服务器生成同一局的随机种子，体感局在本机校准后统一开赛。相同配置和种子给两端相同的初始布置，后续动作和本地比分由各自的游戏决定。服务器接收比分并广播。",
    "依次点准备、同步开赛和交换比分，对比相同的开场与各自的结果。",
    [
      "server/duels.mjs#L34",
      "server/duels.mjs#L85",
      "server/duels.mjs#L110"
    ],
    "约 40 秒"
  ],
  [
    "项目以各玩法的预设运动强度乘体重和有效小时数，四舍五入得到估计千卡。食物部分再用这份热量除以每份热量。每颗草莓按 12 克，每 100 克按 32 千卡，一颗约 3.84 千卡。三个食物数值是同一份热量的三种表示。",
    "先读出一种食物的份量，再只改时长，看看三种份量怎样一起变化。",
    [
      "src/rewards/grading.ts#L37",
      "src/components/FoodEnergy.tsx#L7",
      "src/components/FoodEnergy.tsx#L21"
    ],
    "约 45 秒"
  ],
  [
    "回到实机。可以请一位同学做动作，让其他同学判断这时系统在读手掌、胸口还是眼睛。结算后再看食物份量。",
    "可点实机入口，或展示二维码。",
    [
      "src/vision/poseTracker.ts",
      "src/components/FoodEnergy.tsx"
    ],
    "实机接力"
  ]
];
const cvColors = {ink:'#18243c', navy:'#233951', cyan:'#8ae9e5', pink:'#fa80ab', yellow:'#ffda4a', white:'#fffaf1'};
function labelSvg(parent,x,y,text,attrs={}) {
  return svgElement('text',{x,y,fill:cvColors.white,'font-size':19,'font-weight':750,...attrs},parent,text);
}
function lineSvg(parent,points,color,width=3,extra={}) {
  return svgElement('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:color,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round',...extra},parent);
}
function dotSvg(parent,point,r,color,extra={}) {
  return svgElement('circle',{cx:point[0],cy:point[1],r,fill:color,...extra},parent);
}
function choices(attribute, onSelect) {
  const buttons=$$('[data-'+attribute+']');
  for(const button of buttons) button.addEventListener('click',()=>{
    for(const option of buttons) option.setAttribute('aria-pressed',String(option===button));
    onSelect(button.getAttribute('data-'+attribute));
    chime();
  });
}

// Normalized detector output is represented by a fixed teaching pose.
const bodyPoints=[[110,63],[114,58],[117,58],[120,59],[106,58],[103,59],[100,60],[124,64],[96,65],[113,69],[105,69],
  [131,91],[87,91],[146,114],[66,130],[155,123],[58,156],[157,119],[54,158],[161,121],[57,163],[159,126],[61,159],
  [125,165],[94,165],[136,215],[79,214],[143,270],[75,270],[140,274],[78,274],[153,277],[66,277]];
const bodyLinks=[[0,1,2,3,7],[0,4,5,6,8],[9,10],[11,12,24,23,11],[11,13,15,17,19,15,21],[12,14,16,18,20,16,22],[23,25,27,29,31,27],[24,26,28,30,32,28]];
const bodyMap=$('#body-map');
svgElement('path',{d:'M43 69V40H66M148 40H174V65M43 256V283H64M151 283H174V260',fill:'none',stroke:'#7994a6','stroke-width':2},bodyMap);
svgElement('ellipse',{cx:109,cy:61,rx:18,ry:22,fill:'#526980',stroke:'#7f95a8','stroke-width':1},bodyMap);
svgElement('polygon',{points:'87,91 131,91 125,165 94,165',fill:'#425c72'},bodyMap);

for(const indices of bodyLinks) lineSvg(bodyMap,indices.map(i=>bodyPoints[i]),'#8da9be',3);
bodyPoints.forEach((point,i)=>dotSvg(bodyMap,point,[15,17,19].includes(i)?3.5:2.6,[15,17,19].includes(i)?cvColors.yellow:cvColors.cyan));
dotSvg(bodyMap,[157,122],14,'none',{stroke:cvColors.yellow,'stroke-width':2,'stroke-dasharray':'4 3'});
labelSvg(bodyMap,109,308,'33 个点',{'text-anchor':'middle',fill:cvColors.cyan});
const wrist=[355,273],indexTip=[298,81],pinkyTip=[437,116],magnification=2450;
function palmInput([x,y],visibility) {
  return {x:.5+(x-wrist[0])/magnification,y:.5+(y-wrist[1])/magnification,visibility};
}
function showPalm(state) {
  const quality = {
    clear:[1,1,1], one:[1,.12,1], covered:[1,.12,.12], wrist:[.12,1,1]
  }[state];
  const points = [wrist,indexTip,pinkyTip];
  const sample = VisionRules.stableSwingPalm(...points.map((point,i)=>palmInput(point,quality[i])));
  const inputs=$('#finger-measures'), out=$('#palm-mark');
  inputs.replaceChildren(); out.replaceChildren();
  const labels = [[wrist,[291,293],[253,293],'手腕'],[indexTip,[268,66],[238,66],'食指'],[pinkyTip,[466,99],[494,99],'小指']];
  labels.forEach(([point,elbow,end,name],i)=>{
    const reliable=quality[i]>.5, color=reliable?cvColors.cyan:'#a5b0bd';
    if(i>0) lineSvg(inputs,[wrist,point],color,2,{'stroke-dasharray':'5 6',opacity: reliable ? .85 : .25});
    if(!reliable) svgElement('rect',{x:point[0]-19,y:point[1]-17,width:38,height:34,rx:4,fill:'#233142',stroke:color,'stroke-dasharray':'4 3'},inputs);
    dotSvg(inputs,point,6,reliable?color:'none',{stroke:color,'stroke-width':2});
    lineSvg(inputs,[point,elbow,end],color,1.8);
    labelSvg(inputs,end[0],end[1]-7,name,{fill:color,'text-anchor':i===2?'start':'end'});
  });
  if(sample.valid){
    const palm=[wrist[0]+(sample.nx-.5)*magnification,wrist[1]+(sample.ny-.5)*magnification];
    dotSvg(out,palm,12,'none',{stroke:cvColors.yellow,'stroke-width':3});
    dotSvg(out,palm,4,cvColors.yellow);
    lineSvg(out,[palm,[467,palm[1]],[485,palm[1]-15]],cvColors.yellow,2);
    labelSvg(out,490,palm[1]-13,'估出的掌心',{fill:cvColors.yellow});
  } else {
    labelSvg(out,444,241,'掌心无效',{fill:cvColors.pink});
  }
  $('#palm-reading').textContent={
    clear:'两个指尖都可靠。黄点从手腕向两指之间移动。',
    one:'食指被挡住，只有小指贡献位移。黄点朝小指一侧偏。',
    covered:'两个指尖都被挡住，位移归零。黄点仍能落在可靠的手腕上。',
    wrist:'手腕被遮住，失去了计算起点。这只手没有有效掌心，这一帧也算不出双掌中点。'
  }[state];
}
choices('fingers',showPalm); showPalm('clear');

const bodyPoses={
  stand:{leftShoulder:[166,110],rightShoulder:[248,106],leftHip:[180,223],rightHip:[237,220],leftElbow:[149,159],rightElbow:[264,157],leftWrist:[134,195],rightWrist:[278,195],leftKnee:[172,285],rightKnee:[248,284]},
  wave:{leftShoulder:[166,110],rightShoulder:[248,106],leftHip:[180,223],rightHip:[237,220],leftElbow:[124,108],rightElbow:[264,157],leftWrist:[111,50],rightWrist:[278,195],leftKnee:[172,285],rightKnee:[248,284]},
  crouch:{leftShoulder:[164,172],rightShoulder:[246,168],leftHip:[176,269],rightHip:[233,266],leftElbow:[137,203],rightElbow:[272,198],leftWrist:[123,228],rightWrist:[284,223],leftKnee:[143,292],rightKnee:[269,289]}
};
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
let bodyFrame=0,shownBody=bodyPoses.stand;
function drawTorso(pose){
  const g=$('#chest-figure');g.replaceChildren();
  const {leftShoulder:ls,rightShoulder:rs,leftHip:lh,rightHip:rh,leftElbow:le,rightElbow:re,leftKnee:lk,rightKnee:rk,leftWrist:lw,rightWrist:rw}=pose;
  const s=mid(ls,rs),h=mid(lh,rh),ratio=VisionRules.TRACKING_CONFIG.chestShoulderToHipRatio;
  const cropped=$('#crop-hips').checked;
  const width=Math.hypot((ls[0]-rs[0])/570,(ls[1]-rs[1])/375);
  const offset=width*.36*375;
  const chest=cropped?[s[0],s[1]+offset]:[s[0]+(h[0]-s[0])*ratio,s[1]+(h[1]-s[1])*ratio];
  lineSvg(g,[[65,345],[307,345]],'#bac6c8',2);
  for(const [a,b,c] of [[lh,lk,[162,340]],[rh,rk,[253,340]]]){
    lineSvg(g,[a,b,c],cvColors.ink,17);lineSvg(g,[a,b,c],'#557785',10);
  }
  svgElement('polygon',{points:[ls,rs,rh,lh].map(p=>p.join(',')).join(' '),fill:'#a9dedb',stroke:cvColors.ink,'stroke-width':4},g);
  lineSvg(g,[[s[0],s[1]-10],[s[0],s[1]+1]],cvColors.ink,12);
  dotSvg(g,[s[0],s[1]-34],24,'#f4cda9',{stroke:cvColors.ink,'stroke-width':4});
  for(const [a,b,c] of [[ls,le,lw],[rs,re,rw]]){
    lineSvg(g,[a,b,c],cvColors.ink,13);lineSvg(g,[a,b,c],'#f4cda9',7);
    dotSvg(g,c,6,cvColors.white,{stroke:cvColors.ink,'stroke-width':2});
  }
  if(cropped){
    const edge=Math.min(lh[1],rh[1])-24;
    svgElement('rect',{x:48,y:edge,width:267,height:350-edge,fill:'#f0ede2',opacity:.98},g);
    lineSvg(g,[[48,edge],[315,edge]],'#536477',2,{'stroke-dasharray':'6 5'});
    labelSvg(g,171,edge+42,'髋部在画面外',{'text-anchor':'middle',fill:'#536477','font-size':18});
  }
  for(const [a,b] of (cropped?[[ls,rs]]:[[ls,rs],[lh,rh]]))lineSvg(g,[a,b],'#137f84',3);
  for(const point of (cropped?[ls,rs]:[ls,rs,lh,rh]))dotSvg(g,point,6,cvColors.cyan,{stroke:cvColors.ink,'stroke-width':2});
  if(!cropped) lineSvg(g,[s,h],cvColors.ink,2,{'stroke-dasharray':'5 5'});
  lineSvg(g,[s,chest],'#d43b77',5);dotSvg(g,chest,8,cvColors.pink,{stroke:cvColors.ink,'stroke-width':2});
  const labels=cropped?[[s,'肩中点',-5],[chest,'胸口 · 肩宽估计',6]]:[[s,'肩中点',0],[chest,'胸口 · 30%',0],[h,'髋中点',3]];
  for(const [p,name,shift] of labels){
    lineSvg(g,[[p[0]+9,p[1]],[330,p[1]+shift]],name.startsWith('胸')?'#ae2863':'#71888b',1.7);
    labelSvg(g,340,p[1]+6+shift,name,{fill:name.startsWith('胸')?'#ae2863':cvColors.ink,'font-size':21});
  }
  g.dataset.chestY=chest[1].toFixed(1);
  const amount=cropped?offset.toFixed(1):'('+h[1].toFixed(1)+' − '+s[1].toFixed(0)+') × 30%';
  $('#chest-math').textContent='纵坐标向下　'+s[1].toFixed(0)+' + '+amount+' ≈ '+chest[1].toFixed(1)+' px';
}
function setBody(mode){
  cancelAnimationFrame(bodyFrame);
  const from=shownBody,to=bodyPoses[mode],start=performance.now();
  $('#chest-reading').textContent=$('#crop-hips').checked?'髋部离开画面，改用双肩。程序用归一化肩宽的 36% 估算从肩中点往下的距离。':{stand:'先记住粉色胸口点的位置，再试着挥动手臂。',wave:'手腕抬高了，双肩和双髋仍在原处。胸口点也留在原处。',crouch:'下蹲带动肩和髋向下，胸口点跟着下降。'}[mode];
  function step(now){
    const t=reduceMotion.matches?1:Math.min(1,(now-start)/430);
    const u=t*t*(3-2*t);
    shownBody=Object.fromEntries(Object.keys(to).map(k=>[k,from[k].map((v,j)=>v+(to[k][j]-v)*u)]));
    drawTorso(shownBody);
    if(t<1)bodyFrame=requestAnimationFrame(step);
  }
  if(reduceMotion.matches)step(start);else bodyFrame=requestAnimationFrame(step);
}
choices('body',setBody);
$('#crop-hips').addEventListener('change',()=>setBody($('[data-body][aria-pressed="true"]').dataset.body));
drawTorso(shownBody);$('#chest-reading').textContent='先记住粉色胸口点的位置，再试着挥动手臂。';

let blink='left';
function drawBlink(){
  const side=blink,mirrored=$('#blink-mirror').checked;
  const left = side === 'part' ? .4 : Number(side === 'left');
  const right = Number(side === 'right');
  const pose=VisionRules.facePose(undefined,[{categoryName:'eyeBlinkLeft',score:left},{categoryName:'eyeBlinkRight',score:right}],mirrored);
  const closed=pose.ParamEyeLOpen<1?'left':pose.ParamEyeROpen<1?'right':'open';
  const opening=Math.min(pose.ParamEyeLOpen,pose.ParamEyeROpen);
  const names={left:'左眼',right:'右眼',open:'双眼'};
  $('#wink-mao').src='assets/vision/mao-'+closed+(side==='part'?'-part':'')+'.webp';
  $('#wink-mao').alt=closed==='open'?'小贝双眼睁开':'小贝的'+names[closed]+'张开 '+Math.round(opening*100)+'%';
  $('#model-open').textContent=names[closed]+' '+Math.round(opening*100)+'%';
  const art=$('#player-eyes');art.replaceChildren();
  for(const [name,cx,score] of [['right',104,right],['left',286,left]]){
    const color=cvColors.ink;
    svgElement('path',{d:'M'+(cx-39)+' 40q38 -17 78 0',fill:'none',stroke:color,'stroke-width':6,'stroke-linecap':'round'},art);
    if(score===1)svgElement('path',{d:'M'+(cx-44)+' 66q44 26 88 0',fill:'none',stroke:color,'stroke-width':6,'stroke-linecap':'round'},art);
    else{
      const eye=svgElement('g',{transform:'translate(0 '+(68*score)+') scale(1 '+(1-score)+')'},art);
      svgElement('path',{d:'M'+(cx-45)+' 68q45 -46 90 0q-45 40 -90 0Z',fill:'#fffefa',stroke:color,'stroke-width':4},eye);
      dotSvg(eye,[cx,67],14,'#487688');dotSvg(eye,[cx,66],6,color);dotSvg(eye,[cx-4,62],3,'white');
    }
    labelSvg(art,cx,119,names[name],{'text-anchor':'middle',fill:color,'font-size':20});
    $('#eye-level-'+name).value=score;$('#eye-pct-'+name).textContent=Math.round(score*100)+'%';
  }
  $('#blink-reading').textContent=side==='open'?'双眼闭合 0% → 小贝双眼张开 100%。':side==='part'?'闭合 40% × 1.35 = 54% → 小贝'+names[closed]+'张开 46%。':'闭合 100% → 小贝'+names[closed]+'完全合上。';
}
choices('blink',state=>{blink=state;drawBlink();});$('#blink-mirror').addEventListener('change',drawBlink);drawBlink();


function moveRightPalm(){
  const right=Number($('#pair-slider').value);
  const midpoint=(100+right)/2;
  const screenX=x=>55+(x-100)*1.5;
  $('#pair-line').setAttribute('x2',screenX(right));
  $('#pair-right').setAttribute('cx',screenX(right));
  $('#pair-bean').setAttribute('x',screenX(midpoint)-24);
  for(const [id,x,name] of [['#pair-mid-label',midpoint,'中点'],['#pair-right-label',right,'右掌']]){
    $(id).setAttribute('x',screenX(x));
    $(id).textContent=name+' '+x;
  }
  $('#pair-equation').textContent='（100 + '+right+'）÷ 2 = '+midpoint;
}
$('#pair-slider').addEventListener('input',moveRightPalm);
moveRightPalm();
