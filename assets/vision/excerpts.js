const deckExcerpts = {
  "2": [
    {
      "name": "一帧人体关键点",
      "file": "src/vision/poseTracker.ts",
      "start": 200,
      "code": "  detectLandmarks(video: HTMLVideoElement, timestampMs: number): NormalizedLandmark[] | null {\n    if (!this.landmarker || video.readyState < 2) return null;\n    if (video.currentTime === this.lastVideoTime) return null;\n    this.lastVideoTime = video.currentTime;\n\n    const monoTs = Math.max(timestampMs, this.lastTimestampMs + 1);\n    this.lastTimestampMs = monoTs;\n\n    const result = this.landmarker.detectForVideo(video, monoTs);\n    return result.landmarks[0] ?? [];",
      "explanation": "注意 currentTime。摄像头有了新画面，代码才调用 detectForVideo，接着取出这个人的那一组点。"
    },
    {
      "name": "镜像与坐标",
      "file": "src/vision/coordMapper.ts",
      "start": 42,
      "code": "export function mapNormalizedVideoToCanvas(\n  nx: number,\n  ny: number,\n  rect: VideoCoverRect\n): { x: number; y: number; normX: number; normY: number } {\n  const mappedNx = rect.mirrored ? 1 - nx : nx;\n  const x = rect.drawX + mappedNx * rect.drawW;\n  const y = rect.drawY + ny * rect.drawH;\n  return {\n    x,\n    y,\n    normX: x / rect.canvasW,",
      "explanation": "镜像时把横向比例 x 换成 1 − x。之后再按画面的显示尺寸和偏移，把点放回赛场。"
    }
  ],
  "3": [
    {
      "name": "手腕和指尖",
      "file": "src/vision/poseTracker.ts",
      "start": 245,
      "code": "    const rawLeft = mode === 'swing'\n      ? stableSwingPalm(landmarks[LM.LEFT_WRIST],landmarks[LM.LEFT_INDEX],landmarks[LM.LEFT_PINKY])\n      : this.extractPalm(landmarks, LM.LEFT_WRIST, LM.LEFT_INDEX, LM.LEFT_PINKY);\n    const rawRight = mode === 'swing'\n      ? stableSwingPalm(landmarks[LM.RIGHT_WRIST],landmarks[LM.RIGHT_INDEX],landmarks[LM.RIGHT_PINKY])\n      : this.extractPalm(landmarks, LM.RIGHT_WRIST, LM.RIGHT_INDEX, LM.RIGHT_PINKY);",
      "explanation": "左手和右手各算一次。送进函数的三个位置分别属于这只手的手腕、食指和小指。"
    },
    {
      "name": "估计掌心",
      "file": "src/vision/swingStability.ts",
      "start": 14,
      "code": "export function stableSwingPalm(wrist?: PalmLandmark, index?: PalmLandmark, pinky?: PalmLandmark): PalmSample {\n  const c = confidence(wrist);\n  if (!wrist || c < .5 || wrist.x < -.025 || wrist.x > 1.025 || wrist.y < -.025 || wrist.y > 1.025)\n    return { nx:0, ny:0, confidence:c, valid:false };\n  let dx = 0, dy = 0;\n  for (const finger of [index, pinky]) {\n    if (!finger) continue;\n    const w = .28 * Math.max(0, Math.min(1, (confidence(finger) - .25) / .45));\n    if (!w) continue;\n    const fx = finger.x - wrist.x, fy = finger.y - wrist.y;\n    const limit = Math.min(1, .065 / Math.max(.065, Math.hypot(fx,fy)));\n    dx += w * fx * limit; dy += w * fy * limit;\n  }\n  return { nx:wrist.x+dx, ny:wrist.y+dy, confidence:c, valid:true };\n}",
      "explanation": "先检查手腕能不能用，再分别检查两个指尖。指尖越可信，它拉动掌心的距离就越大。"
    },
    {
      "name": "双掌的中点",
      "file": "src/vision/swingStability.ts",
      "start": 47,
      "code": "    if (!left.valid || !right.valid || ![left.x,left.y,right.x,right.y,w,h,timestampMs].every(Number.isFinite) || w<=0 || h<=0) {\n      this.miss(); return;\n    }\n    const scale = Math.min(w,h);\n    const raw:Sample = { x:(left.x+right.x)/2/scale, y:(left.y+right.y)/2/scale, t:timestampMs };",
      "explanation": "两只手都有效才继续。看 raw 里的加法和除以 2，黄豆的位置正是从两掌之间算出来的。"
    },
    {
      "name": "左右拳分别取点",
      "file": "src/vision/poseTracker.ts",
      "start": 259,
      "code": "      leftHand = this.sequenceLeft.update(landmarks[LM.LEFT_WRIST],landmarks[LM.LEFT_INDEX],landmarks[LM.LEFT_PINKY],\n        landmarks[LM.LEFT_THUMB],coverRect,monoTs,shoulderSpan) ?? invalidPoint();\n      rightHand = this.sequenceRight.update(landmarks[LM.RIGHT_WRIST],landmarks[LM.RIGHT_INDEX],landmarks[LM.RIGHT_PINKY],\n        landmarks[LM.RIGHT_THUMB],coverRect,monoTs,shoulderSpan) ?? invalidPoint();",
      "explanation": "左手和右手各有一个追踪器。两边都读取各自的手腕、食指、小指和拇指。"
    },
    {
      "name": "180 毫秒后发生什么",
      "file": "src/vision/sequenceFistTracker.ts",
      "start": 84,
      "code": "    } else if (!this.offset || timestampMs < this.offset.t || timestampMs-this.offset.t > FIST_OFFSET_HOLD_MS) {\n      // The wrist alone does not establish where the fist is pointing.\n      // Never invent a long-lived hand center or switch to a wrist hitbox.\n      this.miss(); return;\n    }\n    const offset = this.offset;\n    if (!offset) return;\n    const raw = {x:wx+offset.x,y:wy+offset.y,t:timestampMs};",
      "explanation": "指尖信息不足时，程序检查距上次可信偏移过了多久。超过 180 毫秒就停用这只手；有效期内仍把记下的偏移加在当前手腕上。"
    }
  ],
  "4": [
    {
      "name": "慢时稳，快时跟",
      "file": "src/vision/oneEuroFilter.ts",
      "start": 68,
      "code": "\n    const dValue = this.xFilter.isInitialized() ? (value - this.xFilter.lastRaw()) / dtSec : 0;\n    const edValue = this.dxFilter.filter(dValue, this.alpha(this.dCutoff, dtSec));\n    const cutoff = this.minCutoff + this.beta * Math.abs(edValue);\n    return this.xFilter.filter(value, this.alpha(cutoff, dtSec));",
      "explanation": "比较相邻采样估出速度，速度越高，新的位置在这次更新中占比越大。"
    },
    {
      "name": "跳点与恢复",
      "file": "src/vision/swingStability.ts",
      "start": 53,
      "code": "      const dt = (b.t-a.t)/1000;\n      return dt > 0 && dt <= .25 && Math.hypot(a.x-b.x,a.y-b.y) <= .065 + Math.min(dt,.12)*2.8;\n    };\n    if (!this.recovering && this.last && !plausible(this.last,raw)) {\n      this.recovering = true; this.candidate = raw; this.together = false; return;\n    }\n    if (this.recovering) {\n      // A single implausible jump is never used for collision. Two fresh\n      // consistent samples re-anchor; the game resets the swept path.\n      if (!this.candidate || !plausible(this.candidate,raw)) { this.candidate=raw; return; }\n      this.filter.reset(); this.recovering=false; this.candidate=undefined;\n    }\n    this.last=raw;\n    const filtered=this.filter.filter(raw.x,raw.y,timestampMs);",
      "explanation": "用时间间隔和移动距离检查新位置。断开后，只有连续两次采样一致才重置滤波器，重新开始跟随。"
    },
    {
      "name": "一次挥动怎样扫过豆子",
      "file": "src/modes/swing/swingMode.ts",
      "start": 238,
      "code": "    // Swept segment-circle collision against all uneaten beans\n    const charR = this.getCharacterRadius();\n    const hits: Array<{ bean: SwingBeanEntity; t: number }> = [];\n\n    for (const bean of this.beans) {\n      if (bean.eaten) continue;\n      const t = segmentCircleCollisionTime(prev.x, prev.y, curr.x, curr.y, bean.x, bean.y, charR + bean.radius);\n      if (t !== null) {",
      "explanation": "拿上一帧和当前帧的位置连成线段，沿途碰到的豆子也会被检查。异常段已在进入这里之前断开。"
    }
  ],
  "5": [
    {
      "name": "肩中点到髋中点",
      "file": "src/vision/poseTracker.ts",
      "start": 175,
      "code": "    const rhConf = landmarkConfidence(rh);\n    const ratio = TRACKING_CONFIG.chestShoulderToHipRatio;\n\n    if (lh && rh && lhConf >= 0.35 && rhConf >= 0.35) {\n      const hipMidX = (lh.x + rh.x) * 0.5;\n      const hipMidY = (lh.y + rh.y) * 0.5;\n      return {\n        nx: shoulderMidX + (hipMidX - shoulderMidX) * ratio,\n        ny: shoulderMidY + (hipMidY - shoulderMidY) * ratio,\n        confidence: (lsConf + rsConf + lhConf + rhConf) / 4,\n        valid: true,\n        shoulderWidthNorm",
      "explanation": "从肩中点出发，把“从肩到髋”的横向差和纵向差都乘上 0.30，再加回起点。"
    },
    {
      "name": "髋部离开画面",
      "file": "src/vision/poseTracker.ts",
      "start": 189,
      "code": "\n    // Fallback when hips are temporarily cropped: offset downward proportionally to shoulder width\n    return {\n      nx: shoulderMidX,\n      ny: shoulderMidY + shoulderWidthNorm * 0.36,\n      confidence: (lsConf + rsConf) * 0.5,\n      valid: true,\n      shoulderWidthNorm\n    };",
      "explanation": "髋点丢了还能用双肩。横向就取肩中点，纵向按同一归一化坐标系下的肩宽向下挪一段。"
    }
  ],
  "6": [
    {
      "name": "头部转动与镜像",
      "file": "src/mirror/motion.ts",
      "start": 72,
      "code": "export function facePose(matrix: number[] | undefined, shapes: Category[] = [], mirrored = true, neutral?: HeadAngles): RigPose {\n  const pose: RigPose = {};\n  const direction = mirrored ? -1 : 1;\n  const head = headAngles(matrix);\n  if (head) {\n    pose.ParamAngleX = clamp(direction * (head.yaw - (neutral?.yaw ?? 0)), 30);\n    pose.ParamAngleY = clamp(head.pitch - (neutral?.pitch ?? 0), 30);\n    pose.ParamAngleZ = clamp(-direction * (head.roll - (neutral?.roll ?? 0)), 30);\n  }\n  for (const { categoryName, score } of shapes) {",
      "explanation": "以玩家校准时的正脸为基准。转头偏离了多少，角色就按这个差值转动，超过它能转的范围时取边界值。"
    },
    {
      "name": "眼皮和张嘴",
      "file": "src/mirror/motion.ts",
      "start": 81,
      "code": "  for (const { categoryName, score } of shapes) {\n    if (categoryName === 'eyeBlinkLeft') pose[mirrored ? 'ParamEyeROpen' : 'ParamEyeLOpen'] = 1 - clamp(score * 1.35);\n    if (categoryName === 'eyeBlinkRight') pose[mirrored ? 'ParamEyeLOpen' : 'ParamEyeROpen'] = 1 - clamp(score * 1.35);\n    if (categoryName === 'jawOpen') pose.ParamA = clamp(score * 1.6);\n  }\n  return pose;",
      "explanation": "眼睛读到的是闭合程度，模型要的是张开程度，所以这里有一个 1 减去闭合量的运算。"
    },
    {
      "name": "参数驱动原立绘",
      "file": "src/mirror/avatar.ts",
      "start": 170,
      "code": "  const apply = () => {\n    if (!model) return;\n    const core = model.internalModel.coreModel;\n    if (mode !== 'native' && mode !== 'original') {\n      for (const key of Object.keys(current)) {\n        if (!key.startsWith('mesh') && !key.startsWith('PartArm')) core.setParameterValueById(key, current[key]);\n      }\n    }\n    // Voice remains the final mouth layer, even during follow or celebration.\n    if (mouth !== undefined) {\n      for (const vowel of ['ParamI', 'ParamU', 'ParamE', 'ParamO']) core.setParameterValueById(vowel, 0);\n      core.setParameterValueById('ParamA', mouth);\n    }",
      "explanation": "这里将数值写进模型。轮到小贝说话时，最后写入嘴部参数的是语音播放器给出的开度。"
    }
  ],
  "7": [
    {
      "name": "选择最近的豆",
      "file": "src/engine/computerRival.ts",
      "start": 58,
      "code": "    const game = this.engine;\n    if (game instanceof SwingMode) return nearest(game.getActiveBeans().filter(b => !b.eaten), this.position);\n    if (game instanceof SequenceMode) {\n      return game.getBubbles().find(b => b.active && !b.eaten)\n        ?? game.getBeans().find(b => !b.eaten && b.num === game.getExpectedNumber());\n    }\n    const lane = this.bounds.centerX;",
      "explanation": "挥球分支先排除已经吃掉的豆，再找离对手当前位置最近的一颗。"
    },
    {
      "name": "角色向目标移动",
      "file": "src/sports/SportsActor.ts",
      "start": 325,
      "code": "    const x = (cue.x * 2 - 1) * this.camera.right;\n    const y = MathUtils.lerp(this.camera.top, this.camera.bottom, cue.y);\n    const distance = Math.abs(x - this.gait.center);\n    let motion: Motion;\n    if (mode === 'dodge') motion = this.chestRest - y > .22 ? 'crouch' : distance > .08 ? 'dodge' : 'idle';\n    else if (distance > .43) motion = 'step';\n    else motion = mode === 'swing' ? 'swing' : y >= this.chestRest - .04 ? 'high' : 'low';\n    this.update(cue.dt, motion, x, cue, mode);\n    return this.anchors();",
      "explanation": "看距离的分支。目标还远时先迈步，靠近了再选择相应动作，最后读出模型上的控制点。"
    },
    {
      "name": "把模型投影成控制点",
      "file": "src/sports/SportsActor.ts",
      "start": 335,
      "code": "  anchors(): CourtAnchors {\n    const project = (v: Vector3) => { v.project(this.camera); return { x: (1 + v.x) / 2, y: (1 - v.y) / 2 }; };\n    return { left: project(this.palm('left', true, this.tmp)), right: project(this.palm('right', true, this.tmp)),\n      chest: project(this.raw('chest').getWorldPosition(this.tmp)) };",
      "explanation": "project 用虚拟相机把空间中的点映到画面。这样双掌、胸口都能用赛场上的位置表示。"
    },
    {
      "name": "对手独立判分",
      "file": "src/engine/computerRival.ts",
      "start": 101,
      "code": "    const control = (key: keyof CourtAnchors, active = true) => anchors\n      ? { x: anchors[key].x * width, y: anchors[key].y * height, valid: true }\n      : { ...this.position, valid: !moveAvatar && active };\n    const frame = buildMockTrackingFrame({ timestampMs: elapsed * 1000, stageWidth: width, stageHeight: height,\n      chest: control('chest'), rightHand: control('right', !singleHand || !useLeft),\n      leftHand: control('left', !singleHand || useLeft) });\n    this.engine.update(dt, elapsed, frame);\n    this.effects.update(dt);\n    this.frame = frame;\n  }\n",
      "explanation": "拿到模型投影点后，代码组装出这一帧的手和胸口，再更新电脑对手自己的那局游戏。"
    }
  ],
  "8": [
    {
      "name": "语音转文字",
      "file": "src/mirror/CompanionChat.tsx",
      "start": 328,
      "code": "      setVoiceState('transcribing');\n      const timer = window.setTimeout(() => task.abort.abort(), 32000);\n      try {\n        const response = await fetch('/api/companion/asr', {\n          method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: audio, signal: task.abort.signal\n        });\n        const value = await response.json().catch(() => null);\n        if (!response.ok) {",
      "explanation": "玩家结束单次录音后，这里送出一段 WAV 音频，等识别服务返回文字。"
    },
    {
      "name": "带上对局信息",
      "file": "src/mirror/CompanionChat.tsx",
      "start": 263,
      "code": "    let received = false, textDone = false;\n    try {\n      const response = await fetch('/api/companion/chat/stream', {\n        method: 'POST', headers: { 'Content-Type': 'application/json' },\n        body: JSON.stringify({ messages: history, round, voice: Boolean(audio) }), signal: request.signal\n      });\n      await readFrames(response, request.signal, frame => {",
      "explanation": "请求体里能找到对话记录和 round。回复模块因此知道玩家问的是哪一局。"
    },
    {
      "name": "同一句时长问题",
      "file": "src/mirror/companionDialogue.ts",
      "start": 190,
      "code": "      return round ? (match ? '看看记分板，' : '刚才那局，') + describeScore(round) : lines.noScore;\n    }\n    if (/多久|几秒|时间/.test(message)) return match ? `这局选了 ${match.duration} 秒，计时器上还剩 ${match.remaining} 秒。` : lines.duration;\n    if (/笑|逗|幽默/.test(message) || another && this.lastTopic === 'joke') {",
      "explanation": "找到当前对局就读计时器。还在大厅时，可以用已经写好的开局时长回答。"
    },
    {
      "name": "声音响度驱动嘴型",
      "file": "src/mirror/companionPcm.ts",
      "start": 31,
      "code": "  mouth() {\n    if (!this.started || this.ended || !this.analyser) return;\n    const data = new Uint8Array(this.analyser.fftSize);\n    this.analyser.getByteTimeDomainData(data);\n    return Math.min(1, 4.4 * Math.sqrt(data.reduce((sum, value) => sum + ((value - 128) / 128) ** 2, 0) / data.length));\n  }",
      "explanation": "这一小段采样起伏越大，算出的张口值就越大。最后把上限设为 1，嘴型不会超过最大开度。"
    }
  ],
  "9": [
    {
      "name": "运动消耗估计",
      "file": "src/rewards/grading.ts",
      "start": 37,
      "code": "export function estimateCaloriesKcal(\n  mode: GameModeId,\n  activeDurationSec: number,\n  weightKg: number | null\n): number | null {\n  if (weightKg === null || !Number.isFinite(weightKg) || weightKg < 20 || weightKg > 250) {\n    return null;\n  }\n  const met = MODE_METADATA[mode].metValue;\n  const hours = Math.max(0, activeDurationSec) / 3600;\n  return Math.max(0, Math.round(met * weightKg * hours));\n}\n",
      "explanation": "先把秒换成小时，再乘玩法强度和体重。显示前取整，所以结果是估计的整数千卡。"
    },
    {
      "name": "项目里的三种食物",
      "file": "src/components/FoodEnergy.tsx",
      "start": 7,
      "code": "const foods = [\n  { id: 'ice-cream', name: '香草冰淇淋', unit: '小勺', grams: 5, kcalPer100g: 207 },\n  { id: 'strawberry', name: '草莓', unit: '颗', grams: 12, kcalPer100g: 32 },\n  { id: 'banana', name: '香蕉', unit: '片', grams: 10, kcalPer100g: 89 },\n] as const;",
      "explanation": "看草莓这一行。每颗按 12 克，每 100 克按 32 千卡，一颗就是 3.84 千卡。"
    },
    {
      "name": "同等热量的份数",
      "file": "src/components/FoodEnergy.tsx",
      "start": 21,
      "code": "  const portions = foods.map(food => kcal * 100 / (food.grams * food.kcalPer100g));",
      "explanation": "用本局消耗除以一份食物的热量。同一局的千卡放进三行计算，就有了三种份量。"
    }
  ]
};
