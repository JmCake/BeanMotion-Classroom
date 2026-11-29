'use strict';

const notes = [
  [
    "我做一个动作，请大家也试一下。把手举起来，身体别动。在 BeanMotion 里，同样这一下，有的角色会跟着走，有的会待在原地。为什么？咱们先看看，摄像头究竟把什么交给了游戏。",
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
    "请在图上找出这个人的左手腕。人一眼就能指出来，可摄像头交来的是一张由像素组成的图。我们用 MediaPipe 先定位画面里的人，再估计各个身体部位的位置。把结果叠上去，大家能看到 33 个点。\n\n看 15 号，模型把这个编号留给了本人的左腕。打开镜像，它跑到了屏幕另一边，编号还是 15，高度也没变。现在游戏只要读出这个点的横、纵坐标，就知道手腕该画在哪儿。可挥球时，我们想要的是掌心。",
    "先在人物身上指出左腕，再点“叠上骨架”和“读出左腕”。让大家猜哪个坐标会变，然后勾选镜像。",
    [
      "src/vision/poseTracker.ts#L97",
      "src/vision/poseTracker.ts#L200",
      "src/vision/coordMapper.ts#L47"
    ],
    "约 70 秒"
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
    "换到闪避场，还是刚才那个动作：站稳，只举一只手。大家盯住粉点。手腕上去了，粉点还在原地。现在让人蹲下，粉点才跟着往下走。\n\n看图上的虚线。上端是两肩的中点，下端是两髋的中点。假如把这段距离分成十份，游戏从肩膀往髋部走三份，就把这里当作胸口。刚才举手时，两端都没动，所以蓝豆也能稳稳待在原地。",
    "先点“只抬手”，停一下，再点“下蹲”。有同学问镜头只拍到上半身怎么办，就裁掉髋部，演示用肩宽往下估。接 3D 对战时可以问：真人和 RAYNOS-chan 蹲得不一样深，炮弹该放多高？游戏结合玩家站立时的胸口高度和虚拟角色站立、下蹲的实测范围，安排双方都能应对的弹道。",
    [
      "src/vision/poseTracker.ts#L157",
      "src/config/gameConfig.ts",
      {file:"src/modes/dodge/sharedCourt.ts#L89",revision:"b441e9eef65d89d9e2554f03aa17cc89fb396e08"}
    ],
    "约 65 秒"
  ],
  [
    "刚才我们用一个位置带动整颗豆子。到了小贝这里，一个数只管脸上的一个动作。看右下角的正面参考，再看大图的鼻尖。玩家转头，摄像头估出角度，Live2D 就按这个角度拉动脸颊和五官所在的网格，画里的脸看起来也转了过去。\n\n再看半眨眼。左边读到玩家左眼闭合四成，右边的小贝眼皮还张开着。我们的程序把闭合幅度放大到 54%，所以小贝眼睛还张开 46%。只切换镜像，这两个数都没变，变的是接收信号的那只眼。",
    "先指着大小两张脸对照鼻尖，然后点“半眨左眼”，切换镜像。切到“张嘴”可再看一个独立参数。",
    [
      "src/mirror/capture.ts#L100",
      "src/mirror/motion.ts#L72",
      "src/mirror/avatar.ts#L173"
    ],
    "约 60 秒"
  ],
  [
    "这次看索尼的 3D 对手。沿着虚线看，A 是离对手最近的一颗，她选了 A。现在就能得分了吗？先别急，得看看手实际到了哪里。\n\n看挥击定格上的两个手掌点。游戏用虚拟相机算出它们在平面赛场上的位置。这一步叫投影。有了两个屏幕坐标，就能用刚才的挥球规则检查：双掌合拢了吗？中点碰到豆了吗？这一帧两个条件都满足，对手得一分。",
    "用光标指起点和豆 A。点“看她挥手”，指向双掌中点，最后点“核对得分”。",
    [
      "src/engine/computerRival.ts#L59",
      "src/sports/SportsActor.ts#L325",
      "src/modes/swing/swingMode.ts#L243"
    ],
    "约 65 秒"
  ],
  [
    "我问小贝“一局能玩多久？”这句话先被录下来，语音识别把它写成文字。游戏还知道我有没有开局：开局前可以告诉我有哪些时长，比赛中可以告诉我还剩多少秒。\n\n文字有了，再把回复合成声音。听听这句原声，留意她数到“六十”时的嘴。播放器不断量一小段声音有多响，再用这个数控制张口大小。把录音停在一个间隙，嘴就收小了。这里大家可以拖着同一段录音慢慢看。",
    "依次点“听清问题”“按局况回答”“听声看口型”。播放原声，再停下并拖过一处波形较低的位置。",
    [
      "src/mirror/CompanionChat.tsx#L331",
      "src/mirror/companionDialogue.ts#L192",
      "src/mirror/companionPcm.ts#L31",
      "src/mirror/avatar.ts#L178"
    ],
    "约 45 秒"
  ],
  [
    "假设玩家体重 75 公斤，玩了 90 秒闪避。游戏给闪避设的强度系数是 4.8，乘上体重，再乘运动小时数，估出来是 9 千卡。可 9 千卡有多少？我们挑右边的草莓算一遍。\n\n游戏把一颗草莓按 12 克算，热量约 3.84 千卡。9 除以 3.84，屏幕上就是约 2.3 颗。把时长缩短到 60 秒，再看草莓：现在是 6 千卡，约 1.6 颗。旁边的香蕉和冰淇淋，也是用这同一份热量各算一次。",
    "按闪避、75 公斤、90 秒开讲。只把时长改到 60 秒，指给大家看千卡和草莓份量怎样一起变。",
    [
      "src/rewards/grading.ts#L37",
      "src/components/FoodEnergy.tsx#L7",
      "src/components/FoodEnergy.tsx#L21"
    ],
    "约 45 秒"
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

// Normalized detector output is represented by a fixed teaching pose.
const bodyPoints=[[110,63],[114,58],[117,58],[120,59],[106,58],[103,59],[100,60],[124,64],[96,65],[113,69],[105,69],
  [131,91],[87,91],[146,114],[66,130],[155,123],[58,156],[157,119],[54,158],[161,121],[57,163],[159,126],[61,159],
  [125,165],[94,165],[136,215],[79,214],[143,270],[75,270],[140,274],[78,274],[153,277],[66,277]];
const bodyLinks=[[0,1,2,3,7],[0,4,5,6,8],[9,10],[11,12,24,23,11],[11,13,15,17,19,15,21],[12,14,16,18,20,16,22],[23,25,27,29,31,27],[24,26,28,30,32,28]];
const bodyMap=$('#body-map');
svgElement('path',{d:'M43 69V40H66M148 40H174V65M43 256V283H64M151 283H174V260',fill:'none',stroke:'#7994a6','stroke-width':2},bodyMap);
svgElement('ellipse',{cx:109,cy:61,rx:18,ry:22,fill:'#526980',stroke:'#7f95a8','stroke-width':1},bodyMap);
svgElement('polygon',{points:'87,91 131,91 125,165 94,165',fill:'#425c72'},bodyMap);

for(const indices of bodyLinks) lineSvg(bodyMap,indices.map(i=>bodyPoints[i]),'#8da9be',3);
bodyPoints.forEach((point,i)=>dotSvg(bodyMap,point,[15,17,19].includes(i)?3.5:2.6,[15,17,19].includes(i)?cvColors.yellow:cvColors.cyan));
dotSvg(bodyMap,[157,122],14,'none',{stroke:cvColors.yellow,'stroke-width':2,'stroke-dasharray':'4 3'});
labelSvg(bodyMap,109,308,'33 个点',{'text-anchor':'middle',fill:cvColors.cyan});
const wrist=[355,273],indexTip=[298,81],pinkyTip=[437,116],magnification=2450;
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
  const labels = [[wrist,[291,293],[253,293],'手腕'],[indexTip,[268,66],[238,66],'食指'],[pinkyTip,[466,99],[494,99],'小指']];
  labels.forEach(([point,elbow,end,name],i)=>{
    const reliable=quality[i]>.5, color=reliable?cvColors.cyan:'#a5b0bd';
    if(i>0) lineSvg(inputs,[wrist,point],color,2,{'stroke-dasharray':'5 6',opacity: reliable ? .85 : .25});
    if(!reliable) svgElement('rect',{x:point[0]-19,y:point[1]-17,width:38,height:34,rx:4,fill:'#233142',stroke:color,'stroke-dasharray':'4 3'},inputs);
    dotSvg(inputs,point,6,reliable?color:'none',{stroke:color,'stroke-width':2});
    lineSvg(inputs,[point,elbow,end],color,1.8);
    labelSvg(inputs,end[0],end[1]-7,name,{fill:color,'text-anchor':i===2?'start':'end'});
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

const bodyPoses={
  stand:{leftShoulder:[166,110],rightShoulder:[248,106],leftHip:[180,223],rightHip:[237,220],leftElbow:[149,159],rightElbow:[264,157],leftWrist:[134,195],rightWrist:[278,195],leftKnee:[172,285],rightKnee:[248,284]},
  wave:{leftShoulder:[166,110],rightShoulder:[248,106],leftHip:[180,223],rightHip:[237,220],leftElbow:[124,108],rightElbow:[264,157],leftWrist:[111,50],rightWrist:[278,195],leftKnee:[172,285],rightKnee:[248,284]},
  crouch:{leftShoulder:[164,172],rightShoulder:[246,168],leftHip:[176,269],rightHip:[233,266],leftElbow:[137,203],rightElbow:[272,198],leftWrist:[123,228],rightWrist:[284,223],leftKnee:[143,292],rightKnee:[269,289]}
};
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
let bodyFrame=0,shownBody=bodyPoses.stand;
function drawTorso(pose){
  const g=$('#chest-figure');g.replaceChildren();
  const {leftShoulder:ls,rightShoulder:rs,leftHip:lh,rightHip:rh,leftElbow:le,rightElbow:re,leftKnee:lk,rightKnee:rk,leftWrist:lw,rightWrist:rw}=pose;
  const s=mid(ls,rs),h=mid(lh,rh),ratio=VisionRules.TRACKING_CONFIG.chestShoulderToHipRatio;
  const cropped=$('#crop-hips').checked;
  const width=Math.hypot((ls[0]-rs[0])/570,(ls[1]-rs[1])/375);
  const offset=width*.36*375;
  const chest=cropped?[s[0],s[1]+offset]:[s[0]+(h[0]-s[0])*ratio,s[1]+(h[1]-s[1])*ratio];
  lineSvg(g,[[65,345],[307,345]],'#bac6c8',2);
  for(const [a,b,c] of [[lh,lk,[162,340]],[rh,rk,[253,340]]]){
    lineSvg(g,[a,b,c],cvColors.ink,17);lineSvg(g,[a,b,c],'#557785',10);
  }
  svgElement('polygon',{points:[ls,rs,rh,lh].map(p=>p.join(',')).join(' '),fill:'#a9dedb',stroke:cvColors.ink,'stroke-width':4},g);
  lineSvg(g,[[s[0],s[1]-10],[s[0],s[1]+1]],cvColors.ink,12);
  dotSvg(g,[s[0],s[1]-34],24,'#f4cda9',{stroke:cvColors.ink,'stroke-width':4});
  for(const [a,b,c] of [[ls,le,lw],[rs,re,rw]]){
    lineSvg(g,[a,b,c],cvColors.ink,13);lineSvg(g,[a,b,c],'#f4cda9',7);
    dotSvg(g,c,6,cvColors.white,{stroke:cvColors.ink,'stroke-width':2});
  }
  if(cropped){
    const edge=Math.min(lh[1],rh[1])-24;
    svgElement('rect',{x:48,y:edge,width:267,height:350-edge,fill:'#f0ede2',opacity:.98},g);
    lineSvg(g,[[48,edge],[315,edge]],'#536477',2,{'stroke-dasharray':'6 5'});
    labelSvg(g,171,edge+42,'髋部在画面外',{'text-anchor':'middle',fill:'#536477','font-size':18});
  }
  for(const [a,b] of (cropped?[[ls,rs]]:[[ls,rs],[lh,rh]]))lineSvg(g,[a,b],'#137f84',3);
  for(const point of (cropped?[ls,rs]:[ls,rs,lh,rh]))dotSvg(g,point,6,cvColors.cyan,{stroke:cvColors.ink,'stroke-width':2});
  if(!cropped) lineSvg(g,[s,h],cvColors.ink,2,{'stroke-dasharray':'5 5'});
  lineSvg(g,[s,chest],'#d43b77',5);dotSvg(g,chest,8,cvColors.pink,{stroke:cvColors.ink,'stroke-width':2});
  const labels=cropped?[[s,'肩中点',-5],[chest,'胸口 · 肩宽估计',6]]:[[s,'肩中点',0],[chest,'胸口 · 30%',0],[h,'髋中点',3]];
  for(const [p,name,shift] of labels){
    lineSvg(g,[[p[0]+9,p[1]],[330,p[1]+shift]],name.startsWith('胸')?'#ae2863':'#71888b',1.7);
    labelSvg(g,340,p[1]+6+shift,name,{fill:name.startsWith('胸')?'#ae2863':cvColors.ink,'font-size':21});
  }
  g.dataset.chestY=chest[1].toFixed(1);
  const amount=cropped?offset.toFixed(1):'('+h[1].toFixed(1)+' − '+s[1].toFixed(0)+') × 30%';
  $('#chest-math').textContent='纵坐标向下　'+s[1].toFixed(0)+' + '+amount+' ≈ '+chest[1].toFixed(1)+' px';
}
function setBody(mode){
  cancelAnimationFrame(bodyFrame);
  const from=shownBody,to=bodyPoses[mode],start=performance.now();
  $('#chest-reading').textContent=$('#crop-hips').checked?'看不到髋部，游戏就从肩中点向下估。在归一化图像坐标里，这段距离取肩宽的 36%。':{stand:'肩和髋各取一个中点。从肩中点朝髋中点走三成，粉点就在那里。',wave:'手腕抬起来了。两肩和两髋的位置都没变，所以粉点还在原处。',crouch:'身体蹲低，线段的两头一起往下，粉点也就低了。'}[mode];
  function step(now){
    const t=reduceMotion.matches?1:Math.min(1,(now-start)/430);
    const u=t*t*(3-2*t);
    shownBody=Object.fromEntries(Object.keys(to).map(k=>[k,from[k].map((v,j)=>v+(to[k][j]-v)*u)]));
    drawTorso(shownBody);
    if(t<1)bodyFrame=requestAnimationFrame(step);
  }
  if(reduceMotion.matches)step(start);else bodyFrame=requestAnimationFrame(step);
}
choices('body',setBody);
$('#crop-hips').addEventListener('change',()=>setBody($('[data-body][aria-pressed="true"]').dataset.body));
drawTorso(shownBody);$('#chest-reading').textContent='肩和髋各取一个中点。从肩中点朝髋中点走三成，粉点就在那里。';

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
