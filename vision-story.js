'use strict';

let frameLayer = 'image';
function renderCameraFrame() {
  const svg=$('#frame-view');
  svg.replaceChildren();
  const pose=$('#frame-motion').checked?'stand':'wave';
  const mapped=frameLayer==='map', skeleton=mapped||frameLayer==='pose';
  const reflected=mapped && $('#frame-flip').checked;
  const subject=svgElement('g',reflected?{transform:'translate(600 0) scale(-1 1)'}:{},svg);
  const points=drawAthlete(subject,pose,192,6,.45);
  const [x,y]=points[15];
  if(frameLayer==='region'){
    svgElement('rect',{x:203,y:5,width:184,height:327,rx:7,fill:'none',stroke:'#176b70','stroke-width':2.5,'stroke-dasharray':'8 5'},svg);
    labelSvg(svg,399,38,'人体区域示意',{fill:'#195b63','font-size':17});
  }
  if(skeleton){
    for(const ids of bodyLinks)lineSvg(subject,ids.map(i=>points[i]),'#0c5261',2);
    points.forEach((pt,i)=>dotSvg(subject,pt,i<11?1.7:2.9,'#9bf5e8',{stroke:'#14394d','stroke-width':1}));
    dotSvg(subject,points[15],7,'#ff77a8',{stroke:'#18243c','stroke-width':2});
    const wristX=reflected?600-x:x;
    lineSvg(svg,[[wristX+9,y],[423,y],[440,107]],'#ab3d66',1.5,{'stroke-dasharray':'4 4'});
    const [sourceX,sourceY]=athletePoses[pose][15];
    const inset=svgElement('svg',{x:440,y:62,width:130,height:116,viewBox:[sourceX-50,sourceY-45,100,90].join(' ')},svg);
    svgElement('rect',{x:sourceX-50,y:sourceY-45,width:100,height:90,fill:'#fff6da'},inset);
    const zoom=svgElement('g',reflected?{transform:'translate('+2*sourceX+' 0) scale(-1 1)'}:{},inset);
    drawAthlete(zoom,pose,0,0,1);dotSvg(zoom,[sourceX,sourceY],5,'#ff77a8',{stroke:'#18243c','stroke-width':1.6});
    svgElement('rect',{x:440,y:62,width:130,height:116,fill:'none',stroke:'#192944','stroke-width':2},svg);
    labelSvg(svg,505,205,'左腕 · 15 号',{fill:'#702142','text-anchor':'middle','font-size':19});
    if(mapped)lineSvg(svg,[[wristX,318],[wristX,y],[46,y]],'#a23c69',1.5,{'stroke-dasharray':'5 5'});
  }
  const nx=x/600,ny=y/338;
  const rect=rules.computeCoverRect(600,338,1200,676,reflected);
  const point=rules.mapNormalizedVideoToCanvas(nx,ny,rect);
  const info={
    image:['摄像头交来一幅图','先找一找她自己的左手腕。游戏收到的只是像素，还要从这张图里估出手腕的位置。','两张动作插画都已送进原游戏使用的人体姿态模型。'],
    region:['先定位人，再估计关节','MediaPipe 先定位人体，再让关键点模型分析人体区域。预训练模型从带位置标注的样本中学会了估计关节的位置。','虚框演示模型关注的区域。下一步叠上这张插画的实际预测。'],
    pose:['模型给出了 33 个位置','粉点是 15 号，也就是她自己的左腕。换到站立帧，粉点随手腕落到髋旁，编号仍是 15。','模型输出的左腕可见性分数为 '+athletePoses[pose][15][2].toFixed(2)+'。'],
    map:['把预测位置放进赛场','在这幅教学画面里，手腕在图宽的约 '+Math.round((reflected?1-nx:nx)*100)+'% 处。打开镜像，观察左右位置和高度。','赛场 1200 × 676　·　左腕 ('+Math.round(point.x)+', '+Math.round(point.y)+') px']
  }[frameLayer];
  $('#frame-title').textContent=info[0];$('#frame-copy').textContent=info[1];$('#frame-read').textContent=info[2];$('#frame-flip-wrap').hidden=!mapped;
  svg.dataset.markers = String(skeleton ? points.length : 0);
}
choices('frame',value=>{frameLayer=value;renderCameraFrame();});
$('#frame-flip').addEventListener('change',renderCameraFrame);
$('#frame-motion').addEventListener('change',renderCameraFrame);
renderCameraFrame();

let rigAction = 'blink';
function renderRig() {
  const mirrored = $('#rig-mirror').checked;
  const angle = 20*Math.PI/180;
  const matrix = [Math.cos(angle),0,-Math.sin(angle),0,0,1,0,0,Math.sin(angle),0,Math.cos(angle),0,0,0,0,1];
  const blinkScore = [0,.4,1][Number($('#rig-blink').value)];
  const input = rigAction === 'blink' ? [{categoryName:'eyeBlinkLeft',score:blinkScore}] : [{categoryName:'jawOpen',score:.625}];
  const pose=VisionRules.facePose(rigAction==='turn'?matrix:undefined,rigAction==='turn'?[]:input,mirrored);
  let title,copy,reading,setting,asset,caption;
  if(rigAction==='turn'){
    const yaw=Math.round(pose.ParamAngleX);
    title='看鼻尖相对帽檐的位置';copy='模型先估计玩家偏离正面多少度，再让小贝转过相应的角度。切换镜像后，小贝的转头方向随之反转。';
    reading='转头 +20°';setting=(yaw>0?'+':'')+yaw+'°';asset=yaw>0?'turn-pos':'turn-neg';caption='对照鼻尖和脸颊 · 原模型定格';
  } else if(rigAction==='blink'){
    const side=mirrored?'右眼':'左眼';
    const openness=mirrored?pose.ParamEyeROpen:pose.ParamEyeLOpen;
    title='模型给眨眼打一个强度分';
    copy='人脸模型先定位脸部特征，再估计左眼闭合的强度。拖高闭眼分数，小贝的眼皮就会合拢。';
    reading='左眼闭合强度 '+blinkScore.toFixed(2);
    setting=side+'开 '+Math.round(openness*100)+'%';
    asset=blinkScore===0?'open':(mirrored?'right':'left')+(blinkScore===1?'':'-part');
    caption='开眼参数 '+openness.toFixed(2)+' · 原模型定格';
  } else {
    title='再看同一张脸上的嘴';copy='下巴张得越开，面部模型给的分数越高。这次是 0.625，乘以游戏设定的 1.6，正好让嘴张到最大。';
    reading='张嘴分数 0.625';setting='张口 '+Math.round(pose.ParamA*100)+'%';asset='vowel-4';caption='嘴部参数达到上限 · 原模型定格';
  }
  $('#rig-title').textContent=title;$('#rig-copy').textContent=copy;$('#rig-input').textContent=reading;$('#rig-output').textContent=setting;
  $('#rig-caption').textContent=caption;$('#rig-actor').src='assets/vision/mao-'+asset+'.webp';$('#rig-actor').alt='小贝模型：'+setting;
  $('#rig-mirror-wrap').hidden=rigAction==='mouth';
  $('#rig-blink-wrap').hidden=rigAction!=='blink';
  $('#rig-blink').setAttribute('aria-valuetext','闭眼强度 '+blinkScore.toFixed(2));
}
choices('rig',value=>{rigAction=value;renderRig();});
$('#rig-mirror').addEventListener('change',renderRig);
$('#rig-blink').addEventListener('input',renderRig);
renderRig();

const voiceText = {
  listen:['这句话先变成一行字','点语音输入时，游戏录下玩家的声音，交给语音识别。识别出的这行文字会送去提问。','本例识别出的问题　“一局能玩多久？”'],
  reply:['回复会用到当前对局状态','游戏把对局信息和问题一起交给回复模块。开局前能说有哪些时长，比赛中还能说这一局剩多少秒。','这次提问发生在开局前。'],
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
