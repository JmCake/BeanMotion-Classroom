'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const slides = $$('.slide');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const svgNS = 'http://www.w3.org/2000/svg';
const palette = ['#ffcf31', '#ff74a4', '#79dfe2'];
const commit = '2f22d979d818c611c173b9a603e52278de2b8945';
const repo = 'https://github.com/xxx-hhhhhh/BeanMotion';
const svgPaths = {
  map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m2-12q8 8 0 16"/>',
  notes:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
  full:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/>',
  play:'<path d="m7 4 13 8-13 8z" fill="currentColor" stroke-linejoin="round"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',close:'<path d="m5 5 14 14m0-14L5 19"/>',
  external:'<path d="M14 3h7v7m-1-6-9 9m-1-8H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
  replay:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  flag:'<path d="M4 21V4m0 1c5-5 10 4 16-1v10c-6 5-11-4-16 1"/>',
  bulb:'<path d="M9 18h6m-5 3h4M8 15c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7z"/>',
  scan:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M4 12h16"/>',
  camera:'<rect x="2" y="6" width="13" height="12" rx="2"/><path d="m15 10 7-4v12l-7-4"/>',
  joints:'<circle cx="6" cy="17" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="19" cy="15" r="2"/><path d="m7 15 4-7m2 0 5 5"/>',
  screen:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+svgPaths[name]+'</svg>';
}
$$('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
let page=0, sound=false;
let elapsed=0, startedAt=null, timerTouched=false;
let audioCtx, presenter, panelKind='', panelOpener;
const panel = $('#panel');
function fit() { document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1440,innerHeight/810)); }
fit(); addEventListener('resize',fit);
function pressed(selector, i) {
  $$(selector).forEach((el, index) => el.setAttribute('aria-pressed',String(index === i)));
}
function notify(message) { $('#announce').textContent = message; }
function chime(high = false) {
  if (!sound) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{});
    const at = audioCtx.currentTime;
    (high ? [660,880] : [440,580]).forEach((hz,i)=>{
      const oscillator=audioCtx.createOscillator(), gain=audioCtx.createGain(), start=at+i*.055;
      oscillator.type='sine'; oscillator.frequency.value=hz;gain.gain.setValueAtTime(.04,start);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.09);
      oscillator.connect(gain); gain.connect(audioCtx.destination);oscillator.start(start);oscillator.stop(start+.1);
    });
  } catch { notify('当前浏览器无法播放音效'); }
}
function particles(index) {
  if (reduceMotion.matches) return;
  const box = $('.pellets').children[index].getBoundingClientRect(), deck=$('#deck').getBoundingClientRect(), s=deck.width/1440;
  for(let i=0;i<7;i++){
    const bit=document.createElement('i');bit.className='fleck';
    bit.style.left=((box.left+box.width/2-deck.left)/s)+'px';bit.style.top=((box.top+box.height/2-deck.top)/s)+'px';
    bit.style.setProperty('--dx',(Math.cos(i*.92)*(24+i*2))+'px');bit.style.setProperty('--dy',(-17-Math.sin(i*.48)*28)+'px');
    bit.style.background=palette[i%3];$('#particles').append(bit);setTimeout(()=>bit.remove(),530);
  }
}
function timeText(){
  const seconds=Math.floor((elapsed+(startedAt===null?0:performance.now()-startedAt))/1000);
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
function clockLabel(){
  const label=(startedAt===null?'开始':'暂停')+'计时 (T)';
  $('#timer').title=label;$('#timer').setAttribute('aria-label',label);$('#timer').setAttribute('aria-pressed',String(startedAt!==null));
  $('#timer span').textContent=timeText();
}
function toggleTimer(){
  if(startedAt===null) startedAt=performance.now();
  else {elapsed+=performance.now()-startedAt;startedAt=null;}
  timerTouched=true;clockLabel();syncPresenter();
}
function go(target, updateUrl=true) {
  if(!Number.isInteger(target)||target<0||target>=slides.length) return;
  if(panel.open) closePanel();
  const changed=page!==target, focusInSlide=$('#pages').contains(document.activeElement);
  if(changed && !timerTouched) toggleTimer();
  page=target;
  $('[data-action="code"]').hidden=!deckExcerpts[page];
  slides.forEach((el,i)=>{el.hidden=i!==page;el.classList.toggle('arrive',i===page&&changed);});
  $('#page-num').textContent=String(page+1).padStart(2,'0');$('#page-name').textContent=slides[page].dataset.name;
  $$('.pellets button').forEach((b,i)=>{b.classList.toggle('past',i<page);if(i===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  $('[data-step="-1"]').disabled=page===0;$('[data-step="1"]').disabled=page===slides.length-1;
  if(updateUrl && location.hash!=='#p'+(page+1)) history.replaceState(null,'','#p'+(page+1));
  if(changed){chime();particles(page);const wipe=$('.wipe');wipe.classList.remove('run');void wipe.offsetWidth;wipe.classList.add('run');}
  if(focusInSlide){slides[page].tabIndex=-1;slides[page].focus({preventScroll:true});}
  if(changed&&page===1&&!reduceMotion.matches)$('#route-run').beginElement?.();
  document.dispatchEvent(new Event('slidechange'));
  notify('第 '+(page+1)+' 页，'+slides[page].dataset.name);syncPresenter();
}
function readHash(){const n=/^#p([1-9]\d*)$/.exec(location.hash);return n&&Number(n[1])<=slides.length?Number(n[1])-1:0;}
$('.pellets').innerHTML=slides.map((slide,i)=>'<button data-go="'+i+'" aria-label="第 '+(i+1)+' 页，'+slide.dataset.name+'" title="'+(i+1)+' · '+slide.dataset.name+'"></button>').join('');
function svgElement(tag, attrs, parent, value) {
  const el=document.createElementNS(svgNS,tag);
  for(const [key,val] of Object.entries(attrs)) el.setAttribute(key,String(val));
  if(value!==undefined)el.textContent=value;
  parent.append(el);return el;
}
function sourceCommit(){return slides[page].dataset.sourceCommit || commit;}
function sourceForPage(){
  return notes[page][2].map(ref=>{
    const revision=typeof ref==='string' ? sourceCommit() : ref.revision;
    const [path,line]=(typeof ref==='string' ? ref : ref.file).split('#');
    return '<a href="'+repo+'/blob/'+revision+'/'+path+(line?'#'+line:'')+'" target="_blank" rel="noopener noreferrer">'+path+(line?' · '+line:'')+'</a>';
  }).join(' · ');
}
function notesMarkup(){
  const paragraphs=notes[page][0].split('\n\n').map(speech=>{
    const paragraph=document.createElement('p');
    paragraph.textContent=speech;
    return paragraph.outerHTML;
  }).join('');
  let prompt='';
  if(slides[page].dataset.speakerCue){
    const line=document.createElement('blockquote');
    line.textContent=slides[page].dataset.speakerCue;
    prompt='<span class="micro">此刻可以这样讲</span>'+line.outerHTML;
  }
  return '<div class="notes">'+prompt+'<span class="micro">本页讲稿</span>'+paragraphs+'<span class="micro">配合画面的操作</span><p>'+notes[page][1]+'</p><div class="source">源码依据 · '+sourceCommit().slice(0,7)+'<br>'+sourceForPage()+'</div></div>';
}
function showPanel(kind){
  panelKind=kind;panelOpener=document.activeElement;
  const tag = $('#panel-tag'), title = $('#panel-title'), body = $('#panel-body');
  if (kind === 'qr') {
    tag.textContent = '';
    title.textContent = '扫码进入实机';
    body.innerHTML = '<img class="scan-poster" src="assets/beanmotion-qr.png" width="1254" height="1254" alt="扫码进入 BeanMotion 实机游戏">';
  } else if (kind === 'map') {
    tag.textContent = 'COURSE MAP';
    title.textContent = '页面目录';
    body.innerHTML = '<div class="jump-grid">'+slides.map((s,i)=>'<button data-go="'+i+'" '+(i===page?'aria-current="page"':'')+'><b>'+String(i+1).padStart(2,'0')+'</b>'+s.dataset.name+'</button>').join('')+'</div><p class="keyline">滚轮或 ← → 翻页　·　M 目录　·　C 源码　·　N 讲稿　·　T 计时　·　S 音效　·　F 全屏　·　Esc 关闭</p>';
  } else {
    tag.textContent = 'PRESENTER NOTES';
    title.textContent = slides[page].dataset.name+' · '+notes[page][3];
    body.innerHTML = notesMarkup()+'<div class="panel-actions"><button data-action="pop">打开独立演讲窗 ↗</button><small>可移到讲者屏幕，投影继续显示课件。</small></div>';
  }
  if(!panel.open)panel.showModal();$('.dialog-head button').focus();document.dispatchEvent(new Event('panelopen'));
}
function closePanel(){if(panel.open)panel.close();}
panel.addEventListener('close',()=>{panelKind='';if(panelOpener?.isConnected&&!panelOpener.closest('[hidden]'))panelOpener.focus({preventScroll:true});document.dispatchEvent(new Event('panelclose'));});
panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel();});
let presenterPage=-1;
document.addEventListener('presentercuechange',()=>{presenterPage=-1;syncPresenter();});
function syncPresenter(){
  if(!presenter||presenter.closed)return;
  const d=presenter.document;
  if(!d.getElementById('p-time'))return;
  d.getElementById('p-time').textContent=timeText();
  d.getElementById('p-timer').textContent=startedAt===null?'开始计时':'暂停计时';
  if(presenterPage===page)return;
  presenterPage=page;d.getElementById('p-head').textContent=String(page+1).padStart(2,'0')+' / '+slides.length+'　'+slides[page].dataset.name;
  d.getElementById('p-notes').innerHTML=notesMarkup();
  d.getElementById('p-next').textContent=page+1<slides.length?'下一页 · '+slides[page+1].dataset.name:'课件结束 · 实机演示';
  d.getElementById('p-back').disabled=page===0;d.getElementById('p-forward').disabled=page===slides.length-1;
}
function popNotes(){
  if(presenter&&!presenter.closed){presenter.focus();closePanel();return;}
  presenter=window.open('','BeanMotionTechnologyPresenter','popup,width=760,height=680,resizable=yes');
  if(!presenter){$('.panel-actions small').textContent='浏览器拦截了新窗口；当前讲稿仍可使用。';return;}
  const d=presenter.document;
  d.open();d.write('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>BeanMotion · 演讲者备注</title><style>*{box-sizing:border-box}body{background:#f7f4ec;color:#18243c;font:18px/1.65 "Microsoft YaHei",sans-serif;max-width:900px;margin:0 auto;padding:26px}header,footer{display:flex;gap:12px;align-items:center;justify-content:space-between;border-block-end:2px solid;padding:10px 0}header{font-weight:bold}h1{font-size:31px}p{margin:4px 0 20px}.micro{border-bottom:4px solid #ff74a4;font-size:15px;font-weight:bold}.source{font-size:14px;overflow-wrap:anywhere}a{color:inherit}button{cursor:pointer;font:inherit;background:#ffcf31;color:#18243c;border:2px solid;border-radius:4px;padding:4px 12px}button:disabled{opacity:.35}#p-time{font:800 28px monospace}footer{margin-top:20px;flex-wrap:wrap}</style><header>BeanMotion / 演讲者备注 <span id="p-time"></span></header><h1 id="p-head"></h1><main id="p-notes"></main><footer><span id="p-next"></span><div><button id="p-back">上一页</button> <button id="p-forward">下一页</button> <button id="p-timer"></button></div></footer></html>');d.close();
  d.getElementById('p-back').onclick=()=>go(page-1);d.getElementById('p-forward').onclick=()=>go(page+1);d.getElementById('p-timer').onclick=toggleTimer;
  d.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(page+(e.key==='ArrowRight'?1:-1));}});
  presenterPage=-1;syncPresenter();closePanel();presenter.focus();
}
async function fullscreen(){
  try {if(document.fullscreenElement) await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch {notify('浏览器未能进入全屏，可以使用 F11。');}
}
function setSound(on){
  sound=on;if(!on) document.dispatchEvent(new Event('soundmuted'));const b=$('[data-action="sound"]');b.innerHTML=icon(sound?'sound':'mute');b.setAttribute('aria-pressed',String(sound));b.title=b.ariaLabel=(sound?'关闭':'开启')+'音效 (S)';
}
document.addEventListener('fullscreenchange',()=>{const b=$('[data-action="full"]');b.setAttribute('aria-pressed',String(Boolean(document.fullscreenElement)));b.title=b.ariaLabel=document.fullscreenElement?'退出全屏 (F)':'全屏 (F)';fit();});
const actions={
  qr:()=>showPanel('qr'),map:()=>showPanel('map'),notes:()=>showPanel('notes'),close:closePanel,pop:popNotes,timer:toggleTimer,full:fullscreen,
  sound:()=>{setSound(!sound);chime(true);},
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.go!==undefined)go(+d.go);else if(d.step)go(page+Number(d.step));
  else if(d.action)actions[d.action]?.();
});
// A trackpad keeps sending wheel events as a swipe slows down.
let lastWheelTime = -Infinity;
let wheelDistance = 0;
let wheelHandled = false;
document.addEventListener('wheel', event => {
  const now = performance.now();
  if (now - lastWheelTime > 180) {
    wheelDistance = 0;
    wheelHandled = false;
  }
  lastWheelTime = now;
  if (panel.open || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
      event.shiftKey || event.target.closest?.('input, select, textarea, [contenteditable="true"]')) {
    wheelHandled = true;
    return;
  }
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  event.preventDefault();
  if (wheelHandled) return;

  // One line/page unit is a deliberate step. Pixel devices may send many small deltas.
  const threshold = event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? 24 : 1;
  if (Math.sign(wheelDistance) !== Math.sign(event.deltaY)) wheelDistance = 0;
  wheelDistance += event.deltaY;
  if (Math.abs(wheelDistance) < threshold) return;
  wheelHandled = true;
  go(page + Math.sign(wheelDistance));
}, {passive: false});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.isContentEditable)return;
  const key=e.key.toLowerCase();
  if(panel.open){if(key==='escape'||(panelKind==='map'&&key==='m')||(panelKind==='notes'&&key==='n')||(panelKind==='code'&&key==='c')){e.preventDefault();closePanel();}return;}
  if(e.target.matches('textarea,input:not([type=range]):not([type=checkbox])'))return;
  if(e.target.matches('select')&&['arrowleft','arrowright','arrowup','arrowdown','home','end',' '].includes(key))return;
  if(e.target.matches('input[type=checkbox]')&&key===' ')return;
  if(e.target.matches('input[type=range]')&&['arrowleft','arrowright','arrowup','arrowdown','home','end',' '].includes(key))return;
  const hotkeys={m:'map',n:'notes',c:'code',f:'full',s:'sound',t:'timer'};
  if(hotkeys[key]){e.preventDefault();if(!e.repeat)actions[hotkeys[key]]();return;}
  if(key===' '&&e.target.closest('button,a'))return;
  if(['arrowright','pagedown',' ','arrowleft','pageup','home','end'].includes(key)){
    e.preventDefault();
    if(key==='home')go(0);else if(key==='end')go(slides.length-1);
    else go(page+(['arrowleft','pageup'].includes(key)?-1:1));
  }
});
addEventListener('hashchange',()=>go(readHash(),false));
addEventListener('pagehide',()=>{if(presenter&&!presenter.closed)presenter.close();});

setInterval(()=>{clockLabel();syncPresenter();},250);
addEventListener('DOMContentLoaded',()=>{clockLabel();go(readHash(),false);});
const rules = GameRules;
function startMode(Mode, width=1280, height=720, seed=55) {
  const mode = new Mode();
  const bounds = rules.createDefaultBounds(width,height);
  const events = [];
  const audio = new rules.SoundEngine();
  audio.configure(false,0);
  mode.init({difficulty:'normal',durationSec:60,bounds,rng:new rules.SeededRng(seed),
    effects:new rules.EffectsManager(),audio,onEvent:event=>events.push(event)});
  return {mode,bounds,events};
}
function selectExperiment(attribute, handler) {
  const selector='[data-'+attribute+']';
  $$(selector).forEach((button,i)=>button.addEventListener('click',()=>{
    pressed(selector,i);handler(i);chime();
  }));
}

function showCode(index=0) {
  if(!deckExcerpts[page])return;
  const entries=deckExcerpts[page],entry=entries[index];
  if(!panel.open)panelOpener=document.activeElement;
  panelKind='code';$('#panel-tag').textContent='SOURCE READER / '+sourceCommit().slice(0,7);
  $('#panel-title').textContent=slides[page].dataset.name;
  const body=$('#panel-body');
  body.innerHTML='<div class="tabs code-tabs" aria-label="选择源码片段"></div><div class="code-file"></div><pre class="code-block"></pre><p class="code-explain"></p>';
  entries.forEach((e,i)=>{
    const button=document.createElement('button');button.textContent=e.name;button.setAttribute('aria-pressed',String(i===index));
    button.onclick=()=>{showCode(i);$('.code-tabs button[aria-pressed=true]').focus();};$('.code-tabs',body).append(button);
  });
  const link=document.createElement('a');
  link.href=repo+'/blob/'+sourceCommit()+'/'+entry.file+'#L'+entry.start;link.textContent=entry.file+' ↗';link.target='_blank';link.rel='noopener noreferrer';
  $('.code-file',body).append(link);
  entry.code.split('\n').forEach((line,i)=>{
    const row=document.createElement('div'),number=document.createElement('span'),code=document.createElement('code');
    number.textContent=String(entry.start+i);code.textContent=line||' ';row.append(number,code);$('.code-block',body).append(row);
  });
  $('.code-explain',body).textContent=entry.explanation;
  if(!panel.open){panel.showModal();$('.dialog-head button').focus();document.dispatchEvent(new Event('panelopen'));}
}
actions.code=()=>showCode();
