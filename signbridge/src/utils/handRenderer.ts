import { FingerPose, HandPose, NEUTRAL_POSE, ThumbPose } from '../data/aslAlphabet';

export interface RenderHandOptions {
  /** 0..1 animation progress */
  progress: number;
  /** Mirror horizontally for left-hand learners */
  mirrored?: boolean;
  /** Show joint skeleton & motion guide lines */
  showGuides?: boolean;
  /** Render purely static final pose (for reference thumbnails) */
  staticOnly?: boolean;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function lerpFinger(a: FingerPose, b: FingerPose, t: number): FingerPose {
  return {
    curl: lerp(a.curl, b.curl, t),
    spread: lerp(a.spread, b.spread, t),
    hook: lerp(a.hook ?? 0, b.hook ?? 0, t),
    crossOffset: lerp(a.crossOffset ?? 0, b.crossOffset ?? 0, t),
  };
}

function lerpThumb(a: ThumbPose, b: ThumbPose, t: number): ThumbPose {
  return {
    abduction: lerp(a.abduction, b.abduction, t),
    flexion: lerp(a.flexion, b.flexion, t),
    tipX: lerp(a.tipX, b.tipX, t),
    tipY: lerp(a.tipY, b.tipY, t),
    layer: t > 0.5 ? b.layer : a.layer,
  };
}

export function interpolatePose(from: HandPose, to: HandPose, rawT: number): HandPose {
  const t = easeOutCubic(rawT);
  return {
    wristAngle: lerp(from.wristAngle, to.wristAngle, t),
    palmWidthRatio: lerp(from.palmWidthRatio, to.palmWidthRatio, t),
    orientation: t > 0.45 ? to.orientation : from.orientation,
    index: lerpFinger(from.index, to.index, t),
    middle: lerpFinger(from.middle, to.middle, t),
    ring: lerpFinger(from.ring, to.ring, t),
    pinky: lerpFinger(from.pinky, to.pinky, t),
    thumb: lerpThumb(from.thumb, to.thumb, t),
    motion: to.motion,
  };
}

interface FingerRenderResult {
  tipX: number;
  tipY: number;
  joints: Array<{ x: number; y: number }>;
}

function drawCapsuleSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r1: number,
  r2: number,
  fillStyle: string | CanvasGradient,
  strokeColor: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  ctx.beginPath();
  ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
  ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
  const angle = Math.atan2(dy, dx);
  ctx.arc(x2, y2, r2, angle + Math.PI / 2, angle - Math.PI / 2, true);
  ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
  ctx.arc(x1, y1, r1, angle - Math.PI / 2, angle + Math.PI / 2, true);
  ctx.closePath();

  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function drawFinger(
  ctx: CanvasRenderingContext2D,
  rootX: number,
  rootY: number,
  lengths: [number, number, number],
  widths: [number, number, number],
  pose: FingerPose,
  palmRatio: number,
  isSideProfile: boolean,
  skinBase: string,
  skinShadow: string,
  outlineColor: string
): FingerRenderResult {
  const curl = Math.max(0, Math.min(1, pose.curl));
  const hook = pose.hook ?? 0;
  const spread = pose.spread;
  const cross = pose.crossOffset ?? 0;

  if (isSideProfile) {
    // 3/4 side profile for C / O: fingers arch toward the left (thumb side) and curl down
    const baseAngle = -Math.PI / 2 - 0.35 - curl * 0.65;
    const seg1Bend = baseAngle - hook * 0.55 - curl * 0.45;
    const seg2Bend = seg1Bend - hook * 0.72 - curl * 0.55;

    const p1x = rootX + Math.cos(baseAngle) * lengths[0] * 0.92;
    const p1y = rootY + Math.sin(baseAngle) * lengths[0] * 0.92;
    const p2x = p1x + Math.cos(seg1Bend) * lengths[1] * 0.92;
    const p2y = p1y + Math.sin(seg1Bend) * lengths[1] * 0.92;
    const p3x = p2x + Math.cos(seg2Bend) * lengths[2] * 0.95;
    const p3y = p2y + Math.sin(seg2Bend) * lengths[2] * 0.95;

    const grad = ctx.createLinearGradient(rootX, rootY, p3x, p3y);
    grad.addColorStop(0, skinBase);
    grad.addColorStop(1, skinShadow);

    drawCapsuleSegment(ctx, rootX, rootY, p1x, p1y, widths[0], widths[1], grad, outlineColor);
    drawCapsuleSegment(ctx, p1x, p1y, p2x, p2y, widths[1], widths[2], grad, outlineColor);
    drawCapsuleSegment(ctx, p2x, p2y, p3x, p3y, widths[2], widths[2] * 0.88, grad, outlineColor);

    // Subtle joint creases
    ctx.strokeStyle = 'rgba(120, 74, 52, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(p1x, p1y, widths[1] * 0.45, 0, Math.PI);
    ctx.stroke();

    return {
      tipX: p3x,
      tipY: p3y,
      joints: [
        { x: rootX, y: rootY },
        { x: p1x, y: p1y },
        { x: p2x, y: p2y },
        { x: p3x, y: p3y },
      ],
    };
  }

  // Front-facing palm finger kinematics
  const baseAngle = -Math.PI / 2 + spread * 0.44;
  const crossShift = cross * 32 * palmRatio;

  // Extended length scales down visually as finger curls forward toward viewer,
  // and once curl > 0.45 the tip projects downward into the palm
  const extFactor = Math.max(0.18, 1 - curl * 0.85);
  const downwardFold = Math.max(0, (curl - 0.35) / 0.65);

  // Proximal phalanx goes up, then pitches forward/down as curl increases
  const proxAngle = baseAngle + downwardFold * 0.28;
  const proxLen = lengths[0] * lerp(1, 0.42, curl);

  const p1x = rootX + Math.cos(proxAngle) * proxLen + crossShift * 0.35;
  const p1y = rootY + Math.sin(proxAngle) * proxLen;

  // Middle + distal phalanges bend downward across knuckle when curled or hooked
  const bendFactor = Math.min(1, curl * 0.9 + hook * 0.65);
  const midDirY = lerp(Math.sin(baseAngle), 0.95, bendFactor);
  const midDirX = lerp(Math.cos(baseAngle), cross * 0.4, bendFactor);

  const midLen = lengths[1] * lerp(1, 0.88, hook) * (curl > 0.75 ? 0.72 : 1);
  const p2x = p1x + midDirX * midLen + crossShift * 0.65;
  const p2y = p1y + midDirY * midLen;

  const distDirY = lerp(Math.sin(baseAngle), 1.0, Math.min(1, curl * 1.05 + hook * 0.78));
  const distDirX = lerp(Math.cos(baseAngle), cross * 0.25, bendFactor);
  const distLen = lengths[2] * (curl > 0.75 ? 0.76 : 0.95);
  const p3x = p2x + distDirX * distLen + crossShift * 0.15;
  const p3y = p2y + distDirY * distLen;

  const grad = ctx.createLinearGradient(rootX, rootY, p3x, p3y);
  grad.addColorStop(0, curl > 0.55 ? skinShadow : skinBase);
  grad.addColorStop(0.5, skinBase);
  grad.addColorStop(1, curl > 0.65 ? skinShadow : skinBase);

  drawCapsuleSegment(ctx, rootX, rootY, p1x, p1y, widths[0], widths[1], grad, outlineColor);
  drawCapsuleSegment(ctx, p1x, p1y, p2x, p2y, widths[1], widths[2], grad, outlineColor);
  drawCapsuleSegment(
    ctx,
    p2x,
    p2y,
    p3x,
    p3y,
    widths[2],
    widths[2] * 0.88,
    grad,
    outlineColor
  );

  // Draw knuckle crease or fingernail pad when curled forward
  if (curl > 0.58 || hook > 0.5) {
    ctx.beginPath();
    ctx.ellipse(p3x, p3y + 1, widths[2] * 0.52, widths[2] * 0.42, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 240, 232, 0.55)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 82, 58, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    // Joint creases on extended finger
    ctx.strokeStyle = 'rgba(130, 82, 58, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(p1x - widths[1] * 0.55, p1y);
    ctx.lineTo(p1x + widths[1] * 0.55, p1y);
    ctx.moveTo(p2x - widths[2] * 0.5, p2y);
    ctx.lineTo(p2x + widths[2] * 0.5, p2y);
    ctx.stroke();
  }

  void extFactor;

  return {
    tipX: p3x,
    tipY: p3y,
    joints: [
      { x: rootX, y: rootY },
      { x: p1x, y: p1y },
      { x: p2x, y: p2y },
      { x: p3x, y: p3y },
    ],
  };
}

function drawThumb(
  ctx: CanvasRenderingContext2D,
  palmRatio: number,
  thumb: ThumbPose,
  skinBase: string,
  skinShadow: string,
  outlineColor: string
): FingerRenderResult {
  const cmcX = -38 * palmRatio;
  const cmcY = 34;
  const tipX = thumb.tipX * 68;
  const tipY = thumb.tipY * 68;

  // Mid joint bends naturally outward before arriving at tip
  const midX = lerp(cmcX, tipX, 0.52) - thumb.abduction * 14 - (1 - thumb.flexion) * 8;
  const midY = lerp(cmcY, tipY, 0.48) + thumb.flexion * 10;

  const grad = ctx.createLinearGradient(cmcX, cmcY, tipX, tipY);
  grad.addColorStop(0, skinShadow);
  grad.addColorStop(0.5, skinBase);
  grad.addColorStop(1, skinBase);

  drawCapsuleSegment(ctx, cmcX, cmcY, midX, midY, 13.5, 11.2, grad, outlineColor);
  drawCapsuleSegment(ctx, midX, midY, tipX, tipY, 11.2, 9.6, grad, outlineColor);

  // Subtle thumb pad / nail contour
  ctx.beginPath();
  ctx.arc(tipX, tipY, 5.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 240, 232, 0.38)';
  ctx.fill();

  return {
    tipX,
    tipY,
    joints: [
      { x: cmcX, y: cmcY },
      { x: midX, y: midY },
      { x: tipX, y: tipY },
    ],
  };
}

export function renderSignHand(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  targetPose: HandPose,
  options: RenderHandOptions
) {
  const { progress, mirrored = false, showGuides = false, staticOnly = false } = options;

  ctx.clearRect(0, 0, width, height);

  // Clean subtle studio gradient backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#F8FAFC');
  bgGrad.addColorStop(1, '#EFF4FA');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle studio radial highlight behind hand
  const radial = ctx.createRadialGradient(
    width * 0.5,
    height * 0.46,
    12,
    width * 0.5,
    height * 0.46,
    width * 0.46
  );
  radial.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  radial.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // Compute animated pose & dynamic hand offset for J / Z
  let activePose: HandPose = targetPose;
  let offsetX = 0;
  let offsetY = 0;
  let extraAngleDeg = 0;
  let motionProgress = 1;

  if (!staticOnly) {
    if (targetPose.motion === 'j-curve') {
      if (progress < 0.28) {
        activePose = interpolatePose(NEUTRAL_POSE, targetPose, progress / 0.28);
        motionProgress = 0;
      } else if (progress < 0.84) {
        const m = easeInOutCubic((progress - 0.28) / 0.56);
        motionProgress = m;
        // Sweep down and scoop inward (J path)
        offsetX = -Math.sin(m * Math.PI * 0.72) * 34 - m * 12;
        offsetY = Math.sin(m * Math.PI) * 52;
        extraAngleDeg = -m * 24;
      } else {
        motionProgress = 1;
        offsetX = -38;
        offsetY = 14;
        extraAngleDeg = -24;
      }
    } else if (targetPose.motion === 'z-trace') {
      if (progress < 0.24) {
        activePose = interpolatePose(NEUTRAL_POSE, targetPose, progress / 0.24);
        motionProgress = 0;
      } else if (progress < 0.86) {
        const m = (progress - 0.24) / 0.62;
        motionProgress = m;
        // 3 strokes: right (+38, -28) -> diagonal down-left (-38, +28) -> right (+38, +28)
        if (m < 0.33) {
          const s = easeInOutCubic(m / 0.33);
          offsetX = lerp(-36, 36, s);
          offsetY = -28;
        } else if (m < 0.68) {
          const s = easeInOutCubic((m - 0.33) / 0.35);
          offsetX = lerp(36, -36, s);
          offsetY = lerp(-28, 30, s);
        } else {
          const s = easeInOutCubic((m - 0.68) / 0.32);
          offsetX = lerp(-36, 36, s);
          offsetY = 30;
        }
      } else {
        motionProgress = 1;
        offsetX = 36;
        offsetY = 30;
      }
    } else {
      // Static hold: smooth entrance from Neutral Rest Pose (0..0.42), then steady hold
      const formT = Math.min(1, progress / 0.42);
      activePose = interpolatePose(NEUTRAL_POSE, targetPose, formT);
      // Very gentle organic settle
      const settle = progress > 0.42 ? Math.sin(((progress - 0.42) / 0.58) * Math.PI) * 1.5 : 0;
      offsetY = -settle;
    }
  }

  const skinBase = '#F3C7A8';
  const skinHighlight = '#FAD8C0';
  const skinShadow = '#DDA37F';
  const outlineColor = '#8B5A3C';

  const centerX = width * 0.5;
  const centerY = height * 0.54;
  const scale = Math.min(width, height) / 310;

  ctx.save();
  ctx.translate(centerX + offsetX * scale, centerY + offsetY * scale);
  if (mirrored) {
    ctx.scale(-1, 1);
  }
  ctx.scale(scale, scale);

  // Subtle floor shadow under wrist
  ctx.beginPath();
  ctx.ellipse(0, 128, 48, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.fill();

  const angleRad = ((activePose.wristAngle + extraAngleDeg) * Math.PI) / 180;
  ctx.rotate(angleRad);

  const pr = activePose.palmWidthRatio;
  const isSideProfile = activePose.orientation === 'three-quarter';

  // Forearm + Wrist base
  const wristGrad = ctx.createLinearGradient(-28, 50, 28, 130);
  wristGrad.addColorStop(0, skinBase);
  wristGrad.addColorStop(1, skinShadow);

  ctx.beginPath();
  ctx.moveTo(-26 * Math.max(0.75, pr), 48);
  ctx.lineTo(-28 * Math.max(0.78, pr), 126);
  ctx.quadraticCurveTo(0, 134, 28 * Math.max(0.78, pr), 126);
  ctx.lineTo(26 * Math.max(0.75, pr), 48);
  ctx.closePath();
  ctx.fillStyle = wristGrad;
  ctx.fill();
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Palm body
  const palmGrad = ctx.createRadialGradient(-10 * pr, -8, 10, 0, 10, 72);
  palmGrad.addColorStop(0, skinHighlight);
  palmGrad.addColorStop(0.65, skinBase);
  palmGrad.addColorStop(1, skinShadow);

  ctx.beginPath();
  ctx.moveTo(-36 * pr, 52);
  ctx.quadraticCurveTo(-48 * pr, 20, -43 * pr, -36);
  ctx.quadraticCurveTo(-24 * pr, -54, 0, -55);
  ctx.quadraticCurveTo(26 * pr, -53, 42 * pr, -34);
  ctx.quadraticCurveTo(46 * pr, 16, 32 * pr, 52);
  ctx.quadraticCurveTo(0, 62, -36 * pr, 52);
  ctx.closePath();
  ctx.fillStyle = palmGrad;
  ctx.fill();
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  // Subtle anatomical palm lines
  if (!isSideProfile) {
    ctx.strokeStyle = 'rgba(130, 82, 58, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-26 * pr, -12);
    ctx.quadraticCurveTo(0, -18, 28 * pr, -6);
    ctx.moveTo(-24 * pr, 12);
    ctx.quadraticCurveTo(-2 * pr, 4, 18 * pr, 22);
    ctx.stroke();
  }

  // Draw thumb behind fingers if layer === 'tucked'
  let thumbRes: FingerRenderResult | null = null;
  if (activePose.thumb.layer === 'tucked') {
    thumbRes = drawThumb(ctx, pr, activePose.thumb, skinBase, skinShadow, outlineColor);
  }

  // Finger root positions (Index -> Pinky)
  const roots = [
    { x: -31 * pr, y: -44, pose: activePose.index, len: [39, 26, 21] as [number, number, number], wid: [9.5, 8.6, 7.6] as [number, number, number] },
    { x: -10 * pr, y: -50, pose: activePose.middle, len: [44, 29, 22] as [number, number, number], wid: [9.8, 8.8, 7.8] as [number, number, number] },
    { x: 12 * pr, y: -46, pose: activePose.ring, len: [40, 26, 21] as [number, number, number], wid: [9.3, 8.4, 7.5] as [number, number, number] },
    { x: 33 * pr, y: -37, pose: activePose.pinky, len: [31, 21, 17] as [number, number, number], wid: [8.4, 7.5, 6.6] as [number, number, number] },
  ];

  // For 'R', draw middle finger slightly behind index finger so the crossing reads cleanly
  const drawOrder = activePose.middle.crossOffset ? [3, 2, 1, 0] : [3, 2, 1, 0];
  const fingerResults: FingerRenderResult[] = [];
  for (const idx of drawOrder) {
    const f = roots[idx];
    const res = drawFinger(
      ctx,
      f.x,
      f.y,
      f.len,
      f.wid,
      f.pose,
      pr,
      isSideProfile,
      skinBase,
      skinShadow,
      outlineColor
    );
    fingerResults[idx] = res;
  }

  // Draw thumb in front or side if not tucked
  if (activePose.thumb.layer !== 'tucked') {
    thumbRes = drawThumb(ctx, pr, activePose.thumb, skinBase, skinShadow, outlineColor);
  }

  // Optional kinematic skeleton guide overlay
  if (showGuides) {
    ctx.save();
    ctx.strokeStyle = 'rgba(29, 78, 216, 0.72)';
    ctx.fillStyle = '#1D4ED8';
    ctx.lineWidth = 1.6;

    const allChains = [...fingerResults, ...(thumbRes ? [thumbRes] : [])];
    for (const chain of allChains) {
      if (!chain) continue;
      ctx.beginPath();
      chain.joints.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      chain.joints.forEach((pt, i) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, i === chain.joints.length - 1 ? 3.5 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  ctx.restore();

  // Dynamic Motion Path Overlays (J & Z trajectories in screen space)
  if (targetPose.motion === 'j-curve') {
    ctx.save();
    ctx.translate(centerX, centerY);
    if (mirrored) ctx.scale(-1, 1);
    ctx.scale(scale, scale);

    // Draw dashed full J path guide
    ctx.beginPath();
    ctx.moveTo(42, -98);
    ctx.quadraticCurveTo(42, 42, -12, 42);
    ctx.quadraticCurveTo(-52, 42, -52, -8);
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(29, 78, 216, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Active traced arc
    if (staticOnly || motionProgress > 0.02) {
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(42, -98);
      ctx.quadraticCurveTo(42, 42, -12, 42);
      ctx.quadraticCurveTo(-52, 42, -52, -8);
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Arrowhead at end of J hook
      ctx.beginPath();
      ctx.moveTo(-52, -14);
      ctx.lineTo(-58, -2);
      ctx.lineTo(-46, -2);
      ctx.closePath();
      ctx.fillStyle = '#1D4ED8';
      ctx.fill();
    }
    ctx.restore();
  } else if (targetPose.motion === 'z-trace') {
    ctx.save();
    ctx.translate(centerX, centerY);
    if (mirrored) ctx.scale(-1, 1);
    ctx.scale(scale, scale);

    ctx.beginPath();
    ctx.moveTo(-56, -86);
    ctx.lineTo(24, -86);
    ctx.lineTo(-48, -16);
    ctx.lineTo(32, -16);
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(29, 78, 216, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (staticOnly || motionProgress > 0.02) {
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(-56, -86);
      ctx.lineTo(24, -86);
      ctx.lineTo(-48, -16);
      ctx.lineTo(32, -16);
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Arrowhead pointing right at end of Z
      ctx.beginPath();
      ctx.moveTo(38, -16);
      ctx.lineTo(26, -22);
      ctx.lineTo(26, -10);
      ctx.closePath();
      ctx.fillStyle = '#1D4ED8';
      ctx.fill();
    }
    ctx.restore();
  }
}
