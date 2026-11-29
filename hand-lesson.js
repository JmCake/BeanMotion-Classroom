'use strict';

(() => {
  const lesson = $('#hand-lesson');
  const zoom = $('#hand-zoom');
  const slide = lesson.closest('.slide');
  const steps = [
    {
      time:0, title:'先看模型找到了什么', next:'遮住指尖 →',
      text:'青点是指尖。挥球用食指、小指和手腕估掌心，两掌中点带动黄豆。顺序吃豆再看拇指，左右拳各带一颗粉豆。',
      swing:'手腕 ＋ 食指、小指', sequence:'手腕 ＋ 食指、小指、拇指',
      cue:'请伸出一只手。图上的白圈是手腕。左边的黄圈是用两个指尖估出来的掌心；右边多参考一个拇指，粉圈是这一只手的拳心。现在我挡住指尖，猜猜两个圈会去哪儿？'
    },
    {
      time:60, title:'指尖刚被挡住', next:'向右移手腕 →',
      text:'手腕还清楚。黄圈退到手腕，粉圈仍在手腕前方。上一次看清指尖时，游戏记住了从手腕到拳心的方向和距离。',
      swing:'掌心退到手腕', sequence:'暂用刚才的方向和距离',
      cue:'先看左边，黄圈已经套在手腕上了。再看右边，粉圈还在前方。游戏暂时记住了腕到拳心的那一小段距离。猜一猜，接下来挪动手腕，粉圈会留在原地吗？'
    },
    {
      time:150, title:'手腕动了，指尖还藏着', next:'继续遮挡 →',
      text:'手腕往右移，两边的控制点都跟了过去。顺序模式把刚才记住的偏移加在新的手腕位置上，再做防抖。',
      swing:'黄圈跟着手腕', sequence:'粉圈跟着手腕向右',
      cue:'看虚线白圈，那是手腕刚才的位置。现在手腕向右了，粉圈也向右。游戏记住的是拳心相对手腕的位置，所以手腕能带着粉圈走。'
    },
    {
      time:240, title:'还能一直靠记忆吗？', next:'从头演示 ↺',
      text:'距上次看清指尖已超过 180 毫秒。顺序模式停用这只手的控制点，另一只手若仍看得清，就能继续吃豆。',
      swing:'仍用手腕估掌心', sequence:'这只手暂停碰撞',
      cue:'现在过去了 240 毫秒。右边的粉圈消失了，继续猜下去就有隔空吃豆的风险。左边还有手腕可以用。换到下一页：即使什么都没挡住，手停着时，点为什么也会晃？'
    }
  ];
  const tipOffsets = [[-20,-77], [34,-62], [-42,-46]];
  const rect = GameRules.computeCoverRect(1280,720,1280,720,false);
  const drawScale = 1.5;
  const wristOrigin = [116,155];
  const tracker = new SequenceVision.SequenceFistTracker();
  const samples = new Map();
  for (let t = 0; t <= 240; t += 30) {
    const shift = 54 * Math.min(1, Math.max(0, (t - 60) / 90));
    const tracked = ([dx,dy], visibility) => ({
      x:(500 + (shift + dx)/drawScale)/1280, y:(350 + dy/drawScale)/720, visibility
    });
    const wrist = tracked([0,0],1);
    const tips = tipOffsets.map(offset => tracked(offset, t === 0 ? 1 : 0));
    const palm = VisionRules.stableSwingPalm(wrist,tips[0],tips[1]);
    const fist = tracker.update(wrist,...tips,rect,t,.32);
    const screenPoint = (x,y) => [wristOrigin[0]+(x-500)*drawScale, wristOrigin[1]+(y-350)*drawScale];
    samples.set(t, {shift, swing:screenPoint(palm.nx*1280,palm.ny*720),
      sequence:fist && screenPoint(fist.x,fist.y)});
  }
  let current = 0;
  function drawHand(mode, time) {
    const svg = $('#hand-'+mode);
    const {shift, [mode]:control} = samples.get(time);
    const x = wristOrigin[0] + shift, y = wristOrigin[1];
    const color = mode === 'swing' ? '#ffda4a' : '#ff8db9';
    svg.replaceChildren();
    if (shift) {
      lineSvg(svg,[wristOrigin,[x,y]],'#c5d7e5',2,{'stroke-dasharray':'3 4'});
      dotSvg(svg,wristOrigin,7,'none',{stroke:'#e0edf4','stroke-dasharray':'3 3'});
    }
    const hand = svgElement('g',{transform:'translate('+x+' '+y+')'},svg);
    svgElement('path',{d:'M-25 43 -27 5 Q-39 -12 -44 -32 Q-58 -48 -48 -57 Q-42 -62 -34 -53 L-30 -47 -31 -72 Q-32 -88 -21 -89 Q-14 -90 -10 -83 Q-8 -99 3 -98 Q12 -98 15 -87 Q19 -98 29 -92 Q36 -89 36 -78 Q48 -83 53 -71 Q58 -58 51 -40 Q48 -20 25 2 L25 43Z',
      fill:'#58748b',stroke:'#c4d8dd','stroke-width':3},hand);
    svgElement('path',{d:'M-30 -47 Q-12 -57 -2 -45 M-10 -82 L-9 -68 M15 -86 L15 -69 M36 -78 L34 -65',fill:'none',stroke:'#aec5cb','stroke-width':2},hand);
    if (time === 0) {
      tipOffsets.slice(0,mode === 'swing' ? 2 : 3).forEach(([dx,dy])=>{
        lineSvg(hand,[[0,0],[dx,dy]],'#86e9e4',2,{'stroke-dasharray':'4 3'});
        dotSvg(hand,[dx,dy],5,'#86e9e4');
      });
    } else {
      svgElement('rect',{x:-63,y:-106,width:129,height:75,rx:8,fill:'#34475c',stroke:'#bec8d1','stroke-width':2,'stroke-dasharray':'5 4'},hand);
      labelSvg(hand,1,-83,'指尖被挡住',{'text-anchor':'middle','font-size':16});
    }
    dotSvg(hand,[0,0],6,'#243750',{stroke:'white','stroke-width':2.5});
    if (control) {
      dotSvg(svg,control,11,'none',{stroke:color,'stroke-width':4});
      const labelX = x+74;
      lineSvg(svg,[[control[0]+12,control[1]],[labelX-6,control[1]-8]],color,2);
      labelSvg(svg,labelX,control[1]-5,mode==='swing'?'掌心':'拳心',{fill:color,'font-size':18});
    }
  }
  function render() {
    const step = steps[current];
    $('#hand-number').textContent = (current+1)+' / '+steps.length;
    $('#hand-time').textContent = current ? '遮挡 '+step.time+' 毫秒' : '指尖清楚';
    $('#hand-question').textContent = step.title;
    $('#hand-explanation').textContent = step.text;
    $('#hand-next').textContent = step.next;
    $('#hand-prev').disabled = current === 0;
    for (const mode of ['swing','sequence']) {
      $('#hand-'+mode+'-result').textContent = step[mode];
      drawHand(mode,step.time);
    }
    slide.dataset.speakerCue = zoom.hidden ? step.cue : '指一指手腕、食指和小指，再挡住两个指尖。黄点退回手腕后，可以回到两种玩法的对照。';
    document.dispatchEvent(new Event('presentercuechange'));
  }
  function showZoom(open) {
    zoom.hidden = !open;
    lesson.hidden = open;
    (open ? $('#hand-return') : $('#hand-detail')).focus();
    render();
  }
  $('#hand-next').addEventListener('click',()=>{current=(current+1)%steps.length;render();chime();});
  $('#hand-prev').addEventListener('click',()=>{if(current>0)current--;render();chime();});
  $('#hand-detail').addEventListener('click',()=>showZoom(true));
  $('#hand-return').addEventListener('click',()=>showZoom(false));
  render();
})();
