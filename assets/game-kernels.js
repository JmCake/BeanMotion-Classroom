// BeanMotion 2f22d979: original gameplay, projection and collision modules compiled for local teaching fixtures.
var GameRules = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // <stdin>
  var stdin_exports = {};
  __export(stdin_exports, {
    DIFFICULTY_MULTIPLIERS: () => DIFFICULTY_MULTIPLIERS,
    DODGE_CONFIG: () => DODGE_CONFIG,
    DodgeMode: () => DodgeMode,
    EffectsManager: () => EffectsManager,
    SEQUENCE_CONFIG: () => SEQUENCE_CONFIG,
    SeededRng: () => SeededRng,
    SequenceMode: () => SequenceMode,
    SoundEngine: () => SoundEngine,
    SwingMode: () => SwingMode,
    SwingPairStability: () => SwingPairStability,
    analyzeHighlightSegment: () => analyzeHighlightSegment,
    buildMockTrackingFrame: () => buildMockTrackingFrame,
    computeCoverRect: () => computeCoverRect,
    createDefaultBounds: () => createDefaultBounds,
    mapNormalizedVideoToCanvas: () => mapNormalizedVideoToCanvas,
    relativeSweptCircleCollisionTime: () => relativeSweptCircleCollisionTime,
    scoreEventWeight: () => scoreEventWeight,
    segmentCircleCollisionTime: () => segmentCircleCollisionTime
  });

  // src/vision/oneEuroFilter.ts
  var LowPassFilter = class {
    constructor() {
      __publicField(this, "y", 0);
      __publicField(this, "s", 0);
      __publicField(this, "initialized", false);
    }
    reset() {
      this.initialized = false;
      this.y = 0;
      this.s = 0;
    }
    filter(value, alpha) {
      if (!this.initialized) {
        this.initialized = true;
        this.y = value;
        this.s = value;
        return value;
      }
      this.s = alpha * value + (1 - alpha) * this.s;
      this.y = value;
      return this.s;
    }
    lastRaw() {
      return this.y;
    }
    isInitialized() {
      return this.initialized;
    }
  };
  var OneEuroFilter = class {
    constructor(minCutoff = 1.6, beta = 0.018, dCutoff = 1) {
      __publicField(this, "minCutoff");
      __publicField(this, "beta");
      __publicField(this, "dCutoff");
      __publicField(this, "xFilter", new LowPassFilter());
      __publicField(this, "dxFilter", new LowPassFilter());
      __publicField(this, "lastTimestampSec", null);
      this.minCutoff = minCutoff;
      this.beta = beta;
      this.dCutoff = dCutoff;
    }
    reset() {
      this.xFilter.reset();
      this.dxFilter.reset();
      this.lastTimestampSec = null;
    }
    alpha(cutoff, dtSec) {
      const tau = 1 / (2 * Math.PI * cutoff);
      return 1 / (1 + tau / Math.max(dtSec, 1e-4));
    }
    filter(value, timestampMs) {
      const tSec = timestampMs / 1e3;
      if (this.lastTimestampSec === null) {
        this.lastTimestampSec = tSec;
        this.dxFilter.filter(0, 1);
        return this.xFilter.filter(value, 1);
      }
      const dtSec = Math.max(tSec - this.lastTimestampSec, 1 / 240);
      this.lastTimestampSec = tSec;
      const dValue = this.xFilter.isInitialized() ? (value - this.xFilter.lastRaw()) / dtSec : 0;
      const edValue = this.dxFilter.filter(dValue, this.alpha(this.dCutoff, dtSec));
      const cutoff = this.minCutoff + this.beta * Math.abs(edValue);
      return this.xFilter.filter(value, this.alpha(cutoff, dtSec));
    }
  };
  var Point2DOneEuroFilter = class {
    constructor(minCutoff = 1.6, beta = 0.018, dCutoff = 1) {
      __publicField(this, "fx");
      __publicField(this, "fy");
      this.fx = new OneEuroFilter(minCutoff, beta, dCutoff);
      this.fy = new OneEuroFilter(minCutoff, beta, dCutoff);
    }
    reset() {
      this.fx.reset();
      this.fy.reset();
    }
    filter(x, y, timestampMs) {
      return {
        x: this.fx.filter(x, timestampMs),
        y: this.fy.filter(y, timestampMs)
      };
    }
  };

  // src/vision/swingStability.ts
  var SwingPairStability = class {
    constructor() {
      __publicField(this, "filter", new Point2DOneEuroFilter(1.35, 4.2, 1));
      __publicField(this, "last");
      __publicField(this, "candidate");
      __publicField(this, "recovering", false);
      __publicField(this, "together", false);
    }
    reset() {
      this.filter.reset();
      this.last = void 0;
      this.candidate = void 0;
      this.recovering = false;
      this.together = false;
    }
    miss() {
      this.recovering = true;
      this.candidate = void 0;
      this.together = false;
    }
    update(left, right, w, h, timestampMs) {
      if (!left.valid || !right.valid || ![left.x, left.y, right.x, right.y, w, h, timestampMs].every(Number.isFinite) || w <= 0 || h <= 0) {
        this.miss();
        return;
      }
      const scale = Math.min(w, h);
      const raw = { x: (left.x + right.x) / 2 / scale, y: (left.y + right.y) / 2 / scale, t: timestampMs };
      const plausible = (a, b) => {
        const dt = (b.t - a.t) / 1e3;
        return dt > 0 && dt <= 0.25 && Math.hypot(a.x - b.x, a.y - b.y) <= 0.065 + Math.min(dt, 0.12) * 2.8;
      };
      if (!this.recovering && this.last && !plausible(this.last, raw)) {
        this.recovering = true;
        this.candidate = raw;
        this.together = false;
        return;
      }
      if (this.recovering) {
        if (!this.candidate || !plausible(this.candidate, raw)) {
          this.candidate = raw;
          return;
        }
        this.filter.reset();
        this.recovering = false;
        this.candidate = void 0;
      }
      this.last = raw;
      const filtered = this.filter.filter(raw.x, raw.y, timestampMs);
      const x = filtered.x * scale, y = filtered.y * scale;
      const distance = Math.hypot((left.x - right.x) / w, (left.y - right.y) / h);
      this.together = distance <= (this.together ? 0.24 : 0.232);
      return {
        point: { x, y, normX: x / w, normY: y / h, confidence: Math.min(left.confidence, right.confidence), valid: true },
        distance,
        together: this.together
      };
    }
  };
  var SwingPresentation = class {
    constructor() {
      __publicField(this, "last");
      __publicField(this, "alpha", 1);
    }
    reset() {
      this.last = void 0;
      this.alpha = 1;
    }
    sample(frame) {
      const point = frame.handsMidpoint;
      if (point.valid) {
        const dt = this.last ? Math.max(0, frame.timestampMs - this.last.at) : 100;
        const target = frame.handsTogether ? 1 : 0.45;
        this.alpha += (target - this.alpha) * (1 - Math.exp(-dt / 95));
        this.last = { x: point.x, y: point.y, at: frame.timestampMs };
        return { x: point.x, y: point.y, alpha: this.alpha };
      }
      if (!this.last) return;
      const age = Math.max(0, frame.timestampMs - this.last.at);
      if (age >= 480) {
        this.reset();
        return;
      }
      return { x: this.last.x, y: this.last.y, alpha: this.alpha * (1 - Math.max(0, age - 150) / 330) };
    }
  };

  // src/vision/coordMapper.ts
  function computeCoverRect(videoW, videoH, canvasW, canvasH, mirrored) {
    const safeVideoW = Math.max(1, videoW);
    const safeVideoH = Math.max(1, videoH);
    const safeCanvasW = Math.max(1, canvasW);
    const safeCanvasH = Math.max(1, canvasH);
    const scale = Math.max(safeCanvasW / safeVideoW, safeCanvasH / safeVideoH);
    const drawW = safeVideoW * scale;
    const drawH = safeVideoH * scale;
    const drawX = (safeCanvasW - drawW) / 2;
    const drawY = (safeCanvasH - drawH) / 2;
    return {
      drawX,
      drawY,
      drawW,
      drawH,
      canvasW: safeCanvasW,
      canvasH: safeCanvasH,
      videoW: safeVideoW,
      videoH: safeVideoH,
      mirrored
    };
  }
  function mapNormalizedVideoToCanvas(nx, ny, rect) {
    const mappedNx = rect.mirrored ? 1 - nx : nx;
    const x = rect.drawX + mappedNx * rect.drawW;
    const y = rect.drawY + ny * rect.drawH;
    return {
      x,
      y,
      normX: x / rect.canvasW,
      normY: y / rect.canvasH
    };
  }

  // src/engine/collision.ts
  function segmentCircleCollisionTime(ax, ay, bx, by, cx, cy, radius) {
    const r2 = radius * radius;
    const fx = ax - cx;
    const fy = ay - cy;
    if (fx * fx + fy * fy <= r2) {
      return 0;
    }
    const dx = bx - ax;
    const dy = by - ay;
    const a = dx * dx + dy * dy;
    if (a <= 1e-9) {
      return null;
    }
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r2;
    const disc = b * b - 4 * a * c;
    if (disc < 0) {
      return null;
    }
    const sqrtDisc = Math.sqrt(disc);
    const t1 = (-b - sqrtDisc) / (2 * a);
    if (t1 >= 0 && t1 <= 1) {
      return t1;
    }
    const t2 = (-b + sqrtDisc) / (2 * a);
    if (t2 >= 0 && t2 <= 1) {
      return t2;
    }
    return null;
  }
  function relativeSweptCircleCollisionTime(p0, p1, rP, q0, q1, rQ) {
    const relStartX = p0.x - q0.x;
    const relStartY = p0.y - q0.y;
    const relEndX = p1.x - q1.x;
    const relEndY = p1.y - q1.y;
    return segmentCircleCollisionTime(relStartX, relStartY, relEndX, relEndY, 0, 0, rP + rQ);
  }

  // src/config/gameConfig.ts
  var HUD_SAFE_MARGIN = {
    top: 112,
    bottom: 44,
    left: 56,
    right: 56
  };
  var DIFFICULTY_MULTIPLIERS = {
    easy: { speedScale: 0.85, radiusScale: 1.12, targetScoreScale: 0.82, label: "\u8F7B\u677E" },
    normal: { speedScale: 1, radiusScale: 1, targetScoreScale: 1, label: "\u6807\u51C6" },
    hard: { speedScale: 1.2, radiusScale: 0.9, targetScoreScale: 1.18, label: "\u8FDB\u9636" }
  };
  var CHARACTER_RADIUS_BASE = 57.6;
  var SWING_CONFIG = {
    beanScore: 1,
    specialFruitScore: 10,
    specialFruitChance: 0.35,
    groupClearBonus: 5,
    comboWindowSec: 1.3,
    niceComboThreshold: 5,
    perfectComboThreshold: 10,
    groupTimeoutSec: 9.5,
    groupRespawnDelaySec: 0.35,
    characterRadiusBase: CHARACTER_RADIUS_BASE,
    beanRadiusBase: 19,
    specialRadiusBase: 24
  };
  var SEQUENCE_CONFIG = {
    groupsPerLevel: 2,
    scorePerLevelMultiplier: 2,
    bubbleScore: 20,
    bubbleDurationSec: 3,
    bubbleLevelForTwo: 4,
    wrongTouchCooldownSec: 0.3,
    groupRespawnDelaySec: 0.35,
    characterRadiusBase: CHARACTER_RADIUS_BASE,
    beanRadiusBase: 30,
    bubbleRadiusBase: 32
  };
  var DODGE_CONFIG = {
    beanScore: 1,
    gemScore: 2,
    dodgeSuccessBonus: 10,
    missileHitPenalty: 5,
    invulnerableDurationSec: 1,
    waveIntervalMinSec: 2.3,
    waveIntervalMaxSec: 3.3,
    missileIntervalMinSec: 4.2,
    missileIntervalMaxSec: 5.8,
    warningDurationSec: 1,
    baseBeanSpeedPxPerSec: 340,
    baseMissileSpeedPxPerSec: 640,
    rightEntryWeight: 0.78,
    characterRadiusBase: CHARACTER_RADIUS_BASE,
    beanRadiusBase: 18,
    gemRadiusBase: 21,
    missileRadiusBase: 27
  };
  var HIGHLIGHT_CONFIG = {
    windowSec: 10,
    stepSec: 0.5,
    weightSuccessAction: 2,
    weightMajorMilestone: 5,
    weightDodgeSuccess: 3,
    weightHitPenalty: 5
  };

  // src/engine/renderer.ts
  var beanAtlases = {};
  var beanPoses = { happy: 0, open: 1, closing: 2, pleased: 3, dizzy: 4 };
  function drawBeanCharacter(ctx, opts) {
    const { mode, x, y, radius, facingAngleRad, chompRemainingSec, label } = opts;
    const atlas = beanAtlases[mode];
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= opts.alpha ?? 1;
    ctx.save();
    if (Math.cos(facingAngleRad) < 0) ctx.scale(-1, 1);
    const chewing = chompRemainingSec > 0 && !opts.dazed;
    if (!opts.reducedMotion) {
      ctx.rotate(Math.sin(facingAngleRad) * (chewing ? 0.55 : 0.1));
      if (chewing && chompRemainingSec < 0.16) {
        const squash = 0.07 * Math.sin(Math.PI * chompRemainingSec / 0.16) ** 2;
        ctx.scale(1 + squash, 1 / (1 + squash));
      }
    }
    if (atlas?.complete && atlas.naturalHeight > 0) {
      let pose = beanPoses.happy;
      if (opts.dazed) pose = beanPoses.dizzy;
      else if (chompRemainingSec > 0.125) pose = beanPoses.open;
      else if (chompRemainingSec > 0.065) pose = beanPoses.closing;
      else if (chompRemainingSec > 0) pose = beanPoses.pleased;
      const cell = atlas.naturalHeight;
      const size = 2.1 * radius;
      ctx.drawImage(atlas, pose * cell, 0, cell, cell, -size / 2, -size / 2, size, size);
    } else {
      ctx.fillStyle = { swing: "#ffcb24", sequence: "#ff82ad", dodge: "#55bbf8" }[mode];
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 1.02, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = "#221c27";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * radius * 0.33, -radius * 0.17, radius * 0.09, radius * 0.14, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, radius * 0.13, radius * 0.17, 0, Math.PI);
      ctx.fill();
    }
    ctx.restore();
    if (label) {
      ctx.font = '700 13px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(11, 18, 32, 0.72)";
      ctx.beginPath();
      ctx.roundRect(-16, radius + 6, 32, 20, 6);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, 0, radius + 16);
    }
    ctx.restore();
  }
  function drawGoldenBean(ctx, x, y, radius) {
    ctx.save();
    ctx.translate(x, y);
    const glow = ctx.createRadialGradient(-radius * 0.3, -radius * 0.4, 0, 0, 0, radius);
    glow.addColorStop(0, "#fff39b");
    glow.addColorStop(0.52, "#ffdc35");
    glow.addColorStop(1, "#e99c08");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = "#fffce0";
    ctx.beginPath();
    ctx.ellipse(-radius * 0.25, -radius * 0.5, radius * 0.25, radius * 0.12, -0.35, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  }
  function drawCherryPair(ctx, x, y, radius, timeSec) {
    const bob = Math.sin(timeSec * 5) * 3;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.strokeStyle = "#38d39f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.35, radius * 0.1);
    ctx.quadraticCurveTo(-radius * 0.15, -radius * 0.75, radius * 0.1, -radius * 0.9);
    ctx.moveTo(radius * 0.38, radius * 0.22);
    ctx.quadraticCurveTo(radius * 0.32, -radius * 0.55, radius * 0.1, -radius * 0.9);
    ctx.stroke();
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.ellipse(radius * 0.35, -radius * 0.85, radius * 0.34, radius * 0.16, -0.35, 0, Math.PI * 2);
    ctx.fill();
    const drawBerry = (bx, by, br) => {
      const grad = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, br * 0.1, bx, by, br);
      grad.addColorStop(0, "#ff9aa2");
      grad.addColorStop(0.4, "#ef4444");
      grad.addColorStop(1, "#991b1b");
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.stroke();
    };
    ctx.shadowColor = "rgba(239, 68, 68, 0.65)";
    ctx.shadowBlur = 12;
    drawBerry(-radius * 0.36, radius * 0.22, radius * 0.52);
    drawBerry(radius * 0.36, radius * 0.32, radius * 0.52);
    ctx.restore();
  }
  function drawNumberBean(ctx, x, y, radius, num, isNextTarget, errorShakePhase, timeSec) {
    const shakeX = errorShakePhase > 0 ? Math.sin(errorShakePhase * 45) * 6 : 0;
    const pulse = isNextTarget ? 1 + Math.sin(timeSec * 7) * 0.055 : 1;
    const r = radius * pulse;
    ctx.save();
    ctx.translate(x + shakeX, y);
    if (isNextTarget) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.shadowColor = "rgba(24, 36, 60, .32)";
    ctx.shadowOffsetY = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = isNextTarget ? "#ffcf31" : "#fffefa";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = errorShakePhase > 0 ? "#dc2626" : "#18243c";
    ctx.stroke();
    ctx.shadowOffsetY = 0;
    ctx.font = `900 ${Math.round(r * 1.15)}px "Segoe UI", "Microsoft YaHei", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#18243c";
    ctx.fillText(String(num), 0, 2);
    ctx.restore();
  }
  function drawBubbleSlotOrEntity(ctx, x, y, radius, active, remainingRatio, timeSec) {
    ctx.save();
    ctx.translate(x, y);
    if (!active) {
      ctx.rotate(timeSec * 0.6);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(244, 114, 182, 0.9)";
      ctx.lineWidth = 3.5;
      ctx.setLineDash([9, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(244, 114, 182, 0.12)";
      ctx.fill();
    } else {
      const bob = Math.sin(timeSec * 6) * 4;
      ctx.translate(0, bob);
      const grad = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, radius * 0.1, 0, 0, radius);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      grad.addColorStop(0.45, "rgba(244, 114, 182, 0.65)");
      grad.addColorStop(0.78, "rgba(96, 165, 250, 0.68)");
      grad.addColorStop(1, "rgba(192, 132, 252, 0.85)");
      ctx.shadowColor = "rgba(244, 114, 182, 0.75)";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, remainingRatio));
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.font = '800 18px "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("+20", 0, 1);
    }
    ctx.restore();
  }
  function drawFacetedGem(ctx, x, y, radius, timeSec) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(timeSec * 3.5) * 0.12);
    const grad = ctx.createLinearGradient(-radius, -radius, radius, radius);
    grad.addColorStop(0, "#c4b5fd");
    grad.addColorStop(0.45, "#6366f1");
    grad.addColorStop(1, "#312e81");
    ctx.shadowColor = "rgba(99, 102, 241, 0.8)";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.15);
    ctx.lineTo(radius * 0.95, 0);
    ctx.lineTo(0, radius * 1.15);
    ctx.lineTo(-radius * 0.95, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#e0e7ff";
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.6);
    ctx.lineTo(radius * 0.45, 0);
    ctx.lineTo(0, radius * 0.6);
    ctx.lineTo(-radius * 0.45, 0);
    ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fill();
    ctx.restore();
  }
  function drawMissileWarning(ctx, side, y, stageWidth, progress, timeSec) {
    const pulse = 0.72 + Math.sin(timeSec * 22) * 0.28;
    ctx.save();
    ctx.fillStyle = `rgba(239, 68, 68, ${0.14 * pulse})`;
    ctx.fillRect(0, y - 24, stageWidth, 48);
    ctx.strokeStyle = `rgba(248, 113, 113, ${0.65 * pulse})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(stageWidth, y);
    ctx.stroke();
    ctx.setLineDash([]);
    const badgeX = side === "right" ? stageWidth - 74 : 74;
    const r = 28 + (1 - progress) * 4;
    ctx.translate(badgeX, y);
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "#dc2626";
    ctx.shadowColor = "rgba(220, 38, 38, 0.85)";
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.font = '900 32px "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("!", 0, 2);
    ctx.restore();
  }
  function drawMissile(ctx, x, y, radius, vx, timeSec) {
    const dir = vx >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    const flicker = 0.85 + Math.sin(timeSec * 45) * 0.25;
    ctx.beginPath();
    ctx.moveTo(-radius * 1.15, -radius * 0.42);
    ctx.lineTo(-radius * (1.95 * flicker), 0);
    ctx.lineTo(-radius * 1.15, radius * 0.42);
    ctx.closePath();
    ctx.fillStyle = "#f97316";
    ctx.fill();
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(-radius * 0.55, -radius * 0.55);
    ctx.lineTo(-radius * 1.18, -radius * 0.98);
    ctx.lineTo(-radius * 1.18, -radius * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-radius * 0.55, radius * 0.55);
    ctx.lineTo(-radius * 1.18, radius * 0.98);
    ctx.lineTo(-radius * 1.18, radius * 0.42);
    ctx.closePath();
    ctx.fill();
    const grad = ctx.createLinearGradient(0, -radius * 0.7, 0, radius * 0.7);
    grad.addColorStop(0, "#f8fafc");
    grad.addColorStop(0.45, "#94a3b8");
    grad.addColorStop(1, "#334155");
    ctx.shadowColor = "rgba(15, 23, 42, 0.55)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.roundRect(-radius * 1.15, -radius * 0.62, radius * 1.9, radius * 1.24, radius * 0.45);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(radius * 0.68, 0, radius * 0.6, -Math.PI / 2, Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = "#ef4444";
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-radius * 0.2, -radius * 0.58, radius * 0.28, radius * 1.16);
    ctx.restore();
  }

  // src/modes/swing/patterns.ts
  var SWING_PATTERNS = [
    {
      id: "grid_3x3",
      name: "3x3 \u65B9\u9635",
      slots: [
        { nx: -1, ny: -1, isSpecialCandidate: true },
        { nx: 0, ny: -1 },
        { nx: 1, ny: -1 },
        { nx: -1, ny: 0 },
        { nx: 0, ny: 0 },
        { nx: 1, ny: 0 },
        { nx: -1, ny: 1 },
        { nx: 0, ny: 1 },
        { nx: 1, ny: 1 }
      ]
    },
    {
      id: "diamond_ring",
      name: "\u83F1\u5F62\u73AF\u9635",
      slots: [
        { nx: 0, ny: -1, isSpecialCandidate: true },
        { nx: 0.5, ny: -0.5 },
        { nx: 1, ny: 0 },
        { nx: 0.5, ny: 0.5 },
        { nx: 0, ny: 1 },
        { nx: -0.5, ny: 0.5 },
        { nx: -1, ny: 0 },
        { nx: -0.5, ny: -0.5 }
      ]
    },
    {
      id: "stair_triangle",
      name: "\u9636\u68AF\u4E09\u89D2",
      slots: [
        { nx: -0.9, ny: -0.9, isSpecialCandidate: true },
        { nx: -0.9, ny: -0.3 },
        { nx: -0.3, ny: -0.3 },
        { nx: -0.9, ny: 0.3 },
        { nx: -0.3, ny: 0.3 },
        { nx: 0.3, ny: 0.3 },
        { nx: -0.9, ny: 0.9 },
        { nx: -0.3, ny: 0.9 },
        { nx: 0.3, ny: 0.9 },
        { nx: 0.9, ny: 0.9 }
      ]
    },
    {
      id: "hollow_frame",
      name: "\u4E2D\u7A7A\u65B9\u6846",
      slots: [
        { nx: -1, ny: -1, isSpecialCandidate: true },
        { nx: -0.33, ny: -1 },
        { nx: 0.33, ny: -1 },
        { nx: 1, ny: -1 },
        { nx: 1, ny: -0.33 },
        { nx: 1, ny: 0.33 },
        { nx: 1, ny: 1 },
        { nx: 0.33, ny: 1 },
        { nx: -0.33, ny: 1 },
        { nx: -1, ny: 1 },
        { nx: -1, ny: 0.33 },
        { nx: -1, ny: -0.33 }
      ]
    },
    {
      id: "l_shape",
      name: "L \u5F62\u6298\u9635",
      slots: [
        { nx: -0.85, ny: -1, isSpecialCandidate: true },
        { nx: -0.85, ny: -0.35 },
        { nx: -0.85, ny: 0.3 },
        { nx: -0.85, ny: 0.95 },
        { nx: -0.25, ny: 0.95 },
        { nx: 0.35, ny: 0.95 },
        { nx: 0.95, ny: 0.95 }
      ]
    },
    {
      id: "double_row",
      name: "\u53CC\u6392\u6A2A\u9635",
      slots: [
        { nx: -1, ny: -0.45, isSpecialCandidate: true },
        { nx: -0.5, ny: -0.45 },
        { nx: 0, ny: -0.45 },
        { nx: 0.5, ny: -0.45 },
        { nx: 1, ny: -0.45 },
        { nx: -1, ny: 0.45 },
        { nx: -0.5, ny: 0.45 },
        { nx: 0, ny: 0.45 },
        { nx: 0.5, ny: 0.45 },
        { nx: 1, ny: 0.45 }
      ]
    }
  ];

  // src/modes/swing/swingMode.ts
  var SwingMode = class {
    constructor() {
      __publicField(this, "id", "swing");
      __publicField(this, "ctx");
      __publicField(this, "bounds");
      __publicField(this, "beans", []);
      __publicField(this, "idCounter", 0);
      __publicField(this, "score", 0);
      __publicField(this, "combo", 0);
      __publicField(this, "maxCombo", 0);
      __publicField(this, "beansEaten", 0);
      __publicField(this, "groupsCleared", 0);
      __publicField(this, "specialFruitsEaten", 0);
      __publicField(this, "lastEatSec", -10);
      __publicField(this, "groupAgeSec", 0);
      __publicField(this, "respawnTimerSec", 0);
      __publicField(this, "lastZoneIndex", -1);
      __publicField(this, "lastPatternIdx", -1);
      __publicField(this, "prevHandPos", null);
      __publicField(this, "presentation", new SwingPresentation());
      __publicField(this, "facingAngle", 0);
      __publicField(this, "mouthChompTimer", 0);
      __publicField(this, "trail", []);
      __publicField(this, "hintBanner");
    }
    init(ctx) {
      this.ctx = ctx;
      this.bounds = ctx.bounds;
      this.beans = [];
      this.idCounter = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.beansEaten = 0;
      this.groupsCleared = 0;
      this.specialFruitsEaten = 0;
      this.lastEatSec = -10;
      this.groupAgeSec = 0;
      this.respawnTimerSec = 0;
      this.lastZoneIndex = -1;
      this.lastPatternIdx = -1;
      this.prevHandPos = null;
      this.presentation.reset();
      this.facingAngle = 0;
      this.mouthChompTimer = 0;
      this.trail = [];
      this.hintBanner = void 0;
      this.spawnNextGroup(null);
    }
    getCharacterRadius() {
      const diff = DIFFICULTY_MULTIPLIERS[this.ctx.difficulty];
      return SWING_CONFIG.characterRadiusBase * this.bounds.bodyScale * diff.radiusScale;
    }
    spawnNextGroup(currentHand) {
      const diff = DIFFICULTY_MULTIPLIERS[this.ctx.difficulty];
      const spanX = this.bounds.maxX - this.bounds.minX;
      const spanY = this.bounds.maxY - this.bounds.minY;
      const zones = [
        { x: this.bounds.minX + spanX * 0.26, y: this.bounds.minY + spanY * 0.42 },
        { x: this.bounds.minX + spanX * 0.74, y: this.bounds.minY + spanY * 0.42 },
        { x: this.bounds.minX + spanX * 0.28, y: this.bounds.minY + spanY * 0.62 },
        { x: this.bounds.minX + spanX * 0.72, y: this.bounds.minY + spanY * 0.62 }
      ];
      let chosenIdx = 0;
      let bestDist = -1;
      const candidateOrder = this.ctx.rng.shuffle([0, 1, 2, 3]);
      for (const idx of candidateOrder) {
        if (idx === this.lastZoneIndex) continue;
        const z = zones[idx];
        const dist = currentHand ? Math.hypot(z.x - currentHand.x, z.y - currentHand.y) : 100 + this.ctx.rng.next() * 50;
        if (dist > bestDist) {
          bestDist = dist;
          chosenIdx = idx;
        }
      }
      this.lastZoneIndex = chosenIdx;
      const center = zones[chosenIdx];
      let patternIdx = this.ctx.rng.int(0, SWING_PATTERNS.length - 1);
      if (patternIdx === this.lastPatternIdx) {
        patternIdx = (patternIdx + 1) % SWING_PATTERNS.length;
      }
      this.lastPatternIdx = patternIdx;
      const pattern = SWING_PATTERNS[patternIdx];
      const halfW = Math.min(spanX * 0.22, 138 * this.bounds.bodyScale);
      const halfH = Math.min(spanY * 0.27, 128 * this.bounds.bodyScale);
      const beanR = SWING_CONFIG.beanRadiusBase * diff.radiusScale;
      const specialR = SWING_CONFIG.specialRadiusBase * diff.radiusScale;
      const includeCherry = this.ctx.rng.next() < SWING_CONFIG.specialFruitChance;
      let cherryPlaced = false;
      this.beans = pattern.slots.map((slot) => {
        const bx = Math.max(this.bounds.minX + beanR, Math.min(this.bounds.maxX - beanR, center.x + slot.nx * halfW));
        const by = Math.max(this.bounds.minY + beanR, Math.min(this.bounds.maxY - beanR, center.y + slot.ny * halfH));
        const isSpecial = includeCherry && !cherryPlaced && Boolean(slot.isSpecialCandidate);
        if (isSpecial) cherryPlaced = true;
        this.idCounter += 1;
        return {
          id: `swing_bean_${this.idCounter}`,
          x: bx,
          y: by,
          radius: isSpecial ? specialR : beanR,
          isSpecialFruit: isSpecial,
          eaten: false,
          spawnAnim: 0
        };
      });
      this.groupAgeSec = 0;
    }
    /** Exposed for automated unit tests */
    getActiveBeans() {
      return this.beans;
    }
    isPrimaryControlTracked(frame) {
      return frame.leftHand.valid && frame.rightHand.valid && (frame.source !== "camera" || frame.handsMidpoint.valid);
    }
    onTrackingReset() {
      this.prevHandPos = null;
      this.trail = [];
    }
    pause() {
      this.prevHandPos = null;
    }
    resume() {
      this.prevHandPos = null;
    }
    update(dtSec, activeElapsedSec, frame) {
      this.mouthChompTimer = Math.max(0, this.mouthChompTimer - dtSec);
      for (let i = this.trail.length - 1; i >= 0; i -= 1) {
        this.trail[i].age += dtSec;
        if (this.trail[i].age > 0.22) {
          this.trail.splice(i, 1);
        }
      }
      if (this.combo > 0 && activeElapsedSec - this.lastEatSec > SWING_CONFIG.comboWindowSec) {
        this.combo = 0;
      }
      for (const b of this.beans) {
        if (b.spawnAnim < 1) {
          b.spawnAnim = Math.min(1, b.spawnAnim + dtSec * 6.5);
        }
      }
      if (this.respawnTimerSec > 0) {
        this.respawnTimerSec -= dtSec;
        if (this.respawnTimerSec <= 0) {
          const hand = frame.handsMidpoint.valid ? { x: frame.handsMidpoint.x, y: frame.handsMidpoint.y } : null;
          this.spawnNextGroup(hand);
        }
      } else {
        this.groupAgeSec += dtSec;
        if (this.groupAgeSec >= SWING_CONFIG.groupTimeoutSec && this.beans.some((b) => !b.eaten)) {
          const hand = frame.handsMidpoint.valid ? { x: frame.handsMidpoint.x, y: frame.handsMidpoint.y } : null;
          this.spawnNextGroup(hand);
        }
      }
      if (!frame.handsMidpoint.valid) {
        this.prevHandPos = null;
        this.hintBanner = "\u8BF7\u5C06\u53CC\u624B\u4FDD\u6301\u5728\u753B\u9762\u5185";
        return;
      }
      if (!frame.handsTogether) {
        this.prevHandPos = null;
        this.hintBanner = "\u8BF7\u53CC\u624B\u5408\u62E2\u63A7\u5236\u5403\u8C46\u4EBA";
        return;
      }
      this.hintBanner = void 0;
      const curr = { x: frame.handsMidpoint.x, y: frame.handsMidpoint.y };
      const prev = this.prevHandPos ?? curr;
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const speed = Math.hypot(dx, dy);
      if (speed > (frame.source === "camera" ? Math.max(5, this.getCharacterRadius() * 0.12) : 3)) {
        const nextAngle = Math.atan2(dy, dx);
        if (frame.source === "camera") {
          const delta = Math.atan2(Math.sin(nextAngle - this.facingAngle), Math.cos(nextAngle - this.facingAngle));
          this.facingAngle += delta * 0.42;
        } else this.facingAngle = nextAngle;
        this.trail.push({ x: curr.x, y: curr.y, age: 0 });
        if (this.trail.length > 14) this.trail.shift();
      }
      const charR = this.getCharacterRadius();
      const hits = [];
      for (const bean of this.beans) {
        if (bean.eaten) continue;
        const t = segmentCircleCollisionTime(prev.x, prev.y, curr.x, curr.y, bean.x, bean.y, charR + bean.radius);
        if (t !== null) {
          hits.push({ bean, t });
        }
      }
      hits.sort((a, b) => a.t - b.t);
      for (const hit of hits) {
        const bean = hit.bean;
        if (bean.eaten) continue;
        bean.eaten = true;
        this.beansEaten += 1;
        if (activeElapsedSec - this.lastEatSec <= SWING_CONFIG.comboWindowSec) {
          this.combo += 1;
        } else {
          this.combo = 1;
        }
        this.lastEatSec = activeElapsedSec;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;
        const delta = bean.isSpecialFruit ? SWING_CONFIG.specialFruitScore : SWING_CONFIG.beanScore;
        this.score += delta;
        if (bean.isSpecialFruit) {
          this.specialFruitsEaten += 1;
          this.ctx.audio.playSpecial();
          this.ctx.effects.spawnBurst(bean.x, bean.y, "#ef4444", 14);
          this.ctx.effects.spawnRing(bean.x, bean.y, "#fca5a5", 22, 82);
          this.ctx.effects.spawnFloatingText(bean.x, bean.y - 10, `+${delta}`, "#fde047", 34);
          this.ctx.onEvent({
            timestampSec: activeElapsedSec,
            type: "SPECIAL_EATEN",
            scoreDelta: delta,
            combo: this.combo,
            label: "\u7EA2\u6A31\u6843"
          });
        } else {
          this.ctx.audio.playEat(this.combo);
          this.ctx.effects.spawnBurst(bean.x, bean.y, "#ffda55", 8);
          this.ctx.effects.spawnRing(bean.x, bean.y, "#ffffff", 16, 56);
          this.ctx.effects.spawnFloatingText(bean.x, bean.y - 8, `+${delta}`, "#ffffff", 26);
          this.ctx.onEvent({
            timestampSec: activeElapsedSec,
            type: "BEAN_EATEN",
            scoreDelta: delta,
            combo: this.combo
          });
        }
        this.mouthChompTimer = 0.2;
        if (this.combo === SWING_CONFIG.niceComboThreshold) {
          this.ctx.audio.playComboCallout(false);
          this.ctx.effects.showCallout("Nice!", "#38bdf8", `${this.combo} \u8FDE\u51FB`);
          this.ctx.onEvent({
            timestampSec: activeElapsedSec,
            type: "COMBO_CALLOUT",
            scoreDelta: 0,
            combo: this.combo,
            label: "Nice"
          });
        } else if (this.combo >= SWING_CONFIG.perfectComboThreshold && this.combo % 5 === 0) {
          this.ctx.audio.playComboCallout(true);
          this.ctx.effects.showCallout("Perfect!", "#fde047", `${this.combo} \u8FDE\u51FB`);
          this.ctx.onEvent({
            timestampSec: activeElapsedSec,
            type: "COMBO_CALLOUT",
            scoreDelta: 0,
            combo: this.combo,
            label: "Perfect"
          });
        }
      }
      if (this.respawnTimerSec <= 0 && this.beans.length > 0 && this.beans.every((b) => b.eaten)) {
        this.groupsCleared += 1;
        const bonus = SWING_CONFIG.groupClearBonus;
        this.score += bonus;
        this.respawnTimerSec = SWING_CONFIG.groupRespawnDelaySec;
        this.ctx.effects.spawnFloatingText(curr.x, curr.y - 42, `\u6E05\u7EC4 +${bonus}`, "#38bdf8", 32);
        this.ctx.onEvent({
          timestampSec: activeElapsedSec,
          type: "GROUP_CLEARED",
          scoreDelta: bonus,
          combo: this.combo,
          label: `\u7B2C ${this.groupsCleared} \u7EC4\u6E05\u7A7A`
        });
      }
      this.prevHandPos = curr;
    }
    render(ctx, activeElapsedSec, frame, drawCharacter = true) {
      for (const bean of this.beans) {
        if (bean.eaten) continue;
        const scale = Math.min(1, bean.spawnAnim);
        if (bean.isSpecialFruit) {
          drawCherryPair(ctx, bean.x, bean.y, bean.radius * scale, activeElapsedSec);
        } else {
          drawGoldenBean(ctx, bean.x, bean.y, bean.radius * scale);
        }
      }
      for (const node of this.trail) {
        const alpha = Math.max(0, 1 - node.age / 0.22) * 0.32;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(node.x, node.y, this.getCharacterRadius() * (0.55 - node.age * 1.4) * (drawCharacter ? 1 : 0.45), 0, Math.PI * 2);
        ctx.fillStyle = "#ffcf31";
        ctx.fill();
        ctx.restore();
      }
      const visual = frame.source === "camera" ? this.presentation.sample(frame) : frame.handsMidpoint.valid ? { x: frame.handsMidpoint.x, y: frame.handsMidpoint.y, alpha: frame.handsTogether ? 1 : 0.45 } : void 0;
      if (drawCharacter && visual) {
        drawBeanCharacter(ctx, {
          x: visual.x,
          y: visual.y,
          radius: this.getCharacterRadius(),
          mode: this.id,
          facingAngleRad: this.facingAngle,
          chompRemainingSec: this.mouthChompTimer,
          reducedMotion: this.ctx.effects.motionReduced,
          alpha: visual.alpha
        });
      }
    }
    getHudExtra() {
      return {
        hintBanner: this.hintBanner
      };
    }
    getSnapshot() {
      return {
        mode: this.id,
        score: this.score,
        combo: this.combo,
        metrics: {
          beansEaten: this.beansEaten,
          maxCombo: this.maxCombo,
          groupsCleared: this.groupsCleared,
          specialFruitsEaten: this.specialFruitsEaten
        }
      };
    }
    dispose() {
      this.beans = [];
      this.trail = [];
      this.prevHandPos = null;
      this.presentation.reset();
    }
  };

  // src/modes/sequence/sequenceMode.ts
  var SequenceMode = class {
    constructor() {
      __publicField(this, "id", "sequence");
      __publicField(this, "ctx");
      __publicField(this, "bounds");
      __publicField(this, "idCounter", 0);
      __publicField(this, "beans", []);
      __publicField(this, "bubbles", []);
      __publicField(this, "expectedNumber", 1);
      __publicField(this, "level", 1);
      __publicField(this, "groupsCompletedTotal", 0);
      __publicField(this, "respawnTimerSec", 0);
      __publicField(this, "score", 0);
      __publicField(this, "combo", 0);
      __publicField(this, "maxCombo", 0);
      __publicField(this, "beansEaten", 0);
      __publicField(this, "wrongTouches", 0);
      __publicField(this, "bubblesEaten", 0);
      __publicField(this, "prevLeft", null);
      __publicField(this, "prevRight", null);
      __publicField(this, "leftAngle", 0);
      __publicField(this, "rightAngle", Math.PI);
      __publicField(this, "leftChomp", 0);
      __publicField(this, "rightChomp", 0);
    }
    init(ctx) {
      this.ctx = ctx;
      this.bounds = ctx.bounds;
      this.idCounter = 0;
      this.beans = [];
      this.bubbles = [];
      this.expectedNumber = 1;
      this.level = 1;
      this.groupsCompletedTotal = 0;
      this.respawnTimerSec = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.beansEaten = 0;
      this.wrongTouches = 0;
      this.bubblesEaten = 0;
      this.prevLeft = null;
      this.prevRight = null;
      this.leftAngle = 0;
      this.rightAngle = Math.PI;
      this.leftChomp = 0;
      this.rightChomp = 0;
      this.spawnGroup();
    }
    getCharacterRadius() {
      const diff = DIFFICULTY_MULTIPLIERS[this.ctx.difficulty];
      return SEQUENCE_CONFIG.characterRadiusBase * this.bounds.bodyScale * diff.radiusScale;
    }
    getBeanRadius() {
      const diff = DIFFICULTY_MULTIPLIERS[this.ctx.difficulty];
      const levelShrink = Math.max(0.84, 1 - (this.level - 1) * 0.03);
      return SEQUENCE_CONFIG.beanRadiusBase * diff.radiusScale * levelShrink;
    }
    pickNonOverlappingPoint(existing, radius, minGap) {
      const minX = this.bounds.minX + radius + 14;
      const maxX = this.bounds.maxX - radius - 14;
      const minY = this.bounds.minY + radius + 16;
      const maxY = this.bounds.maxY - radius - 14;
      for (let attempt = 0; attempt < 60; attempt += 1) {
        const px = this.ctx.rng.range(minX, maxX);
        const py = this.ctx.rng.range(minY, maxY);
        const ok = existing.every((p) => Math.hypot(p.x - px, p.y - py) >= minGap);
        if (ok) return { x: px, y: py };
      }
      return {
        x: this.ctx.rng.range(minX, maxX),
        y: this.ctx.rng.range(minY, maxY)
      };
    }
    spawnGroup() {
      const beanR = this.getBeanRadius();
      const minGap = Math.max(beanR * 3.1, this.getCharacterRadius() + beanR + 12);
      const placed = [];
      for (const b of this.bubbles) {
        if (b.active && !b.eaten) {
          placed.push({ x: b.x, y: b.y });
        }
      }
      const midX = (this.bounds.minX + this.bounds.maxX) * 0.5;
      const midY = (this.bounds.minY + this.bounds.maxY) * 0.5;
      const quadrants = this.ctx.rng.shuffle([
        { x0: this.bounds.minX + beanR + 12, x1: midX - beanR * 0.8, y0: this.bounds.minY + beanR + 12, y1: midY - beanR * 0.6 },
        { x0: midX + beanR * 0.8, x1: this.bounds.maxX - beanR - 12, y0: this.bounds.minY + beanR + 12, y1: midY - beanR * 0.6 },
        { x0: this.bounds.minX + beanR + 12, x1: midX - beanR * 0.8, y0: midY + beanR * 0.6, y1: this.bounds.maxY - beanR - 12 },
        { x0: midX + beanR * 0.8, x1: this.bounds.maxX - beanR - 12, y0: midY + beanR * 0.6, y1: this.bounds.maxY - beanR - 12 }
      ]);
      const nums = [1, 2, 3, 4];
      this.beans = nums.map((num, idx) => {
        const q = quadrants[idx];
        let chosen = null;
        for (let attempt = 0; attempt < 30; attempt += 1) {
          const px = this.ctx.rng.range(Math.min(q.x0, q.x1), Math.max(q.x0, q.x1));
          const py = this.ctx.rng.range(Math.min(q.y0, q.y1), Math.max(q.y0, q.y1));
          if (placed.every((p) => Math.hypot(p.x - px, p.y - py) >= minGap)) {
            chosen = { x: px, y: py };
            break;
          }
        }
        if (!chosen) {
          chosen = this.pickNonOverlappingPoint(placed, beanR, minGap);
        }
        placed.push(chosen);
        this.idCounter += 1;
        return {
          id: `seq_bean_${this.idCounter}`,
          num,
          x: chosen.x,
          y: chosen.y,
          radius: beanR,
          eaten: false,
          wrongCooldownSec: 0
        };
      });
      this.expectedNumber = 1;
      const previewCount = this.level >= SEQUENCE_CONFIG.bubbleLevelForTwo ? 2 : 1;
      const bubbleR = SEQUENCE_CONFIG.bubbleRadiusBase * DIFFICULTY_MULTIPLIERS[this.ctx.difficulty].radiusScale;
      for (let i = 0; i < previewCount; i += 1) {
        const pos = this.pickNonOverlappingPoint(placed, bubbleR, bubbleR * 2.7);
        placed.push(pos);
        this.idCounter += 1;
        this.bubbles.push({
          id: `seq_bubble_${this.idCounter}`,
          x: pos.x,
          y: pos.y,
          radius: bubbleR,
          active: false,
          remainingSec: SEQUENCE_CONFIG.bubbleDurationSec,
          eaten: false
        });
      }
    }
    /** Exposed for automated unit tests */
    getBeans() {
      return this.beans;
    }
    getBubbles() {
      return this.bubbles;
    }
    getExpectedNumber() {
      return this.expectedNumber;
    }
    getLevel() {
      return this.level;
    }
    isPrimaryControlTracked(frame) {
      return frame.leftHand.valid || frame.rightHand.valid;
    }
    onTrackingReset() {
      this.prevLeft = null;
      this.prevRight = null;
    }
    pause() {
      this.prevLeft = null;
      this.prevRight = null;
    }
    resume() {
      this.prevLeft = null;
      this.prevRight = null;
    }
    update(dtSec, activeElapsedSec, frame) {
      this.leftChomp = Math.max(0, this.leftChomp - dtSec);
      this.rightChomp = Math.max(0, this.rightChomp - dtSec);
      for (const bean of this.beans) {
        if (bean.wrongCooldownSec > 0) {
          bean.wrongCooldownSec = Math.max(0, bean.wrongCooldownSec - dtSec);
        }
      }
      for (let i = this.bubbles.length - 1; i >= 0; i -= 1) {
        const b = this.bubbles[i];
        if (b.eaten) {
          this.bubbles.splice(i, 1);
          continue;
        }
        if (b.active) {
          b.remainingSec -= dtSec;
          if (b.remainingSec <= 0) {
            this.bubbles.splice(i, 1);
          }
        }
      }
      if (this.respawnTimerSec > 0) {
        this.respawnTimerSec -= dtSec;
        if (this.respawnTimerSec <= 0) {
          this.spawnGroup();
          this.prevLeft = null;
          this.prevRight = null;
        }
      }
      const charR = this.getCharacterRadius();
      const candidates = [];
      const checkHand = (handName, point, prev) => {
        if (!point.valid) {
          return null;
        }
        const curr = { x: point.x, y: point.y };
        const start = prev ?? curr;
        const dx = curr.x - start.x;
        const dy = curr.y - start.y;
        if (Math.hypot(dx, dy) > 3) {
          if (handName === "left") this.leftAngle = Math.atan2(dy, dx);
          else this.rightAngle = Math.atan2(dy, dx);
        }
        for (const bean of this.beans) {
          if (bean.eaten) continue;
          const t = segmentCircleCollisionTime(start.x, start.y, curr.x, curr.y, bean.x, bean.y, charR + bean.radius);
          if (t !== null) {
            candidates.push({ t, kind: "bean", hand: handName, bean });
          }
        }
        for (const bubble of this.bubbles) {
          if (!bubble.active || bubble.eaten) continue;
          const t = segmentCircleCollisionTime(start.x, start.y, curr.x, curr.y, bubble.x, bubble.y, charR + bubble.radius);
          if (t !== null) {
            candidates.push({ t, kind: "bubble", hand: handName, bubble });
          }
        }
        return curr;
      };
      this.prevLeft = checkHand("left", frame.leftHand, this.prevLeft);
      this.prevRight = checkHand("right", frame.rightHand, this.prevRight);
      candidates.sort((a, b) => a.t - b.t);
      for (const hit of candidates) {
        if (hit.kind === "bubble" && hit.bubble) {
          const bubble = hit.bubble;
          if (bubble.eaten || !bubble.active) continue;
          bubble.eaten = true;
          this.bubblesEaten += 1;
          const delta = SEQUENCE_CONFIG.bubbleScore;
          this.score += delta;
          if (hit.hand === "left") this.leftChomp = 0.24;
          else this.rightChomp = 0.24;
          this.ctx.audio.playBubble();
          this.ctx.effects.spawnBurst(bubble.x, bubble.y, "#f472b6", 14);
          this.ctx.effects.spawnRing(bubble.x, bubble.y, "#ffffff", 22, 86);
          this.ctx.effects.spawnFloatingText(bubble.x, bubble.y - 10, `+${delta}`, "#fde047", 34);
          this.ctx.onEvent({
            timestampSec: activeElapsedSec,
            type: "BUBBLE_EATEN",
            scoreDelta: delta,
            combo: this.combo,
            label: "\u5956\u52B1\u6CE1\u6CE1"
          });
          continue;
        }
        if (hit.kind === "bean" && hit.bean) {
          const bean = hit.bean;
          if (bean.eaten) continue;
          if (bean.num === this.expectedNumber) {
            bean.eaten = true;
            this.beansEaten += 1;
            this.combo += 1;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;
            const delta = SEQUENCE_CONFIG.scorePerLevelMultiplier * this.level;
            this.score += delta;
            if (hit.hand === "left") this.leftChomp = 0.22;
            else this.rightChomp = 0.22;
            this.ctx.audio.playEat(this.combo);
            this.ctx.effects.spawnBurst(bean.x, bean.y, "#34d399", 10);
            this.ctx.effects.spawnRing(bean.x, bean.y, "#ffffff", 22, 78);
            this.ctx.effects.spawnFloatingText(bean.x, bean.y - 10, `+${delta}`, "#ffffff", 30);
            this.ctx.onEvent({
              timestampSec: activeElapsedSec,
              type: "BEAN_EATEN",
              scoreDelta: delta,
              combo: this.combo,
              label: `\u6570\u5B57 ${bean.num}`
            });
            if (this.expectedNumber < 4) {
              this.expectedNumber = this.expectedNumber + 1;
            } else {
              this.handleGroupCleared(activeElapsedSec);
            }
          } else if (bean.wrongCooldownSec <= 0) {
            bean.wrongCooldownSec = SEQUENCE_CONFIG.wrongTouchCooldownSec;
            this.wrongTouches += 1;
            this.combo = 0;
            this.ctx.audio.playWrongTouch();
            this.ctx.effects.spawnFloatingText(bean.x, bean.y - 14, `\u5148\u5403 ${this.expectedNumber}`, "#fca5a5", 22);
            this.ctx.onEvent({
              timestampSec: activeElapsedSec,
              type: "WRONG_TOUCH",
              scoreDelta: 0,
              combo: 0,
              label: `\u8BEF\u89E6 ${bean.num}`
            });
          }
        }
      }
    }
    handleGroupCleared(activeElapsedSec) {
      this.groupsCompletedTotal += 1;
      for (const bubble of this.bubbles) {
        if (!bubble.active && !bubble.eaten) {
          bubble.active = true;
          bubble.remainingSec = SEQUENCE_CONFIG.bubbleDurationSec;
        }
      }
      this.ctx.onEvent({
        timestampSec: activeElapsedSec,
        type: "GROUP_CLEARED",
        scoreDelta: 0,
        combo: this.combo,
        label: `\u987A\u5E8F\u7EC4 #${this.groupsCompletedTotal}`
      });
      if (this.groupsCompletedTotal % SEQUENCE_CONFIG.groupsPerLevel === 0) {
        this.level += 1;
        this.ctx.audio.playLevelUp();
        this.ctx.effects.showCallout(
          `LEVEL UP! Lv.${this.level}`,
          "#34d399",
          `\u5355\u8C46\u5206\u503C\u63D0\u5347\u81F3 +${this.level * SEQUENCE_CONFIG.scorePerLevelMultiplier}`
        );
        this.ctx.onEvent({
          timestampSec: activeElapsedSec,
          type: "LEVEL_UP",
          scoreDelta: 0,
          combo: this.combo,
          label: `Lv.${this.level}`
        });
      }
      this.respawnTimerSec = SEQUENCE_CONFIG.groupRespawnDelaySec;
    }
    render(ctx, activeElapsedSec, frame, drawCharacter = true) {
      for (const bubble of this.bubbles) {
        if (bubble.eaten) continue;
        drawBubbleSlotOrEntity(
          ctx,
          bubble.x,
          bubble.y,
          bubble.radius,
          bubble.active,
          bubble.remainingSec / SEQUENCE_CONFIG.bubbleDurationSec,
          activeElapsedSec
        );
      }
      for (const bean of this.beans) {
        if (bean.eaten) continue;
        drawNumberBean(
          ctx,
          bean.x,
          bean.y,
          bean.radius,
          bean.num,
          bean.num === this.expectedNumber,
          bean.wrongCooldownSec,
          activeElapsedSec
        );
      }
      if (!drawCharacter) return;
      const charR = this.getCharacterRadius();
      if (frame.leftHand.valid) {
        drawBeanCharacter(ctx, {
          x: frame.leftHand.x,
          y: frame.leftHand.y,
          radius: charR,
          mode: this.id,
          facingAngleRad: this.leftAngle,
          chompRemainingSec: this.leftChomp,
          reducedMotion: this.ctx.effects.motionReduced,
          label: "L"
        });
      }
      if (frame.rightHand.valid) {
        drawBeanCharacter(ctx, {
          x: frame.rightHand.x,
          y: frame.rightHand.y,
          radius: charR,
          mode: this.id,
          facingAngleRad: this.rightAngle,
          chompRemainingSec: this.rightChomp,
          reducedMotion: this.ctx.effects.motionReduced,
          label: "R"
        });
      }
    }
    getHudExtra() {
      const progress = this.groupsCompletedTotal % SEQUENCE_CONFIG.groupsPerLevel / SEQUENCE_CONFIG.groupsPerLevel;
      return {
        sequenceLevel: this.level,
        sequenceLevelProgress: progress
      };
    }
    getSnapshot() {
      return {
        mode: this.id,
        score: this.score,
        combo: this.combo,
        metrics: {
          beansEaten: this.beansEaten,
          maxCombo: this.maxCombo,
          groupsCleared: this.groupsCompletedTotal,
          sequenceLevel: this.level,
          wrongTouches: this.wrongTouches,
          bubblesEaten: this.bubblesEaten
        }
      };
    }
    dispose() {
      this.beans = [];
      this.bubbles = [];
      this.prevLeft = null;
      this.prevRight = null;
    }
  };

  // src/modes/dodge/dodgeMode.ts
  var DodgeMode = class {
    constructor() {
      __publicField(this, "id", "dodge");
      __publicField(this, "ctx");
      __publicField(this, "bounds");
      __publicField(this, "stageWidth", 1280);
      __publicField(this, "idCounter", 0);
      __publicField(this, "beans", []);
      __publicField(this, "missiles", []);
      __publicField(this, "score", 0);
      __publicField(this, "combo", 0);
      __publicField(this, "maxCombo", 0);
      __publicField(this, "beansEaten", 0);
      __publicField(this, "gemsEaten", 0);
      __publicField(this, "dodgesSucceeded", 0);
      __publicField(this, "hitsTaken", 0);
      __publicField(this, "waveCooldownSec", 0.8);
      __publicField(this, "missileCooldownSec", 3.2);
      __publicField(this, "invulnerableSec", 0);
      __publicField(this, "prevChest", null);
      __publicField(this, "facingAngle", 0);
      __publicField(this, "chompTimer", 0);
    }
    init(ctx) {
      this.ctx = ctx;
      this.bounds = ctx.bounds;
      this.idCounter = 0;
      this.beans = [];
      this.missiles = [];
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.beansEaten = 0;
      this.gemsEaten = 0;
      this.dodgesSucceeded = 0;
      this.hitsTaken = 0;
      this.waveCooldownSec = 0.6;
      this.missileCooldownSec = 3.4;
      this.invulnerableSec = 0;
      this.prevChest = null;
      this.facingAngle = 0;
      this.chompTimer = 0;
    }
    getCharacterRadius() {
      const diff = DIFFICULTY_MULTIPLIERS[this.ctx.difficulty];
      return DODGE_CONFIG.characterRadiusBase * this.bounds.bodyScale * diff.radiusScale;
    }
    getSpeedRamp(activeElapsedSec) {
      const progress = Math.min(1, activeElapsedSec / Math.max(30, this.ctx.durationSec));
      return (1 + progress * 0.35) * DIFFICULTY_MULTIPLIERS[this.ctx.difficulty].speedScale;
    }
    spawnBeanWave(activeElapsedSec) {
      const fromRight = this.ctx.rng.next() < DODGE_CONFIG.rightEntryWeight;
      const speed = DODGE_CONFIG.baseBeanSpeedPxPerSec * this.getSpeedRamp(activeElapsedSec);
      const vx = fromRight ? -speed : speed;
      const startX = fromRight ? this.stageWidth + 40 : -40;
      const dirSign = fromRight ? 1 : -1;
      const minBandY = Math.max(this.bounds.minY + 26, this.bounds.standingChestY - 68);
      const maxBandY = Math.min(this.bounds.maxY - 26, this.bounds.standingChestY + 135);
      const baseY = this.ctx.rng.range(minBandY, maxBandY);
      const gemChance = Math.min(0.45, 0.2 + activeElapsedSec / Math.max(30, this.ctx.durationSec) * 0.25);
      const template = this.ctx.rng.pick(["arrow", "double_row", "wave_arc", "line"]);
      const diff = DIFFICULTY_MULTIPLIERS[this.ctx.difficulty];
      const pearlR = DODGE_CONFIG.beanRadiusBase * diff.radiusScale;
      const gemR = DODGE_CONFIG.gemRadiusBase * diff.radiusScale;
      let offsets = [];
      if (template === "arrow") {
        offsets = [
          { dx: 0, dy: 0, forceGem: true },
          { dx: 54, dy: -36 },
          { dx: 54, dy: 36 },
          { dx: 108, dy: -70 },
          { dx: 108, dy: 0 },
          { dx: 108, dy: 70 }
        ];
      } else if (template === "double_row") {
        offsets = [
          { dx: 0, dy: -28 },
          { dx: 56, dy: -28 },
          { dx: 112, dy: -28, forceGem: true },
          { dx: 0, dy: 28 },
          { dx: 56, dy: 28, forceGem: true },
          { dx: 112, dy: 28 }
        ];
      } else if (template === "wave_arc") {
        offsets = [
          { dx: 0, dy: 0 },
          { dx: 56, dy: -34 },
          { dx: 112, dy: -46, forceGem: true },
          { dx: 168, dy: -34 },
          { dx: 224, dy: 0 }
        ];
      } else {
        offsets = [
          { dx: 0, dy: 0 },
          { dx: 56, dy: 0 },
          { dx: 112, dy: 0, forceGem: true },
          { dx: 168, dy: 0 }
        ];
      }
      for (const off of offsets) {
        const y = Math.max(minBandY - 12, Math.min(maxBandY + 12, baseY + off.dy));
        const isGem = Boolean(off.forceGem) || this.ctx.rng.next() < gemChance;
        this.idCounter += 1;
        this.beans.push({
          id: `dodge_bean_${this.idCounter}`,
          x: startX + dirSign * off.dx,
          y,
          vx,
          radius: isGem ? gemR : pearlR,
          kind: isGem ? "gem" : "pearl",
          eaten: false
        });
      }
    }
    spawnMissile(activeElapsedSec, chestY) {
      const fromRight = this.ctx.rng.next() < DODGE_CONFIG.rightEntryWeight;
      const speed = DODGE_CONFIG.baseMissileSpeedPxPerSec * this.getSpeedRamp(activeElapsedSec);
      const vx = fromRight ? -speed : speed;
      const targetBaseY = chestY ?? this.bounds.standingChestY;
      const minMissileY = Math.max(this.bounds.minY + 36, this.bounds.standingChestY - 45);
      const maxMissileY = Math.min(this.bounds.maxY - 68, this.bounds.standingChestY + 42);
      const clampedY = Math.max(minMissileY, Math.min(maxMissileY, targetBaseY + this.ctx.rng.range(-26, 26)));
      this.idCounter += 1;
      this.missiles.push({
        id: `dodge_missile_${this.idCounter}`,
        side: fromRight ? "right" : "left",
        phase: "warning",
        warningElapsedSec: 0,
        x: fromRight ? this.stageWidth + 46 : -46,
        y: clampedY,
        vx,
        radius: DODGE_CONFIG.missileRadiusBase * DIFFICULTY_MULTIPLIERS[this.ctx.difficulty].radiusScale,
        hitTriggered: false,
        dodgeRewarded: false
      });
      this.ctx.audio.playWarning();
    }
    /** Exposed for automated unit tests */
    injectEntitiesForTest(beans, missiles) {
      this.beans = beans;
      this.missiles = missiles;
    }
    getBeans() {
      return this.beans;
    }
    getMissiles() {
      return this.missiles;
    }
    isPrimaryControlTracked(frame) {
      return frame.chest.valid;
    }
    onTrackingReset() {
      this.prevChest = null;
    }
    pause() {
      this.prevChest = null;
    }
    resume() {
      this.prevChest = null;
    }
    update(dtSec, activeElapsedSec, frame) {
      this.stageWidth = frame.stageWidth;
      this.chompTimer = Math.max(0, this.chompTimer - dtSec);
      if (this.invulnerableSec > 0) {
        this.invulnerableSec = Math.max(0, this.invulnerableSec - dtSec);
      }
      this.waveCooldownSec -= dtSec;
      if (this.waveCooldownSec <= 0) {
        this.spawnBeanWave(activeElapsedSec);
        const speedScale = DIFFICULTY_MULTIPLIERS[this.ctx.difficulty].speedScale;
        this.waveCooldownSec = this.ctx.rng.range(DODGE_CONFIG.waveIntervalMinSec, DODGE_CONFIG.waveIntervalMaxSec) / speedScale;
      }
      this.missileCooldownSec -= dtSec;
      if (this.missileCooldownSec <= 0) {
        const chestY = frame.chest.valid ? frame.chest.y : null;
        this.spawnMissile(activeElapsedSec, chestY);
        const speedScale = DIFFICULTY_MULTIPLIERS[this.ctx.difficulty].speedScale;
        this.missileCooldownSec = this.ctx.rng.range(DODGE_CONFIG.missileIntervalMinSec, DODGE_CONFIG.missileIntervalMaxSec) / speedScale;
      }
      const chestValid = frame.chest.valid;
      const currChest = chestValid ? { x: frame.chest.x, y: frame.chest.y } : null;
      const prevChest = currChest ? this.prevChest ?? currChest : null;
      const charR = this.getCharacterRadius();
      if (currChest && prevChest) {
        const dx = currChest.x - prevChest.x;
        const dy = currChest.y - prevChest.y;
        if (Math.hypot(dx, dy) > 2.5) {
          this.facingAngle = Math.atan2(dy, dx);
        }
      }
      for (let i = this.beans.length - 1; i >= 0; i -= 1) {
        const bean = this.beans[i];
        if (bean.eaten) {
          this.beans.splice(i, 1);
          continue;
        }
        const oldPos = { x: bean.x, y: bean.y };
        const newPos = { x: bean.x + bean.vx * dtSec, y: bean.y };
        if (currChest && prevChest) {
          const hitT = relativeSweptCircleCollisionTime(prevChest, currChest, charR, oldPos, newPos, bean.radius);
          if (hitT !== null) {
            bean.eaten = true;
            this.beansEaten += 1;
            this.combo += 1;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;
            this.chompTimer = 0.2;
            const isGem = bean.kind === "gem";
            const delta = isGem ? DODGE_CONFIG.gemScore : DODGE_CONFIG.beanScore;
            this.score += delta;
            const hitX = oldPos.x + (newPos.x - oldPos.x) * hitT;
            const hitY = oldPos.y;
            if (isGem) {
              this.gemsEaten += 1;
              this.ctx.audio.playSpecial();
              this.ctx.effects.spawnBurst(hitX, hitY, "#818cf8", 12);
              this.ctx.effects.spawnRing(hitX, hitY, "#c4b5fd", 18, 68);
              this.ctx.effects.spawnFloatingText(hitX, hitY - 10, `+${delta}`, "#c4b5fd", 30);
              this.ctx.onEvent({
                timestampSec: activeElapsedSec,
                type: "GEM_EATEN",
                scoreDelta: delta,
                combo: this.combo,
                label: "\u5B9D\u77F3"
              });
            } else {
              this.ctx.audio.playEat(this.combo);
              this.ctx.effects.spawnBurst(hitX, hitY, "#fde68a", 7);
              this.ctx.effects.spawnFloatingText(hitX, hitY - 8, `+${delta}`, "#ffffff", 24);
              this.ctx.onEvent({
                timestampSec: activeElapsedSec,
                type: "BEAN_EATEN",
                scoreDelta: delta,
                combo: this.combo
              });
            }
            this.beans.splice(i, 1);
            continue;
          }
        }
        bean.x = newPos.x;
        if (bean.x < -160 || bean.x > this.stageWidth + 160) {
          this.beans.splice(i, 1);
        }
      }
      for (let i = this.missiles.length - 1; i >= 0; i -= 1) {
        const m = this.missiles[i];
        if (m.phase === "warning") {
          m.warningElapsedSec += dtSec;
          if (m.warningElapsedSec >= DODGE_CONFIG.warningDurationSec) {
            m.phase = "flying";
          }
          continue;
        }
        const oldPos = { x: m.x, y: m.y };
        const newPos = { x: m.x + m.vx * dtSec, y: m.y };
        if (currChest && prevChest && !m.hitTriggered && this.invulnerableSec <= 0) {
          const hitT = relativeSweptCircleCollisionTime(prevChest, currChest, charR * 0.86, oldPos, newPos, m.radius * 0.86);
          if (hitT !== null) {
            m.hitTriggered = true;
            this.hitsTaken += 1;
            this.combo = 0;
            this.invulnerableSec = DODGE_CONFIG.invulnerableDurationSec;
            const prevScore = this.score;
            this.score = Math.max(0, this.score - DODGE_CONFIG.missileHitPenalty);
            const actualDelta = this.score - prevScore;
            this.ctx.audio.playHit();
            this.ctx.effects.spawnBurst(currChest.x, currChest.y, "#ef4444", 18);
            this.ctx.effects.spawnRing(currChest.x, currChest.y, "#ef4444", 24, 96);
            this.ctx.effects.spawnFloatingText(currChest.x, currChest.y - 26, `-${DODGE_CONFIG.missileHitPenalty}`, "#f87171", 36);
            this.ctx.onEvent({
              timestampSec: activeElapsedSec,
              type: "MISSILE_HIT",
              scoreDelta: actualDelta,
              combo: 0,
              label: "\u70AE\u5F39\u547D\u4E2D"
            });
          }
        }
        m.x = newPos.x;
        if (currChest && !m.hitTriggered && !m.dodgeRewarded) {
          const passed = m.vx < 0 && m.x < currChest.x - charR - m.radius - 28 || m.vx > 0 && m.x > currChest.x + charR + m.radius + 28;
          if (passed) {
            m.dodgeRewarded = true;
            this.dodgesSucceeded += 1;
            const bonus = DODGE_CONFIG.dodgeSuccessBonus;
            this.score += bonus;
            this.ctx.audio.playDodgeSuccess();
            this.ctx.effects.spawnFloatingText(currChest.x, currChest.y - 46, `+${bonus}`, "#fde047", 38);
            this.ctx.effects.showCallout(`\u95EA\u907F\u6210\u529F +${bonus}`, "#fde047", void 0, 0.72);
            this.ctx.onEvent({
              timestampSec: activeElapsedSec,
              type: "DODGE_SUCCESS",
              scoreDelta: bonus,
              combo: this.combo,
              label: "\u95EA\u907F\u70AE\u5F39"
            });
          }
        }
        if (m.x < -180 || m.x > this.stageWidth + 180) {
          this.missiles.splice(i, 1);
        }
      }
      this.prevChest = currChest;
    }
    render(ctx, activeElapsedSec, frame, drawCharacter = true) {
      for (const bean of this.beans) {
        if (bean.eaten) continue;
        if (bean.kind === "gem") {
          drawFacetedGem(ctx, bean.x, bean.y, bean.radius, activeElapsedSec);
        } else {
          drawGoldenBean(ctx, bean.x, bean.y, bean.radius);
        }
      }
      for (const m of this.missiles) {
        if (m.phase === "warning") {
          drawMissileWarning(
            ctx,
            m.side,
            m.y,
            frame.stageWidth,
            Math.min(1, m.warningElapsedSec / DODGE_CONFIG.warningDurationSec),
            activeElapsedSec
          );
        } else {
          drawMissile(ctx, m.x, m.y, m.radius, m.vx, activeElapsedSec);
        }
      }
      if (drawCharacter && frame.chest.valid) {
        const reducedMotion = this.ctx.effects.motionReduced;
        const blink = !reducedMotion && this.invulnerableSec > 0 && Math.floor(activeElapsedSec * 16) % 2 === 0;
        drawBeanCharacter(ctx, {
          x: frame.chest.x,
          y: frame.chest.y,
          radius: this.getCharacterRadius(),
          mode: this.id,
          facingAngleRad: this.facingAngle,
          chompRemainingSec: this.chompTimer,
          reducedMotion,
          dazed: this.invulnerableSec > 0,
          alpha: blink ? 0.45 : 1
        });
      }
    }
    getHudExtra() {
      return {
        hintBanner: this.invulnerableSec > 0 ? "\u65E0\u654C\u4FDD\u62A4\u4E2D" : void 0
      };
    }
    getSnapshot() {
      return {
        mode: this.id,
        score: this.score,
        combo: this.combo,
        metrics: {
          beansEaten: this.beansEaten,
          maxCombo: this.maxCombo,
          gemsEaten: this.gemsEaten,
          dodgesSucceeded: this.dodgesSucceeded,
          hitsTaken: this.hitsTaken
        }
      };
    }
    dispose() {
      this.beans = [];
      this.missiles = [];
      this.prevChest = null;
    }
  };

  // src/engine/rng.ts
  var SeededRng = class {
    constructor(seed = Date.now() >>> 0) {
      __publicField(this, "state");
      this.state = seed >>> 0;
    }
    next() {
      this.state = this.state + 1831565813 >>> 0;
      let t = Math.imul(this.state ^ this.state >>> 15, 1 | this.state);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    range(min, max) {
      return min + this.next() * (max - min);
    }
    int(minInclusive, maxInclusive) {
      return Math.floor(this.range(minInclusive, maxInclusive + 1));
    }
    pick(items) {
      return items[Math.floor(this.next() * items.length) % items.length];
    }
    shuffle(items) {
      const arr = [...items];
      for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(this.next() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }
  };

  // src/vision/calibration.ts
  function createDefaultBounds(stageWidth, stageHeight) {
    const minX = Math.max(HUD_SAFE_MARGIN.left, stageWidth * 0.14);
    const maxX = Math.min(stageWidth - HUD_SAFE_MARGIN.right, stageWidth * 0.86);
    const minY = Math.max(HUD_SAFE_MARGIN.top, stageHeight * 0.2);
    const maxY = Math.min(stageHeight - HUD_SAFE_MARGIN.bottom, stageHeight * 0.84);
    return {
      minX,
      maxX,
      minY,
      maxY,
      centerX: (minX + maxX) * 0.5,
      centerY: (minY + maxY) * 0.5,
      bodyScale: 1,
      standingChestY: stageHeight * 0.48
    };
  }

  // src/vision/mockTracker.ts
  function makePoint(x, y, w, h, valid = true) {
    return {
      x,
      y,
      normX: x / Math.max(1, w),
      normY: y / Math.max(1, h),
      confidence: valid ? 0.99 : 0,
      valid
    };
  }
  function buildMockTrackingFrame(params) {
    const w = params.stageWidth ?? 1280;
    const h = params.stageHeight ?? 720;
    const lh = params.leftHand ? makePoint(params.leftHand.x, params.leftHand.y, w, h, params.leftHand.valid ?? true) : makePoint(w * 0.45, h * 0.5, w, h, true);
    if (params.leftHand?.confidence !== void 0) lh.confidence = params.leftHand.confidence;
    const rh = params.rightHand ? makePoint(params.rightHand.x, params.rightHand.y, w, h, params.rightHand.valid ?? true) : makePoint(w * 0.55, h * 0.5, w, h, true);
    if (params.rightHand?.confidence !== void 0) rh.confidence = params.rightHand.confidence;
    const ch = params.chest ? makePoint(params.chest.x, params.chest.y, w, h, params.chest.valid ?? true) : makePoint(w * 0.5, h * 0.5, w, h, true);
    if (params.chest?.confidence !== void 0) ch.confidence = params.chest.confidence;
    const bothValid = lh.valid && rh.valid;
    const distNorm = bothValid ? Math.hypot((lh.x - rh.x) / w, (lh.y - rh.y) / h) : 1;
    const mid = bothValid ? makePoint((lh.x + rh.x) * 0.5, (lh.y + rh.y) * 0.5, w, h, true) : makePoint(0, 0, w, h, false);
    return {
      timestampMs: params.timestampMs,
      stageWidth: w,
      stageHeight: h,
      leftHand: lh,
      rightHand: rh,
      handsMidpoint: mid,
      handsDistanceNorm: distNorm,
      handsTogether: bothValid && distNorm <= 0.24,
      chest: ch,
      shoulderWidthNorm: 0.22,
      bodyVisible: ch.valid || lh.valid || rh.valid,
      source: "mock"
    };
  }

  // src/engine/particles.ts
  var EffectsManager = class {
    constructor() {
      __publicField(this, "particles", []);
      __publicField(this, "rings", []);
      __publicField(this, "texts", []);
      __publicField(this, "callout", null);
      __publicField(this, "reducedMotion", false);
      __publicField(this, "maxParticles", 140);
    }
    get motionReduced() {
      return this.reducedMotion;
    }
    setReducedMotion(enabled) {
      this.reducedMotion = enabled;
    }
    clear() {
      this.particles = [];
      this.rings = [];
      this.texts = [];
      this.callout = null;
    }
    spawnBurst(x, y, color, count = 10) {
      const actualCount = this.reducedMotion ? Math.min(3, count) : count;
      for (let i = 0; i < actualCount; i += 1) {
        if (this.particles.length >= this.maxParticles) {
          this.particles.shift();
        }
        const angle = Math.PI * 2 * i / actualCount + (Math.random() - 0.5) * 0.4;
        const speed = 90 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          radius: 3 + Math.random() * 4.5,
          color,
          life: 0,
          maxLife: 0.36 + Math.random() * 0.22
        });
      }
    }
    spawnRing(x, y, color = "#ffffff", startRadius = 20, endRadius = 72) {
      this.rings.push({
        x,
        y,
        startRadius,
        endRadius: this.reducedMotion ? startRadius + 24 : endRadius,
        color,
        lineWidth: 4,
        life: 0,
        maxLife: 0.34
      });
    }
    spawnFloatingText(x, y, text, color = "#ffffff", fontSize = 30) {
      this.texts.push({
        x,
        y,
        vy: this.reducedMotion ? -35 : -78,
        text,
        color,
        fontSize,
        life: 0,
        maxLife: 0.78
      });
    }
    showCallout(text, color, subtext, durationSec = 0.95) {
      this.callout = {
        text,
        subtext,
        color,
        life: 0,
        maxLife: durationSec
      };
    }
    update(dtSec) {
      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.life += dtSec;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
        p.vy += 320 * dtSec;
      }
      for (let i = this.rings.length - 1; i >= 0; i -= 1) {
        const r = this.rings[i];
        r.life += dtSec;
        if (r.life >= r.maxLife) {
          this.rings.splice(i, 1);
        }
      }
      for (let i = this.texts.length - 1; i >= 0; i -= 1) {
        const t = this.texts[i];
        t.life += dtSec;
        if (t.life >= t.maxLife) {
          this.texts.splice(i, 1);
          continue;
        }
        t.y += t.vy * dtSec;
        t.vy *= Math.pow(0.2, dtSec);
      }
      if (this.callout) {
        this.callout.life += dtSec;
        if (this.callout.life >= this.callout.maxLife) {
          this.callout = null;
        }
      }
    }
  };

  // src/engine/audio.ts
  var SoundEngine = class {
    constructor() {
      __publicField(this, "ctx", null);
      __publicField(this, "masterGain", null);
      __publicField(this, "streamDest", null);
      __publicField(this, "enabled", true);
      __publicField(this, "volume", 0.7);
      __publicField(this, "lastEatSoundMs", 0);
    }
    configure(enabled, volume) {
      this.enabled = enabled;
      this.volume = Math.max(0, Math.min(1, volume));
      if (this.masterGain) {
        this.masterGain.gain.value = this.enabled ? this.volume * 0.45 : 0;
      }
    }
    unlock() {
      if (typeof window === "undefined") return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.enabled ? this.volume * 0.45 : 0;
        this.masterGain.connect(this.ctx.destination);
        try {
          this.streamDest = this.ctx.createMediaStreamDestination();
          this.masterGain.connect(this.streamDest);
        } catch {
          this.streamDest = null;
        }
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
    }
    getRecordingAudioStream() {
      return this.streamDest ? this.streamDest.stream : null;
    }
    playTone(freqStart, freqEnd, durationSec, type, gainPeak = 0.35, delaySec = 0) {
      if (!this.enabled || !this.ctx || !this.masterGain) return;
      if (this.ctx.state === "suspended") return;
      const now = this.ctx.currentTime + delaySec;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
      }
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + durationSec);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    }
    playCountdown(isGo = false) {
      if (isGo) {
        this.playTone(587.33, 880, 0.24, "triangle", 0.45);
        this.playTone(880, 1174.66, 0.26, "sine", 0.35, 0.06);
      } else {
        this.playTone(440, 440, 0.12, "sine", 0.32);
      }
    }
    playTimerUrgentTick() {
      this.playTone(740, 680, 0.07, "square", 0.14);
    }
    playEat(combo = 1) {
      const nowMs = performance.now();
      if (nowMs - this.lastEatSoundMs < 42) return;
      this.lastEatSoundMs = nowMs;
      const semitoneOffset = Math.min(12, Math.max(0, combo - 1));
      const baseFreq = 460 * Math.pow(2, semitoneOffset / 12);
      this.playTone(baseFreq, baseFreq * 1.28, 0.09, "sine", 0.32);
    }
    playSpecial() {
      this.playTone(659.25, 987.77, 0.14, "triangle", 0.38);
      this.playTone(987.77, 1318.5, 0.18, "sine", 0.34, 0.07);
    }
    playBubble() {
      this.playTone(523.25, 1046.5, 0.18, "sine", 0.4);
      this.playTone(783.99, 1567.98, 0.22, "triangle", 0.3, 0.06);
    }
    playComboCallout(isPerfect) {
      if (isPerfect) {
        this.playTone(523.25, 523.25, 0.12, "triangle", 0.32, 0);
        this.playTone(659.25, 659.25, 0.12, "triangle", 0.32, 0.07);
        this.playTone(783.99, 1046.5, 0.24, "triangle", 0.38, 0.14);
      } else {
        this.playTone(587.33, 783.99, 0.16, "triangle", 0.34, 0);
        this.playTone(880, 1046.5, 0.18, "sine", 0.28, 0.07);
      }
    }
    playLevelUp() {
      this.playTone(440, 440, 0.1, "triangle", 0.34, 0);
      this.playTone(554.37, 554.37, 0.1, "triangle", 0.34, 0.08);
      this.playTone(659.25, 659.25, 0.12, "triangle", 0.34, 0.16);
      this.playTone(880, 1108.73, 0.28, "sine", 0.4, 0.24);
    }
    playWrongTouch() {
      this.playTone(210, 145, 0.14, "sawtooth", 0.22);
    }
    playWarning() {
      this.playTone(860, 720, 0.12, "square", 0.16, 0);
      this.playTone(860, 720, 0.12, "square", 0.16, 0.18);
    }
    playDodgeSuccess() {
      this.playTone(523.25, 783.99, 0.15, "sine", 0.35);
      this.playTone(783.99, 1046.5, 0.18, "triangle", 0.32, 0.08);
    }
    playHit() {
      this.playTone(180, 62, 0.26, "sawtooth", 0.42);
      this.playTone(120, 48, 0.22, "square", 0.26, 0.03);
    }
    playFinish() {
      this.playTone(523.25, 523.25, 0.14, "triangle", 0.36, 0);
      this.playTone(659.25, 659.25, 0.14, "triangle", 0.36, 0.11);
      this.playTone(783.99, 783.99, 0.14, "triangle", 0.36, 0.22);
      this.playTone(1046.5, 1046.5, 0.38, "sine", 0.42, 0.33);
    }
    dispose() {
      if (this.ctx) {
        this.ctx.close().catch(() => {
        });
        this.ctx = null;
        this.masterGain = null;
        this.streamDest = null;
      }
    }
  };

  // src/recording/highlightAnalyzer.ts
  function scoreEventWeight(ev) {
    let score = Math.max(0, ev.scoreDelta);
    switch (ev.type) {
      case "BEAN_EATEN":
      case "SPECIAL_EATEN":
      case "GEM_EATEN":
      case "BUBBLE_EATEN":
        score += HIGHLIGHT_CONFIG.weightSuccessAction;
        break;
      case "GROUP_CLEARED":
      case "LEVEL_UP":
        score += HIGHLIGHT_CONFIG.weightMajorMilestone;
        break;
      case "DODGE_SUCCESS":
        score += HIGHLIGHT_CONFIG.weightDodgeSuccess;
        break;
      case "MISSILE_HIT":
        score -= HIGHLIGHT_CONFIG.weightHitPenalty;
        break;
      default:
        break;
    }
    return score;
  }
  function analyzeHighlightSegment(events, totalDurationSec, windowSec = HIGHLIGHT_CONFIG.windowSec) {
    const positiveEvents = events.filter(
      (e) => e.type === "BEAN_EATEN" || e.type === "SPECIAL_EATEN" || e.type === "GEM_EATEN" || e.type === "BUBBLE_EATEN" || e.type === "GROUP_CLEARED" || e.type === "LEVEL_UP" || e.type === "DODGE_SUCCESS"
    );
    if (positiveEvents.length === 0 || totalDurationSec <= 0.5) {
      return null;
    }
    const effectiveWindow = Math.min(windowSec, Math.max(4, totalDurationSec));
    if (totalDurationSec <= effectiveWindow) {
      const sum = events.reduce((acc, ev) => acc + scoreEventWeight(ev), 0);
      if (sum <= 0) return null;
      return {
        startSec: 0,
        endSec: Number(totalDurationSec.toFixed(1)),
        peakScore: sum,
        label: "\u5168\u7A0B\u9AD8\u5149\u65F6\u523B"
      };
    }
    let bestStart = 0;
    let bestEnd = effectiveWindow;
    let bestScore = -Infinity;
    let bestPositiveCount = 0;
    const step = HIGHLIGHT_CONFIG.stepSec;
    for (let start = 0; start <= totalDurationSec - effectiveWindow + 1e-6; start += step) {
      const end = Math.min(totalDurationSec, start + effectiveWindow);
      let winScore = 0;
      let posCount = 0;
      for (const ev of events) {
        if (ev.timestampSec >= start && ev.timestampSec <= end) {
          winScore += scoreEventWeight(ev);
          if (ev.scoreDelta > 0 || ev.type === "LEVEL_UP" || ev.type === "GROUP_CLEARED") {
            posCount += 1;
          }
        }
      }
      if (posCount > 0 && winScore > bestScore) {
        bestScore = winScore;
        bestStart = start;
        bestEnd = end;
        bestPositiveCount = posCount;
      }
    }
    if (bestPositiveCount === 0 || bestScore <= 0) {
      return null;
    }
    return {
      startSec: Number(bestStart.toFixed(1)),
      endSec: Number(bestEnd.toFixed(1)),
      peakScore: bestScore,
      label: `\u9AD8\u80FD\u7247\u6BB5 ${formatMmSs(bestStart)} - ${formatMmSs(bestEnd)}`
    };
  }
  function formatMmSs(sec) {
    const clamped = Math.max(0, Math.floor(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }
  return __toCommonJS(stdin_exports);
})();
