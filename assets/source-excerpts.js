const sourcePages = {
  "2": [
    {
      "name": "玩法接口",
      "file": "src/modes/types.ts",
      "start": 37,
      "code": "export interface GameModeEngine {\n  readonly id: GameModeId;\n  init(ctx: ModeInitContext): void;\n  update(dtSec: number, activeElapsedSec: number, frame: TrackingFrame): void;\n  render(ctx: CanvasRenderingContext2D, activeElapsedSec: number, frame: TrackingFrame, drawCharacter?: boolean): void;",
      "explanation": "所有模式实现同一对方法。update 接收时间和身体数据，render 接收 Canvas 上下文。"
    },
    {
      "name": "引擎调用",
      "file": "src/engine/sessionController.ts",
      "start": 629,
      "code": "this.trackingLostElapsedMs = 0;\nconst dt = this.clock.tick(nowMs);\nconst activeElapsed = duelElapsed ?? this.clock.getElapsedSec();\nif (dt > 0) {\n  this.modeEngine.update(dt, activeElapsed, frame);\n  this.effects.update(dt);\n  if (this.rival && this.cfg.aiDuel) {",
      "explanation": "控制器取本帧的时间增量，把它和有效帧交给当前玩法。"
    },
    {
      "name": "只处理新视频帧",
      "file": "src/vision/poseTracker.ts",
      "start": 200,
      "code": "  detectLandmarks(video: HTMLVideoElement, timestampMs: number): NormalizedLandmark[] | null {\n    if (!this.landmarker || video.readyState < 2) return null;\n    if (video.currentTime === this.lastVideoTime) return null;\n    this.lastVideoTime = video.currentTime;\n\n    const monoTs = Math.max(timestampMs, this.lastTimestampMs + 1);\n    this.lastTimestampMs = monoTs;\n\n    const result = this.landmarker.detectForVideo(video, monoTs);\n    return result.landmarks[0] ?? [];",
      "explanation": "图像时间戳未变，跳过重复推理。"
    },
    {
      "name": "读取最近姿态",
      "file": "src/engine/sessionController.ts",
      "start": 545,
      "code": "    // 2. Obtain TrackingFrame (real MediaPipe Pose or mouse demo)\n    if (this.cfg.inputSource === 'camera') {\n      const detected = this.poseTracker.detect(this.cfg.videoEl, nowMs, coverRect, this.cfg.mode);\n      if (detected) {\n        this.latestFrame = detected;\n        this.inferFrameCount += 1;\n      }\n    } else {\n      this.latestFrame = this.mouseTracker.sample(this.cfg.mode, nowMs, stageW, stageH);\n      this.inferFrameCount += 1;\n    }\n\n    const frame = this.latestFrame && this.cfg.mode === 'swing' ? freshSwingFrame(this.latestFrame, nowMs) : this.latestFrame;",
      "explanation": "游戏循环保留最新的检测结果；挥球还检查样本是否过期。"
    }
  ],
  "3": [
    {
      "name": "裁剪尺寸",
      "file": "src/vision/coordMapper.ts",
      "start": 19,
      "code": "const scale = Math.max(safeCanvasW / safeVideoW, safeCanvasH / safeVideoH);\nconst drawW = safeVideoW * scale;\nconst drawH = safeVideoH * scale;\nconst drawX = (safeCanvasW - drawW) / 2;\nconst drawY = (safeCanvasH - drawH) / 2;",
      "explanation": "取较大的缩放倍数，让画面填满舞台。溢出部分以中心为基准平均裁掉。"
    },
    {
      "name": "投影到舞台",
      "file": "src/vision/coordMapper.ts",
      "start": 47,
      "code": "const mappedNx = rect.mirrored ? 1 - nx : nx;\nconst x = rect.drawX + mappedNx * rect.drawW;\nconst y = rect.drawY + ny * rect.drawH;",
      "explanation": "镜像先把 nx 换成 1 − nx，再乘以绘制宽度并加上裁剪偏移。"
    }
  ],
  "4": [
    {
      "name": "每帧只识别一次",
      "file": "src/vision/poseTracker.ts",
      "start": 202,
      "code": "if (video.currentTime === this.lastVideoTime) return null;\nthis.lastVideoTime = video.currentTime;\n\nconst monoTs = Math.max(timestampMs, this.lastTimestampMs + 1);\nthis.lastTimestampMs = monoTs;\n\nconst result = this.landmarker.detectForVideo(video, monoTs);\nreturn result.landmarks[0] ?? [];",
      "explanation": "跳过重复的视频时间。新帧使用单调递增的时间戳推理，取第一个人体结果。"
    },
    {
      "name": "从肩髋构造胸口",
      "file": "src/vision/poseTracker.ts",
      "start": 178,
      "code": "if (lh && rh && lhConf >= 0.35 && rhConf >= 0.35) {\n  const hipMidX = (lh.x + rh.x) * 0.5;\n  const hipMidY = (lh.y + rh.y) * 0.5;\n  return {\n    nx: shoulderMidX + (hipMidX - shoulderMidX) * ratio,\n    ny: shoulderMidY + (hipMidY - shoulderMidY) * ratio,\n    confidence: (lsConf + rsConf + lhConf + rhConf) / 4,",
      "explanation": "肩、髋均可信时，用肩中点向髋中点插值；当前配置的 ratio 为 0.30。"
    },
    {
      "name": "速度调节平滑强度",
      "file": "src/vision/oneEuroFilter.ts",
      "start": 63,
      "code": "      return this.xFilter.filter(value, 1);\n    }\n\n    const dtSec = Math.max(tSec - this.lastTimestampSec, 1 / 240);\n    this.lastTimestampSec = tSec;\n\n    const dValue = this.xFilter.isInitialized() ? (value - this.xFilter.lastRaw()) / dtSec : 0;\n    const edValue = this.dxFilter.filter(dValue, this.alpha(this.dCutoff, dtSec));\n    const cutoff = this.minCutoff + this.beta * Math.abs(edValue);\n    return this.xFilter.filter(value, this.alpha(cutoff, dtSec));\n  }",
      "explanation": "速度估计的绝对值决定截止频率，快速运动时让输出更及时。"
    },
    {
      "name": "髋部不可用",
      "file": "src/vision/poseTracker.ts",
      "start": 189,
      "code": "\n    // Fallback when hips are temporarily cropped: offset downward proportionally to shoulder width\n    return {\n      nx: shoulderMidX,\n      ny: shoulderMidY + shoulderWidthNorm * 0.36,\n      confidence: (lsConf + rsConf) * 0.5,\n      valid: true,\n      shoulderWidthNorm\n    };\n  }",
      "explanation": "髋部不可靠，按肩宽向下估计胸口。"
    }
  ],
  "5": [
    {
      "name": "双掌距离",
      "file": "src/vision/swingStability.ts",
      "start": 65,
      "code": "this.last=raw;\nconst filtered=this.filter.filter(raw.x,raw.y,timestampMs);\nconst x=filtered.x*scale,y=filtered.y*scale;\nconst distance=Math.hypot((left.x-right.x)/w,(left.y-right.y)/h);\n// Small hysteresis inside the original .24 maximum: no points awarded\n// to a truly separated pair just because the last pose was valid.\nthis.together=distance <= (this.together ? .24 : .232);",
      "explanation": "分开时用 0.232，已经合拢时用 0.240。这就是相同距离得到两种结果的原因。"
    },
    {
      "name": "进入计分前",
      "file": "src/modes/swing/swingMode.ts",
      "start": 215,
      "code": "if (!frame.handsTogether) {\n  this.prevHandPos = null;\n  this.hintBanner = '请双手合拢控制吃豆人';\n  return;\n}\n",
      "explanation": "分开时清空上一手位并提前返回，避免重新合拢时把断开的轨迹误连起来。"
    },
    {
      "name": "独立的显示状态",
      "file": "src/vision/swingStability.ts",
      "start": 90,
      "code": "  reset() { this.last=undefined; this.alpha=1; }\n  sample(frame:TrackingFrame) {\n    const point=frame.handsMidpoint;\n    if (point.valid) {\n      const dt=this.last ? Math.max(0,frame.timestampMs-this.last.at) : 100;\n      const target=frame.handsTogether ? 1 : .45;\n      this.alpha += (target-this.alpha)*(1-Math.exp(-dt/95));\n      this.last={x:point.x,y:point.y,at:frame.timestampMs};\n      return {x:point.x,y:point.y,alpha:this.alpha};\n    }\n    if (!this.last) return;\n    const age=Math.max(0,frame.timestampMs-this.last.at);",
      "explanation": "中点有效时始终提供显示位置，双手分开只改变目标透明度。"
    }
  ],
  "6": [
    {
      "name": "求首次接触",
      "file": "src/engine/collision.ts",
      "start": 43,
      "code": "const sqrtDisc = Math.sqrt(disc);\nconst t1 = (-b - sqrtDisc) / (2 * a);\nif (t1 >= 0 && t1 <= 1) {\n  return t1;\n}\nconst t2 = (-b + sqrtDisc) / (2 * a);\nif (t2 >= 0 && t2 <= 1) {\n  return t2;\n}",
      "explanation": "二次方程的较小根若在 0 到 1 内，就给出线段首次接触时刻。"
    },
    {
      "name": "收集命中",
      "file": "src/modes/swing/swingMode.ts",
      "start": 243,
      "code": "  if (bean.eaten) continue;\n  const t = segmentCircleCollisionTime(prev.x, prev.y, curr.x, curr.y, bean.x, bean.y, charR + bean.radius);\n  if (t !== null) {\n    hits.push({ bean, t });\n  }\n}\n",
      "explanation": "用角色与豆的半径之和进行检测。返回 null 表示这一段轨迹没有交点。"
    }
  ],
  "7": [
    {
      "name": "合并后排序",
      "file": "src/modes/sequence/sequenceMode.ts",
      "start": 306,
      "code": "this.prevLeft = checkHand('left', frame.leftHand, this.prevLeft);\nthis.prevRight = checkHand('right', frame.rightHand, this.prevRight);\n\n// Sort all hits chronologically by trajectory time t so sequence order is strictly enforced\ncandidates.sort((a, b) => a.t - b.t);",
      "explanation": "先收集左右手的候选，两只手统一按轨迹时间 t 先后处理。"
    },
    {
      "name": "同豆去重",
      "file": "src/modes/sequence/sequenceMode.ts",
      "start": 338,
      "code": "const bean = hit.bean;\nif (bean.eaten) continue;\n\nif (bean.num === this.expectedNumber) {\n  bean.eaten = true;\n  this.beansEaten += 1;\n  this.combo += 1;",
      "explanation": "已吃掉就跳过；数字等于当前期待值时标为 eaten，随后的另一条候选就无法再加分。"
    }
  ],
  "8": [
    {
      "name": "转为相对运动",
      "file": "src/engine/collision.ts",
      "start": 68,
      "code": "const relStartX = p0.x - q0.x;\nconst relStartY = p0.y - q0.y;\nconst relEndX = p1.x - q1.x;\nconst relEndY = p1.y - q1.y;\nreturn segmentCircleCollisionTime(relStartX, relStartY, relEndX, relEndY, 0, 0, rP + rQ);",
      "explanation": "逐帧相减后，两个移动的圆等价于一条线段靠近原点处的圆。"
    },
    {
      "name": "闪避只奖励一次",
      "file": "src/modes/dodge/dodgeMode.ts",
      "start": 366,
      "code": "if (currChest && !m.hitTriggered && !m.dodgeRewarded) {\n  const passed =\n    (m.vx < 0 && m.x < currChest.x - charR - m.radius - 28) ||\n    (m.vx > 0 && m.x > currChest.x + charR + m.radius + 28);\n  if (passed) {\n    m.dodgeRewarded = true;\n    this.dodgesSucceeded += 1;\n    const bonus = DODGE_CONFIG.dodgeSuccessBonus;\n    this.score += bonus;",
      "explanation": "检查胸口是否有效、炮弹是否已命中或发过奖。越过两者的半径和及 28 像素余量后，置位并加分。"
    }
  ],
  "9": [
    {
      "name": "阵型槽位",
      "file": "src/modes/swing/swingMode.ts",
      "start": 126,
      "code": "\nthis.beans = pattern.slots.map((slot) => {\n  const bx = Math.max(this.bounds.minX + beanR, Math.min(this.bounds.maxX - beanR, center.x + slot.nx * halfW));\n  const by = Math.max(this.bounds.minY + beanR, Math.min(this.bounds.maxY - beanR, center.y + slot.ny * halfH));\n  const isSpecial = includeCherry && !cherryPlaced && Boolean(slot.isSpecialCandidate);",
      "explanation": "对每个模板槽位，先乘以阵型半宽或半高，再加上中心偏移，并把目标夹在可达边界内。"
    },
    {
      "name": "分区选点",
      "file": "src/modes/sequence/sequenceMode.ts",
      "start": 135,
      "code": "  { x0: midX + beanR * 0.8, x1: this.bounds.maxX - beanR - 12, y0: this.bounds.minY + beanR + 12, y1: midY - beanR * 0.6 },\n  { x0: this.bounds.minX + beanR + 12, x1: midX - beanR * 0.8, y0: midY + beanR * 0.6, y1: this.bounds.maxY - beanR - 12 },\n  { x0: midX + beanR * 0.8, x1: this.bounds.maxX - beanR - 12, y0: midY + beanR * 0.6, y1: this.bounds.maxY - beanR - 12 }\n]);\n\nconst nums: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];\nthis.beans = nums.map((num, idx) => {\n  const q = quadrants[idx];\n  let chosen: Vec2 | null = null;\n  for (let attempt = 0; attempt < 30; attempt += 1) {",
      "explanation": "给每个数字分配打乱后的象限，最多尝试 30 次选点，并检查与已有目标的距离。"
    },
    {
      "name": "飞行编队",
      "file": "src/modes/dodge/dodgeMode.ts",
      "start": 105,
      "code": "const gemChance = Math.min(0.45, 0.2 + (activeElapsedSec / Math.max(30, this.ctx.durationSec)) * 0.25);\nconst template = this.ctx.rng.pick(['arrow', 'double_row', 'wave_arc', 'line'] as const);\nconst diff = DIFFICULTY_MULTIPLIERS[this.ctx.difficulty];\nconst pearlR = DODGE_CONFIG.beanRadiusBase * diff.radiusScale;\nconst gemR = DODGE_CONFIG.gemRadiusBase * diff.radiusScale;\n",
      "explanation": "一波共用模板、入口和水平速度，个体位置由模板偏移决定。"
    }
  ],
  "10": [
    {
      "name": "窗口内的事件",
      "file": "src/recording/highlightAnalyzer.ts",
      "start": 69,
      "code": "const step = HIGHLIGHT_CONFIG.stepSec;\nfor (let start = 0; start <= totalDurationSec - effectiveWindow + 1e-6; start += step) {\n  const end = Math.min(totalDurationSec, start + effectiveWindow);\n  let winScore = 0;\n  let posCount = 0;\n  for (const ev of events) {\n    if (ev.timestampSec >= start && ev.timestampSec <= end) {\n      winScore += scoreEventWeight(ev);",
      "explanation": "每半秒尝试一个新起点，把时间落在窗口内的事件转换为权重。"
    },
    {
      "name": "并列取最早",
      "file": "src/recording/highlightAnalyzer.ts",
      "start": 82,
      "code": "// Strictly greater keeps earliest window on ties\nif (posCount > 0 && winScore > bestScore) {\n  bestScore = winScore;\n  bestStart = start;\n  bestEnd = end;\n  bestPositiveCount = posCount;\n}",
      "explanation": "只在严格超过当前最高值时替换，所以同分窗口保留更早的起点。"
    }
  ],
  "11": [
    {
      "name": "三项奖励",
      "file": "src/rewards/rewardCalculator.ts",
      "start": 53,
      "code": "  const brokeExistingRecord = hadPreviousRecord && input.score > (input.previousHighScore ?? 0);\n\n  const rawXp =\n    REWARD_CONFIG.xpBase +\n    Math.floor(input.score / REWARD_CONFIG.xpScoreDivisor) +\n    (isNewRecord ? REWARD_CONFIG.xpNewRecordBonus : 0);\n  const xp = Math.max(0, Math.min(REWARD_CONFIG.xpMaxPerRound, rawXp));\n\n  const rawBeans =\n    REWARD_CONFIG.energyBase +\n    Math.floor(input.score / REWARD_CONFIG.energyScoreDivisor) +\n    Math.floor(input.maxCombo / REWARD_CONFIG.energyComboDivisor);\n  const energyBeans = Math.max(0, Math.min(REWARD_CONFIG.energyMaxPerRound, rawBeans));",
      "explanation": "经验看分数和新纪录，能量豆计入最高连击。卡钻的两个资格只要满足一个。"
    },
    {
      "name": "领取资格",
      "file": "src/rewards/rewardCalculator.ts",
      "start": 13,
      "code": "export function calculateRoundRewards(input: RewardComputationInput): RewardBundle {\n  if (input.inputSource !== 'camera') {\n    return {\n      xp: 0,\n      energyBeans: 0,\n      cardDiamonds: 0,\n      isNewRecord: false,\n      isFirstRecord: false,\n      grantedOfficial: false,\n      reason: '鼠标体验模式不发放正式奖励'\n    };",
      "explanation": "鼠标练习直接返回零正式奖励。后续分支也拦下提前结束和零分。"
    },
    {
      "name": "按局查账",
      "file": "src/storage/db.ts",
      "start": 140,
      "code": "        const tx = db.transaction([STORE_PROFILE, STORE_ROUNDS, STORE_LEDGER], 'readwrite');\n        const profileStore = tx.objectStore(STORE_PROFILE);\n        const roundsStore = tx.objectStore(STORE_ROUNDS);\n        const ledgerStore = tx.objectStore(STORE_LEDGER);\n\n        let alreadySettled = false;\n        let finalProfile = createInitialProfile();\n\n        const ledgerCheck = ledgerStore.get(summary.roundId);\n        ledgerCheck.onsuccess = () => {\n          const existing = ledgerCheck.result as RewardLedgerEntry | undefined;\n          const profileReq = profileStore.get('local_player');",
      "explanation": "账户、对局和账本在同一写事务中先按 roundId 查账。"
    },
    {
      "name": "查重后跳过写入",
      "file": "src/storage/db.ts",
      "start": 154,
      "code": "            const base = (profileReq.result as UserProfile | undefined) ?? createInitialProfile();\n            finalProfile = { ...base, personalBests: mergePersonalBests(base, this.memoryProfile.personalBests) };\n            if (existing) {\n              alreadySettled = true;\n              return;\n            }\n\n            // Record round history\n            roundsStore.put(summary);\n\n            // Record ledger lock for idempotency\n            const ledgerEntry: RewardLedgerEntry = {\n              roundId: summary.roundId,\n              grantedAtIso: new Date().toISOString(),\n              rewards: summary.rewards\n            };\n            ledgerStore.put(ledgerEntry);",
      "explanation": "已有 roundId 时提前退出；新编号才写入赛单和账本。"
    }
  ],
  "12": [
    {
      "name": "估算消耗",
      "file": "src/rewards/grading.ts",
      "start": 34,
      "code": "  return 'D';\n}\n\nexport function estimateCaloriesKcal(\n  mode: GameModeId,\n  activeDurationSec: number,\n  weightKg: number | null\n): number | null {\n  if (weightKg === null || !Number.isFinite(weightKg) || weightKg < 20 || weightKg > 250) {\n    return null;\n  }\n  const met = MODE_METADATA[mode].metValue;\n  const hours = Math.max(0, activeDurationSec) / 3600;",
      "explanation": "体重通过校验后，玩法 MET 乘以体重及有效小时数，再取整数。"
    },
    {
      "name": "食物份量",
      "file": "src/components/FoodEnergy.tsx",
      "start": 5,
      "code": "// USDA SR28, NDB 19095 (vanilla ice cream), 09316 (strawberries), 09040 (bananas).\n// Grams per pictured portion are illustrative serving sizes defined for this display.\nconst foods = [\n  { id: 'ice-cream', name: '香草冰淇淋', unit: '小勺', grams: 5, kcalPer100g: 207 },\n  { id: 'strawberry', name: '草莓', unit: '颗', grams: 12, kcalPer100g: 32 },\n  { id: 'banana', name: '香蕉', unit: '片', grams: 10, kcalPer100g: 89 },\n] as const;",
      "explanation": "项目为每种食物指定单位份量和每百克热量。"
    },
    {
      "name": "三种等价换算",
      "file": "src/components/FoodEnergy.tsx",
      "start": 23,
      "code": "  return <section className=\"food-energy\" aria-label=\"食物热量换算\">\n    <header className=\"food-energy-head\">\n      <h3><Icon name=\"flame\" />{title}</h3><span>约 <b>{kcal}</b> kcal</span>\n    </header>\n    <p className=\"food-energy-caption\">约相当于下面任意一种食物的热量</p>\n    <div className=\"food-choices\">",
      "explanation": "将同一个 kcal 分别除以三种食物每份的热量。"
    }
  ],
  "13": [
    {
      "name": "房间快照",
      "file": "server/duels.mjs",
      "start": 15,
      "code": "  function publish(room) {\n    const players = room.players.map(({ ready, calibrated, score }) => ({ ready, calibrated, score }));\n    room.players.forEach(({ socket }, seat) => send(socket, {\n      type: 'room', seat, code: room.code, rules: room.rules, phase: room.phase,\n      players, round: room.round, seed: room.seed, startAt: room.startAt, now: Date.now()\n    }));\n  }",
      "explanation": "两名玩家各自的准备状态和分数，以及公共的种子和开始时间一起下发。"
    },
    {
      "name": "种子与时钟",
      "file": "server/duels.mjs",
      "start": 35,
      "code": "  function prepare(room) {\n    room.phase = 'preparing';\n    room.round++;\n    room.seed = randomInt(0x100000000);\n    room.startAt = null;\n    for (const player of room.players) Object.assign(player, { score: 0, ready: false, calibrated: false });\n    expire(room, 5);\n  }\n  function start(room) {\n    clearTimeout(room.timer);\n    room.phase = 'playing';\n    room.startAt = Date.now() + countdown.totalMs;\n    // Allow the final in-flight score to arrive after the local play clock closes.\n    room.timer = setTimeout(() => finish(room), countdown.totalMs + room.rules.seconds * 1000 + 500);",
      "explanation": "服务器在准备阶段生成种子，确认条件满足后指定统一的开赛时间。"
    },
    {
      "name": "分数消息",
      "file": "server/duels.mjs",
      "start": 110,
      "code": "      if (msg.type === 'ready' && (room.phase === 'waiting' || room.phase === 'finished')) {\n        player.ready = true;\n        if (room.players.length === 2 && room.players.every(p => p.ready)) prepare(room);\n      } else if (msg.type === 'calibrated' && room.phase === 'preparing') {\n        player.calibrated = true;\n        if (room.players.every(p => p.calibrated)) start(room);\n      } else if ((msg.type === 'score' || msg.type === 'finish') && room.phase === 'playing' && Date.now() >= room.startAt &&\n        Date.now() <= room.startAt + room.rules.seconds * 1000 + 500 &&\n        Number.isSafeInteger(msg.score) && msg.score >= 0 && msg.score <= 1000000) {\n        if (msg.type === 'score' && msg.score === player.score) return;\n        player.score = msg.score;\n        if (msg.type === 'finish') return finish(room);\n      } else return;",
      "explanation": "房间检查阶段、比赛时段和分数格式后接收比分。"
    }
  ],
  "14": [
    {
      "name": "动作选择",
      "file": "src/sports/SportsActor.ts",
      "start": 325,
      "code": "    const x = (cue.x * 2 - 1) * this.camera.right;\n    const y = MathUtils.lerp(this.camera.top, this.camera.bottom, cue.y);\n    const distance = Math.abs(x - this.gait.center);\n    let motion: Motion;\n    if (mode === 'dodge') motion = this.chestRest - y > .22 ? 'crouch' : distance > .08 ? 'dodge' : 'idle';\n    else if (distance > .43) motion = 'step';\n    else motion = mode === 'swing' ? 'swing' : y >= this.chestRest - .04 ? 'high' : 'low';\n    this.update(cue.dt, motion, x, cue, mode);\n    return this.anchors();\n  }",
      "explanation": "根据玩法、横向距离与目标高度选择动作，再更新角色。"
    },
    {
      "name": "投影控制点",
      "file": "src/sports/SportsActor.ts",
      "start": 335,
      "code": "  anchors(): CourtAnchors {\n    const project = (v: Vector3) => { v.project(this.camera); return { x: (1 + v.x) / 2, y: (1 - v.y) / 2 }; };\n    return { left: project(this.palm('left', true, this.tmp)), right: project(this.palm('right', true, this.tmp)),\n      chest: project(this.raw('chest').getWorldPosition(this.tmp)) };\n  }",
      "explanation": "先投影到相机坐标，再映射至 0–1。纵向翻转与屏幕朝下的 y 轴一致。"
    },
    {
      "name": "送入玩法",
      "file": "src/engine/computerRival.ts",
      "start": 97,
      "code": "    const anchors = moveAvatar?.({ x: this.position.x / width, y: this.position.y / height,\n      hand: useLeft ? 1 : -1, dt, speed, score: this.score, reducedMotion });\n    // Use the same visible anchor for drawing and collision. Only the standalone\n    // simulation generates its own controls while running without an avatar.\n    const control = (key: keyof CourtAnchors, active = true) => anchors\n      ? { x: anchors[key].x * width, y: anchors[key].y * height, valid: true }\n      : { ...this.position, valid: !moveAvatar && active };\n    const frame = buildMockTrackingFrame({ timestampMs: elapsed * 1000, stageWidth: width, stageHeight: height,\n      chest: control('chest'), rightHand: control('right', !singleHand || !useLeft),\n      leftHand: control('left', !singleHand || useLeft) });\n    this.engine.update(dt, elapsed, frame);\n    this.effects.update(dt);\n    this.frame = frame;",
      "explanation": "读取原角色骨骼返回的控制点，转换成赛场像素坐标并构造输入帧。"
    }
  ],
  "15": [
    {
      "name": "事件选反应",
      "file": "src/mirror/companionReactions.ts",
      "start": 15,
      "code": "  switch (event.type) {\n    case 'BEAN_EATEN': return event.scoreDelta > 0 ? reactions.bean : undefined;\n    case 'SPECIAL_EATEN': case 'BUBBLE_EATEN': case 'GEM_EATEN': return reactions.bonus;\n    case 'COMBO_CALLOUT': return reactions.combo;\n    case 'GROUP_CLEARED': return reactions.group;\n    case 'LEVEL_UP': return reactions.level;\n    case 'DODGE_SUCCESS': return reactions.dodge;\n    default: return undefined;\n  }\n}\n",
      "explanation": "游戏事件决定欢呼类别；吃普通豆还需要正分。"
    },
    {
      "name": "驱动手臂",
      "file": "src/mirror/companionReactions.ts",
      "start": 65,
      "code": "  for (const side of ['L', 'R']) {\n    const lift = envelope > .16 && (kind !== 'bean' || side === 'R');\n    pose['PartArm' + side + 'A'] = lift ? 0 : 1;\n    pose['PartArm' + side + 'B'] = lift ? 1 : 0;\n    pose['ParamArm' + side + 'B01'] = lift ? 20 * envelope : 0;\n    pose['ParamArm' + side + 'B02'] = lift ? (12 + 10 * pulse) * envelope : 0;\n    pose['ParamArm' + side + 'B03'] = lift ? 17 * pulse * envelope : 0;\n  }\n  return pose;\n}",
      "explanation": "随时间变化的参数驱动手臂素材与身体姿态。普通吃豆只举一侧手臂。"
    },
    {
      "name": "欢呼节奏",
      "file": "src/mirror/companionReactions.ts",
      "start": 38,
      "code": "      this.beans++;\n      if (!this.first && this.beans < 4) return;\n    }\n    if (now - this.lastAt < 1800 && reaction.priority <= this.priority) return;\n    this.lastAt = now;\n    this.priority = reaction.priority;\n    this.first = false;\n    this.beans = 0;\n    return reaction;\n  }\n}\n\nexport const cheerDurationMs = 1450;\n\n// The same Mao raised-arm A/B variants and parameters used by bodyPose.",
      "explanation": "普通豆按批处理；短时间内，只有更高优先级的反应才替换现有动作。"
    },
    {
      "name": "比赛事件进入筛选器",
      "file": "src/mirror/PagePet.tsx",
      "start": 145,
      "code": "      raf = 0; timeout = 0; apply.current?.({}); setReaction(undefined);\n    };\n    const events = rounds.subscribeEvents(event => {\n      if (document.hidden || rounds.current?.phase !== 'PLAYING') return;\n      const next = gate.accept(event, performance.now());\n      if (!next) return;\n      stop(); setReaction(next);\n      if (reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {\n        timeout = window.setTimeout(stop, cheerDurationMs);\n        return;\n      }\n      const start = performance.now();\n      const tick = (now: number) => {\n        const pose = cheerPose(next.kind, now - start);",
      "explanation": "先通过状态和优先级筛选，再决定是否开始新的表现。"
    }
  ]
};
