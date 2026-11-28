'use strict';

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
    : '游戏让索尼角色的骨架朝目标挥动。虚拟相机把立体模型的双掌和胸口投到平面赛场，青点就是这一帧的结果。';
  $('#solo-reading').textContent = choosing ? '决策起点 → 比较三段距离 → 选 A' : hitting ? '原挥球引擎判定　+' + evaluateSwing() + ' 分' : '3D 模型骨骼 → 相机投影 → 2D 赛场坐标';
}
choices('solo',showSolo);
showSolo('aim');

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
