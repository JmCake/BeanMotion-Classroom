'use strict';

function showEyeMode(mode) {
  const following = mode === 'follow';
  $('#follow-panel').hidden = !following;
  $('#idle-panel').hidden = following;
}
choices('eye-mode', showEyeMode);

function showLook(sample) {
  const progress = sample === 'a' ? .30 : .70;
  // At these two instants both fade envelopes in idleGesturePose equal one.
  const wave = Math.sin(progress * 2 * Math.PI);
  const sign = wave > 0 ? '+' : '−';
  $('#idle-mao').src = 'assets/vision/mao-look-' + sample + '.webp';
  $('#look-reading').textContent = '动作进度 ' + Math.round(progress * 100) + '%　·　眼球横向 ' +
    sign + Math.abs(wave * .65).toFixed(2) + '　·　转头 ' + sign + Math.abs(wave * 13).toFixed(1) + '°';
}
choices('look', showLook);
showLook('a');

// Positions are samples taken from the original MotionLab's normalized projection.
const actorSamples = {
  idle: [[56.0877,40.9114],[43.6514,41.6308],[49.9752,26.323]],
  swing: [[40.2133,19.4317],[39.1927,20.2496],[48.0816,26.4883]]
};
const teachingBeans = [[40,20],[84,67],[13,79]];
const raceWidth = 1280, raceHeight = 720;
const toCourt = ([x,y]) => ({ x:x / 100 * raceWidth, y:y / 100 * raceHeight });
const decisionOrigin = [50,50];
const distanceFromStart = ([x,y]) => Math.hypot((x-decisionOrigin[0])*raceWidth/100,(y-decisionOrigin[1])*raceHeight/100);
const chosenBean = teachingBeans.reduce((near,point)=>distanceFromStart(point)<distanceFromStart(near)?point:near);

function evaluateSwing() {
  const {mode} = startMode(rules.SwingMode);
  mode.getActiveBeans().forEach((bean,index)=>{
    const sample = teachingBeans[index];
    bean.eaten = !sample;
    if (sample) Object.assign(bean,toCourt(sample),{isSpecialFruit:false});
  });
  const [leftHand,rightHand,chest] = actorSamples.swing.map(toCourt);
  const frame = rules.buildMockTrackingFrame({timestampMs:16,stageWidth:raceWidth,stageHeight:raceHeight,leftHand,rightHand,chest});
  mode.update(.016,.016,frame);
  const score = mode.getSnapshot().score;
  mode.dispose();
  return score;
}
function showSolo(step) {
  const choosing = step === 'aim';
  const hitting = step === 'score';
  const pose = choosing ? 'idle' : 'swing';
  const image = $('#solo-actor');
  image.src = 'assets/performers/' + pose + '.webp';
  image.alt = 'Sports RAYNOS-chan ' + (choosing ? '待机' : '挥球') + '定格';
  const board = $('#solo-overlay');
  board.replaceChildren();
  // Use the same aspect ratio as the artwork so rings and labels keep their shape.
  board.setAttribute('viewBox','0 0 776 651');
  const canvasPoint = ([x,y])=>[x*7.76,y*6.51];
  const [tx,ty] = canvasPoint(chosenBean);
  if (choosing) {
    const [ox,oy] = canvasPoint(decisionOrigin);
    dotSvg(board,[ox,oy],5,'#fff',{stroke:cvColors.ink,'stroke-width':2});
    lineSvg(board,[[ox,oy],[tx,ty]],cvColors.ink,3,{'stroke-dasharray':'7 6'});
  }
  teachingBeans.forEach((point,i)=>{
    const center = canvasPoint(point);
    if (point === chosenBean) dotSvg(board,center,23,'none',{stroke:'#a83062','stroke-width':4,'stroke-dasharray':'6 4'});
    if (!hitting || point !== chosenBean) dotSvg(board,center,9,cvColors.yellow,{stroke:cvColors.ink,'stroke-width':3});
    labelSvg(board,center[0]+30,center[1]+8,String.fromCharCode(65+i),{fill:cvColors.ink,'font-size':24});
  });
  if (!choosing) {
    const [l,r,c] = actorSamples.swing.map(canvasPoint);
    [l,r,c].forEach(point=>dotSvg(board,point,6,cvColors.cyan,{stroke:cvColors.ink,'stroke-width':2}));
    lineSvg(board,[c,[c[0]+68,c[1]+12]],cvColors.ink,2);
    labelSvg(board,c[0]+73,c[1]+20,'胸口',{fill:cvColors.ink,'font-size':22});
    const mid = [(l[0]+r[0])/2,(l[1]+r[1])/2];
    lineSvg(board,[mid,[mid[0]-36,mid[1]-23],[mid[0]-105,mid[1]-23]],cvColors.ink,2);
    labelSvg(board,mid[0]-40,mid[1]-32,'双掌中点',{fill:cvColors.ink,'text-anchor':'end','font-size':22});
  }
  $('#solo-title').textContent = choosing ? '下一颗，挑最近的。' : hitting ? '双掌伸到了，才计分。' : '把立体的手，落到平面上。';
  $('#solo-description').textContent = choosing ? '挥球对手计算自己到每颗未吃豆的距离。图中的 A 离它最近，成为下一次挥击的目标。'
    : hitting ? '把这一帧的双掌位置送进挥球引擎。双手靠拢，中点进入普通豆的命中范围，这一分记在电脑对手名下。'
    : '索尼角色朝目标挥动。虚拟相机将模型的两只手掌和胸口投影到赛场，青点就是这一帧算出的坐标。';
  $('#solo-reading').textContent = choosing ? '决策起点 → 比较三段距离 → 选 A' : hitting ? '原挥球引擎判定　+' + evaluateSwing() + ' 分' : '3D 模型骨骼 → 相机投影 → 2D 赛场坐标';
}
choices('solo',showSolo);
showSolo('aim');

const roomMessages = {
  join:  ['482 619','已创建房间','输入同一码加入','六位房间码把同伴带进指定的空席。房主选择本局的玩法、难度和时长。'],
  ready: ['双方校准','已准备 · 已校准','已准备 · 校准中','双方准备后，服务器生成本局的随机种子。体感局等两边都完成校准，再发开赛时刻。'],
  start: ['同一种子 · 同一时刻','同一套初始豆阵','同一套初始豆阵','把相同种子和规则交给两台电脑，它们各自生成相同的开局，再按服务器给的时刻起跑。'],
  score: ['比分广播','本地得分　3','本地得分　1','每台电脑识别自己的动作并在本机判分。服务器接收两边的成绩，再把最新比分发给双方。']
};
function drawRoomBoard(board,stage,side) {
  board.replaceChildren();
  if (stage === 'join' || stage === 'ready') {
    svgElement('image',{href:side==='host'?'assets/swing-run.webp':'assets/sequence-run.webp',x:115,y:22,width:130,height:136},board);
    return;
  }
  const {mode} = startMode(rules.SwingMode,1280,720,482619);
  const beans = mode.getActiveBeans();
  const consumed = stage==='score' ? (side==='host'?3:1) : 0;
  // Enlarge the opening formation equally on both boards.
  const xs = beans.map(bean=>bean.x), ys = beans.map(bean=>bean.y);
  const left = Math.min(...xs), right = Math.max(...xs);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  const scale = Math.min(230 / Math.max(1,right-left),110 / Math.max(1,bottom-top));
  labelSvg(board,12,23,'豆阵局部',{fill:'#526074','font-size':15});
  beans.forEach((bean,i)=>{
    const center = [180+(bean.x-(left+right)/2)*scale,99+(bean.y-(top+bottom)/2)*scale];
    dotSvg(board,center,6.8,i<consumed?'none':cvColors.yellow,{stroke:cvColors.ink,'stroke-width':1.8,opacity: i < consumed ? .28 : 1});
  });
  mode.dispose();
}
function showRoom(stage) {
  const [packet,host,guest,reading] = roomMessages[stage];
  $('#room-packet').textContent=packet;
  $('#host-state').textContent=host;
  $('#guest-state').textContent=guest;
  $('#room-reading').textContent=reading;
  drawRoomBoard($('#host-board'),stage,'host');
  drawRoomBoard($('#guest-board'),stage,'guest');
}
choices('room',showRoom);
showRoom('join');

// Fill a reserved frame only after the presenter supplies an image.
function mountClassroomShot(slot) {
  if (!slot.dataset.file) return;
  const title = slot.querySelector('figcaption').textContent;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'shot-expand';
  button.setAttribute('aria-label','放大实机截图 · ' + title);
  const image = new Image();
  image.alt = title;
  image.onload = () => {
    button.append(image);
    slot.querySelector('.shot-paper').replaceChildren(button);
    slot.classList.add('filled');
  };
  button.addEventListener('click',()=>{
    panelOpener = button;
    panelKind = 'shot';
    $('#panel-tag').textContent = '实机截图';
    $('#panel-title').textContent = title;
    const full = image.cloneNode();
    full.className = 'shot-full';
    $('#panel-body').replaceChildren(full);
    panel.showModal();
    $('.dialog-head button').focus();
    document.dispatchEvent(new Event('panelopen'));
  });
  image.src = slot.dataset.file;
}
$$('.shot-slot').forEach(mountClassroomShot);
