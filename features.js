'use strict';
// Portion sizes and energy densities match src/components/FoodEnergy.tsx.
const foodEquivalents = [
  ['ice-cream',5,207], ['strawberry',12,32], ['banana',10,89]
];
function showEnergy() {
  const seconds = Number($('#energy-time').value);
  const weight = Number($('#energy-weight').value);
  const kcal = ClubRules.estimateCaloriesKcal($('#energy-mode').value, seconds, weight);
  $('#sec-value').textContent = seconds + ' 秒';
  $('#kg-value').textContent = weight + ' kg';
  $('#kcal-value').textContent = kcal;
  const intensity = ClubRules.MODE_METADATA[$('#energy-mode').value].metValue;
  $('#energy-formula').textContent = intensity+' × '+weight+' × ('+seconds+' / 3600) ≈ '+kcal+' kcal';
  for (const [id, grams, density] of foodEquivalents) {
    $('#portion-'+id).textContent = Number((kcal*100/(grams*density)).toFixed(1));
  }
}
for (const control of $$('.energy-settings input,.energy-settings select')) control.addEventListener('input', showEnergy);
showEnergy();

const duelSteps = [
  ['六位房间码', '同一个房间，同一套规则', '房主选定玩法、输入方式、难度和时长。另一台电脑输入房间码，服务器把两位玩家放入同一房间。'],
  ['seed / startAt', '两边准备好，再统一起跑', '双方准备，体感局还要各自完成校准。服务器分发本局随机种子和开始时间，两边在本机生成目标。'],
  ['score / finish', '只交换对局消息与成绩', '每台电脑在本机判定自己的动作，把比分发给房间服务。服务器更新双方成绩，结束后可在原房再赛。']
];
function showDuel(index) {
  const [packet, title, detail] = duelSteps[index];
  $('#duel-packet').textContent = packet;
  $('#duel-title').textContent = title;
  $('#duel-copy').textContent = detail;
  reveal($('#duel-packet'));
}
selectExperiment('duel', showDuel);
showDuel(0);

// Projected marker coordinates were read from the original MotionLab with its animation paused.
const rivalSamples = [
  ['idle','待机',[[56.0877,40.9114],[43.6514,41.6308],[49.9752,26.323]]],
  ['swing','挥击',[[40.2133,19.4317],[39.1927,20.2496],[48.0816,26.4883]]],
  ['crouch','下蹲',[[56.6311,48.1231],[43.2923,48.3266],[49.9265,36.9746]]]
];
let selectedRival = 0;
let cameraSample = false;
function showRival(index) {
  selectedRival = index;
  const [image, action, points] = rivalSamples[index];
  const actor = $('#rival-img');
  actor.src = 'assets/performers/'+image+'.webp';
  actor.alt = '3D 运动对手 Sports RAYNOS-chan 的'+action+'实机画面';
  const markers = points.map(([left, top], i)=>{
    const dot = document.createElement('i');
    dot.className = 'actor-mark';
    dot.dataset.name = ['左掌','右掌','胸口'][i];
    dot.style.left = left+'%';
    dot.style.top = top+'%';
    return dot;
  });
  $('#rival-marks').replaceChildren(...markers);
  actor.style.visibility = cameraSample ? 'hidden' : 'visible';
  $('#actor-origin').textContent = cameraSample ? '摄像头路径 · 合成对照点' : 'VRM 路径 · 实机骨骼投影';
  $('#rival-route').textContent = cameraSample
    ? '摄像头路径先映射关键点。这里用一组与对手相同的屏幕坐标作对照。'
    : '三维骨骼先经相机投影，得到屏幕上的手掌与胸口。圈中的 1 是实验目标。';
  const {mode} = startMode(rules.SequenceMode);
  const beans = mode.getBeans();
  beans.forEach(bean=>{
    bean.x = bean.num === 1 ? 1280 * .40 : 1160;
    bean.y = bean.num === 1 ? 720 * .20 : 100 + bean.num * 90;
  });
  const [leftHand,rightHand,chest] = points.map(([x,y])=>({x:x/100*1280,y:y/100*720}));
  const frame = rules.buildMockTrackingFrame({timestampMs:16,stageWidth:1280,stageHeight:720,leftHand,rightHand,chest});
  if (cameraSample) frame.source = 'camera';
  mode.update(.016,.016,frame);
  $('#rival-detail').textContent = '左掌 ('+Math.round(leftHand.x)+', '+Math.round(leftHand.y)+') px　→　同一顺序引擎　→　+'+mode.getSnapshot().score+' 分';
  mode.dispose();
}
selectExperiment('rival', showRival);
selectExperiment('inputpath', i=>{cameraSample = i === 1; showRival(selectedRival);});
$('#rival-points').addEventListener('input', e=>{ $('#rival-marks').hidden = !e.target.checked; });
showRival(0);

const petAudio = $('#pet-audio');
const voiceButton = $('#pet-voice');
function stopPetVoice() {
  petAudio.pause();
  petAudio.currentTime = 0;
  voiceButton.textContent = '▷　试听小贝原声';
}
voiceButton.addEventListener('click',async ()=>{
  if (!petAudio.paused) { stopPetVoice(); return; }
  setSound(true);
  try { await petAudio.play(); voiceButton.textContent = '■　停止播放'; }
  catch { voiceButton.textContent = '▷　重新试听'; }
});
petAudio.addEventListener('ended', stopPetVoice);
document.addEventListener('slidechange',()=>{
  stopPetVoice();
});
document.addEventListener('soundmuted',stopPetVoice);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) stopPetVoice(); });
