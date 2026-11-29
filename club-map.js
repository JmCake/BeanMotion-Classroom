'use strict';

const clubFeatures = [
  ['用手挥球，用身体闪避', '挥球让黄豆跟着两掌中点走，顺序挑战分别追踪左右手。进了闪避场，蓝豆改跟胸口走。', 'swing-run.webp'],
  ['与同学或 3D 对手同场竞技', '同伴可以用房间码加入真人对局。选择索尼 3D 对手时，电脑自己选豆、挥手，再按挥击结果计分。', 'performers/rival-thumb.webp'],
  ['小贝跟着玩家转头和眨眼', '在大厅转头、眨眼，小贝的立绘会跟着动。问她一句玩法，她还可以开口回答。', 'performers/mao.webp'],
  ['自动挑选十秒高光', '比赛留下录像。游戏根据得分等事件挑出一段十秒高光，结算后就能回看刚才的表现。', 'sequence-run.webp'],
  ['赛后奖励和个人纪录', '正式体感赛打完后，结算页列出本局奖励。本机还会记下历史成绩和个人最高分。', 'welcome.webp'],
  ['把千卡换成食物份量', '结算页先估算这一局的运动消耗，再分别换算成草莓的颗数、香蕉的片数和冰淇淋的勺数。', 'food/strawberry.png']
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
