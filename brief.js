'use strict';

const notes = [
  ['本课看四种视觉处理：从图像估计手的位置、从多帧得到稳定轨迹、从骨架推算胸口，以及把眨眼信号交给角色。图中用预设的教学输入，演示时无需申请摄像头。','翻到功能赛道，让同学先认出这些技术用在什么地方。',['src/vision/poseTracker.ts','src/mirror/capture.ts'],'约 20 秒'],
  ['功能赛道交代整个项目。接下来的四个图解分别取材于挥球、闪避和小贝镜像跟随。','可原地选择站点。按右箭头进入第一张原理图。',['src/pages/LobbyPage.tsx'],'约 30 秒'],
  ['MediaPipe 的检测模型先找到画面中的人体，姿态模型再估计 33 个关键点。视频追踪时可以沿用已定位的人体区域。图上放大的一只手只用腕、食指、小指。挥球算法以手腕为基准，按指尖可信程度修正位置，并限制偏移量。手腕也不可靠时，本次掌心无效。这里两指的可信程度一起变化，手腕保持可见。两只手都有效时，系统再用双掌中点作为挥球控制点。','点“遮住指尖”，观察黄色标记向哪里移动。再恢复清楚，区分模型给的三个点和项目估计的掌心。',['src/vision/poseTracker.ts#L237','src/vision/swingStability.ts#L14'],'约 1 分钟'],
  ['两幅观察窗口取自同一组 30 Hz 合成手位。横轴是时间，纵轴是舞台横坐标。手停稳时，测得的位置仍来回抖动。项目在归一化坐标上运行 One Euro 滤波：估计的速度越大，最近一次采样的影响越大。图中两段分别放大，并标出了各自的像素刻度。','先比较停稳段两条线的起伏，再切快挥，拖动时间点，观察滤波输出怎样跟随原始轨迹。',['src/vision/oneEuroFilter.ts#L58','src/vision/swingStability.ts#L36'],'约 1 分钟'],
  ['双肩和双髋清楚时，程序先分别求中点，再从肩中点向髋中点走 30%。腕的位置不参与。若髋被裁掉但肩仍可靠，程序还有一个按肩宽向下估算的备用方法。本图只演示四个点都可见的情况。','先点挥动手臂，红点停在原处。再点蹲下来，手腕和胸口都向下，估算比例保持不变。',['src/vision/poseTracker.ts#L157','src/config/gameConfig.ts'],'约 50 秒'],
  ['脸部模型输出左右眼各自的闭合程度。项目把它转换成角色的眼睛张开程度：关闭镜像时映射到同侧，开启镜像时左右交换。左右按玩家和小贝各自的身体命名。本图用 0 和 1 两个教学输入调用原表情映射，显示原 Live2D 模型的对应定格。','保持玩家眨左眼，切换镜像。留意左边的两根读数没变，右边小贝改闭了另一只眼。',['src/mirror/capture.ts#L27','src/mirror/motion.ts#L72'],'约 50 秒'],
  ['实机可重点看挥球跟手、闪避胸口定位，或在小贝的动作跟随中验证眨眼与镜像。','点击实机入口。需要给同学扫码时再展开二维码。',['src/vision/poseTracker.ts','src/mirror/motion.ts'],'移交实机']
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
  const clear=state==='clear', quality=clear ? .98 : .12;
  const sample=VisionRules.stableSwingPalm(palmInput(wrist,1),palmInput(indexTip,quality),palmInput(pinkyTip,quality));
  const palm=[wrist[0]+(sample.nx-.5)*magnification,wrist[1]+(sample.ny-.5)*magnification];
  const inputs=$('#finger-measures'),out=$('#palm-mark');
  inputs.replaceChildren();out.replaceChildren();
  const fingerColor=clear?cvColors.cyan:'#a6afbb';
  for(const tip of [indexTip,pinkyTip])lineSvg(inputs,[wrist,tip],fingerColor,2,{'stroke-dasharray':'5 6',opacity:clear ? .8 : .35});
  if(!clear) svgElement('rect',{x:271,y:16,width:185,height:118,rx:12,fill:'#111e32',opacity:.78,stroke:'#a6afbb','stroke-dasharray':'5 5'},inputs);
  for(const [point,elbow,end,word] of [[indexTip,[268,66],[238,66],'食指'],[pinkyTip,[466,99],[494,99],'小指'],[wrist,[291,293],[253,293],'手腕']]){
    const c=point===wrist?cvColors.cyan:fingerColor;
    dotSvg(inputs,point,6,c,{stroke:cvColors.ink,'stroke-width':2});
    lineSvg(inputs,[point,elbow,end],c,1.8);
    labelSvg(inputs,end[0],end[1]-7,word,{fill:c,'text-anchor':point===pinkyTip?'start':'end'});
  }
  dotSvg(out,palm,12,'none',{stroke:cvColors.yellow,'stroke-width':3});
  dotSvg(out,palm,4,cvColors.yellow);
  lineSvg(out,[palm,[467,palm[1]],[485,palm[1]-15]],cvColors.yellow,2);
  labelSvg(out,490,palm[1]-13,'估出的掌心',{fill:cvColors.yellow});
  $('#palm-reading').textContent=clear?'指尖清楚，黄色掌心从手腕向手指方向偏移。':'指尖被挡，手腕仍清楚，黄色掌心回到手腕。';
}
choices('fingers',showPalm);showPalm('clear');

const frameRate=30, stageHeight=720;
const noise=[6,-9,7,-3,9,-6,3,-5];
const signal=Array.from({length:53},(_,i)=>104+178*Math.min(1,Math.max(0,(i-25)/14))+noise[i%noise.length]);
const filter=new ClubRules.OneEuroFilter(1.35,4.2,1);
const smooth=signal.map((value,i)=>stageHeight*filter.filter(value/stageHeight,i*1000/frameRate));
const ranges={still:{first:4,last:24,low:88,high:120},swing:{first:24,last:47,low:70,high:310}};
let traceMode='still';
function drawTrace() {
  const chart=$('#motion-chart');chart.replaceChildren();
  const {first,last,low,high}=ranges[traceMode],selected=Number($('#trace-scrub').value);
  const x=i=>65+632*(i-first)/(last-first), y=v=>185-146*(v-low)/(high-low);
  [low,(low+high)/2,high].forEach(v=>{
    lineSvg(chart,[[65,y(v)],[697,y(v)]],'#5a6c83',1,{'stroke-dasharray':'4 6'});
    labelSvg(chart,51,y(v)+5,String(v),{'text-anchor':'end','font-size':16});
  });
  labelSvg(chart,18,22,'px',{'font-size':16,fill:cvColors.cyan});
  for(const i of [first,Math.round((first+last)/2),last])labelSvg(chart,x(i),217,(i/frameRate).toFixed(2)+' s',{'text-anchor':'middle','font-size':16});
  for(const [values,stroke,style] of [[signal,cvColors.yellow,{'stroke-dasharray':'7 5'}],[smooth,cvColors.cyan,{}]]){
    const pts=values.slice(first,last+1).map((v,j)=>[x(j+first),y(v)]);
    lineSvg(chart,pts,stroke,3,style);
  }
  lineSvg(chart,[[x(selected),27],[x(selected),188]],cvColors.pink,2);
  for(const [values,color] of [[signal,cvColors.yellow],[smooth,cvColors.cyan]])dotSvg(chart,[x(selected),y(values[selected])],6,color,{stroke:cvColors.ink,'stroke-width':2});
  $('#trace-time').textContent=(selected/frameRate).toFixed(2)+' s';
  $('#trace-value').textContent='这一帧　原始 '+Math.round(signal[selected])+' px　／　输出 '+Math.round(smooth[selected])+' px';
}
function setTrace(mode) {
  traceMode=mode;const still=mode==='still';
  const slider=$('#trace-scrub');slider.min=ranges[mode].first;slider.max=ranges[mode].last;slider.value=still?15:33;
  $('#trace-title').textContent=still?'停着时，多信前几帧。':'挥动时，更信新位置。';
  $('#trace-copy').textContent=still?'同一位置反复测量，黄线仍会上下跳。青线把新位置和已有轨迹合起来，小幅抖动被压低。':'连续几帧都在快速移动，滤波器提高新采样的权重。青线随挥动上升，到停稳时又变平。';
  drawTrace();
}
choices('trace',setTrace);$('#trace-scrub').addEventListener('input',drawTrace);setTrace('still');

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
  const chest=[s[0]+(h[0]-s[0])*ratio,s[1]+(h[1]-s[1])*ratio];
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
  for(const [a,b] of [[ls,rs],[lh,rh]])lineSvg(g,[a,b],'#137f84',3);
  for(const point of [ls,rs,lh,rh])dotSvg(g,point,6,cvColors.cyan,{stroke:cvColors.ink,'stroke-width':2});
  lineSvg(g,[s,h],cvColors.ink,2,{'stroke-dasharray':'5 5'});
  lineSvg(g,[s,chest],'#d43b77',5);dotSvg(g,chest,8,cvColors.pink,{stroke:cvColors.ink,'stroke-width':2});
  const labels=[[s,'肩中点',0],[chest,'胸口 · 30%',0],[h,'髋中点',3]];
  for(const [p,name,shift] of labels){
    lineSvg(g,[[p[0]+9,p[1]],[330,p[1]+shift]],name.startsWith('胸')?'#ae2863':'#71888b',1.7);
    labelSvg(g,340,p[1]+6+shift,name,{fill:name.startsWith('胸')?'#ae2863':cvColors.ink,'font-size':21});
  }
  g.dataset.chestY=chest[1].toFixed(1);
}
function setBody(mode){
  cancelAnimationFrame(bodyFrame);
  const from=shownBody,to=bodyPoses[mode],start=performance.now();
  $('#chest-reading').textContent={stand:'先记住粉色胸口点的位置，再试着挥动手臂。',wave:'手腕抬高了，双肩和双髋仍在原处。胸口点也留在原处。',crouch:'下蹲带动肩和髋向下，胸口点跟着下降。'}[mode];
  function step(now){
    const t=reduceMotion.matches?1:Math.min(1,(now-start)/430);
    const u=t*t*(3-2*t);
    shownBody=Object.fromEntries(Object.keys(to).map(k=>[k,from[k].map((v,j)=>v+(to[k][j]-v)*u)]));
    drawTorso(shownBody);
    if(t<1)bodyFrame=requestAnimationFrame(step);
  }
  if(reduceMotion.matches)step(start);else bodyFrame=requestAnimationFrame(step);
}
choices('body',setBody);drawTorso(shownBody);$('#chest-reading').textContent='先记住粉色胸口点的位置，再试着挥动手臂。';

let blink='left';
function drawBlink(){
  const side=blink,mirrored=$('#blink-mirror').checked;
  const left=Number(side==='left'),right=Number(side==='right');
  const pose=VisionRules.facePose(undefined,[{categoryName:'eyeBlinkLeft',score:left},{categoryName:'eyeBlinkRight',score:right}],mirrored);
  const closed=pose.ParamEyeLOpen===0?'left':pose.ParamEyeROpen===0?'right':'open';
  $('#wink-mao').src='assets/vision/mao-'+closed+'.webp';
  const names={left:'左眼',right:'右眼',open:'双眼'};
  $('#wink-mao').alt=closed==='open'?'小贝双眼睁开':'小贝闭上自己的'+names[closed];
  const art=$('#player-eyes');art.replaceChildren();
  for(const [name,cx,score] of [['right',104,right],['left',286,left]]){
    const color=cvColors.ink;
    svgElement('path',{d:'M'+(cx-39)+' 40q38 -17 78 0',fill:'none',stroke:color,'stroke-width':6,'stroke-linecap':'round'},art);
    if(score)svgElement('path',{d:'M'+(cx-44)+' 66q44 26 88 0',fill:'none',stroke:color,'stroke-width':6,'stroke-linecap':'round'},art);
    else{
      svgElement('path',{d:'M'+(cx-45)+' 68q45 -46 90 0q-45 40 -90 0Z',fill:'#fffefa',stroke:color,'stroke-width':4},art);
      dotSvg(art,[cx,67],14,'#487688');dotSvg(art,[cx,66],6,color);dotSvg(art,[cx-4,62],3,'white');
    }
    labelSvg(art,cx,119,names[name],{'text-anchor':'middle',fill:color,'font-size':20});
    $('#eye-level-'+name).value=score;$('#eye-pct-'+name).textContent=score?'100%':'0%';
  }
  $('#blink-reading').textContent=side==='open'?'双眼睁开，两路闭眼信号均为零。':'玩家闭'+names[side]+'　→　小贝闭'+names[closed];
}
choices('blink',state=>{blink=state;drawBlink();});$('#blink-mirror').addEventListener('change',drawBlink);drawBlink();
