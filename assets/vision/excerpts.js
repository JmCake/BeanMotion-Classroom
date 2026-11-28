const deckExcerpts = {
  "2": [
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
  "3": [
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
  "4": [
    {
      "name": "脸部检测输出",
      "file": "src/mirror/capture.ts",
      "start": 105,
      "code": "            if (pending) {\n              report(pending.hint, pending.percent);\n            } else {\n              const body = bodyPose(calibration.level(points, aspect), aspect, mirrored, character());\n              const head = facePose(matrix, result.faceBlendshapes[0]?.categories, mirrored, calibration.head);\n              onPose({ ...body, ...head });\n              const hasBody = 'ParamBodyAngleZ' in body, hasFace = result.faceLandmarks.length > 0;",
      "explanation": "摄像头处理链分别读取身体关键点和脸部表情，把面部检测结果交给角色映射。"
    },
    {
      "name": "左右眼映射",
      "file": "src/mirror/motion.ts",
      "start": 80,
      "code": "  }\n  for (const { categoryName, score } of shapes) {\n    if (categoryName === 'eyeBlinkLeft') pose[mirrored ? 'ParamEyeROpen' : 'ParamEyeLOpen'] = 1 - clamp(score * 1.35);\n    if (categoryName === 'eyeBlinkRight') pose[mirrored ? 'ParamEyeLOpen' : 'ParamEyeROpen'] = 1 - clamp(score * 1.35);\n    if (categoryName === 'jawOpen') pose.ParamA = clamp(score * 1.6);\n  }\n  return pose;",
      "explanation": "闭眼程度来自表情模型。开启镜像跟随时，角色接收信号的左右眼互换。"
    },
    {
      "name": "主动张望",
      "file": "src/mirror/petIdle.ts",
      "start": 20,
      "code": "export function idleGesturePose(kind: IdleGesture, progress: number): RigPose {\n  const t = clamp(progress), e = smooth(t / .24) * smooth((1 - t) / .27);\n  const wave = Math.sin(t * Math.PI * 6);\n  const pose: RigPose = {};\n  if (kind === 'look') {\n    pose.ParamAngleX = Math.sin(t * Math.PI * 2) * 13 * e;\n    pose.ParamEyeBallX = Math.sin(t * Math.PI * 2) * .65 * e;\n  } else if (kind === 'tilt') {",
      "explanation": "动作进度驱动眼球和头部摆动。"
    }
  ],
  "5": [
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
  "6": [
    {
      "name": "加入指定房间",
      "file": "server/duels.mjs",
      "start": 99,
      "code": "        } else if (msg.type === 'join') {\n          const found = rooms.get(msg.code);\n          if (!found) return error('找不到这个房间，请核对房间码和游戏网址。');\n          if (found.players.length !== 1 || found.phase !== 'waiting') return error('这个房间已满，请加入其他房间。');\n          room = found;\n          room.players.push(player);\n          expire(room, 15);",
      "explanation": "服务器按房间码寻找仍可加入的对局。"
    },
    {
      "name": "同一局种子与开赛时间",
      "file": "server/duels.mjs",
      "start": 34,
      "code": "  }\n  function prepare(room) {\n    room.phase = 'preparing';\n    room.round++;\n    room.seed = randomInt(0x100000000);\n    room.startAt = null;\n    for (const player of room.players) Object.assign(player, { score: 0, ready: false, calibrated: false });\n    expire(room, 5);\n  }\n  function start(room) {\n    clearTimeout(room.timer);\n    room.phase = 'playing';\n    room.startAt = Date.now() + countdown.totalMs;\n    // Allow the final in-flight score to arrive after the local play clock closes.",
      "explanation": "准备阶段生成种子，两端准备好后统一设定开始时刻。"
    },
    {
      "name": "接收本局比分",
      "file": "server/duels.mjs",
      "start": 110,
      "code": "      if (msg.type === 'ready' && (room.phase === 'waiting' || room.phase === 'finished')) {\n        player.ready = true;\n        if (room.players.length === 2 && room.players.every(p => p.ready)) prepare(room);\n      } else if (msg.type === 'calibrated' && room.phase === 'preparing') {\n        player.calibrated = true;\n        if (room.players.every(p => p.calibrated)) start(room);\n      } else if ((msg.type === 'score' || msg.type === 'finish') && room.phase === 'playing' && Date.now() >= room.startAt &&\n        Date.now() <= room.startAt + room.rules.seconds * 1000 + 500 &&\n        Number.isSafeInteger(msg.score) && msg.score >= 0 && msg.score <= 1000000) {\n        if (msg.type === 'score' && msg.score === player.score) return;\n        player.score = msg.score;\n        if (msg.type === 'finish') return finish(room);\n      } else return;\n      publish(room);\n    });",
      "explanation": "服务端检查对局阶段和时间，再接受成绩。"
    }
  ],
  "7": [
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
