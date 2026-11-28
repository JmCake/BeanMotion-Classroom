'use strict';

const notes = [
  ['用一个动作讲完整个项目。我们挥一下手，摄像头看到它，游戏判定是否碰到豆，小贝随后给出反馈。','从封面直接翻到功能赛道。', ['src/vision/poseTracker.ts','src/modes/swing/swingMode.ts'],'约 15 秒'],
  ['赛道上有六项功能。学生只需先认出产品全貌，下面用挥球这一个例子串起三个原理。','可以点一下对战擂台或热量换算，随后按右箭头。', ['src/engine/computerRival.ts','src/components/FoodEnergy.tsx'],'约 35 秒'],
  ['MediaPipe 从摄像头图像中检测身体关键点。挥球模式从这些点得到左右手掌，把它们映射到游戏画面并平滑。只要双手合拢且追踪有效，就能用双掌中点进行碰撞判定。','拖一下滑块，指出运动豆始终跟着双掌中点。屏幕上的骨架是教学示意。', ['src/vision/poseTracker.ts#L202','src/vision/swingStability.ts#L38'],'约 40 秒'],
  ['同一颗普通豆，在两张画面里都没有被手盖住。程序把前后两次的双手中点连成线段，再考虑角色和豆的半径。只要沿途碰到，就能算命中。','先让同学猜，再按慢放。连续的移动是根据两帧推算的轨迹。', ['src/modes/swing/swingMode.ts#L239','src/engine/collision.ts#L11'],'约 45 秒'],
  ['沿用上一页的命中。挥球玩法加 1 分，并发出一条带比赛时间和分数变化的普通豆事件。第一次普通豆可以触发欢呼，密集事件会按频率和优先级筛选。同一份事件日志也参与选择高光片段。','点一下把消息交给小贝，再转入实机。赛后经验、能量豆和卡钻另行结算。', ['src/modes/swing/swingMode.ts#L285','src/mirror/companionReactions.ts#L34','src/recording/highlightAnalyzer.ts'],'约 40 秒'],
  ['请同学在实机里看三件事：运动豆跟着什么走，快速挥过有没有命中，命中后谁作出反应。','打开实机演示。需要观众扫码时，点击“扫码进入”。', ['src/engine/sessionController.ts'],'移交实机']
];
const deckExcerpts = {
  2: [sourcePages[5][0],sourcePages[3][1]],
  3: [sourcePages[6][1],sourcePages[6][0]],
  4: [sourcePages[15][0],sourcePages[10][0]]
};

function drawArms() {
  const travel=Number($('#hand-travel').value)/100;
  const handX=168+250*travel;
  const handY=184-32*Math.sin(travel*Math.PI);
  const leftElbow=[213+52*travel,201+16*travel];
  const rightElbow=[332+54*travel,220-14*travel];
  $('#arms').setAttribute('d',`M239 136L${leftElbow.join(' ')}L${handX-19} ${handY} M348 136L${rightElbow.join(' ')}L${handX+19} ${handY}`);
  $('#grip').setAttribute('transform',`translate(${handX} ${handY})`);
}
$('#hand-travel').addEventListener('input',drawArms);
drawArms();

// The diagrams share one contact and the resulting event from the original swing engine.
function recordSwing() {
  const {mode,bounds,events}=startMode(rules.SwingMode,1200,600);
  const beans=mode.getActiveBeans(), target=beans[0];
  beans.forEach((bean,index)=>{
    bean.x=index ? 1080+index : 600;
    bean.y=index ? 530 : 300;
  });
  target.isSpecialFruit=false;
  target.radius=ClubRules.SWING_CONFIG.beanRadiusBase*rules.DIFFICULTY_MULTIPLIERS.normal.radiusScale;
  const handRadius=ClubRules.SWING_CONFIG.characterRadiusBase*bounds.bodyScale*rules.DIFFICULTY_MULTIPLIERS.normal.radiusScale;
  const contact=rules.segmentCircleCollisionTime(140,300,1060,300,target.x,target.y,target.radius+handRadius);
  for(const [x,seconds] of [[140,7.984],[1060,8]]) {
    const frame=rules.buildMockTrackingFrame({
      stageWidth:1200,stageHeight:600,timestampMs:seconds*1000,
      leftHand:{x:x-6,y:300},rightHand:{x:x+6,y:300}
    });
    mode.update(.016,seconds,frame);
  }
  mode.dispose();
  return {contact,event:events.find(event=>event.type==='BEAN_EATEN')};
}
const example=recordSwing();
let sweepFrame=0;
function drawSweep(progress) {
  const hit=progress>=example.contact;
  $('#sweep-bean').setAttribute('transform',`translate(${140+920*progress} 101)`);
  $('#sweep-path').setAttribute('stroke-dashoffset',1-progress);
  $('#hit-pop').setAttribute('visibility',hit?'visible':'hidden');
  $('#target-bean').setAttribute('opacity',hit ? .25 : 1);
  $('#sweep-answer').textContent=hit?'吃到了！把前后两个手位相连，检查沿途有没有碰到豆。':'猜一猜。两张画面里，手都没碰到豆。';
}
function replaySwing() {
  cancelAnimationFrame(sweepFrame);
  chime();
  const start=performance.now();
  function tick(now) {
    const progress=reduceMotion.matches ? 1 : Math.min(1,(now-start)/1450);
    drawSweep(progress);
    if(progress<1) sweepFrame=requestAnimationFrame(tick);
    else $('#sweep-once span').textContent='再看一次';
  }
  sweepFrame=requestAnimationFrame(tick);
}
$('#sweep-once').addEventListener('click',replaySwing);
drawSweep(0);

const beanEvent=example.event;
$('#hit-pop').textContent='+'+beanEvent.scoreDelta;
$('#stub-score').textContent='+'+beanEvent.scoreDelta+' 分';
$('.stub-time').textContent='00:'+String(Math.floor(beanEvent.timestampSec)).padStart(2,'0');

const petGate=new ClubRules.CheerReactions();
function resetPet() {
  petGate.reset();
  $('#brief-mao').src='assets/performers/mao.webp';
  $('#brief-balloon').textContent='等待消息…';
  $('#brief-balloon').classList.remove('speaking');
  $('#event-once span').textContent='把这条消息交给小贝';
}
$('#event-once').addEventListener('click',()=>{
  petGate.reset(); // Each replay starts with the first bean of the same example round.
  const cheer=petGate.accept(beanEvent,beanEvent.timestampSec*1000);
  if(!cheer)return;
  $('#brief-mao').src='assets/performers/'+cheer.kind+(reduceMotion.matches?'-still.webp':'-cheer.webp');
  $('#brief-balloon').textContent=cheer.label;
  $('#brief-balloon').classList.add('speaking');
  $('#event-once span').textContent='重播这条消息';
  chime(true);
});
document.addEventListener('slidechange',()=>{
  cancelAnimationFrame(sweepFrame);
  if(page===3){drawSweep(0);$('#sweep-once span').textContent='慢放这次挥手';}
  if(page===4)resetPet();
});
document.addEventListener('panelopen',()=>cancelAnimationFrame(sweepFrame));
