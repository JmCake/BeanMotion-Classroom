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
    }
  ],
  "3": [
    {
      "name": "自适应滤波",
      "file": "src/vision/oneEuroFilter.ts",
      "start": 65,
      "code": "\n    const dtSec = Math.max(tSec - this.lastTimestampSec, 1 / 240);\n    this.lastTimestampSec = tSec;\n\n    const dValue = this.xFilter.isInitialized() ? (value - this.xFilter.lastRaw()) / dtSec : 0;\n    const edValue = this.dxFilter.filter(dValue, this.alpha(this.dCutoff, dtSec));\n    const cutoff = this.minCutoff + this.beta * Math.abs(edValue);\n    return this.xFilter.filter(value, this.alpha(cutoff, dtSec));",
      "explanation": "用相邻采样估计速度。速度大时提高截止频率，增加新采样的影响。"
    },
    {
      "name": "挥球中点",
      "file": "src/vision/swingStability.ts",
      "start": 63,
      "code": "      this.filter.reset(); this.recovering=false; this.candidate=undefined;\n    }\n    this.last=raw;\n    const filtered=this.filter.filter(raw.x,raw.y,timestampMs);\n    const x=filtered.x*scale,y=filtered.y*scale;\n    const distance=Math.hypot((left.x-right.x)/w,(left.y-right.y)/h);\n    // Small hysteresis inside the original .24 maximum: no points awarded\n    // to a truly separated pair just because the last pose was valid.\n    this.together=distance <= (this.together ? .24 : .232);",
      "explanation": "两只手的中点经滤波后再换回舞台坐标。"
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
