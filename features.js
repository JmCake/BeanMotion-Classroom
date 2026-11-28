'use strict';

const clubFeatures = [
  ['三种体感挑战', '挥球用合拢的双手扫豆，顺序用左右手依次碰数，闪避用胸口带动角色躲炮弹。也可用鼠标练习。', 'swing-run.webp'],
  ['真人 PK 与 3D 运动对手', '两位玩家用房间码联机比拼；单人也能迎战 Sports RAYNOS-chan，看这位 3D 对手挥击、伸手或下蹲。', 'performers/rival-thumb.webp'],
  ['Live2D 数字人小贝', '在大厅和小贝聊天、听玩法提示，开启动作跟随后看她模仿身体和表情。比赛中她会为真实得分事件欢呼。', 'performers/mao.webp'],
  ['完整录像与十秒高光', '从结算页看回放、保存本局录像。系统按事件权重找出最精彩的十秒，比赛报告还会画出得分变化。', 'sequence-run.webp'],
  ['个人战绩与成长奖励', '正式体感完赛后结算经验、能量豆和卡钻。本机账号记录最高分、历史战绩与累计奖励。', 'welcome.webp'],
  ['运动消耗与食物换算', '用体重、玩法强度和有效时长估算热量，再换成冰淇淋、草莓和香蕉的份量。历史页还能查看累计消耗。', 'food/strawberry.png']
];

function reveal(element) {
  element.classList.remove('reveal');
  void element.offsetWidth;
  element.classList.add('reveal');
}

function chooseFeature(index) {
  const [title, description, image] = clubFeatures[index];
  $('#feature-title').textContent = title;
  $('#feature-copy').textContent = description;
  $('#feature-art').src = 'assets/' + image;
  reveal($('#feature-art'));
}
selectExperiment('feature', chooseFeature);
chooseFeature(0);

function settleExample(index) {
  const grade = ClubRules.evaluateGrade('swing', 'normal', 60, 120);
  const reward = ClubRules.calculateRoundRewards({
    score:120, maxCombo:20, grade, previousHighScore:100,
    completedNaturally:index !== 1, inputSource:index === 2 ? 'mouse_demo' : 'camera'
  });
  $('#payout-status').textContent = reward.grantedOfficial ? grade + ' 级 · 刷新个人纪录' : '本局正式奖励为零';
  for (const [id, value] of [['xp',reward.xp],['beans',reward.energyBeans],['diamonds',reward.cardDiamonds]]) {
    $('#'+id).textContent = '+' + value;
  }
  $('#payout-reason').textContent = reward.reason || '账本按对局编号记录。重新打开这份成绩单，奖励仍只发一次。';
}
selectExperiment('payout', settleExample);
settleExample(0);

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
  ['idle','待机','待机时观察三处骨骼位置。二维坐标随动作更新。',[[56.0877,40.9114],[43.6514,41.6308],[49.9752,26.323]]],
  ['swing','挥击','挥击时双掌靠拢。两掌中点提供挥球的运动轨迹。',[[40.2133,19.4317],[39.1927,20.2496],[48.0816,26.4883]]],
  ['crouch','下蹲','下蹲让胸口控制点下移，闪避模式用它与炮弹做碰撞判定。',[[56.6311,48.1231],[43.2923,48.3266],[49.9265,36.9746]]]
];
function showRival(index) {
  const [image, action, detail, points] = rivalSamples[index];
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
  $('#rival-detail').textContent = detail;
}
selectExperiment('rival', showRival);
$('#rival-points').addEventListener('input', e=>{ $('#rival-marks').hidden = !e.target.checked; });
showRival(0);

const sampleEvents = [['BEAN_EATEN',1],['GROUP_CLEARED',5],['DODGE_SUCCESS',10]];
let selectedReaction = 0;
function showReaction(index, animate = true) {
  selectedReaction = index;
  const [type, scoreDelta] = sampleEvents[index];
  const reaction = ClubRules.eventCheer({type,scoreDelta});
  const portrait = $('.pet-poster img');
  portrait.src = 'assets/performers/'+reaction.kind+(animate && !reduceMotion.matches ? '-cheer.webp' : '-still.webp');
  portrait.alt = '小贝对“'+reaction.label+'”的原版欢呼姿态';
  $('#reaction-balloon').textContent = reaction.label;
  $('#reaction-trace').textContent = type + '　→　' + reaction.label + '　→　手臂与表情';
  reveal($('#reaction-balloon'));
}
selectExperiment('reaction', i=>showReaction(i));
showReaction(0,false);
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
  if (slides[page].classList.contains('pet-scene')) showReaction(selectedReaction);
});
document.addEventListener('soundmuted',stopPetVoice);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) stopPetVoice(); });
