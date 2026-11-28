const deckExcerpts = {
  "2": [
    {
      "name": "屏幕上的动作要领",
      "file": "src/pages/IntroModal.tsx",
      "start": 23,
      "code": "  swing: [\n    ['双手合拢，控制吃豆人移动。', '扫过豆阵获得分数，注意连贯动作。'],\n    ['向左右或上下挥动，角色跟随双手中点。', '双手分开时请重新合拢。'],\n    ['红色双樱桃额外 +10 分，清空豆阵 +5 分。', '5 连击触发 Nice!，10 连击触发 Perfect!']",
      "explanation": "挥球的动作提示直接说明角色跟随双手中点。"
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
    }
  ],
  "4": [
    {
      "name": "屏幕上的玩法说明",
      "file": "src/pages/IntroModal.tsx",
      "start": 32,
      "code": "  ],\n  dodge: [\n    ['用胸口的位置控制吃豆人。', '收集飞来的豆子和宝石。'],\n    ['看到红色预警后，侧移或下蹲躲开炮弹。', '保持身体在识别范围内。'],",
      "explanation": "闪避的输入是玩家的胸口位置。"
    },
    {
      "name": "胸口驱动碰撞",
      "file": "src/modes/dodge/dodgeMode.ts",
      "start": 245,
      "code": "\n    const chestValid = frame.chest.valid;\n    const currChest: Vec2 | null = chestValid ? { x: frame.chest.x, y: frame.chest.y } : null;\n    const prevChest: Vec2 | null = currChest ? this.prevChest ?? currChest : null;\n    const charR = this.getCharacterRadius();\n\n    if (currChest && prevChest) {",
      "explanation": "游戏保存上一次和这一次的有效胸口位置。"
    }
  ],
  "5": [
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
  "6": [
    {
      "name": "大厅的镜像开关",
      "file": "src/mirror/PagePet.tsx",
      "start": 253,
      "code": "        }} />\n      <label className=\"pet-mirror-option\"><input type=\"checkbox\" checked={mirrored} onChange={e => {\n        const value = e.currentTarget.checked;\n        mirrorRef.current = value; setMirrored(value); savePreference(mirrorKey, String(value));\n      }} />镜像跟随</label>",
      "explanation": "切换镜像会更新动作跟随使用的选项。"
    },
    {
      "name": "读取脸部表情",
      "file": "src/mirror/capture.ts",
      "start": 99,
      "code": "            last = now;\n            const result = face.detectForVideo(video, now);\n            const mirrored = isMirrored();\n            const aspect = video.videoWidth / video.videoHeight;\n            const matrix = result.facialTransformationMatrixes[0]?.data;\n            const pending = calibration.collecting && calibration.observe(points, aspect, headAngles(matrix), now);\n            if (pending) {\n              report(pending.hint, pending.percent);\n            } else {\n              const body = bodyPose(calibration.level(points, aspect), aspect, mirrored, character());\n              const head = facePose(matrix, result.faceBlendshapes[0]?.categories, mirrored, calibration.head);",
      "explanation": "同一次面部检测提供变换矩阵和表情分数，交由原映射函数处理。"
    }
  ],
  "7": [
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
    }
  ]
};
