'use strict';

// Classroom controls supply deterministic input frames. The game modules perform the judgments.
const rules = GameRules;
function startMode(Mode, width=1280, height=720, seed=55) {
  const mode = new Mode();
  const bounds = rules.createDefaultBounds(width,height);
  const events = [];
  const audio = new rules.SoundEngine();
  audio.configure(false,0);
  mode.init({difficulty:'normal',durationSec:60,bounds,rng:new rules.SeededRng(seed),
    effects:new rules.EffectsManager(),audio,onEvent:event=>events.push(event)});
  return {mode,bounds,events};
}
function selectExperiment(attribute, handler) {
  const selector='[data-'+attribute+']';
  $$(selector).forEach((button,i)=>button.addEventListener('click',()=>{
    pressed(selector,i);handler(i);chime();
  }));
}

let cameraFormat=0;
function projectPoint() {
  const videoWidth=cameraFormat?1280:640, videoHeight=cameraFormat?720:480;
  const mirrored=$('#mirror').checked, nx=Number($('#source-x').value)/100, ny=.25;
  const rect=rules.computeCoverRect(videoWidth,videoHeight,1280,720,mirrored);
  const point=rules.mapNormalizedVideoToCanvas(nx,ny,rect);
  $('#raw-scene').setAttribute('transform','translate('+(mirrored?1280:0)+' '+rect.drawY+') scale('+(mirrored?-1:1)+' 1)');
  $('#raw-landmark').setAttribute('transform','translate('+nx*rect.drawW+' '+ny*rect.drawH+')');
  $('#projected-mark').setAttribute('transform','translate('+point.x+' '+point.y+')');
  $('#source-point').textContent='原图 ('+nx.toFixed(2)+', 0.25)';
  $('#stage-point').textContent='舞台 ('+Math.round(point.x)+', '+Math.round(point.y)+') px';
  $('#source-percent').textContent=Math.round(100*nx)+'%';
  $('#crop-explain').textContent=cameraFormat?'16:9 原图与舞台同宽高比，画面完整显示。黄点来自原图，粉框是计算出的关键点位置。':'640 × 480 等比放大到 1280 × 960，上下各裁 120 像素。粉框与黄点共用这套变换。';
}
selectExperiment('camera',i=>{cameraFormat=i;projectPoint();});
$('#mirror').addEventListener('change',projectPoint);
$('#source-x').addEventListener('input',projectPoint);
projectPoint();

let previouslyTogether=false;
function swingSample(gap, timestampMs) {
  return rules.buildMockTrackingFrame({timestampMs,stageWidth:1000,stageHeight:600,
    leftHand:{x:500-gap/2,y:300},rightHand:{x:500+gap/2,y:300}});
}
function runSwing() {
  const gap=Number($('#gap').value), pair=new rules.SwingPairStability();
  const prior=swingSample(previouslyTogether?200:270,100);
  pair.update(prior.leftHand,prior.rightHand,1000,600,100);
  const frame=swingSample(gap,116);
  const current=pair.update(frame.leftHand,frame.rightHand,1000,600,116);
  frame.handsMidpoint=current.point;
  frame.handsTogether=current.together;
  frame.handsDistanceNorm=current.distance;
  const {mode}=startMode(rules.SwingMode,1000,600);
  // Isolate one ordinary bean at the midpoint. Other beans keep the group open.
  mode.getActiveBeans().forEach((bean,i)=>{
    bean.x=i?800+i:500;bean.y=i?520:300;
    if(i===0)bean.isSpecialFruit=false;
  });
  mode.update(.016,.116,frame);
  const score=mode.getSnapshot().score;
  const offset=gap/2;
  $('#left-palm').setAttribute('transform','translate('+(350-offset)+' 118)');
  $('#right-palm').setAttribute('transform','translate('+(350+offset)+' 118)');
  $('#gap-line').setAttribute('d','M'+(350-offset)+' 68v-11h'+gap+'v11');
  $('#gap-output').textContent=current.distance.toFixed(3);
  $('#gap-label').textContent='d = '+current.distance.toFixed(3);
  $('#gate-score').textContent=score?'+'+score:'0';
  $('#gate-result').textContent=current.together?'合拢成立，进入碰撞判定':'双手分开，跳过碰撞';
  $('#gate-reason').textContent=previouslyTogether?'上一帧已合拢，掌距不超过 0.240 就维持合拢。这颗普通豆与中点重合。':'上一帧分开，掌距必须降到 0.232 或以下才算合拢。中点与豆相交只是其中一个条件。';
  mode.dispose();
}
selectExperiment('history',i=>{previouslyTogether=Boolean(i);runSwing();});
$('#gap').addEventListener('input',runSwing);
runSwing();

function runSequence(variant) {
  const {mode,bounds,events}=startMode(rules.SequenceMode);
  const duplicate=variant===2;
  const positions=[[variant===1?730:450,260],[variant===1?450:730,520],[1160,260],[1160,520]];
  const beans=mode.getBeans();
  beans.forEach(bean=>{[bean.x,bean.y]=positions[bean.num-1];});
  const hands=[{label:'左手',y:duplicate?260:520},{label:'右手',y:260}];
  const frame=(x,t)=>rules.buildMockTrackingFrame({timestampMs:t,
    leftHand:{x,y:hands[0].y},rightHand:{x,y:hands[1].y}});
  mode.update(.016,.016,frame(200,16));
  // Reconstruct the two candidate rows for inspection. The score comes from SequenceMode.update.
  const candidates=[];
  const roleRadius=rules.SEQUENCE_CONFIG.characterRadiusBase*bounds.bodyScale*rules.DIFFICULTY_MULTIPLIERS.normal.radiusScale;
  for(const hand of hands)for(const bean of beans){
    const t=rules.segmentCircleCollisionTime(200,hand.y,900,hand.y,bean.x,bean.y,roleRadius+bean.radius);
    if(t!==null)candidates.push({t,number:bean.num,hand:hand.label});
  }
  candidates.sort((a,b)=>a.t-b.t);
  mode.update(.016,.032,frame(900,32));
  const remaining=events.filter(event=>['BEAN_EATEN','WRONG_TOUCH'].includes(event.type));
  const rows=$('#queue-rows');rows.replaceChildren();
  for(const hit of candidates){
    const index=remaining.findIndex(event=>event.label==='数字 '+hit.number||event.label==='误触 '+hit.number);
    const event=index<0?null:remaining.splice(index,1)[0];
    const effect=event?(event.type==='WRONG_TOUCH'?'误触 · 豆仍在场上':'命中 · +'+event.scoreDelta+' 分'):'已吃掉 · 跳过';
    const row=document.createElement('div');row.className='queue-row';
    row.innerHTML='<time>t = '+hit.t.toFixed(2)+'</time><b>'+hit.hand+'</b><span class="number-bean">'+hit.number+'</span><span>'+effect+'</span>';rows.append(row);
  }
  $('#seq-score').textContent='+'+mode.getSnapshot().score;
  $('#seq-next').textContent='接下来等待数字 '+mode.getExpectedNumber();
  $('#seq-detail').textContent=[
    '右手先碰到 1，推进期待值；稍后左手碰到 2 时，条件也成立。',
    '先碰到 2 时还在等 1。随后吃到 1，本帧已经处理过的误触不会倒回重算。',
    '第一条候选把 1 标为 eaten。第二条候选指向同一颗豆，不能再领取一次分数。'
  ][variant];
  mode.dispose();
}
selectExperiment('sequence',runSequence);runSequence(0);

function dodgeRecording(variant) {
  const {mode,events}=startMode(rules.DodgeMode);
  const startingScore=variant===2?2:10;
  const gems=Array.from({length:startingScore/2},(_,i)=>({id:'seed'+i,x:640,y:360,vx:0,radius:21,kind:'gem',eaten:false}));
  const frame=(step,y)=>rules.buildMockTrackingFrame({timestampMs:step*1000/60,chest:{x:640,y}});
  mode.injectEntitiesForTest(gems,[]);mode.update(1/60,0,frame(0,360));
  const hazard={id:'classroom-pass',side:'right',phase:'warning',warningElapsedSec:0,x:1000,y:360,vx:-900,radius:27,hitTriggered:false,dodgeRewarded:false};
  mode.injectEntitiesForTest([],[hazard]);events.length=0;
  const recording=[];
  for(let step=0;step<=104;step++){
    const seconds=step/60, chestY=360+(variant===0?140*Math.max(0,Math.min(1,(seconds-.62)/.36)):0);
    if(step)mode.update(1/60,seconds,frame(step,chestY));
    const decision=events.find(e=>e.type==='MISSILE_HIT'||e.type==='DODGE_SUCCESS');
    recording.push({seconds,chestY,x:hazard.x,phase:hazard.phase,score:mode.getSnapshot().score,decision});
  }
  mode.dispose();return recording;
}
const dodgeTakes=[0,1,2].map(dodgeRecording);
let take=0, hazardRAF=0;
function drawHazard(){
  const sample=dodgeTakes[take][Number($('#hazard-frame').value)];
  const initial=take===2?2:10, hit=sample.decision?.type==='MISSILE_HIT';
  $('#hazard-clock').textContent='起始 '+initial+' 分 · 60 帧/秒';
  $('#dodge-body').setAttribute('transform','translate(640 '+sample.chestY+')');
  $('#dodge-object').setAttribute('transform','translate('+sample.x+' 360)');
  $('#dodge-object').style.visibility=sample.phase==='warning'?'hidden':'visible';
  $('#hazard-label').textContent=sample.phase==='warning'?'！ 轨道预警':sample.decision?(hit?'受击':'成功越过'):'水平飞行 ←';
  $('#hazard-time').textContent=sample.seconds.toFixed(2)+' s';$('#hazard-score').textContent=sample.score;
  $('#hazard-title').textContent=sample.decision?(hit?'受到碰撞，开启 1 秒保护':'越过胸口，奖励一次'):(sample.phase==='warning'?'预警阶段，保持原分':'炮弹在途，等待判定');
  $('#hazard-detail').textContent=sample.decision?(hit?'MISSILE_HIT：本次实际变化 '+sample.decision.scoreDelta+' 分。扣分下限为 0，同一炮弹不能重复扣分。':'DODGE_SUCCESS：胸口追踪有效，炮弹越过安全距离且未命中，奖励 +10 分。'):'预警持续约 1 秒。发射后比较胸口和炮弹的相对轨迹，按首次接触或安全越过的结果结算。';
}
selectExperiment('dodge',i=>{cancelAnimationFrame(hazardRAF);take=i;drawHazard();});
$('#hazard-frame').addEventListener('input',()=>{cancelAnimationFrame(hazardRAF);drawHazard();});
$('#hazard-play').addEventListener('click',()=>{
  cancelAnimationFrame(hazardRAF);const start=performance.now();
  function tick(now){
    if($('.dodge-lab').hidden||panel.open||document.hidden)return;
    const step=Math.min(104,Math.floor((now-start)*.034));
    $('#hazard-frame').value=step;drawHazard();
    if(step<104)hazardRAF=requestAnimationFrame(tick);
  }
  hazardRAF=requestAnimationFrame(tick);
});
drawHazard();

const seeds=[55,21,101];
const spawnTypes=[rules.SwingMode,rules.SequenceMode,rules.DodgeMode];
const spawnLessons=[
  ['从模板摆出一组豆','先在可达区选中心，再从六种阵型里选模板。槽位坐标按体型缩放并限制在边界内。清组后换区、换阵型。'],
  ['分区，再检查间距','打乱四个象限，为 1–4 号豆尝试选点，并检查与已有目标的间距。粉色虚线圈为清组后的奖励泡泡预留位置。'],
  ['把编队送入画面','从侧边选入口，再给直线、箭头、双排或弧形模板中的豆同一水平速度。蓝色菱形是宝石。图中取开局 1.8 秒时的位置。']
];
let spawnMode=0, seedIndex=0;
function plotSpawn(){
  const {mode,bounds}=startMode(spawnTypes[spawnMode],1280,720,seeds[seedIndex]);
  const field=$('#spawn-field');field.replaceChildren();
  svgElement('rect',{x:bounds.minX,y:bounds.minY,width:bounds.maxX-bounds.minX,height:bounds.maxY-bounds.minY,stroke:'#b4cdd1',fill:'none','stroke-width':3,'stroke-dasharray':'12 9'},field);
  if(spawnMode===1){
    svgElement('path',{d:'M'+bounds.centerX+' '+bounds.minY+'V'+bounds.maxY+' M'+bounds.minX+' '+bounds.centerY+'H'+bounds.maxX,stroke:'#79dfe270','stroke-width':2},field);
    for(const bubble of mode.getBubbles())svgElement('circle',{cx:bubble.x,cy:bubble.y,r:bubble.radius,fill:'none',stroke:'#ff74a4','stroke-width':5,'stroke-dasharray':'9 5'},field);
  }
  if(spawnMode===2){
    for(let step=1;step<=108;step++)
      mode.update(1/60,step/60,rules.buildMockTrackingFrame({timestampMs:step*1000/60,chest:{x:640,y:360,valid:false}}));
  }
  const targets=spawnMode===0?mode.getActiveBeans():mode.getBeans();
  for(const target of targets){
    if(target.kind==='gem'){
      const r=target.radius;
      svgElement('path',{d:'M'+target.x+' '+(target.y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z',fill:'#79dfe2',stroke:'#fffefa','stroke-width':3},field);
    }else{
      svgElement('circle',{cx:target.x,cy:target.y,r:target.radius,fill:target.num||target.isSpecialFruit?'#ff74a4':'#ffcf31',stroke:'#fffefa','stroke-width':3},field);
    }
    if(target.num)svgElement('text',{x:target.x,y:target.y+10,'text-anchor':'middle',fill:'#18243c','font-weight':850,'font-size':30},field,target.num);
  }
  $('#spawn-title').textContent=spawnLessons[spawnMode][0];$('#spawn-text').textContent=spawnLessons[spawnMode][1];
  $('#spawn-seed').textContent='SEED '+seeds[seedIndex];
  $('#spawn-count').textContent=targets.length+(spawnMode===1?' 颗数字豆 · 1 个预留泡泡':spawnMode===2?' 个飞行目标':' 个阵型槽位');
  mode.dispose();
}
selectExperiment('spawn',i=>{spawnMode=i;plotSpawn();});
$('#change-seed').addEventListener('click',()=>{seedIndex=(seedIndex+1)%seeds.length;plotSpawn();chime();});
plotSpawn();

function showCode(index=0) {
  if(!sourcePages[page])return;
  const entries=sourcePages[page],entry=entries[index];
  if(!panel.open)panelOpener=document.activeElement;
  panelKind='code';$('#panel-tag').textContent='SOURCE READER / '+commit.slice(0,7);
  $('#panel-title').textContent=slides[page].dataset.name;
  const body=$('#panel-body');
  body.innerHTML='<div class="tabs code-tabs" aria-label="选择源码片段"></div><div class="code-file"></div><pre class="code-block"></pre><p class="code-explain"></p>';
  entries.forEach((e,i)=>{
    const button=document.createElement('button');button.textContent=e.name;button.setAttribute('aria-pressed',String(i===index));
    button.onclick=()=>{showCode(i);$('.code-tabs button[aria-pressed=true]').focus();};$('.code-tabs',body).append(button);
  });
  const link=document.createElement('a');
  link.href=repo+'/blob/'+commit+'/'+entry.file+'#L'+entry.start;link.textContent=entry.file+' ↗';link.target='_blank';link.rel='noopener noreferrer';
  $('.code-file',body).append(link);
  entry.code.split('\n').forEach((line,i)=>{
    const row=document.createElement('div'),number=document.createElement('span'),code=document.createElement('code');
    number.textContent=String(entry.start+i);code.textContent=line||' ';row.append(number,code);$('.code-block',body).append(row);
  });
  $('.code-explain',body).textContent=entry.explanation;
  if(!panel.open){panel.showModal();$('.dialog-head button').focus();cancelAnimationFrame(poseRAF);}
}
actions.code=()=>showCode();
