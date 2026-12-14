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
  /** Visual stage theme */
  stageTheme?: 'studio-dark' | 'clean-light';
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

function drawVolumetricCapsule(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r1: number,
  r2: number,
  skinHighlight: string,
  skinMid: string,
  skinShadow: string,
  outlineColor: string,
  aoShadow = false
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const buildPath = () => {
    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    const angle = Math.atan2(dy, dx);
    ctx.arc(x2, y2, r2, angle + Math.PI / 2, angle - Math.PI / 2, true);
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, angle - Math.PI / 2, angle + Math.PI / 2, true);
    ctx.closePath();
  };

  if (aoShadow) {
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.36)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;
    buildPath();
    ctx.fillStyle = skinMid;
    ctx.fill();
    ctx.restore();
  }

  // Cross-sectional cylindrical lighting across finger width
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const avgR = (r1 + r2) / 2;
  const cylGrad = ctx.createLinearGradient(
    mx - nx * avgR * 1.15,
    my - ny * avgR * 1.15,
    mx + nx * avgR * 1.15,
    my + ny * avgR * 1.15
  );
  cylGrad.addColorStop(0, skinShadow);
  cylGrad.addColorStop(0.35, skinMid);
  cylGrad.addColorStop(0.7, skinHighlight);
  cylGrad.addColorStop(1, skinShadow);

  buildPath();
  ctx.fillStyle = cylGrad;
  ctx.fill();

  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.35;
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
  palette: {
    highlight: string;
    mid: string;
    shadow: string;
    deepShadow: string;
    outline: string;
  }
): FingerRenderResult {
  const curl = Math.max(0, Math.min(1, pose.curl));
  const hook = pose.hook ?? 0;
  const spread = pose.spread;
  const cross = pose.crossOffset ?? 0;

  if (isSideProfile) {
    const baseAngle = -Math.PI / 2 - 0.35 - curl * 0.65;
    const seg1Bend = baseAngle - hook * 0.55 - curl * 0.45;
    const seg2Bend = seg1Bend - hook * 0.72 - curl * 0.55;

    const p1x = rootX + Math.cos(baseAngle) * lengths[0] * 0.92;
    const p1y = rootY + Math.sin(baseAngle) * lengths[0] * 0.92;
    const p2x = p1x + Math.cos(seg1Bend) * lengths[1] * 0.92;
    const p2y = p1y + Math.sin(seg1Bend) * lengths[1] * 0.92;
    const p3x = p2x + Math.cos(seg2Bend) * lengths[2] * 0.95;
    const p3y = p2y + Math.sin(seg2Bend) * lengths[2] * 0.95;

    drawVolumetricCapsule(
      ctx,
      rootX,
      rootY,
      p1x,
      p1y,
      widths[0],
      widths[1],
      palette.highlight,
      palette.mid,
      palette.shadow,
      palette.outline
    );
    drawVolumetricCapsule(
      ctx,
      p1x,
      p1y,
      p2x,
      p2y,
      widths[1],
      widths[2],
      palette.highlight,
      palette.mid,
      palette.shadow,
      palette.outline
    );
    drawVolumetricCapsule(
      ctx,
      p2x,
      p2y,
      p3x,
      p3y,
      widths[2],
      widths[2] * 0.88,
      palette.highlight,
      palette.mid,
      palette.shadow,
      palette.outline
    );

    ctx.strokeStyle = 'rgba(110, 62, 42, 0.28)';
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

  const baseAngle = -Math.PI / 2 + spread * 0.44;
  const crossShift = cross * 32 * palmRatio;
  const downwardFold = Math.max(0, (curl - 0.35) / 0.65);

  const proxAngle = baseAngle + downwardFold * 0.28;
  const proxLen = lengths[0] * lerp(1, 0.42, curl);

  const p1x = rootX + Math.cos(proxAngle) * proxLen + crossShift * 0.35;
  const p1y = rootY + Math.sin(proxAngle) * proxLen;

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

  const proxTone = curl > 0.5 ? palette.shadow : palette.mid;
  const distalTone = curl > 0.6 ? palette.deepShadow : palette.mid;

  drawVolumetricCapsule(
    ctx,
    rootX,
    rootY,
    p1x,
    p1y,
    widths[0],
    widths[1],
    palette.highlight,
    proxTone,
    palette.shadow,
    palette.outline,
    curl > 0.55
  );
  drawVolumetricCapsule(
    ctx,
    p1x,
    p1y,
    p2x,
    p2y,
    widths[1],
    widths[2],
    palette.highlight,
    palette.mid,
    palette.shadow,
    palette.outline,
    curl > 0.55
  );
  drawVolumetricCapsule(
    ctx,
    p2x,
    p2y,
    p3x,
    p3y,
    widths[2],
    widths[2] * 0.88,
    palette.highlight,
    distalTone,
    palette.shadow,
    palette.outline,
    false
  );

  // Knuckle highlight ridge for curled fingers
  if (curl > 0.55) {
    ctx.beginPath();
    ctx.ellipse(p1x, p1y - 1, widths[1] * 0.62, widths[1] * 0.34, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 240, 230, 0.32)';
    ctx.fill();
  }

  // Nail plate or joint creases
  if (curl > 0.58 || hook > 0.5) {
    ctx.beginPath();
    ctx.ellipse(p3x, p3y + 1, widths[2] * 0.54, widths[2] * 0.44, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FCE8DC';
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 76, 52, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Subtle specular nail gleam
    ctx.beginPath();
    ctx.ellipse(p3x - 1.2, p3y - 0.5, widths[2] * 0.25, widths[2] * 0.14, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(120, 70, 48, 0.26)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(p1x - widths[1] * 0.52, p1y);
    ctx.lineTo(p1x + widths[1] * 0.52, p1y);
    ctx.moveTo(p2x - widths[2] * 0.48, p2y);
    ctx.lineTo(p2x + widths[2] * 0.48, p2y);
    ctx.stroke();
  }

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
  palette: {
    highlight: string;
    mid: string;
    shadow: string;
    outline: string;
  }
): FingerRenderResult {
  const cmcX = -38 * palmRatio;
  const cmcY = 34;
  const tipX = thumb.tipX * 68;
  const tipY = thumb.tipY * 68;

  const midX = lerp(cmcX, tipX, 0.52) - thumb.abduction * 14 - (1 - thumb.flexion) * 8;
  const midY = lerp(cmcY, tipY, 0.48) + thumb.flexion * 10;

  drawVolumetricCapsule(
    ctx,
    cmcX,
    cmcY,
    midX,
    midY,
    13.8,
    11.4,
    palette.highlight,
    palette.mid,
    palette.shadow,
    palette.outline,
    thumb.layer === 'front'
  );
  drawVolumetricCapsule(
    ctx,
    midX,
    midY,
    tipX,
    tipY,
    11.4,
    9.6,
    palette.highlight,
    palette.mid,
    palette.shadow,
    palette.outline,
    false
  );

  // Subtle thumb pad / nail contour
  ctx.beginPath();
  ctx.ellipse(tipX, tipY, 5.2, 4.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 240, 232, 0.48)';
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
  const {
    progress,
    mirrored = false,
    showGuides = false,
    staticOnly = false,
    stageTheme = 'studio-dark',
  } = options;

  const isDarkStage = stageTheme === 'studio-dark';
  ctx.clearRect(0, 0, width, height);

  if (isDarkStage) {
    // Rich obsidian-slate studio backdrop with subtle key light vignette
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#0B1220');
    bgGrad.addColorStop(1, '#121D33');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle studio dot matrix
    ctx.fillStyle = 'rgba(148, 163, 184, 0.11)';
    const step = 24;
    for (let x = step; x < width; x += step) {
      for (let y = step; y < height; y += step) {
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }

    // Soft spotlight aura behind hand
    const spot = ctx.createRadialGradient(
      width * 0.48,
      height * 0.45,
      10,
      width * 0.5,
      height * 0.48,
      width * 0.46
    );
    spot.addColorStop(0, 'rgba(56, 189, 248, 0.13)');
    spot.addColorStop(0.5, 'rgba(29, 78, 216, 0.06)');
    spot.addColorStop(1, 'rgba(11, 18, 32, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, width, height);
  } else {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#F1F5F9');
    bgGrad.addColorStop(1, '#E8EEF7');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
  }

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
      const formT = Math.min(1, progress / 0.42);
      activePose = interpolatePose(NEUTRAL_POSE, targetPose, formT);
      const settle = progress > 0.42 ? Math.sin(((progress - 0.42) / 0.58) * Math.PI) * 1.5 : 0;
      offsetY = -settle;
    }
  }

  const palette = {
    highlight: '#F9D6BE',
    mid: '#EDC0A0',
    shadow: '#D59C79',
    deepShadow: '#BE8260',
    outline: isDarkStage ? 'rgba(62, 34, 22, 0.72)' : '#8B5A3C',
  };

  const centerX = width * 0.5;
  const centerY = height * 0.53;
  const scale = Math.min(width, height) / 310;

  ctx.save();
  ctx.translate(centerX + offsetX * scale, centerY + offsetY * scale);
  if (mirrored) {
    ctx.scale(-1, 1);
  }
  ctx.scale(scale, scale);

  const angleRad = ((activePose.wristAngle + extraAngleDeg) * Math.PI) / 180;
  ctx.rotate(angleRad);

  const pr = activePose.palmWidthRatio;
  const isSideProfile = activePose.orientation === 'three-quarter';

  // Forearm + Wrist with studio shadow
  const wristGrad = ctx.createLinearGradient(-28, 50, 28, 128);
  wristGrad.addColorStop(0, palette.mid);
  wristGrad.addColorStop(1, palette.shadow);

  ctx.beginPath();
  ctx.moveTo(-25 * Math.max(0.75, pr), 48);
  ctx.lineTo(-27 * Math.max(0.78, pr), 108);
  ctx.quadraticCurveTo(0, 114, 27 * Math.max(0.78, pr), 108);
  ctx.lineTo(25 * Math.max(0.75, pr), 48);
  ctx.closePath();
  ctx.fillStyle = wristGrad;
  ctx.fill();
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Tailored slate studio sleeve cuff at wrist base
  ctx.beginPath();
  ctx.moveTo(-30 * Math.max(0.78, pr), 102);
  ctx.quadraticCurveTo(0, 108, 30 * Math.max(0.78, pr), 102);
  ctx.lineTo(34 * Math.max(0.8, pr), 146);
  ctx.lineTo(-34 * Math.max(0.8, pr), 146);
  ctx.closePath();
  const cuffGrad = ctx.createLinearGradient(-34, 102, 34, 146);
  cuffGrad.addColorStop(0, '#334155');
  cuffGrad.addColorStop(1, '#1E293B');
  ctx.fillStyle = cuffGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Palm body with directional volumetric lighting
  const palmGrad = ctx.createRadialGradient(-12 * pr, -12, 8, 2, 12, 74);
  palmGrad.addColorStop(0, palette.highlight);
  palmGrad.addColorStop(0.62, palette.mid);
  palmGrad.addColorStop(1, palette.shadow);

  ctx.save();
  if (isDarkStage) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
  }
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
  ctx.restore();

  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Thenar eminence (thumb muscle pad) subtle highlight & palm creases
  if (!isSideProfile) {
    const thenarGrad = ctx.createRadialGradient(-20 * pr, 20, 4, -20 * pr, 20, 30);
    thenarGrad.addColorStop(0, 'rgba(255, 232, 215, 0.35)');
    thenarGrad.addColorStop(1, 'rgba(255, 232, 215, 0)');
    ctx.fillStyle = thenarGrad;
    ctx.beginPath();
    ctx.ellipse(-18 * pr, 22, 22 * pr, 26, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(115, 65, 42, 0.24)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-26 * pr, -12);
    ctx.quadraticCurveTo(0, -18, 28 * pr, -6);
    ctx.moveTo(-24 * pr, 12);
    ctx.quadraticCurveTo(-2 * pr, 4, 18 * pr, 22);
    ctx.stroke();
  }

  let thumbRes: FingerRenderResult | null = null;
  if (activePose.thumb.layer === 'tucked') {
    thumbRes = drawThumb(ctx, pr, activePose.thumb, palette);
  }

  const roots = [
    { x: -31 * pr, y: -44, pose: activePose.index, len: [39, 26, 21] as [number, number, number], wid: [9.5, 8.6, 7.6] as [number, number, number] },
    { x: -10 * pr, y: -50, pose: activePose.middle, len: [44, 29, 22] as [number, number, number], wid: [9.8, 8.8, 7.8] as [number, number, number] },
    { x: 12 * pr, y: -46, pose: activePose.ring, len: [40, 26, 21] as [number, number, number], wid: [9.3, 8.4, 7.5] as [number, number, number] },
    { x: 33 * pr, y: -37, pose: activePose.pinky, len: [31, 21, 17] as [number, number, number], wid: [8.4, 7.5, 6.6] as [number, number, number] },
  ];

  const drawOrder = [3, 2, 1, 0];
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
      palette
    );
    fingerResults[idx] = res;
  }

  if (activePose.thumb.layer !== 'tucked') {
    thumbRes = drawThumb(ctx, pr, activePose.thumb, palette);
  }

  // Luminous vector joint guide overlay
  if (showGuides) {
    ctx.save();
    ctx.strokeStyle = isDarkStage ? 'rgba(56, 189, 248, 0.85)' : 'rgba(29, 78, 216, 0.78)';
    ctx.fillStyle = isDarkStage ? '#38BDF8' : '#1D4ED8';
    ctx.lineWidth = 1.8;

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
        ctx.arc(pt.x, pt.y, i === chain.joints.length - 1 ? 3.8 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  ctx.restore();

  // Dynamic Motion Path Overlays (J & Z glowing sky-blue trajectories)
  const trailColor = isDarkStage ? '#38BDF8' : '#1D4ED8';
  const trailDim = isDarkStage ? 'rgba(56, 189, 248, 0.35)' : 'rgba(29, 78, 216, 0.3)';

  if (targetPose.motion === 'j-curve') {
    ctx.save();
    ctx.translate(centerX, centerY);
    if (mirrored) ctx.scale(-1, 1);
    ctx.scale(scale, scale);

    ctx.beginPath();
    ctx.moveTo(42, -98);
    ctx.quadraticCurveTo(42, 42, -12, 42);
    ctx.quadraticCurveTo(-52, 42, -52, -8);
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = trailDim;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    if (staticOnly || motionProgress > 0.02) {
      ctx.setLineDash([]);
      ctx.save();
      if (isDarkStage) {
        ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(42, -98);
      ctx.quadraticCurveTo(42, 42, -12, 42);
      ctx.quadraticCurveTo(-52, 42, -52, -8);
      ctx.strokeStyle = trailColor;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.moveTo(-52, -15);
      ctx.lineTo(-58, -2);
      ctx.lineTo(-46, -2);
      ctx.closePath();
      ctx.fillStyle = trailColor;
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
    ctx.strokeStyle = trailDim;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    if (staticOnly || motionProgress > 0.02) {
      ctx.setLineDash([]);
      ctx.save();
      if (isDarkStage) {
        ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(-56, -86);
      ctx.lineTo(24, -86);
      ctx.lineTo(-48, -16);
      ctx.lineTo(32, -16);
      ctx.strokeStyle = trailColor;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.moveTo(39, -16);
      ctx.lineTo(26, -22);
      ctx.lineTo(26, -10);
      ctx.closePath();
      ctx.fillStyle = trailColor;
      ctx.fill();
    }
    ctx.restore();
  }
}
