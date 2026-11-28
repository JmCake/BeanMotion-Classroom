'use strict';

const clubFeatures = [
  ['三种体感挑战', '挥球看双掌中点，顺序看左右手，闪避看胸口。三种挑战从同一副骨架取不同位置。', 'swing-run.webp'],
  ['真人 PK 与 3D 运动对手', '真人用房间码联机，同步比分。3D 对手则把模型的双掌和胸口投影到屏幕上，交给同一套规则判分。', 'performers/rival-thumb.webp'],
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
