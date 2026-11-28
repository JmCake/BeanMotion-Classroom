const deckExcerpts = {
  "2": [
    {
      "name": "一帧人体关键点",
      "file": "src/vision/poseTracker.ts",
      "start": 200,
      "code": "  detectLandmarks(video: HTMLVideoElement, timestampMs: number): NormalizedLandmark[] | null {\n    if (!this.landmarker || video.readyState < 2) return null;\n    if (video.currentTime === this.lastVideoTime) return null;\n    this.lastVideoTime = video.currentTime;\n\n    const monoTs = Math.max(timestampMs, this.lastTimestampMs + 1);\n    this.lastTimestampMs = monoTs;\n\n    const result = this.landmarker.detectForVideo(video, monoTs);\n    return result.landmarks[0] ?? [];",
      "explanation": "跳过已读到的视频帧。对新帧推理，取第一组人体关键点。"
    },
    {
      "name": "镜像与坐标",
      "file": "src/vision/coordMapper.ts",
      "start": 42,
      "code": "export function mapNormalizedVideoToCanvas(\n  nx: number,\n  ny: number,\n  rect: VideoCoverRect\n): { x: number; y: number; normX: number; normY: number } {\n  const mappedNx = rect.mirrored ? 1 - nx : nx;\n  const x = rect.drawX + mappedNx * rect.drawW;\n  const y = rect.drawY + ny * rect.drawH;\n  return {\n    x,\n    y,\n    normX: x / rect.canvasW,",
      "explanation": "将同一套缩放、平移和镜像用于关键点，标记才能跟上画面。"
    }
  ],
  "3": [
    {
      "name": "手腕和指尖",
      "file": "src/vision/poseTracker.ts",
      "start": 237,
      "code": "    const rawLeft = mode === 'swing'\n      ? stableSwingPalm(landmarks[LM.LEFT_WRIST],landmarks[LM.LEFT_INDEX],landmarks[LM.LEFT_PINKY])\n      : this.extractPalm(landmarks, LM.LEFT_WRIST, LM.LEFT_INDEX, LM.LEFT_PINKY);\n    const rawRight = mode === 'swing'\n      ? stableSwingPalm(landmarks[LM.RIGHT_WRIST],landmarks[LM.RIGHT_INDEX],landmarks[LM.RIGHT_PINKY])\n      : this.extractPalm(landmarks, LM.RIGHT_WRIST, LM.RIGHT_INDEX, LM.RIGHT_PINKY);",
      "explanation": "挥球模式把左右手各自的手腕、食指和小指送进掌心估计函数。"
    },
    {
      "name": "估计掌心",
      "file": "src/vision/swingStability.ts",
      "start": 14,
      "code": "export function stableSwingPalm(wrist?: PalmLandmark, index?: PalmLandmark, pinky?: PalmLandmark): PalmSample {\n  const c = confidence(wrist);\n  if (!wrist || c < .5 || wrist.x < -.025 || wrist.x > 1.025 || wrist.y < -.025 || wrist.y > 1.025)\n    return { nx:0, ny:0, confidence:c, valid:false };\n  let dx = 0, dy = 0;\n  for (const finger of [index, pinky]) {\n    if (!finger) continue;\n    const w = .28 * Math.max(0, Math.min(1, (confidence(finger) - .25) / .45));\n    if (!w) continue;\n    const fx = finger.x - wrist.x, fy = finger.y - wrist.y;\n    const limit = Math.min(1, .065 / Math.max(.065, Math.hypot(fx,fy)));\n    dx += w * fx * limit; dy += w * fy * limit;\n  }\n  return { nx:wrist.x+dx, ny:wrist.y+dy, confidence:c, valid:true };\n}",
      "explanation": "以手腕为参照，指尖可信程度决定修正量。手腕本身失效时返回无效位置。"
    },
    {
      "name": "双掌的中点",
      "file": "src/vision/swingStability.ts",
      "start": 47,
      "code": "    if (!left.valid || !right.valid || ![left.x,left.y,right.x,right.y,w,h,timestampMs].every(Number.isFinite) || w<=0 || h<=0) {\n      this.miss(); return;\n    }\n    const scale = Math.min(w,h);\n    const raw:Sample = { x:(left.x+right.x)/2/scale, y:(left.y+right.y)/2/scale, t:timestampMs };",
      "explanation": "原始控制点分别取两掌横、纵坐标的平均值，再按舞台短边归一化。"
    }
  ],
  "4": [
    {
      "name": "肩中点到髋中点",
      "file": "src/vision/poseTracker.ts",
      "start": 175,
      "code": "    const rhConf = landmarkConfidence(rh);\n    const ratio = TRACKING_CONFIG.chestShoulderToHipRatio;\n\n    if (lh && rh && lhConf >= 0.35 && rhConf >= 0.35) {\n      const hipMidX = (lh.x + rh.x) * 0.5;\n      const hipMidY = (lh.y + rh.y) * 0.5;\n      return {\n        nx: shoulderMidX + (hipMidX - shoulderMidX) * ratio,\n        ny: shoulderMidY + (hipMidY - shoulderMidY) * ratio,\n        confidence: (lsConf + rsConf + lhConf + rhConf) / 4,\n        valid: true,\n        shoulderWidthNorm",
      "explanation": "双肩和双髋可靠时，在两个中点之间按比例插值。"
    },
    {
      "name": "髋部离开画面",
      "file": "src/vision/poseTracker.ts",
      "start": 189,
      "code": "\n    // Fallback when hips are temporarily cropped: offset downward proportionally to shoulder width\n    return {\n      nx: shoulderMidX,\n      ny: shoulderMidY + shoulderWidthNorm * 0.36,\n      confidence: (lsConf + rsConf) * 0.5,\n      valid: true,\n      shoulderWidthNorm\n    };",
      "explanation": "髋部暂时不可用时，项目使用肩宽估算胸口相对双肩的偏移。"
    }
  ],
  "5": [
    {
      "name": "头部转动与镜像",
      "file": "src/mirror/motion.ts",
      "start": 72,
      "code": "export function facePose(matrix: number[] | undefined, shapes: Category[] = [], mirrored = true, neutral?: HeadAngles): RigPose {\n  const pose: RigPose = {};\n  const direction = mirrored ? -1 : 1;\n  const head = headAngles(matrix);\n  if (head) {\n    pose.ParamAngleX = clamp(direction * (head.yaw - (neutral?.yaw ?? 0)), 30);\n    pose.ParamAngleY = clamp(head.pitch - (neutral?.pitch ?? 0), 30);\n    pose.ParamAngleZ = clamp(-direction * (head.roll - (neutral?.roll ?? 0)), 30);\n  }\n  for (const { categoryName, score } of shapes) {",
      "explanation": "变换矩阵给出头部方向，减去正面基准并限制角色的转角。"
    },
    {
      "name": "眼皮和张嘴",
      "file": "src/mirror/motion.ts",
      "start": 81,
      "code": "  for (const { categoryName, score } of shapes) {\n    if (categoryName === 'eyeBlinkLeft') pose[mirrored ? 'ParamEyeROpen' : 'ParamEyeLOpen'] = 1 - clamp(score * 1.35);\n    if (categoryName === 'eyeBlinkRight') pose[mirrored ? 'ParamEyeLOpen' : 'ParamEyeROpen'] = 1 - clamp(score * 1.35);\n    if (categoryName === 'jawOpen') pose.ParamA = clamp(score * 1.6);\n  }\n  return pose;",
      "explanation": "左右眼和下巴分别映射到角色眼皮和嘴部。"
    },
    {
      "name": "参数驱动原立绘",
      "file": "src/mirror/avatar.ts",
      "start": 170,
      "code": "  const apply = () => {\n    if (!model) return;\n    const core = model.internalModel.coreModel;\n    if (mode !== 'native' && mode !== 'original') {\n      for (const key of Object.keys(current)) {\n        if (!key.startsWith('mesh') && !key.startsWith('PartArm')) core.setParameterValueById(key, current[key]);\n      }\n    }\n    // Voice remains the final mouth layer, even during follow or celebration.\n    if (mouth !== undefined) {\n      for (const vowel of ['ParamI', 'ParamU', 'ParamE', 'ParamO']) core.setParameterValueById(vowel, 0);\n      core.setParameterValueById('ParamA', mouth);\n    }",
      "explanation": "把参数写入角色的 Cubism 模型；语音播放也可驱动嘴部。"
    }
  ],
  "6": [
    {
      "name": "选择最近的豆",
      "file": "src/engine/computerRival.ts",
      "start": 58,
      "code": "    const game = this.engine;\n    if (game instanceof SwingMode) return nearest(game.getActiveBeans().filter(b => !b.eaten), this.position);\n    if (game instanceof SequenceMode) {\n      return game.getBubbles().find(b => b.active && !b.eaten)\n        ?? game.getBeans().find(b => !b.eaten && b.num === game.getExpectedNumber());\n    }\n    const lane = this.bounds.centerX;",
      "explanation": "挥球时从未吃豆中选离电脑对手最近的目标。"
    },
    {
      "name": "角色向目标移动",
      "file": "src/sports/SportsActor.ts",
      "start": 325,
      "code": "    const x = (cue.x * 2 - 1) * this.camera.right;\n    const y = MathUtils.lerp(this.camera.top, this.camera.bottom, cue.y);\n    const distance = Math.abs(x - this.gait.center);\n    let motion: Motion;\n    if (mode === 'dodge') motion = this.chestRest - y > .22 ? 'crouch' : distance > .08 ? 'dodge' : 'idle';\n    else if (distance > .43) motion = 'step';\n    else motion = mode === 'swing' ? 'swing' : y >= this.chestRest - .04 ? 'high' : 'low';\n    this.update(cue.dt, motion, x, cue, mode);\n    return this.anchors();",
      "explanation": "对手根据目标位置在移动、挥球和躲闪动作之间选择。"
    },
    {
      "name": "把模型投影成控制点",
      "file": "src/sports/SportsActor.ts",
      "start": 335,
      "code": "  anchors(): CourtAnchors {\n    const project = (v: Vector3) => { v.project(this.camera); return { x: (1 + v.x) / 2, y: (1 - v.y) / 2 }; };\n    return { left: project(this.palm('left', true, this.tmp)), right: project(this.palm('right', true, this.tmp)),\n      chest: project(this.raw('chest').getWorldPosition(this.tmp)) };",
      "explanation": "虚拟相机把模型上的双掌和胸口投影到归一化赛场坐标。"
    },
    {
      "name": "对手独立判分",
      "file": "src/engine/computerRival.ts",
      "start": 101,
      "code": "    const control = (key: keyof CourtAnchors, active = true) => anchors\n      ? { x: anchors[key].x * width, y: anchors[key].y * height, valid: true }\n      : { ...this.position, valid: !moveAvatar && active };\n    const frame = buildMockTrackingFrame({ timestampMs: elapsed * 1000, stageWidth: width, stageHeight: height,\n      chest: control('chest'), rightHand: control('right', !singleHand || !useLeft),\n      leftHand: control('left', !singleHand || useLeft) });\n    this.engine.update(dt, elapsed, frame);\n    this.effects.update(dt);\n    this.frame = frame;\n  }\n",
      "explanation": "将动作生成的控制点交给对手自己的玩法引擎。"
    }
  ],
  "7": [
    {
      "name": "语音转文字",
      "file": "src/mirror/CompanionChat.tsx",
      "start": 328,
      "code": "      setVoiceState('transcribing');\n      const timer = window.setTimeout(() => task.abort.abort(), 32000);\n      try {\n        const response = await fetch('/api/companion/asr', {\n          method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: audio, signal: task.abort.signal\n        });\n        const value = await response.json().catch(() => null);\n        if (!response.ok) {",
      "explanation": "单次语音输入将声音样本发送到识别接口。"
    },
    {
      "name": "带上对局信息",
      "file": "src/mirror/CompanionChat.tsx",
      "start": 263,
      "code": "    let received = false, textDone = false;\n    try {\n      const response = await fetch('/api/companion/chat/stream', {\n        method: 'POST', headers: { 'Content-Type': 'application/json' },\n        body: JSON.stringify({ messages: history, round, voice: Boolean(audio) }), signal: request.signal\n      });\n      await readFrames(response, request.signal, frame => {",
      "explanation": "在线回复的请求包含对话与对局上下文。"
    },
    {
      "name": "同一句时长问题",
      "file": "src/mirror/companionDialogue.ts",
      "start": 190,
      "code": "      return round ? (match ? '看看记分板，' : '刚才那局，') + describeScore(round) : lines.noScore;\n    }\n    if (/多久|几秒|时间/.test(message)) return match ? `这局选了 ${match.duration} 秒，计时器上还剩 ${match.remaining} 秒。` : lines.duration;\n    if (/笑|逗|幽默/.test(message) || another && this.lastTopic === 'joke') {",
      "explanation": "本地回复规则根据是否有对局输出不同的时长回答。"
    },
    {
      "name": "声音响度驱动嘴型",
      "file": "src/mirror/companionPcm.ts",
      "start": 31,
      "code": "  mouth() {\n    if (!this.started || this.ended || !this.analyser) return;\n    const data = new Uint8Array(this.analyser.fftSize);\n    this.analyser.getByteTimeDomainData(data);\n    return Math.min(1, 4.4 * Math.sqrt(data.reduce((sum, value) => sum + ((value - 128) / 128) ** 2, 0) / data.length));\n  }",
      "explanation": "取一个音频窗口的均方根，放大并限幅，得到嘴巴开度。"
    }
  ],
  "8": [
    {
      "name": "运动消耗估计",
      "file": "src/rewards/grading.ts",
      "start": 37,
      "code": "export function estimateCaloriesKcal(\n  mode: GameModeId,\n  activeDurationSec: number,\n  weightKg: number | null\n): number | null {\n  if (weightKg === null || !Number.isFinite(weightKg) || weightKg < 20 || weightKg > 250) {\n    return null;\n  }\n  const met = MODE_METADATA[mode].metValue;\n  const hours = Math.max(0, activeDurationSec) / 3600;\n  return Math.max(0, Math.round(met * weightKg * hours));\n}\n",
      "explanation": "用玩法强度、体重和有效小时数估算千卡。"
    },
    {
      "name": "项目里的三种食物",
      "file": "src/components/FoodEnergy.tsx",
      "start": 7,
      "code": "const foods = [\n  { id: 'ice-cream', name: '香草冰淇淋', unit: '小勺', grams: 5, kcalPer100g: 207 },\n  { id: 'strawberry', name: '草莓', unit: '颗', grams: 12, kcalPer100g: 32 },\n  { id: 'banana', name: '香蕉', unit: '片', grams: 10, kcalPer100g: 89 },\n] as const;",
      "explanation": "食物的克数和能量密度共同决定一份的热量。"
    },
    {
      "name": "同等热量的份数",
      "file": "src/components/FoodEnergy.tsx",
      "start": 21,
      "code": "  const portions = foods.map(food => kcal * 100 / (food.grams * food.kcalPer100g));",
      "explanation": "将本局千卡除以一份食物的千卡。"
    }
  ]
};
