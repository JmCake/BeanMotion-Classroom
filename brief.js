'use strict';

const notes = [
  [
    "我先举一下手。你能一眼认出这是我的左腕，可摄像头给程序的只是一张图片。今天就追这一个点：模型怎样从像素里找出它，手被挡住时还能用什么，游戏又怎样让角色稳稳跟上？",
    "举一只手，躯干保持不动。给同学一两秒模仿，再翻页。",
    [
      "src/vision/poseTracker.ts",
      "src/mirror/capture.ts"
    ],
    "约 15 秒"
  ],
  [
    "大家看左边的体感挑战。挥球时，黄豆跟着两只手走；到了闪避场，蓝豆跟着胸口走。再看小贝，她连眨眼都能跟。我们先拿最容易指给别人看的部位来试一试：手腕。",
    "在地图上依次点“体感挑战”和“小贝陪玩”。讲到手腕时翻页。",
    [
      "src/pages/LobbyPage.tsx"
    ],
    "约 20 秒"
  ],
  [
    "请先在图里指出她自己的左腕。人眼一下就能找到，程序接到的却是整幅图的像素。MediaPipe 先定位画面里的人，再让关键点模型估计各个身体部位的位置。训练时，模型预测一个手腕位置，再与样本上的标注位置比较，用两者的误差调整参数。到了我们的网页，加载训练好的模型，就可以估计新画面里的手腕。\n\n现在看粉点。15 号一直指她自己的左腕。切到站立帧，粉点从头旁落到髋旁，编号还是 15。模型交给游戏的是一组位置和可见性分数。右侧放大框能让我们核对：这个预测点真的落在腕部附近吗？下一页再看，怎样从手腕和指尖估出掌心。",
    "依次点“定位人体”“预测 33 点”，勾选“换成站立帧”，让同学观察腕点落在哪里。想看屏幕坐标时点“读出左腕”并切换镜像。",
    [
      "src/vision/poseTracker.ts#L97",
      "src/vision/poseTracker.ts#L200",
      "src/vision/coordMapper.ts#L47"
    ],
    "约 80 秒"
  ],
  [
    "上一页，摄像头找到了手腕。现在把同一只左手放进两个游戏。挥球从手腕往食指、小指的方向估掌心，把左右掌心的中点交给黄豆。顺序吃豆还参考拇指，左右手各管一颗粉豆。先猜一猜：如果现在只看得见手腕，两种玩法会怎么办？\n\n遮住后，黄圈退回手腕，粉圈暂时留在手腕前方。向右挪手腕，粉圈也跟着走，因为它记住的是从手腕到拳心的方向和距离。距上次看清指尖超过 180 毫秒，这份旧信息就过期了。这只手暂停碰撞，另一只手还可以继续。",
    "只需点左侧实心按钮。依次停在指尖清楚、遮住指尖、向右移手腕、超过 180 毫秒四个画面。按 N 可看当前一步的提词。想单讲挥球的取点或双掌中点，点“放大看挥球的三个关键点”。",
    ["src/vision/poseTracker.ts#L245", "src/vision/swingStability.ts#L14", "src/vision/sequenceFistTracker.ts#L15", "src/vision/sequenceFistTracker.ts#L84"],
    "约 60 秒"
  ],
  [
    "两手合在一起，先停住。模型每次都要从新画面估一遍手的位置，算出来的中点会左右晃几像素。看图，黄虚线一格高一格低。要是黄豆照单全收，你没打算动，它也会晃。青线是游戏采用的位置。手动得慢时，它多保留上一刻的位置，所以安静得多。\n\n现在向右快挥。如果还像刚才那样慢慢跟，手都挥过去了，黄豆还留在后面。One Euro 滤波器估计手移动的速度。连续向右挥时，它让新位置占更大比重，黄豆就能及时跟上。最后看跳点：只有一帧突然跑远，程序先放下这一帧，等连续两个位置在时间和距离上对得上，再接回来。",
    "先请大家沿黄虚线读几帧，再看青线。点“向右快挥”，观察两条线一起爬升；点“插入一次跳点”，把滑块向右拨两帧，看青线重新出现。若有人问快挥为什么不漏豆，可以补一句：判分还会检查前后两帧之间整段有效挥动路径有没有扫过豆子；遇到断点会清空旧路径。",
    ["src/vision/oneEuroFilter.ts#L69", "src/vision/swingStability.ts#L53", "src/modes/swing/swingMode.ts#L209"],
    "约 50 秒"
  ],
  [
    "上一页在看手的轨迹。闪避要量的是身体有没有蹲低。看青点，模型分别估出了两肩、两髋。游戏取肩膀的中点，再向两髋中点走三成，把这个位置当作胸口。\n\n现在只抬手。手腕一下举过头顶，两肩的位置略有变化，粉点也只挪了一点。再下蹲，肩和髋一起降低，粉点明显下移。这三个动作的坐标来自同一个姿态模型在三张教学插画上的实际预测。",
    "先点“只抬手”，停一下，再点“下蹲”。有同学问镜头只拍到上半身怎么办，就裁掉髋部，演示用肩宽往下估。接 3D 对战时可以问：真人和 RAYNOS-chan 蹲得不一样深，炮弹该放多高？游戏结合玩家站立时的胸口高度和虚拟角色站立、下蹲的实测范围，安排双方都能应对的弹道。",
    [
      "src/vision/poseTracker.ts#L157",
      "src/config/gameConfig.ts",
      {file:"src/modes/dodge/sharedCourt.ts#L89",revision:"b441e9eef65d89d9e2554f03aa17cc89fb396e08"}
    ],
    "约 65 秒"
  ],
  [
    "刚才人体模型给我们一个位置。现在我眨一下左眼，你觉得人脸模型会给游戏什么？它先定位脸部特征，再估计各种表情的强度。其中有一个数，专门表示左眼闭合的程度。这个数越高，模型估计的闭眼动作越强。\n\n先看中间这一档，假设模型给出 0.40。游戏把它放大 1.35 倍，再从 1 里减掉，得到开眼参数 0.46。拖到闭眼，小贝的眼皮就合上了。现在再切镜像：同一个左眼分数，可以驱动小贝另一侧的眼皮。",
    "从默认的“眨左眼”开始，把滑块从中间拨到两端，再拨回中间。切换镜像，指出分数保持相同而角色换了眼。转头和张嘴留作追问。",
    [
      "src/mirror/capture.ts#L100",
      "src/mirror/motion.ts#L72",
      "src/mirror/avatar.ts#L173"
    ],
    "约 65 秒"
  ],
  [
    "真人挥球时，手的位置来自摄像头。RAYNOS-chan 有自己的三维骨架。怎样让两者用上同一套碰撞规则？看她挥手的这一帧：虚拟相机把三维手掌位置投影成屏幕上的两个点。两掌合拢，中点扫到豆子，规则就判这一分。",
    "点“看她挥手”，指着双掌中点说出“三维位置变成赛场坐标”，再点“核对得分”。",
    [
      "src/engine/computerRival.ts#L59",
      "src/sports/SportsActor.ts#L325",
      "src/modes/swing/swingMode.ts#L243"
    ],
    "约 30 秒"
  ],
  [
    "刚才小贝眨眼，输入来自画面。现在听她回答“一局能玩多久”。这次输入换成声音：录音转成文字，回答合成语音；播放时的响度又控制她张嘴的幅度。",
    "点“听声看口型”，试听一句即可。",
    [
      "src/mirror/CompanionChat.tsx#L331",
      "src/mirror/companionDialogue.ts#L192",
      "src/mirror/companionPcm.ts#L31",
      "src/mirror/avatar.ts#L178"
    ],
    "约 15 秒"
  ],
  [
    "最后看一眼运动反馈。体重 75 公斤、闪避 90 秒，按游戏设定的运动强度估算是 9 千卡。一颗草莓按 3.84 千卡换算，画面上就出现了 2.3 颗。",
    "保持默认设置，指一下千卡和草莓，随后翻到实机。",
    [
      "src/rewards/grading.ts#L37",
      "src/components/FoodEnergy.tsx#L7",
      "src/components/FoodEnergy.tsx#L21"
    ],
    "约 15 秒"
  ],
  [
    "现在打开游戏，把刚才那道题交给真人来做。先合拢双手，带着黄豆横扫一下。再到闪避场，站直只挥手，接着蹲一下。大家帮我观察：哪一下动了手，哪一下才带走了蓝豆？",
    "打开实机。让体验的同学做动作，让台下的同学解释角色为什么移动。若演示音乐挑战，在大厅点 MUSIC。先问：我提前碰到重拍豆，到拍子响的时候还碰着，能拿 Perfect 吗？能。游戏在整段接触时间里挑最接近节拍的一刻。需要手机参与时再展开二维码。",
    [
      "src/vision/poseTracker.ts",
      "src/components/FoodEnergy.tsx",
      {file:"src/music/RhythmMode.ts#L15",revision:"b441e9eef65d89d9e2554f03aa17cc89fb396e08"}
    ],
    "实机接力"
  ]
];
const cvColors = {ink:'#18243c', navy:'#233951', cyan:'#8ae9e5', pink:'#fa80ab', yellow:'#ffda4a', white:'#fffaf1'};
function labelSvg(parent,x,y,text,attrs={}) {
  return svgElement('text',{x,y,fill:cvColors.white,'font-size':19,'font-weight':750,...attrs},parent,text);
}
function lineSvg(parent,points,color,width=3,extra={}) {
  return svgElement('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:color,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round',...extra},parent);
}
function dotSvg(parent,point,r,color,extra={}) {
  return svgElement('circle',{cx:point[0],cy:point[1],r,fill:color,...extra},parent);
}
function choices(attribute, onSelect) {
  const buttons=$$('[data-'+attribute+']');
  for(const button of buttons) button.addEventListener('click',()=>{
    for(const option of buttons) option.setAttribute('aria-pressed',String(option===button));
    onSelect(button.getAttribute('data-'+attribute));
    chime();
  });
}

// Each recording contains 33 predictions from the game’s pose model in the source artwork’s pixel space.
const bodyLinks=[[0,1,2,3,7],[0,4,5,6,8],[9,10],[11,12,24,23,11],[11,13,15,17,19,15,21],[12,14,16,18,20,16,22],[23,25,27,29,31,27],[24,26,28,30,32,28]];
function projectAthlete(pose,x,y,scale) {
  return athletePoses[pose].map(([px,py])=>[x+px*scale,y+py*scale]);
}
function drawAthlete(parent, pose, x, y, scale) {
  svgElement('image',{href:'assets/vision/athlete-'+pose+'.webp',x,y,width:450*scale,height:720*scale},parent);
  return projectAthlete(pose,x,y,scale);
}
const bodyMap=$('#body-map');
const zoomPoints=drawAthlete(bodyMap,'wave',37,28,.37);
dotSvg(bodyMap,zoomPoints[15],11,'none',{stroke:cvColors.yellow,'stroke-width':3});
lineSvg(bodyMap,[zoomPoints[15],[208,53],[235,53]],cvColors.yellow,2,{'stroke-dasharray':'4 4'});
labelSvg(bodyMap,119,321,'左手腕 · 15 号',{'text-anchor':'middle',fill:cvColors.cyan});
const wrist=[370,243],indexTip=[403,37],pinkyTip=[270,93],magnification=2450;
function palmInput([x,y],visibility) {
  return {x:.5+(x-wrist[0])/magnification,y:.5+(y-wrist[1])/magnification,visibility};
}
function showPalm(state) {
  const quality = {
    clear:[1,1,1], one:[1,.12,1], covered:[1,.12,.12], wrist:[.12,1,1]
  }[state];
  const points = [wrist,indexTip,pinkyTip];
  const sample = VisionRules.stableSwingPalm(...points.map((point,i)=>palmInput(point,quality[i])));
  const inputs=$('#finger-measures'), out=$('#palm-mark');
  inputs.replaceChildren(); out.replaceChildren();
  const labels = [[wrist,[304,284],[279,284],'手腕'],[indexTip,[435,36],[462,36],'食指'],[pinkyTip,[250,102],[224,102],'小指']];
  labels.forEach(([point,elbow,end,name],i)=>{
    const reliable=quality[i]>.5, color=reliable?cvColors.cyan:'#a5b0bd';
    if(i>0) lineSvg(inputs,[wrist,point],color,2,{'stroke-dasharray':'5 6',opacity: reliable ? .85 : .25});
    if(!reliable) svgElement('rect',{x:point[0]-19,y:point[1]-17,width:38,height:34,rx:4,fill:'#233142',stroke:color,'stroke-dasharray':'4 3'},inputs);
    dotSvg(inputs,point,6,reliable?color:'none',{stroke:color,'stroke-width':2});
    lineSvg(inputs,[point,elbow,end],color,1.8);
    labelSvg(inputs,end[0],end[1]-7,name,{fill:color,'text-anchor':i===1?'start':'end'});
  });
  if(sample.valid){
    const palm=[wrist[0]+(sample.nx-.5)*magnification,wrist[1]+(sample.ny-.5)*magnification];
    dotSvg(out,palm,12,'none',{stroke:cvColors.yellow,'stroke-width':3});
    dotSvg(out,palm,4,cvColors.yellow);
    lineSvg(out,[palm,[467,palm[1]],[485,palm[1]-15]],cvColors.yellow,2);
    labelSvg(out,490,palm[1]-13,'估出的掌心',{fill:cvColors.yellow});
  } else {
    labelSvg(out,444,241,'掌心无效',{fill:cvColors.pink});
  }
  $('#palm-reading').textContent={
    clear:'从手腕朝两个指尖各挪一小段，两段位移加起来，就到了黄点。',
    one:'食指的位置用不上了。手腕仍在，小指把黄点带向自己这一侧。',
    covered:'两根手指都看不清，就没有可靠的方向可挪。黄点留在手腕。',
    wrist:'指尖还在，起点却丢了。这一帧，游戏算不出这只手的掌心。'
  }[state];
}
choices('fingers',showPalm); showPalm('clear');

const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const chestFrames={};
for(const pose of ['stand','wave','crouch']){
  const layer=svgElement('g',{opacity:pose==='stand'?1:0},$('#chest-art'));
  chestFrames[pose]={layer,points:drawAthlete(layer,pose,92,6,.49)};
}
function drawTorso(pose){
  const g=$('#chest-overlay');g.replaceChildren();
  for(const [key,frame] of Object.entries(chestFrames))frame.layer.setAttribute('opacity',key===pose?'1':'0');
  const pts=chestFrames[pose].points;
  const [ls,rs]=[pts[11],pts[12]], [lh,rh]=[pts[23],pts[24]];
  const s=mid(ls,rs),h=mid(lh,rh),ratio=VisionRules.TRACKING_CONFIG.chestShoulderToHipRatio;
  const cropped=$('#crop-hips').checked;
  const width=Math.hypot((ls[0]-rs[0])/(900*.49),(ls[1]-rs[1])/(720*.49));
  const offset=width*.36*720*.49;
  const chest=cropped?[s[0],s[1]+offset]:[s[0]+(h[0]-s[0])*ratio,s[1]+(h[1]-s[1])*ratio];
  if(pose!=='stand' && !cropped){
    const baseline=chestFrames.stand.points;
    const shoulderY=(baseline[11][1]+baseline[12][1])/2, hipY=(baseline[23][1]+baseline[24][1])/2;
    const restY=shoulderY+(hipY-shoulderY)*ratio;
    lineSvg(g,[[16,restY],[306,restY]],'#71687b',1.5,{'stroke-dasharray':'4 5'});
    labelSvg(g,16,restY-7,'站立时胸口',{fill:'#59465a','font-size':15});
  }
  if(cropped){
    const edge=Math.min(lh[1],rh[1])-24;
    svgElement('rect',{x:48,y:edge,width:275,height:375-edge,fill:'#f0ede2',opacity:.98},g);
    lineSvg(g,[[48,edge],[323,edge]],'#536477',2,{'stroke-dasharray':'6 5'});
    labelSvg(g,171,edge+42,'髋部在画面外',{'text-anchor':'middle',fill:'#536477','font-size':18});
  }
  for(const [a,b] of (cropped?[[ls,rs]]:[[ls,rs],[lh,rh]]))lineSvg(g,[a,b],'#137f84',3);
  for(const point of (cropped?[ls,rs]:[ls,rs,lh,rh]))dotSvg(g,point,6,cvColors.cyan,{stroke:cvColors.ink,'stroke-width':2});
  if(!cropped) lineSvg(g,[s,h],cvColors.ink,2,{'stroke-dasharray':'5 5'});
  lineSvg(g,[s,chest],'#d43b77',5);dotSvg(g,chest,8,cvColors.pink,{stroke:cvColors.ink,'stroke-width':2});
  const labels=cropped?[[s,'肩中点'],[chest,'胸口 · 肩宽估计']]:[[s,'肩中点'],[chest,'胸口 · 30%'],[h,'髋中点']];
  let previousY=0;
  for(const [p,name] of labels){
    const labelY=Math.max(p[1],previousY+30);
    previousY=labelY;
    lineSvg(g,[[p[0]+9,p[1]],[290,p[1]],[324,labelY]],name.startsWith('胸')?'#ae2863':'#71888b',1.7);
    labelSvg(g,334,labelY+6,name,{fill:name.startsWith('胸')?'#ae2863':cvColors.ink,'font-size':21});
  }
  $('#chest-figure').dataset.chestY=chest[1].toFixed(1);
  const amount=cropped?offset.toFixed(1):'('+h[1].toFixed(1)+' − '+s[1].toFixed(0)+') × 30%';
  $('#chest-math').textContent='纵坐标向下　'+s[1].toFixed(0)+' + '+amount+' ≈ '+chest[1].toFixed(1)+' px';
}
function setBody(mode){
  drawTorso(mode);
  $('#chest-reading').textContent=$('#crop-hips').checked?'髋部看不见时，改从肩中点向下估。在归一化图像坐标中，这段距离取肩宽的 36%。':{
    stand:'青点标出模型预测的两肩、两髋。肩中点往髋中点走三成，得到粉色胸口点。',
    wave:'手腕已经举过头顶，肩与髋的高度变化很小。粉点只挪了一点。',
    crouch:'肩和髋都降下来了。粉点跟着明显下移，闪避场里的蓝豆就随身体蹲低。'
  }[mode];
}
choices('body',setBody);
$('#crop-hips').addEventListener('change',()=>setBody($('[data-body][aria-pressed="true"]').dataset.body));
setBody('stand');

function moveRightPalm(){
  const right=Number($('#pair-slider').value);
  const midpoint=(100+right)/2;
  const screenX=x=>55+(x-100)*1.5;
  $('#pair-line').setAttribute('x2',screenX(right));
  $('#pair-right').setAttribute('cx',screenX(right));
  $('#pair-bean').setAttribute('x',screenX(midpoint)-24);
  for(const [id,x,name] of [['#pair-mid-label',midpoint,'中点'],['#pair-right-label',right,'右掌']]){
    $(id).setAttribute('x',screenX(x));
    $(id).textContent=name+' '+x;
  }
  $('#pair-equation').textContent='（100 + '+right+'）÷ 2 = '+midpoint;
}
$('#pair-slider').addEventListener('input',moveRightPalm);
moveRightPalm();
