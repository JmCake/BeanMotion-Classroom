'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const slides = $$('.slide');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const svgNS = 'http://www.w3.org/2000/svg';
const palette = ['#ffcf31', '#ff74a4', '#79dfe2'];
const commit = '2f22d979d818c611c173b9a603e52278de2b8945';
const repo = 'https://github.com/xxx-hhhhhh/BeanMotion';
const svgPaths = {
  map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m2-12q8 8 0 16"/>',
  notes:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
  full:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/>',
  play:'<path d="m7 4 13 8-13 8z" fill="currentColor" stroke-linejoin="round"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',close:'<path d="m5 5 14 14m0-14L5 19"/>',
  external:'<path d="M14 3h7v7m-1-6-9 9m-1-8H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
  replay:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  flag:'<path d="M4 21V4m0 1c5-5 10 4 16-1v10c-6 5-11-4-16 1"/>',
  bulb:'<path d="M9 18h6m-5 3h4M8 15c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7z"/>',
  scan:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M4 12h16"/>',
  camera:'<rect x="2" y="6" width="13" height="12" rx="2"/><path d="m15 10 7-4v12l-7-4"/>',
  joints:'<circle cx="6" cy="17" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="19" cy="15" r="2"/><path d="m7 15 4-7m2 0 5 5"/>',
  screen:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+svgPaths[name]+'</svg>';
}
$$('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
const layers = [
  ['camera','01 / INPUT','图像采集','INPUT · 普通 RGB 摄像头','采集一帧画面','浏览器取得摄像头视频流，优先选择电脑摄像头。画面按比例裁剪，成为游戏舞台的背景。','src/vision/cameraManager.ts'],
  ['joints','02 / VISION','姿态追踪','VISION · MediaPipe','把图像变成控制点','Pose Landmarker 在本机逐帧推理。关键点与画面共用裁剪、镜像坐标，再经过滤波，组成 TrackingFrame。','src/vision/poseTracker.ts'],
  ['screen','03 / ENGINE','玩法与渲染','ENGINE · Canvas 2D','同一帧驱动三种玩法','SessionController 把控制点交给当前模式，更新碰撞、计时与分数，再用 Canvas 2D 绘制角色和反馈。','src/engine/sessionController.ts'],
  ['db','04 / OUTPUT','记录与结算','OUTPUT · 浏览器存储','留下一局的录像与成绩','MediaRecorder 录下合成画布。正式结算把成绩和奖励写入 IndexedDB，同一个 roundId 只发一次奖励。','src/recording/videoRecorder.ts · src/storage/db.ts']
];
const poses = [
  ['一对手，一个角色','两手合拢后，角色跟随两掌的中点。系统平滑中点的轨迹，减轻手掌识别的小幅抖动。','控制点 = (左掌 + 右掌) ÷ 2','MIDPOINT'],
  ['两只手，两条轨迹','左右手掌各自映射并滤波。顺序模式分别保留两条轨迹，一只手暂时离开画面，另一只仍可触碰。','控制点 = 左掌、右掌','LEFT / RIGHT'],
  ['挥动手臂，胸口仍稳','以双肩中点为起点，沿躯干向双髋中点移动 30%。侧移或下蹲会带动角色，单独挥手不会。','胸口 = 肩中点 + 0.30 × (髋中点 − 肩中点)','CHEST']
];
let page = 0, pose = 0, swept = false, sound = false;
let elapsed = 0, startedAt = null, timerTouched = false;
let posePlaying = !reduceMotion.matches, poseTime = .7, prevPoseFrame = 0, poseRAF = 0;
let sweepRAF = 0, replayRAF = 0, audioCtx, presenter, panelKind = '', panelOpener;
const panel = $('#panel');
function fit() { document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1440,innerHeight/810)); }
fit(); addEventListener('resize',fit);
function pressed(selector, i) {
  $$(selector).forEach((el, index) => el.setAttribute('aria-pressed',String(index === i)));
}
function notify(message) { $('#announce').textContent = message; }
function chime(high = false) {
  if (!sound) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{});
    const at = audioCtx.currentTime;
    (high ? [660,880] : [440,580]).forEach((hz,i)=>{
      const oscillator=audioCtx.createOscillator(), gain=audioCtx.createGain(), start=at+i*.055;
      oscillator.type='sine'; oscillator.frequency.value=hz;gain.gain.setValueAtTime(.04,start);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.09);
      oscillator.connect(gain); gain.connect(audioCtx.destination);oscillator.start(start);oscillator.stop(start+.1);
    });
  } catch { notify('当前浏览器无法播放音效'); }
}
function particles(index) {
  if (reduceMotion.matches) return;
  const box = $('.pellets').children[index].getBoundingClientRect(), deck=$('#deck').getBoundingClientRect(), s=deck.width/1440;
  for(let i=0;i<7;i++){
    const bit=document.createElement('i');bit.className='fleck';
    bit.style.left=((box.left+box.width/2-deck.left)/s)+'px';bit.style.top=((box.top+box.height/2-deck.top)/s)+'px';
    bit.style.setProperty('--dx',(Math.cos(i*.92)*(24+i*2))+'px');bit.style.setProperty('--dy',(-17-Math.sin(i*.48)*28)+'px');
    bit.style.background=palette[i%3];$('#particles').append(bit);setTimeout(()=>bit.remove(),530);
  }
}
function timeText(){
  const seconds=Math.floor((elapsed+(startedAt===null?0:performance.now()-startedAt))/1000);
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
function clockLabel(){
  const label=(startedAt===null?'开始':'暂停')+'计时 (T)';
  $('#timer').title=label;$('#timer').setAttribute('aria-label',label);$('#timer').setAttribute('aria-pressed',String(startedAt!==null));
  $('#timer span').textContent=timeText();
}
function toggleTimer(){
  if(startedAt===null) startedAt=performance.now();
  else {elapsed+=performance.now()-startedAt;startedAt=null;}
  timerTouched=true;clockLabel();syncPresenter();
}
function go(target, updateUrl=true) {
  if(!Number.isInteger(target)||target<0||target>=slides.length) return;
  if(panel.open) closePanel();
  const changed=page!==target, focusInSlide=$('#pages').contains(document.activeElement);
  if(changed && !timerTouched) toggleTimer();
  if(changed){cancelAnimationFrame(sweepRAF);cancelAnimationFrame(replayRAF);cancelAnimationFrame(poseRAF);prevPoseFrame=0;}
  page=target;
  $('[data-action="code"]').hidden=!sourcePages[page];
  slides.forEach((el,i)=>{el.hidden=i!==page;el.classList.toggle('arrive',i===page&&changed);});
  $('#page-num').textContent=String(page+1).padStart(2,'0');$('#page-name').textContent=slides[page].dataset.name;
  $$('.pellets button').forEach((b,i)=>{b.classList.toggle('past',i<page);if(i===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  $('[data-step="-1"]').disabled=page===0;$('[data-step="1"]').disabled=page===slides.length-1;
  if(updateUrl && location.hash!=='#p'+(page+1)) history.replaceState(null,'','#p'+(page+1));
  if(changed){chime();particles(page);const wipe=$('.wipe');wipe.classList.remove('run');void wipe.offsetWidth;wipe.classList.add('run');}
  if(focusInSlide){slides[page].tabIndex=-1;slides[page].focus({preventScroll:true});}
  if(page===4){drawSkeleton();startPose();}
  if(changed&&page===1&&!reduceMotion.matches)$('#route-run').beginElement?.();
  if(changed) document.dispatchEvent(new Event('slidechange'));
  notify('第 '+(page+1)+' 页，'+slides[page].dataset.name);syncPresenter();
}
function readHash(){const n=/^#p([1-9]\d*)$/.exec(location.hash);return n&&Number(n[1])<=slides.length?Number(n[1])-1:0;}
$('.pellets').innerHTML=slides.map((slide,i)=>'<button data-go="'+i+'" aria-label="第 '+(i+1)+' 页，'+slide.dataset.name+'" title="'+(i+1)+' · '+slide.dataset.name+'"></button>').join('');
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
function svgElement(tag, attrs, parent, value) {
  const el=document.createElementNS(svgNS,tag);
  for(const [key,val] of Object.entries(attrs)) el.setAttribute(key,String(val));
  if(value!==undefined)el.textContent=value;
  parent.append(el);return el;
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
    if(page!==4||!posePlaying||document.hidden||panel.open)return;
    if(!prevPoseFrame||now-prevPoseFrame>=32){
      if(prevPoseFrame)poseTime+=Math.min(.07,(now-prevPoseFrame)/1000);
      prevPoseFrame=now;drawSkeleton();
    }
    poseRAF=requestAnimationFrame(tick);
  };
  if(posePlaying&&page===4)poseRAF=requestAnimationFrame(tick);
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
function sourceForPage(){
  return notes[page][2].map(ref=>{
    const [path,line]=ref.split('#');
    return '<a href="'+repo+'/blob/'+commit+'/'+path+(line?'#'+line:'')+'" target="_blank" rel="noopener noreferrer">'+path+(line?' · '+line:'')+'</a>';
  }).join(' · ');
}
function notesMarkup(){
  return '<div class="notes"><span class="micro">讲解要点</span><p>'+notes[page][0]+'</p><span class="micro">现场操作</span><p>'+notes[page][1]+'</p><div class="source">源码依据 · '+commit.slice(0,7)+'<br>'+sourceForPage()+'</div></div>';
}
function showPanel(kind){
  panelKind=kind;panelOpener=document.activeElement;
  const tag = $('#panel-tag'), title = $('#panel-title'), body = $('#panel-body');
  if (kind === 'qr') {
    tag.textContent = '';
    title.textContent = '扫码进入实机';
    body.innerHTML = '<img class="scan-poster" src="assets/beanmotion-qr.png" width="1254" height="1254" alt="扫码进入 BeanMotion 实机游戏">';
  } else if (kind === 'map') {
    tag.textContent = 'COURSE MAP';
    title.textContent = '页面目录';
    body.innerHTML = '<div class="jump-grid">'+slides.map((s,i)=>'<button data-go="'+i+'" '+(i===page?'aria-current="page"':'')+'><b>'+String(i+1).padStart(2,'0')+'</b>'+s.dataset.name+'</button>').join('')+'</div><p class="keyline">← → 翻页　·　M 目录　·　C 源码　·　N 讲稿　·　T 计时　·　S 音效　·　F 全屏　·　Esc 关闭</p>';
  } else {
    tag.textContent = 'PRESENTER NOTES';
    title.textContent = slides[page].dataset.name+' · '+notes[page][3];
    body.innerHTML = notesMarkup()+'<div class="panel-actions"><button data-action="pop">打开独立演讲窗 ↗</button><small>可移到讲者屏幕，投影继续显示课件。</small></div>';
  }
  if(!panel.open)panel.showModal();$('.dialog-head button').focus();cancelAnimationFrame(poseRAF);
}
function closePanel(){if(panel.open)panel.close();}
panel.addEventListener('close',()=>{panelKind='';if(panelOpener?.isConnected&&!panelOpener.closest('[hidden]'))panelOpener.focus({preventScroll:true});startPose();});
panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel();});
let presenterPage=-1;
function syncPresenter(){
  if(!presenter||presenter.closed)return;
  const d=presenter.document;
  if(!d.getElementById('p-time'))return;
  d.getElementById('p-time').textContent=timeText();
  d.getElementById('p-timer').textContent=startedAt===null?'开始计时':'暂停计时';
  if(presenterPage===page)return;
  presenterPage=page;d.getElementById('p-head').textContent=String(page+1).padStart(2,'0')+' / '+slides.length+'　'+slides[page].dataset.name;
  d.getElementById('p-notes').innerHTML=notesMarkup();
  d.getElementById('p-next').textContent=page+1<slides.length?'下一页 · '+slides[page+1].dataset.name:'课件结束 · 实机演示';
  d.getElementById('p-back').disabled=page===0;d.getElementById('p-forward').disabled=page===slides.length-1;
}
function popNotes(){
  if(presenter&&!presenter.closed){presenter.focus();closePanel();return;}
  presenter=window.open('','BeanMotionTechnologyPresenter','popup,width=760,height=680,resizable=yes');
  if(!presenter){$('.panel-actions small').textContent='浏览器拦截了新窗口；当前讲稿仍可使用。';return;}
  const d=presenter.document;
  d.open();d.write('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>BeanMotion · 演讲者备注</title><style>*{box-sizing:border-box}body{background:#f7f4ec;color:#18243c;font:18px/1.65 "Microsoft YaHei",sans-serif;max-width:900px;margin:0 auto;padding:26px}header,footer{display:flex;gap:12px;align-items:center;justify-content:space-between;border-block-end:2px solid;padding:10px 0}header{font-weight:bold}h1{font-size:31px}p{margin:4px 0 20px}.micro{border-bottom:4px solid #ff74a4;font-size:15px;font-weight:bold}.source{font-size:14px;overflow-wrap:anywhere}a{color:inherit}button{cursor:pointer;font:inherit;background:#ffcf31;color:#18243c;border:2px solid;border-radius:4px;padding:4px 12px}button:disabled{opacity:.35}#p-time{font:800 28px monospace}footer{margin-top:20px;flex-wrap:wrap}</style><header>BeanMotion / 演讲者备注 <span id="p-time"></span></header><h1 id="p-head"></h1><main id="p-notes"></main><footer><span id="p-next"></span><div><button id="p-back">上一页</button> <button id="p-forward">下一页</button> <button id="p-timer"></button></div></footer></html>');d.close();
  d.getElementById('p-back').onclick=()=>go(page-1);d.getElementById('p-forward').onclick=()=>go(page+1);d.getElementById('p-timer').onclick=toggleTimer;
  d.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(page+(e.key==='ArrowRight'?1:-1));}});
  presenterPage=-1;syncPresenter();closePanel();presenter.focus();
}
async function fullscreen(){
  try {if(document.fullscreenElement) await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch {notify('浏览器未能进入全屏，可以使用 F11。');}
}
function setSound(on){
  sound=on;if(!on) document.dispatchEvent(new Event('soundmuted'));const b=$('[data-action="sound"]');b.innerHTML=icon(sound?'sound':'mute');b.setAttribute('aria-pressed',String(sound));b.title=b.ariaLabel=(sound?'关闭':'开启')+'音效 (S)';
}
document.addEventListener('fullscreenchange',()=>{const b=$('[data-action="full"]');b.setAttribute('aria-pressed',String(Boolean(document.fullscreenElement)));b.title=b.ariaLabel=document.fullscreenElement?'退出全屏 (F)':'全屏 (F)';fit();});
const actions={
  qr:()=>showPanel('qr'),map:()=>showPanel('map'),notes:()=>showPanel('notes'),close:closePanel,pop:popNotes,timer:toggleTimer,full:fullscreen,
  sound:()=>{setSound(!sound);chime(true);},
  'pose-play':()=>{posePlaying=!posePlaying;poseLabel();startPose();},replay:replaySweep,best:findBest
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.go!==undefined)go(+d.go);else if(d.step)go(page+Number(d.step));
  else if(d.action)actions[d.action]?.();
  else {
    const selections={node:showNode,pose:showPose,test:setTest};
    for(const [key,select] of Object.entries(selections)){if(d[key]!==undefined){select(Number(d[key]));chime();break;}}
  }
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.isContentEditable)return;
  const key=e.key.toLowerCase();
  if(panel.open){if(key==='escape'||(panelKind==='map'&&key==='m')||(panelKind==='notes'&&key==='n')||(panelKind==='code'&&key==='c')){e.preventDefault();closePanel();}return;}
  if(e.target.matches('textarea,input:not([type=range]):not([type=checkbox])'))return;
  if(e.target.matches('select')&&['arrowleft','arrowright','arrowup','arrowdown','home','end',' '].includes(key))return;
  if(e.target.matches('input[type=checkbox]')&&key===' ')return;
  if(e.target.matches('input[type=range]')&&['arrowleft','arrowright','arrowup','arrowdown','home','end',' '].includes(key))return;
  const hotkeys={m:'map',n:'notes',c:'code',f:'full',s:'sound',t:'timer'};
  if(hotkeys[key]){e.preventDefault();if(!e.repeat)actions[hotkeys[key]]();return;}
  if(key===' '&&e.target.closest('button,a'))return;
  if(['arrowright','pagedown',' ','arrowleft','pageup','home','end'].includes(key)){
    e.preventDefault();
    if(key==='home')go(0);else if(key==='end')go(slides.length-1);
    else go(page+(['arrowleft','pageup'].includes(key)?-1:1));
  }
});
addEventListener('hashchange',()=>go(readHash(),false));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)startPose();else cancelAnimationFrame(poseRAF);});
addEventListener('pagehide',()=>{if(presenter&&!presenter.closed)presenter.close();});
reduceMotion.addEventListener('change',()=>{if(reduceMotion.matches){posePlaying=false;poseLabel();startPose();}});
setInterval(()=>{clockLabel();syncPresenter();},250);
showNode(0);showPose(pose);poseLabel();setTest(0);drawWindow();clockLabel();go(readHash(),false);
