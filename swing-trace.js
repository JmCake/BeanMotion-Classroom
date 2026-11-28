'use strict';

(() => {
  // One synthetic movement, expressed in stage pixels. Only the outlier view
  // substitutes a single sample. The game computes every accepted position.
  const noise = [4, -6, 3, -4, 6, -1, -5, 4];
  const raw = Array.from({length:48}, (_, i) =>
    72 + 186 * Math.min(1, Math.max(0, (i - 16) / 14)) + noise[i % noise.length]);
  const outlier = 39;
  const scenes = {
    hold: { first:3, last:15, selected:9, ticks:[64, 72, 80], title:'每一帧都在重新估位置',
      lesson:'两只手停在原处，模型估出的中点仍会左右差几像素。移动慢时，游戏多保留上一刻的位置，黄豆就稳一些。' },
    swing: { first:15, last:33, selected:25, ticks:[60, 160, 270], title:'真的挥手时，要跟得上',
      lesson:'连续几帧都往右走，估出的速度升高。One Euro 滤波器让新位置占更大比重，青线就能更快跟上黄线。' },
    jump: { first:32, last:47, selected:outlier, ticks:[240, 400, 560], title:'突然飞远的一帧，先放一放',
      lesson:'一帧之内横跨这么远，游戏会暂停采用新位置。等连续两个点的位置和间隔都合理，再接回轨迹。' }
  };
  const slider = $('#trace-frame');
  const chart = $('#trace-chart');
  let mode, samples;

  function selectScene(next) {
    mode = next;
    const scene = scenes[mode];
    const tracker = new GameRules.SwingPairStability();
    samples = raw.map((original, i) => {
      const x = mode === 'jump' && i === outlier ? 548 : original;
      const left = {x:x - 5, y:360, valid:true, confidence:1};
      const right = {...left, x:x + 5};
      const pair = tracker.update(left, right, 1280, 720, i * 1000 / 30);
      return {raw:x, accepted:pair?.point.x};
    });
    slider.min = scene.first;
    slider.max = scene.last;
    slider.value = scene.selected;
    $('#trace-title').textContent = scene.title;
    $('#trace-lesson').textContent = scene.lesson;
    draw();
  }

  function draw() {
    const {first, last, ticks} = scenes[mode];
    const frame = Number(slider.value);
    const x = i => 65 + 635 * (i - first) / (last - first);
    const y = value => 201 - 143 * (value - ticks[0]) / (ticks[2] - ticks[0]);
    chart.replaceChildren();
    function label(tx, ty, content, extra = {}) {
      svgElement('text', {x:tx, y:ty, fill:'#e0eaf1', 'font-size':17, ...extra}, chart, content);
    }
    label(13, 30, '横坐标 / 像素');
    for (const value of ticks) {
      label(50, y(value) + 6, value, {'text-anchor':'end'});
      svgElement('line', {x1:x(first), x2:x(last), y1:y(value), y2:y(value),
        stroke:'#738598', 'stroke-dasharray':'3 6'}, chart);
    }
    for (const i of [first, last]) {
      label(x(i), 242, '第 ' + (i + 1) + ' 帧', {'text-anchor':i === first ? 'start' : 'end'});
    }
    const selectedX = x(frame);
    svgElement('line', {x1:selectedX, x2:selectedX, y1:43, y2:211, stroke:'#fa80ab', 'stroke-width':2}, chart);
    for (const [field, color] of [['raw','#ffda4a'], ['accepted','#8ae9e5']]) {
      let commands = [], move = true;
      for (let i = first; i <= last; i++) {
        const value = samples[i][field];
        if (value === undefined) { move = true; continue; }
        commands.push((move ? 'M' : 'L') + x(i) + ' ' + y(value));
        move = false;
      }
      svgElement('path', {d:commands.join(' '), fill:'none', stroke:color, 'stroke-width':4,
        'stroke-dasharray':field === 'raw' ? '8 5' : 'none', 'stroke-linejoin':'round'}, chart);
      const value = samples[frame][field];
      if (value !== undefined) {
        svgElement('circle', {cx:selectedX, cy:y(value), r:5.5, fill:color, stroke:'#18243c', 'stroke-width':2}, chart);
      }
    }
    const {raw:input, accepted} = samples[frame];
    $('#trace-count').textContent = '第 ' + (frame + 1) + ' 帧';
    slider.setAttribute('aria-valuetext', $('#trace-count').textContent);
    const result = accepted === undefined
      ? (frame === outlier ? '跳得太远，这一帧跳过' : '等待下一帧确认')
      : '游戏采用 ' + Math.round(accepted) + ' 像素';
    $('#trace-reading').textContent = '两掌中点 ' + Math.round(input) + ' 像素　·　' + result;
  }
  choices('trace', selectScene);
  slider.addEventListener('input', draw);
  selectScene('hold');
})();
