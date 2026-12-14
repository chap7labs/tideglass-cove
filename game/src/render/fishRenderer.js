// Multi-layer painterly anatomical fish renderer for all 48 coastal, reef, and abyssal species.

import { blendHex, fillDisc, hexAlpha, polyPath } from './backdropCache.js';

function drawFinRays(ctx, ox, oy, tips, strokeCol, width = 1) {
  ctx.save();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (const [tx, ty] of tips) { ctx.moveTo(ox, oy); ctx.lineTo(tx, ty); }
  ctx.stroke();
  ctx.restore();
}

export function drawFish(ctx, species, opts = {}) {
  const {
    x = 0, y = 0, lengthPx = 68, dir = 1, angle = 0, phase = 0, flexAmp = 0.14,
    alpha = 1, highlight = false, isNight = false, verticalHang = false,
    isHooked = false, surgeIntensity = 0, biteLure = false, hanging = false, arch = 0,
  } = opts;
  const vis = species?.visual ?? {}, shape = vis.shape || 'fusiform', jaw = vis.jaw || 'normal', pattern = vis.pattern || 'stripes';
  const bodyColor = vis.bodyColor || '#5c8299', bellyColor = vis.bellyColor || '#dce7ed', accentColor = vis.accentColor || '#a6d2e8';
  const hasGlow = Boolean(vis.glow), surge = isHooked ? Math.max(0.35, surgeIntensity || 0.75) : surgeIntensity;
  const L = Math.max(24, lengthPx) * (isHooked ? 1.25 : 1);
  const wag = (arch ? Math.sin(phase) * 0.45 + 0.65 * arch : Math.sin(phase)) * L * (flexAmp + surge * 0.12) * (verticalHang ? 0.22 : 1);
  const ty = wag * (isHooked ? 0.92 : 0.58);

  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
  if (verticalHang) { ctx.rotate(Math.PI / 2); ctx.translate(L * 0.45, 0); } else { ctx.rotate(angle); if (dir < 0) ctx.scale(-1, 1); }

  if (hasGlow) {
    const auraR = L * (isNight ? 0.78 : 0.5), g = ctx.createRadialGradient(0, 0, L * 0.08, 0, 0, auraR);
    g.addColorStop(0, hexAlpha(accentColor, isNight ? 0.44 : 0.22)); g.addColorStop(1, 'rgba(0,0,0,0)'); fillDisc(ctx, 0, 0, auraR, g);
  }
  if (highlight || isHooked) { ctx.shadowColor = isHooked ? '#ffd480' : accentColor; ctx.shadowBlur = isHooked ? 14 : 10; }

  const dims = { fusiform: [0.23, 0.48, -0.46], deep: [0.34, 0.48, -0.46], elongated: [0.13, 0.54, -0.46], flat: [0.38, 0.42, -0.46], eel: [0.1, 0.46, -0.54], sturgeon: [0.17, 0.54, -0.48] };
  const [bhK, snK, tlK] = dims[shape] || dims.fusiform, bodyH = L * bhK, snoutX = L * snK, tailX = L * tlK;

  if (isHooked && surge > 0.2) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(225,248,255,${0.42 - i * 0.08})`; ctx.lineWidth = Math.max(1.2, L * (0.022 - i * 0.003));
      ctx.beginPath(); ctx.moveTo(tailX - L * 0.14, ty + (i - 1.5) * bodyH * 0.28);
      ctx.quadraticCurveTo(tailX - L * 0.34, ty * 1.4 + (i - 1.5) * bodyH * 0.48, tailX - L * (0.56 + i * 0.08), -ty * 0.5 + (i - 1.5) * bodyH * 0.22);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Caudal (tail) fin with translucent gradient & fin rays
  const finAlpha = jaw === 'fang' && hasGlow ? 0.6 : 0.8;
  const tailGrad = ctx.createLinearGradient(tailX + L * 0.05, 0, tailX - L * 0.24, ty);
  tailGrad.addColorStop(0, hexAlpha(bodyColor, 0.88)); tailGrad.addColorStop(1, hexAlpha(accentColor, finAlpha * 0.65));
  ctx.fillStyle = tailGrad; ctx.beginPath();
  if (shape === 'sturgeon') {
    ctx.moveTo(tailX + L * 0.06, -bodyH * 0.22); ctx.quadraticCurveTo(tailX - L * 0.14, -bodyH * 1.2 + ty, tailX - L * 0.27, -bodyH * 1.35 + ty);
    ctx.lineTo(tailX - L * 0.09, -bodyH * 0.15 + ty * 0.6); ctx.lineTo(tailX - L * 0.15, bodyH * 0.64 + ty * 0.5); ctx.quadraticCurveTo(tailX - L * 0.02, bodyH * 0.35, tailX + L * 0.06, bodyH * 0.2);
  } else if (shape === 'eel') {
    ctx.moveTo(tailX + L * 0.1, -bodyH * 0.5); ctx.quadraticCurveTo(tailX - L * 0.14, ty, tailX + L * 0.1, bodyH * 0.5);
  } else {
    const fork = shape === 'fusiform' || shape === 'elongated' ? L * 0.09 : L * 0.02, sp = bodyH * (shape === 'flat' ? 0.76 : isHooked ? 1.06 : 0.94);
    polyPath(ctx, [[tailX + L * 0.04, -bodyH * 0.22], [tailX - L * 0.2, -sp + ty], [tailX - L * 0.19 + fork, ty], [tailX - L * 0.2, sp + ty], [tailX + L * 0.04, bodyH * 0.22]]);
  }
  ctx.closePath(); ctx.fill();
  const rayCol = hexAlpha(bellyColor, 0.34);
  if (shape !== 'eel') {
    const sp = bodyH * (shape === 'sturgeon' ? 1.05 : 0.78);
    drawFinRays(ctx, tailX + L * 0.02, ty * 0.25, [[-0.17, -0.9], [-0.15, -0.45], [-0.13, 0], [-0.15, 0.45], [-0.16, 0.8]].map(([dx, ky]) => [tailX + L * dx, ky * sp + ty * 0.9]), rayCol, Math.max(0.8, L * 0.009));
  }

  // Sculpted dorsal crest + anal/pelvic fins with fine rays
  const crestH = isHooked ? 1.48 : species?.id === 'storm_marlin' ? 1.95 : 1.18;
  ctx.fillStyle = hexAlpha(accentColor, jaw === 'fang' ? 0.45 : 0.66); ctx.beginPath();
  if (shape === 'eel') {
    ctx.moveTo(L * 0.12, -bodyH * 0.65); ctx.quadraticCurveTo(-L * 0.2, -bodyH * 1.38 + wag * 0.2, tailX + L * 0.06, -bodyH * 0.35 + ty * 0.5); ctx.lineTo(tailX + L * 0.06, -bodyH * 0.15);
  } else if (shape === 'sturgeon') {
    polyPath(ctx, [[-L * 0.13, -bodyH * 0.52], [-L * 0.28, -bodyH * 1.26 + ty * 0.3], [-L * 0.34, -bodyH * 0.45]]);
  } else {
    ctx.moveTo(species?.id === 'storm_marlin' ? L * 0.24 : L * 0.14, -bodyH * 0.72);
    ctx.quadraticCurveTo(isHooked ? -L * 0.02 : 0, -bodyH * crestH, -L * 0.23, -bodyH * 0.52);
  }
  ctx.closePath(); ctx.fill();
  if (shape !== 'eel') {
    const dBaseY = -bodyH * 0.66, dTopY = -bodyH * (shape === 'sturgeon' ? 1.12 : crestH * 0.9);
    drawFinRays(ctx, -L * 0.04, dBaseY, [[-0.08, 0.92], [-0.13, 0.96], [-0.18, 0.88], [-0.23, 0.72]].map(([rx, k]) => [L * rx, dTopY * k]), rayCol, Math.max(0.8, L * 0.008));
  }
  if (shape !== 'flat') {
    ctx.fillStyle = hexAlpha(accentColor, 0.58);
    polyPath(ctx, [[-L * 0.08, bodyH * 0.64], [-L * 0.24, bodyH * 1.08 + ty * 0.25], [-L * 0.32, bodyH * 0.45]]); ctx.fill();
    drawFinRays(ctx, -L * 0.14, bodyH * 0.58, [[-0.2, 0.96], [-0.25, 0.92], [-0.29, 0.72]].map(([rx, k]) => [L * rx, bodyH * k + ty * 0.2]), rayCol, Math.max(0.7, L * 0.008));
    polyPath(ctx, [[L * 0.04, bodyH * 0.68], [-L * 0.05, bodyH * 1.02], [-L * 0.09, bodyH * 0.66]]); ctx.fill();
  }

  // Multi-stop dorsal-to-belly vertical body gradient
  const bg = ctx.createLinearGradient(0, -bodyH, 0, bodyH);
  bg.addColorStop(0, blendHex(bodyColor, '#070f18', 0.4));
  bg.addColorStop(0.28, bodyColor);
  bg.addColorStop(0.56, blendHex(bodyColor, accentColor, 0.34));
  bg.addColorStop(0.8, blendHex(accentColor, bellyColor, 0.58));
  bg.addColorStop(1, blendHex(bellyColor, '#ffffff', 0.22));
  ctx.fillStyle = bg; ctx.beginPath();
  if (shape === 'sturgeon') {
    ctx.moveTo(snoutX + L * 0.05, 0); ctx.quadraticCurveTo(L * 0.34, -bodyH * 0.42, L * 0.08, -bodyH * 0.72);
    ctx.quadraticCurveTo(-L * 0.22, -bodyH * 0.62, tailX + L * 0.04, -bodyH * 0.18 + ty * 0.3); ctx.lineTo(tailX + L * 0.04, bodyH * 0.18 + ty * 0.3);
    ctx.quadraticCurveTo(-L * 0.2, bodyH * 0.58, L * 0.16, bodyH * 0.58); ctx.quadraticCurveTo(L * 0.38, bodyH * 0.3, snoutX + L * 0.05, 0);
  } else if (shape === 'eel') {
    const wm = Math.sin(phase + 1.2) * bodyH * 0.85;
    ctx.moveTo(snoutX, 0); ctx.bezierCurveTo(L * 0.2, -bodyH, -L * 0.1, -bodyH + wm, tailX + L * 0.05, ty * 0.6); ctx.bezierCurveTo(-L * 0.1, bodyH + wm, L * 0.2, bodyH, snoutX, 0);
  } else if (jaw === 'elongated') {
    ctx.moveTo(snoutX + L * 0.12, -bodyH * 0.06); ctx.lineTo(L * 0.34, -bodyH * 0.42);
    ctx.quadraticCurveTo(0, -bodyH * 0.92, tailX + L * 0.04, -bodyH * 0.22 + ty * 0.25); ctx.lineTo(tailX + L * 0.04, bodyH * 0.22 + ty * 0.25);
    ctx.quadraticCurveTo(0, bodyH * 0.86, L * 0.34, bodyH * 0.36); ctx.lineTo(snoutX + L * 0.12, bodyH * 0.06);
  } else {
    const aLift = arch ? -bodyH * 0.16 * arch : 0;
    ctx.moveTo(snoutX, jaw === 'underslung' ? bodyH * 0.1 : -bodyH * 0.04); ctx.quadraticCurveTo(L * 0.22, -bodyH * 0.98 + aLift, -L * 0.08, -bodyH * 0.82 + aLift * 0.7);
    ctx.quadraticCurveTo(-L * 0.34, -bodyH * 0.55 + ty * 0.22, tailX + L * 0.03, -bodyH * 0.22 + ty * 0.36); ctx.lineTo(tailX + L * 0.03, bodyH * 0.22 + ty * 0.36);
    ctx.quadraticCurveTo(-L * 0.34, bodyH * 0.55 + ty * 0.22, -L * 0.08, bodyH * 0.82 + aLift * 0.45); ctx.quadraticCurveTo(L * 0.24, bodyH * 0.94 + aLift * 0.3, snoutX, jaw === 'underslung' ? bodyH * 0.2 : 0.12 * bodyH);
  }
  ctx.closePath(); ctx.fill();

  // Species markings clipped to body + metallic lateral line shimmer
  ctx.save(); ctx.clip();
  if (pattern === 'bars') {
    for (let bx = -L * 0.28; bx <= L * 0.22; bx += L * 0.1) {
      ctx.fillStyle = hexAlpha(accentColor, 0.34); polyPath(ctx, [[bx, -bodyH], [bx + L * 0.042, -bodyH], [bx + L * 0.03, bodyH * 0.55], [bx + L * 0.01, bodyH * 0.55]]); ctx.fill();
    }
  } else if (pattern === 'stripes') {
    ctx.strokeStyle = hexAlpha(accentColor, 0.5); ctx.lineWidth = Math.max(1.2, L * 0.026);
    for (const oy of [-bodyH * 0.32, 0, bodyH * 0.22]) { ctx.beginPath(); ctx.moveTo(-L * 0.38, oy); ctx.quadraticCurveTo(0, oy - bodyH * 0.08, L * 0.3, oy); ctx.stroke(); }
  } else if (pattern === 'spots' || pattern === 'biolum') {
    const col = pattern === 'biolum' ? accentColor : hexAlpha(accentColor, 0.52);
    for (let i = 0; i < (pattern === 'biolum' ? 8 : 10); i++) {
      const px = -L * 0.3 + (pattern === 'biolum' ? i * L * 0.072 : (i % 5) * L * 0.12), py = pattern === 'biolum' ? bodyH * (0.24 + (i % 2) * 0.16) : -bodyH * 0.42 + Math.floor(i / 5) * bodyH * 0.36;
      fillDisc(ctx, px, py, Math.max(1.3, L * 0.025), col);
    }
  } else if (pattern === 'scutes') {
    for (let sx = -L * 0.28; sx <= L * 0.22; sx += L * 0.082) {
      for (const [y0, y1] of [[-bodyH * 0.54, -bodyH * 0.88], [0, -bodyH * 0.17], [bodyH * 0.46, bodyH * 0.64]]) {
        ctx.fillStyle = blendHex(accentColor, '#ffffff', 0.28); polyPath(ctx, [[sx - L * 0.026, y0], [sx, y1], [sx + L * 0.026, y0]]); ctx.fill();
        ctx.strokeStyle = hexAlpha('#18242e', 0.42); ctx.lineWidth = Math.max(0.8, L * 0.009); ctx.stroke();
      }
    }
  }
  // Subtle upper-spine rim highlight + metallic lateral line
  ctx.strokeStyle = hexAlpha('#fff8e6', 0.28); ctx.lineWidth = Math.max(1.1, L * 0.015);
  ctx.beginPath(); ctx.moveTo(L * 0.32, -bodyH * 0.58); ctx.quadraticCurveTo(0, -bodyH * 0.86, tailX + L * 0.05, -bodyH * 0.2 + ty * 0.2); ctx.stroke();
  const latG = ctx.createLinearGradient(-L * 0.35, 0, L * 0.24, 0);
  latG.addColorStop(0, hexAlpha(accentColor, 0.15)); latG.addColorStop(0.55, hexAlpha('#ffffff', 0.45)); latG.addColorStop(1, hexAlpha(accentColor, 0.18));
  ctx.strokeStyle = latG; ctx.lineWidth = Math.max(1, L * 0.014);
  ctx.beginPath(); ctx.moveTo(L * 0.18, -bodyH * 0.08); ctx.quadraticCurveTo(-L * 0.08, -bodyH * 0.14, tailX + L * 0.06, ty * 0.22); ctx.stroke();
  ctx.restore();

  // Open jaw, needle fangs, bioluminescent esca, and hooked lure glint
  if (jaw === 'fang' || isHooked || biteLure) {
    ctx.fillStyle = '#0e1522';
    polyPath(ctx, [[snoutX * 0.66, bodyH * 0.06], [snoutX * 1.01, -bodyH * 0.04], [snoutX * 0.94, bodyH * 0.44]]); ctx.fill();
    if (jaw === 'fang') {
      ctx.strokeStyle = '#f2f9ff'; ctx.lineWidth = Math.max(1, L * 0.018);
      for (let i = 0; i < 4; i++) {
        const fx = snoutX * (0.72 + i * 0.062);
        ctx.beginPath(); ctx.moveTo(fx, bodyH * 0.04); ctx.lineTo(fx + L * 0.014, bodyH * 0.24);
        ctx.moveTo(fx + L * 0.01, bodyH * 0.38); ctx.lineTo(fx + L * 0.022, bodyH * 0.18); ctx.stroke();
      }
      if (hasGlow) {
        ctx.strokeStyle = hexAlpha(accentColor, 0.85); ctx.lineWidth = Math.max(1.1, L * 0.015);
        ctx.beginPath(); ctx.moveTo(L * 0.32, -bodyH * 0.46); ctx.quadraticCurveTo(snoutX * 1.12, -bodyH * 0.84, snoutX * 1.2, -bodyH * 0.14); ctx.stroke();
        fillDisc(ctx, snoutX * 1.2, -bodyH * 0.14, Math.max(2.6, L * 0.046), accentColor);
        fillDisc(ctx, snoutX * 1.2, -bodyH * 0.14, Math.max(1.2, L * 0.02), '#ffffff');
      }
    }
    if (isHooked || biteLure) {
      const hx = snoutX * 0.98, hy = bodyH * 0.14;
      ctx.strokeStyle = '#e8f4fa'; ctx.lineWidth = Math.max(1.4, L * 0.018);
      ctx.beginPath(); ctx.arc(hx + L * 0.02, hy + L * 0.02, Math.max(3, L * 0.045), -0.3, Math.PI * 1.15); ctx.stroke();
      fillDisc(ctx, hx + L * 0.04, hy - L * 0.02, Math.max(2.4, L * 0.032), biteLure ? '#78ffe4' : '#ffcf6e');
      fillDisc(ctx, hx + L * 0.04, hy - L * 0.02, Math.max(1.1, L * 0.014), '#ffffff');
    }
  }
  if (vis.barbels) {
    ctx.strokeStyle = bellyColor; ctx.lineWidth = Math.max(1, L * 0.016);
    for (let i = 0; i < 2; i++) { const bx = L * (0.34 + i * 0.055); ctx.beginPath(); ctx.moveTo(bx, bodyH * 0.26); ctx.quadraticCurveTo(bx - L * 0.02, bodyH * 0.54, bx - L * 0.04, bodyH * 0.62); ctx.stroke(); }
  }

  // Rayed pectoral fin + curved operculum gill plate
  ctx.fillStyle = hexAlpha(accentColor, 0.62); polyPath(ctx, [[L * 0.17, bodyH * 0.16], [0, bodyH * 0.66], [L * 0.04, bodyH * 0.22]]); ctx.fill();
  drawFinRays(ctx, L * 0.14, bodyH * 0.2, [[0.03, 0.56], [0.05, 0.45], [0.06, 0.34]].map(([rx, ky]) => [L * rx, bodyH * ky]), rayCol, Math.max(0.7, L * 0.008));
  ctx.strokeStyle = hexAlpha('#08121b', 0.48); ctx.lineWidth = Math.max(1.1, L * 0.016); ctx.beginPath(); ctx.arc(L * 0.21, 0, bodyH * 0.44, -Math.PI * 0.35, Math.PI * 0.38); ctx.stroke();
  ctx.strokeStyle = hexAlpha(bellyColor, 0.35); ctx.lineWidth = Math.max(0.8, L * 0.01); ctx.beginPath(); ctx.arc(L * 0.22, 0, bodyH * 0.44, -Math.PI * 0.28, Math.PI * 0.3); ctx.stroke();

  // Glossy layered eye
  const eyeX = L * 0.33, eyeY = -bodyH * 0.18, eyeR = Math.max(2.1, L * (jaw === 'fang' ? 0.054 : 0.044));
  fillDisc(ctx, eyeX, eyeY, eyeR * 1.16, 'rgba(6,12,20,0.55)');
  fillDisc(ctx, eyeX, eyeY, eyeR, hasGlow ? accentColor : '#f2d98d');
  fillDisc(ctx, eyeX + eyeR * 0.14, eyeY, eyeR * 0.56, '#090e14');
  fillDisc(ctx, eyeX + eyeR * 0.28, eyeY - eyeR * 0.28, eyeR * 0.26, '#ffffff');

  // Glistening falling water droplets when hanging on the Brass Scale
  if (hanging) {
    for (const [dx, dy, dr] of [[snoutX + L * 0.08, bodyH * 0.1, 3.2], [snoutX + L * 0.16, bodyH * 0.18, 2.3], [L * 0.04, bodyH * 0.85, 2.5], [-L * 0.18, -bodyH * 0.95, 2.2]]) {
      ctx.fillStyle = 'rgba(210,244,255,0.82)'; ctx.beginPath(); ctx.moveTo(dx - dr, dy); ctx.quadraticCurveTo(dx + dr * 1.8, dy - dr * 0.8, dx + dr * 2.1, dy); ctx.quadraticCurveTo(dx + dr * 1.8, dy + dr * 0.8, dx - dr, dy); ctx.fill();
      fillDisc(ctx, dx + dr * 0.6, dy - dr * 0.22, dr * 0.32, '#ffffff');
    }
  }
  ctx.restore();
}

export function drawFishThumbnail(canvasOrCtx, species, width = 96, height = 44) {
  let ctx = canvasOrCtx;
  if (canvasOrCtx && typeof canvasOrCtx.getContext === 'function') { canvasOrCtx.width = width; canvasOrCtx.height = height; ctx = canvasOrCtx.getContext('2d'); }
  if (!ctx || !species) return;
  ctx.clearRect(0, 0, width, height);
  drawFish(ctx, species, { x: width * 0.52, y: height * 0.52, lengthPx: Math.min(width * 0.68, 66), phase: 0.4, flexAmp: 0.06, isNight: Boolean(species.visual?.glow) });
}
