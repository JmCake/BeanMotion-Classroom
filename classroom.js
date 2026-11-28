const layers = [
  ['camera','01 / INPUT','图像采集','INPUT · 普通 RGB 摄像头','采集一帧画面','浏览器取得摄像头视频流，优先选择电脑摄像头。画面按比例裁剪，成为游戏舞台的背景。','src/vision/cameraManager.ts'],
  ['joints','02 / VISION','姿态追踪','VISION · MediaPipe','把图像变成控制点','新视频帧到达才执行推理，映射和平滑关键点后保存最新的 TrackingFrame。','src/vision/poseTracker.ts'],
  ['screen','03 / ENGINE','玩法更新','ENGINE · GameMode','用最近的姿态更新玩法','游戏循环读取最近一次姿态；跟踪有效、时间推进时，当前模式判定碰撞、更新分数，并发出带时间戳的事件。','src/engine/sessionController.ts'],
  ['screen','04 / DRAW','绘制画面','DRAW · Canvas 2D','把最新状态画出来','Canvas 按当前状态绘制角色与目标。高光与小贝则读取玩法发出的事件。','src/engine/sessionController.ts']
];
const poses = [
  ['一对手，一个角色','中点有效时，角色跟随平滑后的中点。分开双手会使角色变淡，并中断吃豆判定。','控制点 = (左掌 + 右掌) ÷ 2','MIDPOINT'],
  ['两只手，两条轨迹','左右手掌各自映射并滤波。顺序模式分别保留两条轨迹，一只手暂时离开画面，另一只仍可触碰。','控制点 = 左掌、右掌','LEFT / RIGHT'],
  ['挥动手臂，胸口仍稳','肩髋可靠时，从肩中点向髋中点取 30%。髋部被裁掉时，根据肩宽向下估算；双肩也不可靠时，胸口无效。','胸口 = 肩中点 + 0.30 × (髋中点 − 肩中点)','CHEST']
];
let pose=0, swept=false, posePlaying=!reduceMotion.matches, poseTime=.7, prevPoseFrame=0, poseRAF=0, sweepRAF=0, replayRAF=0;
const deckExcerpts=sourcePages;
$('.nodes').innerHTML=layers.map((l,i)=>'<button class="node" data-node="'+i+'"><small>'+l[1]+'</small>'+icon(l[0])+'<b>'+l[2]+'</b></button>').join('');
function showNode(i){
  pressed('[data-node]',i);const layer=layers[i];
  ['#node-layer','#node-title','#node-desc','#node-file'].forEach((id,k)=>$(id).textContent=layer[k+3]);
}
function showPose(i){
  pose=i;pressed('[data-pose]',i);
  ['#pose-title','#pose-text','#pose-formula','#pose-code'].forEach((id,k)=>$(id).textContent=poses[i][k]);
  drawSkeleton();
}
const skel=$('#skeleton');
for(const [x,y,sx,sy] of [[26,22,1,1],[544,22,-1,1],[26,397,1,-1],[544,397,-1,-1]])
  svgElement('path',{d:'M'+x+' '+(y+sy*18)+'v'+(-sy*18)+'h'+(sx*18),fill:'none',stroke:'#79dfe2','stroke-width':3},skel);
svgElement('ellipse',{cx:280,cy:373,rx:93,ry:9,fill:'#0e1728'},skel);
const skeletonBody=svgElement('g',{},skel);
const bones=svgElement('path',{fill:'none',stroke:'#79dfe2','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'},skeletonBody);
const head=svgElement('circle',{r:23,fill:'#263855',stroke:'#79dfe2','stroke-width':4},skeletonBody);
const torso=svgElement('polygon',{fill:'#79dfe21f',stroke:'none'},skeletonBody);
const jointDots=Array.from({length:12},()=>svgElement('circle',{r:6,fill:'#f7f4ec',stroke:'#18243c','stroke-width':2},skeletonBody));
const guide=svgElement('path',{fill:'none',stroke:'#ffcf31','stroke-width':2,'stroke-dasharray':'5 6'},skeletonBody);
const anchors=[0,1].map(()=>svgElement('g',{},skeletonBody));
anchors.forEach(g=>{svgElement('circle',{r:14,fill:'#ff74a442',stroke:'#ff74a4','stroke-width':2},g);svgElement('circle',{r:6,fill:'#ff74a4'},g);});
function drawSkeleton(){
  const a=Math.sin(poseTime*1.75), b=Math.cos(poseTime*1.55);
  const cx=280+(pose===2?29*a:6*a), drop=pose===2?21*(1-b):0, sy=124+drop, hy=237+drop;
  const ls=[cx-45,sy],rs=[cx+45,sy],lh=[cx-31,hy],rh=[cx+31,hy];
  let lp,rp,le,re;
  if(pose===0){lp=[cx+a*86-8,163+b*43];rp=[lp[0]+16,lp[1]+2];le=[cx-75+a*34,182+b*16];re=[cx+75+a*34,182+b*16];}
  else{lp=[cx-100-a*35,143+b*49];rp=[cx+111+b*30,139-a*50];le=[cx-85,180+b*12];re=[cx+84,176-a*12];}
  const lk=[cx-49-drop*.3,294+drop*.35],rk=[cx+54+drop*.3,294+drop*.35],lf=[225,365],rf=[341,365];
  const points=[ls,rs,le,re,lp,rp,lh,rh,lk,rk,lf,rf];
  const branches=[[lp,le,ls,rs,re,rp],[ls,lh,rh,rs],[lh,lk,lf],[rh,rk,rf],[[cx,sy-16],[cx,sy]]];
  bones.setAttribute('d',branches.map(branch=>'M'+branch.map(p=>p.join(',')).join(' L')).join(' '));
  head.setAttribute('cx',cx);head.setAttribute('cy',sy-40);
  torso.setAttribute('points',[ls,rs,rh,lh].map(p=>p.join(',')).join(' '));
  points.forEach(([x,y],i)=>{jointDots[i].setAttribute('cx',x);jointDots[i].setAttribute('cy',y);});
  const active=pose===1?[lp,rp]:pose===0?[[(lp[0]+rp[0])/2,(lp[1]+rp[1])/2]]:[[cx,sy+(hy-sy)*.3]];
  guide.setAttribute('d',pose===2?'M'+cx+' '+sy+'V'+hy:pose===0?'M'+lp.join(',')+'L'+rp.join(','):'');
  anchors.forEach((g,i)=>{g.style.display=active[i]?'':'none';if(active[i])g.setAttribute('transform','translate('+active[i].join(' ')+')');});
}
function startPose(){
  cancelAnimationFrame(poseRAF);prevPoseFrame=0;
  const tick=now=>{
    if(page!==4||$('.anatomy-pane').hidden||!posePlaying||document.hidden||panel.open)return;
    if(!prevPoseFrame||now-prevPoseFrame>=32){
      if(prevPoseFrame)poseTime+=Math.min(.07,(now-prevPoseFrame)/1000);
      prevPoseFrame=now;drawSkeleton();
    }
    poseRAF=requestAnimationFrame(tick);
  };
  if(posePlaying&&page===4&&!$('.anatomy-pane').hidden)poseRAF=requestAnimationFrame(tick);
}
function poseLabel(){
  const btn=$('[data-action="pose-play"]');btn.innerHTML=icon(posePlaying?'pause':'play');
  btn.setAttribute('aria-label',posePlaying?'暂停骨骼动画':'播放骨骼动画');btn.title=btn.getAttribute('aria-label');
}

// This experiment is a horizontal slice of the game's segment–circle test.
const sweepDemo={start:92,end:657,bean:369,handRadius:22,beanRadius:24};
const contact=GameRules.segmentCircleCollisionTime(sweepDemo.start,124,sweepDemo.end,124,sweepDemo.bean,124,sweepDemo.beanRadius+sweepDemo.handRadius);
const plot=$('#collision-plot');
function plotText(x,y,msg,attrs={}){
  return svgElement('text',{x,y,fill:'#18243c','font-size':17,'font-weight':750,'font-family':'Consolas, Microsoft YaHei, sans-serif',...attrs},plot,msg);
}
svgElement('path',{d:'M92 124H657',stroke:'#9ca5ae','stroke-width':2,'stroke-dasharray':'6 8'},plot);
const sweepBand=svgElement('rect',{x:92,y:102,width:565,height:44,rx:22,fill:'#79dfe244'},plot);
const sweepLine=svgElement('path',{d:'M92 124H657',stroke:'#128083','stroke-width':3,'stroke-dasharray':'9 6'},plot);
for(const [x,label] of [[92,'A · 上一帧'],[657,'B · 当前帧']]){
  svgElement('circle',{cx:x,cy:124,r:22,fill:'none',stroke:'#526077','stroke-width':2,'stroke-dasharray':'5 4'},plot);
  plotText(x,183,label,{'text-anchor':'middle'});
}
const bean=svgElement('circle',{cx:sweepDemo.bean,cy:124,r:sweepDemo.beanRadius,fill:'#ffcf31',stroke:'#18243c','stroke-width':3},plot);
svgElement('path',{d:'M356 120q2-8 10-9',fill:'none',stroke:'#fffefa','stroke-width':4,'stroke-linecap':'round'},plot);
plotText(sweepDemo.bean,180,'目标豆',{'text-anchor':'middle'});
const hand=svgElement('g',{},plot);
svgElement('circle',{r:22,fill:'#ff74a4c9',stroke:'#18243c','stroke-width':3},hand);
svgElement('circle',{cx:7,cy:-6,r:2.6,fill:'#18243c'},hand);
svgElement('path',{d:'M4 3q4 6 10 0',fill:'none',stroke:'#18243c','stroke-width':2},hand);
const firstContact=svgElement('g',{},plot);
svgElement('path',{d:'M323 99V63h-26',stroke:'#882950','stroke-width':2,fill:'none'},firstContact);
svgElement('circle',{cx:323,cy:124,r:22,stroke:'#b33860','stroke-width':2,fill:'none','stroke-dasharray':'4 3'},firstContact);
svgElement('text',{x:288,y:68,'text-anchor':'end',fill:'#882950','font-size':17,'font-weight':750},firstContact,'首次接触 t ≈ '+contact.toFixed(2));
function drawSweep(){
  const progress=Number($('#sweep').value)/100, reached=swept&&progress>=contact;
  const x=sweepDemo.start+(sweepDemo.end-sweepDemo.start)*progress;
  hand.setAttribute('transform','translate('+x+' 124)');$('#sweep-t').textContent='t = '+progress.toFixed(2);
  [sweepBand,sweepLine].forEach(el=>el.style.display=swept?'':'none');firstContact.style.display=reached?'':'none';
  bean.setAttribute('fill',reached?'#79dfe2':'#ffcf31');
  const flag=$('#hit-flag');flag.textContent=swept?(reached?'HIT!':'SWEEP'):'MISS!';
  flag.style.background=swept?'var(--cyan)':'var(--pink)';
  $('#hit-title').textContent=swept?(reached?'途中相交，命中':'沿两帧之间移动'):'两个端点，都在豆外';
  $('#hit-desc').textContent=swept?'用角色与豆的半径之和作为接触距离。线段第一次进入这个范围，游戏就能记录命中。':'如果只检查 A、B 两处，两个位置都没有碰到豆。拖慢画面，看看中间经过了哪里。';
}
function setTest(i){swept=Boolean(i);pressed('[data-test]',i);drawSweep();}
function replaySweep(){
  cancelAnimationFrame(sweepRAF);const from=performance.now();
  const tick=now=>{const p=Math.min(1,(now-from)/1750);$('#sweep').value=Math.round(100*p);drawSweep();if(p<1&&page===6)sweepRAF=requestAnimationFrame(tick);};
  sweepRAF=requestAnimationFrame(tick);
}
$('#sweep').addEventListener('input',()=>{cancelAnimationFrame(sweepRAF);drawSweep();});

const eventKinds={
  bean:{label:'普通豆',type:'BEAN_EATEN',scoreDelta:1,color:'#ffcf31'},gem:{label:'宝石',type:'GEM_EATEN',scoreDelta:2,color:'#79dfe2'},
  dodge:{label:'成功闪避',type:'DODGE_SUCCESS',scoreDelta:10,color:'#ff74a4'},hit:{label:'受击',type:'MISSILE_HIT',scoreDelta:-5,color:'#9ca7b3'}
};
for(const event of Object.values(eventKinds))event.weight=GameRules.scoreEventWeight(event);
const events=[[2,'bean'],[6,'gem'],[10,'hit'],[13.5,'bean'],[15,'gem'],[17,'dodge'],[19,'bean'],[21,'gem'],[22,'dodge'],[26,'hit'],[28,'bean']];
const timeline=$('#timeline'), axis=t=>43+t*23.1;
const windowRect=svgElement('rect',{y:18,height:151,width:231,fill:'#ff74a425',stroke:'#ae3c66','stroke-width':2,rx:3},timeline);
svgElement('path',{d:'M43 117H736',fill:'none',stroke:'#18243c','stroke-width':2},timeline);
const bars=events.map(([t,kind])=>{
  const event=eventKinds[kind],height=Math.abs(event.weight)*5.2;
  const bar=svgElement('rect',{x:axis(t)-7,y:event.weight<0?117:117-height,width:14,height,rx:3,fill:event.color,stroke:'#18243c','stroke-width':2},timeline);
  svgElement('title',{},bar,t+' 秒 · '+event.label+' · '+(event.weight>0?'+':'')+event.weight);
  return bar;
});
for(let t=0;t<=30;t+=5){
  svgElement('text',{x:axis(t),y:191,'text-anchor':'middle',fill:'#526077','font-size':16,'font-family':'Consolas, monospace'},timeline,t+'s');
}
function scoreWindow(start){
  return events.reduce((sum,[t,kind])=>sum+(t>=start&&t<=start+10?eventKinds[kind].weight:0),0);
}
function drawWindow(){
  const t=Number($('#window-start').value);windowRect.setAttribute('x',axis(t));
  bars.forEach((b,i)=>b.setAttribute('opacity',events[i][0]>=t&&events[i][0]<=t+10?1:.48));
  $('#win-time').textContent=t.toFixed(1)+' – '+(t+10).toFixed(1)+' s';
  $('#win-start').textContent=t.toFixed(1)+' s';$('#win-score').textContent=scoreWindow(t);
}
function findBest(){
  cancelAnimationFrame(replayRAF);
  const roundEvents=events.map(([timestampSec,kind])=>({...eventKinds[kind],timestampSec,combo:0}));
  const best=GameRules.analyzeHighlightSegment(roundEvents,30).startSec;
  const from=performance.now(),duration=reduceMotion.matches?0:1020;
  function tick(now){
    const p=duration?Math.min(1,(now-from)/duration):1;
    $('#window-start').value=Math.min(best,Math.floor(p*best*2)/2);drawWindow();
    if(p<1&&page===10)replayRAF=requestAnimationFrame(tick);
    else {chime(true);notify('最佳窗口 '+$('#win-time').textContent+'，权重 '+scoreWindow(best));}
  }
  replayRAF=requestAnimationFrame(tick);
}
$('#window-start').addEventListener('input',()=>{cancelAnimationFrame(replayRAF);drawWindow();});

actions['pose-play']=()=>{posePlaying=!posePlaying;poseLabel();startPose();};
actions.replay=replaySweep;
actions.best=findBest;
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const selections={node:showNode,pose:showPose,test:setTest};
  for(const [key,select] of Object.entries(selections)){
    if(button.dataset[key]!==undefined){select(Number(button.dataset[key]));chime();break;}
  }
});
document.addEventListener('slidechange',()=>{
  cancelAnimationFrame(sweepRAF);cancelAnimationFrame(replayRAF);cancelAnimationFrame(poseRAF);prevPoseFrame=0;
  if(page===4){drawSkeleton();startPose();}
});
document.addEventListener('panelopen',()=>cancelAnimationFrame(poseRAF));
document.addEventListener('panelclose',startPose);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)startPose();else cancelAnimationFrame(poseRAF);});
reduceMotion.addEventListener('change',()=>{if(reduceMotion.matches){posePlaying=false;poseLabel();startPose();}});
showNode(0);showPose(pose);poseLabel();setTest(0);drawWindow();
