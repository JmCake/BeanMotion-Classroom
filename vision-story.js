'use strict';

const framePoints = bodyPoints.map(([x,y])=>[(x-110)*2.35+300,(y-40)*1.21+18]);
let frameLayer = 'image';
function renderCameraFrame() {
  const svg = $('#frame-view');
  svg.replaceChildren();
  const mapped = frameLayer === 'map';
  const skeleton = frameLayer !== 'image';
  const reflected = mapped && $('#frame-flip').checked;
  const subject = svgElement('g',reflected ? {transform:'translate(600 0) scale(-1 1)'} : {},svg);
  const shoulder=framePoints[11],hip=framePoints[23],head=framePoints[0];
  for(const [a,b,c] of [[23,25,27],[24,26,28]]) {
    lineSvg(subject,[framePoints[a],framePoints[b],framePoints[c]],'#192944',21);
    lineSvg(subject,[framePoints[a],framePoints[b],framePoints[c]],'#586c96',14);
  }
  for (const [a,b,c] of [[11,13,15],[12,14,16]]) {
    lineSvg(subject,[framePoints[a],framePoints[b],framePoints[c]],'#192944',15);
    lineSvg(subject,[framePoints[a],framePoints[b],framePoints[c]],'#efb799',10);
    dotSvg(subject,framePoints[c],8,'#efb799',{stroke:'#192944','stroke-width':2});
  }
  svgElement('path',{d:'M'+framePoints[12].join(' ')+' Q300 '+(shoulder[1]-12)+' '+shoulder.join(' ')+' L'+hip.join(' ')+' Q300 '+(hip[1]+10)+' '+framePoints[24].join(' ')+'Z',fill:'#ffcb3b',stroke:'#162740','stroke-width':3},subject);
  svgElement('ellipse',{cx:head[0],cy:head[1],rx:26,ry:24,fill:'#edba9f',stroke:'#1c2944','stroke-width':3},subject);
  svgElement('path',{d:'M276 45q-4-30 25-29q26 1 23 26q-14-5-18-13q-6 12-30 16Z',fill:'#26324c'},subject);
  if (skeleton) {
    for (const ids of bodyLinks) lineSvg(subject,ids.map(i=>framePoints[i]),'#135864',2.4);
    framePoints.forEach((pt,i)=>dotSvg(subject,pt,mapped&&i===15?7:3.4,mapped&&i===15?'#ff79af':'#8df5e3',{stroke:'#15354b','stroke-width':1.3}));
  }
  if (!skeleton) {
    svgElement('rect',{x:159,y:12,width:293,height:308,rx:8,fill:'none',stroke:'#237774','stroke-width':2,'stroke-dasharray':'10 5'},svg);
    labelSvg(svg,459,37,'人体区域',{fill:'#255759','font-size':19});
  }
  const [x,y] = framePoints[15], nx=x/600, ny=y/338;
  const rect=rules.computeCoverRect(600,338,1200,676,reflected);
  const point=rules.mapNormalizedVideoToCanvas(nx,ny,rect);
  if(mapped){
    const wx=point.x/2;
    svgElement('path',{d:'M'+wx+' '+y+'V310M'+wx+' '+y+'H55',fill:'none',stroke:'#9c365c','stroke-width':1.7,'stroke-dasharray':'6 5'},svg);
    const right=wx>300, stop=wx+(right?39:-39);
    lineSvg(svg,[[wx,y],[stop,y-25]],'#8e244c',2);
    labelSvg(svg,stop+(right?5:-5),y-26,'左腕 #15',{fill:'#702142','text-anchor':right?'start':'end','font-size':18});
  }
  const positionPct=Math.round((reflected?1-nx:nx)*100);
  const info={
    image:['先在画面里找到人','框里的人由许多像素组成。姿态模型在这个区域里估计肩、肘和手腕的位置。','这张图里能看见手腕，还没有标出坐标。'],
    pose:['15 号点代表本人的左腕','模型用固定编号标记身体部位。肩膀、手肘、手腕各有各的编号，抬手时变的是坐标。','这套人体模型一次给出 33 个关键点。'],
    map:[reflected?'镜像后，左腕到了画面左侧':'左腕在画面右侧','从画面左边往右量，手腕在图宽的约 '+positionPct+'% 处。切换镜像，留意哪个坐标变了。','赛场 1200 × 676　·　左腕 ('+Math.round(point.x)+', '+Math.round(point.y)+') px']
  }[frameLayer];
  $('#frame-title').textContent=info[0];$('#frame-copy').textContent=info[1];$('#frame-read').textContent=info[2];$('#frame-flip-wrap').hidden=!mapped;
  svg.dataset.markers = String(skeleton ? framePoints.length : 0);
}
choices('frame',value=>{frameLayer=value;renderCameraFrame();});
$('#frame-flip').addEventListener('change',renderCameraFrame);
renderCameraFrame();

let rigAction = 'turn';
function renderRig() {
  const mirrored = $('#rig-mirror').checked;
  const angle = 20*Math.PI/180;
  const matrix = [Math.cos(angle),0,-Math.sin(angle),0,0,1,0,0,Math.sin(angle),0,Math.cos(angle),0,0,0,0,1];
  const input = rigAction === 'blink' ? [{categoryName:'eyeBlinkLeft',score:.4}] : [{categoryName:'jawOpen',score:.625}];
  const pose=VisionRules.facePose(rigAction==='turn'?matrix:undefined,rigAction==='turn'?[]:input,mirrored);
  let title,copy,reading,setting,asset,caption;
  if(rigAction==='turn'){
    const yaw=Math.round(pose.ParamAngleX);
    title='看鼻尖相对帽檐的位置';copy='模型先估计玩家偏离正面多少度，再让小贝转过相应的角度。试试镜像，看看她转向哪边。';
    reading='转头 +20°';setting=(yaw>0?'+':'')+yaw+'°';asset=yaw>0?'turn-pos':'turn-neg';caption='对照鼻尖和脸颊 · 原模型定格';
  } else if(rigAction==='blink'){
    const side=mirrored?'右眼':'左眼';
    const openness=mirrored?pose.ParamEyeROpen:pose.ParamEyeLOpen;
    title='眼皮可以停在半途';copy='玩家左眼的闭合分数是 0.40。程序乘以 1.35，得到闭合 54%，小贝的眼睛就还张开 46%。';
    reading='左眼闭合 40%';setting=side+'开 '+Math.round(openness*100)+'%';asset=(mirrored?'right':'left')+'-part';caption='切换镜像，比较两只眼 · 原模型定格';
  } else {
    title='再看同一张脸上的嘴';copy='下巴张得越开，面部模型给的分数越高。这次是 0.625，乘以游戏设定的 1.6，正好让嘴张到最大。';
    reading='张嘴分数 0.625';setting='张口 '+Math.round(pose.ParamA*100)+'%';asset='vowel-4';caption='嘴部参数达到上限 · 原模型定格';
  }
  $('#rig-title').textContent=title;$('#rig-copy').textContent=copy;$('#rig-input').textContent=reading;$('#rig-output').textContent=setting;
  $('#rig-caption').textContent=caption;$('#rig-actor').src='assets/vision/mao-'+asset+'.webp';$('#rig-actor').alt='小贝模型：'+setting;
  $('#rig-mirror-wrap').hidden=rigAction==='mouth';
}
choices('rig',value=>{rigAction=value;renderRig();});
$('#rig-mirror').addEventListener('change',renderRig);
renderRig();

const voiceText = {
  listen:['这句话先变成一行字','点语音输入时，游戏录下玩家的声音，交给语音识别。识别出的这行文字会送去提问。','本例识别出的问题　“一局能玩多久？”'],
  reply:['什么时候问，会影响答案','游戏把对局信息和问题一起交给回复模块。开局前能说有哪些时长，比赛中还能说这一局剩多少秒。','这次提问发生在开局前。'],
  speak:['把录音停在两个词之间','在线回复可以合成语音，分段播放。播放器一小段一小段地量声音的响度，再用它控制小贝的嘴张多大。','拖到波形高处，再拖到平坦处，对照小贝的嘴。']
};
const clip=$('#voice-clip'),scrub=$('#voice-scrub'),wave=$('#voice-wave');
let activeVoiceStep='listen',voiceTick=0,playRequest=0;
for(let i=0;i<100;i++){
  const from=Math.floor(i*voiceEnvelope.levels.length/100),to=Math.floor((i+1)*voiceEnvelope.levels.length/100);
  const height=2+.33*Math.max(0,...voiceEnvelope.levels.slice(from,to));
  svgElement('rect',{x:i*5+1,y:(42-height)/2,width:3.25,height,rx:1.5,fill:'#14676f'},wave);
}
const playhead=svgElement('line',{x1:0,x2:0,y1:0,y2:42,stroke:'#943156','stroke-width':3},wave);
function setVoiceTime(time){
  const t=Math.max(0,Math.min(voiceEnvelope.duration,time));
  const idx=Math.min(voiceEnvelope.levels.length-1,Math.floor(t/voiceEnvelope.step));
  const level=t>=voiceEnvelope.duration?0:voiceEnvelope.levels[idx];
  const speaker=$('#speaker-face');
  const mouthImage='assets/vision/mao-vowel-'+Math.round(level/25)+'.webp';
  if(speaker.getAttribute('src')!==mouthImage)speaker.src=mouthImage;
  const ratio=t/voiceEnvelope.duration;
  playhead.setAttribute('x1',ratio*500);playhead.setAttribute('x2',ratio*500);
  scrub.value=Math.round(ratio*1000);$('#mouth-value').textContent='张口 '+level+'%';
  $('#voice-time').textContent=t.toFixed(1)+' / '+voiceEnvelope.duration.toFixed(1)+' 秒';
}
function stopVoice(reset=false){
  playRequest++;cancelAnimationFrame(voiceTick);clip.pause();
  if(reset){if(clip.readyState>0)clip.currentTime=0;setVoiceTime(0);}
  $('#voice-play').textContent='▷ 听原声';
}
function showVoiceStep(step){
  stopVoice(true);activeVoiceStep=step;
  const info=voiceText[step];$('#voice-title').textContent=info[0];$('#voice-copy').textContent=info[1];$('#voice-detail').textContent=info[2];
  $('#voice-player').hidden=step!=='speak';$('#voice-hint').hidden=step==='speak';
  $('#reply-bubble').textContent=step==='listen'?'等你提问…':'开局时可以选 30、60 或 90 秒。';
}
choices('voice-step',showVoiceStep);
showVoiceStep('listen');
scrub.addEventListener('input',()=>{
  stopVoice();const t=Number(scrub.value)*voiceEnvelope.duration/1000;
  if(clip.readyState>0)clip.currentTime=t;setVoiceTime(t);
});
$('#voice-play').addEventListener('click',async()=>{
  if(!clip.paused){stopVoice();return;}
  const request=++playRequest;
  setSound(true);
  const start=Number(scrub.value)>=998?0:Number(scrub.value)*voiceEnvelope.duration/1000;
  clip.currentTime=start;
  try{await clip.play();}catch{if(request===playRequest)$('#voice-play').textContent='▷ 重新试听';return;}
  if(request!==playRequest || activeVoiceStep!=='speak')return;
  $('#voice-play').textContent='Ⅱ 暂停';
  function sync(){setVoiceTime(clip.currentTime);if(!clip.paused&&!clip.ended)voiceTick=requestAnimationFrame(sync);}
  sync();
});
clip.addEventListener('ended',()=>stopVoice(true));
for(const event of ['slidechange','soundmuted','panelopen'])document.addEventListener(event,()=>stopVoice(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice(true);});
