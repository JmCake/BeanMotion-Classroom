'use strict';

// This timing diagram assumes evenly spaced ticks and a successful pose estimate for each new image.
const ticks = [0, 1, 2, 3, 4, 5];
const poseNames = ['A', 'B', 'C'];
function selectTick(tick) {
  const frameName = poseNames[Math.floor(tick / 2)];
  for (const row of ['#clock-ticks','#clock-cam','#clock-game']) {
    Array.from($(row).children).forEach((cell, i)=>cell.classList.toggle('sampled',i===tick));
  }
  pressed('[data-tick]',tick);
  $('#clock-readout').textContent = tick % 2 === 0
    ? '收到新视频帧 '+frameName+' → 运行姿态识别 → 游戏读取 '+frameName+' 更新并绘制。'
    : '摄像头尚无新画面 → 跳过重复推理 → 游戏再次读取 '+frameName+'，继续更新并绘制。';
}
for (const i of ticks) {
  const name = poseNames[Math.floor(i / 2)];
  const button = document.createElement('button');
  button.dataset.tick = i;
  button.textContent = Number((i*1000/60).toFixed(1));
  button.setAttribute('aria-label',button.textContent+' 毫秒');
  button.addEventListener('click',()=>selectTick(i));
  $('#clock-ticks').append(button);
  for (const [row,label] of [['#clock-cam',i%2?'—':name],['#clock-game',name]]) {
    const cell = document.createElement('span');
    cell.textContent = label;
    $(row).append(cell);
  }
}
selectTick(1);

selectExperiment('poseview',i=>{
  $('.filter-pane').hidden = i !== 0;
  $('.anatomy-pane').hidden = i !== 1;
  cancelAnimationFrame(poseRAF);
  if(i===1) startPose();
});

// The original swing midpoint filter operates in short-stage-edge units.
const signal = Array.from({length:48},(_,i)=>{
  const movement = Math.min(1,Math.max(0,(i-16)/14));
  const noise = [4,-6,3,-4,6,-1,-5,4][i%8];
  return 72 + 186*movement + noise;
});
const signalColors = {raw:'#ffd954',filtered:'#79e4e0'};
let filterMode=0;
function plotSignal() {
  const plot=$('#signal-plot');
  plot.replaceChildren();
  const filter=new ClubRules.OneEuroFilter(1.35,filterMode===0?4.2:0,1);
  const output=signal.map((x,i)=>720*filter.filter(x/720,i*1000/30));
  const x=i=>54+530*i/47;
  const y=px=>218-(px-50)*.78;
  for (const value of [75,150,225]) {
    svgElement('path',{d:'M54 '+y(value)+'H584',stroke:'#52677e','stroke-dasharray':'4 6'},plot);
    svgElement('text',{x:5,y:y(value)+5,fill:'white','font-size':15},plot,value);
  }
  for (const [pos,label] of [[68,'停留'],[243,'快速横移'],[451,'再次停稳']]) {
    svgElement('text',{x:pos,y:253,fill:'white','font-size':18},plot,label);
  }
  for(const [values,color,dash] of [[signal,signalColors.raw,'5 4'],[output,signalColors.filtered,'none']]) {
    const points=values.map((v,i)=>x(i)+','+y(v)).join(' ');
    svgElement('polyline',{points,fill:'none',stroke:color,'stroke-width':3,'stroke-dasharray':dash},plot);
  }
  const i=Number($('#filter-frame').value);
  svgElement('path',{d:'M'+x(i)+' 25V220',stroke:'#ff74a4','stroke-width':2},plot);
  for(const [value,color] of [[signal[i],signalColors.raw],[output[i],signalColors.filtered]]){
    svgElement('circle',{cx:x(i),cy:y(value),r:5,fill:color,stroke:'#17243c'},plot);
  }
  $('#filter-time').textContent=(i/30).toFixed(2)+' s';
  $('#filter-reading').textContent='本帧原始 '+Math.round(signal[i])+' px　→　输出 '+Math.round(output[i])+' px　｜　相差 '+Math.round(Math.abs(signal[i]-output[i]))+' px';
}
selectExperiment('filter',i=>{filterMode=i;plotSignal();});
$('#filter-frame').addEventListener('input',plotSignal);
plotSignal();

const lessonStore = new ClubRules.LocalDataStore('classroom-principles-ledger');
let receipt, submissions;
function freshReceipt() {
  const score=120, grade=ClubRules.evaluateGrade('swing','normal',60,score);
  const rewards=ClubRules.calculateRoundRewards({score,maxCombo:20,grade,previousHighScore:100,completedNaturally:true,inputSource:'camera'});
  const shortId=Array.from(crypto.getRandomValues(new Uint32Array(2)),n=>n.toString(16).padStart(8,'0')).join('');
  receipt={
    roundId:'CLASS-'+shortId,mode:'swing',difficulty:'normal',configuredDurationSec:60,activeDurationSec:60,
    score,grade,estimatedCaloriesKcal:null,inputSource:'camera',completedNaturally:true,endedAtIso:new Date().toISOString(),
    metrics:{maxCombo:20,beansEaten:120},events:[],rewards
  };
  submissions=0;
  $('#ledger-id').textContent=receipt.roundId;
  $('#ledger-submit').textContent='提交这张赛单';
  $('#ledger-result').textContent='赛单已算好。第一次提交，会写入记录并更新余额。';
  $('#payout-status').textContent='等待入账';
  $('#payout-reason').textContent='这一局应得 14 XP、6 颗能量豆和 1 枚卡钻。';
  for(const id of ['xp','beans','diamonds']) $('#'+id).textContent='0';
}
async function postReceipt() {
  const send=$('#ledger-submit'), reset=$('#ledger-reset');
  send.disabled=true;reset.disabled=true;
  try {
    const {alreadySettled,persisted}=await lessonStore.settleRoundIdempotent(receipt);
    submissions++;
    const backend=persisted?'IndexedDB':'当前会话内存';
    $('#ledger-result').textContent='提交 '+submissions+' 次 · '+backend+' · '+(alreadySettled?'编号已存在，跳过发奖。':'新编号，赛单与奖励已登记。');
    $('#payout-status').textContent=alreadySettled?'本次新增 0 XP':'首次入账成功';
    $('#payout-reason').textContent='这三项是同一编号的累计到账数量。';
    $('#xp').textContent='+'+receipt.rewards.xp;
    $('#beans').textContent='+'+receipt.rewards.energyBeans;
    $('#diamonds').textContent='+'+receipt.rewards.cardDiamonds;
    send.textContent='再次提交同一编号';
  } catch {
    $('#ledger-result').textContent='提交未完成，请重试同一张赛单。';
  } finally {
    send.disabled=false;reset.disabled=false;
  }
}
$('#ledger-submit').addEventListener('click',postReceipt);
$('#ledger-reset').addEventListener('click',freshReceipt);
freshReceipt();

const reactionSequence=[
  {time:0,type:'BEAN_EATEN',scoreDelta:1,name:'普通豆'},
  {time:300,type:'BEAN_EATEN',scoreDelta:1,name:'又一颗普通豆'},
  {time:600,type:'GROUP_CLEARED',scoreDelta:5,name:'清空整组'}
];
const reactionGate=new ClubRules.CheerReactions();
let reactionIndex=0;
function resetCheers() {
  reactionIndex=0;reactionGate.reset();
  $('#cheer-log').replaceChildren();
  $('#reaction-balloon').hidden=true;
  const portrait=$('.pet-poster img');
  portrait.src='assets/performers/mao.webp';portrait.alt='场边待机的小贝';
  $('#cheer-next').disabled=false;$('#cheer-next').textContent='送入第一个事件';
}
function stepCheer() {
  const event=reactionSequence[reactionIndex];
  if (!event) return;
  const reaction=reactionGate.accept(event,event.time);
  const line=document.createElement('li');
  line.textContent=(event.time/1000).toFixed(1)+' s　'+event.name+'　→　'+(reaction?'播放「'+reaction.label+'」':'合并普通豆，保持上一个动作');
  $('#cheer-log').append(line);
  if (reaction) {
    const portrait=$('.pet-poster img');
    portrait.src='assets/performers/'+reaction.kind+(reduceMotion.matches?'-still.webp':'-cheer.webp');
    portrait.alt='小贝的'+reaction.label+'欢呼姿态';
    $('#reaction-balloon').hidden=false;
    $('#reaction-balloon').textContent=reaction.label;
    reveal($('#reaction-balloon'));
  }
  reactionIndex++;
  $('#cheer-next').disabled=reactionIndex===reactionSequence.length;
  $('#cheer-next').textContent=['','再送一颗普通豆','送入整组清空','三个事件已处理'][reactionIndex];
}
$('#cheer-next').addEventListener('click',stepCheer);
$('#cheer-reset').addEventListener('click',resetCheers);
resetCheers();
