// Procedural anatomical fish renderer supporting all 48 coastal, reef, and abyssal species.

import { blendHex, fillDisc, hexAlpha, polyPath } from './backdropCache.js';

export function drawFish(ctx, species, opts = {}) {
  const { x = 0, y = 0, lengthPx = 68, dir = 1, angle = 0, phase = 0, flexAmp = 0.14, alpha = 1, highlight = false, isNight = false, verticalHang = false } = opts;
  const vis = species?.visual ?? {}, shape = vis.shape || 'fusiform', jaw = vis.jaw || 'normal', pattern = vis.pattern || 'stripes';
  const bodyColor = vis.bodyColor || '#5c8299', bellyColor = vis.bellyColor || '#dce7ed', accentColor = vis.accentColor || '#a6d2e8';
  const hasGlow = Boolean(vis.glow), L = Math.max(24, lengthPx), wag = Math.sin(phase) * L * flexAmp * (verticalHang ? 0.25 : 1);

  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
  if (verticalHang) { ctx.rotate(Math.PI / 2); ctx.translate(L * 0.45, 0); } else { ctx.rotate(angle); if (dir < 0) ctx.scale(-1, 1); }

  if (hasGlow) {
    const auraR = L * (isNight ? 0.72 : 0.48), g = ctx.createRadialGradient(0, 0, L * 0.08, 0, 0, auraR);
    g.addColorStop(0, hexAlpha(accentColor, isNight ? 0.42 : 0.22)); g.addColorStop(1, 'rgba(0,0,0,0)'); fillDisc(ctx, 0, 0, auraR, g);
  }
  if (highlight) { ctx.shadowColor = accentColor; ctx.shadowBlur = 12; }

  const dims = { fusiform: [0.23, 0.48, -0.46], deep: [0.34, 0.48, -0.46], elongated: [0.13, 0.54, -0.46], flat: [0.38, 0.42, -0.46], eel: [0.1, 0.46, -0.54], sturgeon: [0.17, 0.54, -0.48] };
  const [bhK, snK, tlK] = dims[shape] || dims.fusiform, bodyH = L * bhK, snoutX = L * snK, tailX = L * tlK, ty = wag * 0.55;

  ctx.fillStyle = hexAlpha(accentColor, jaw === 'fang' && hasGlow ? 0.55 : 0.85); ctx.beginPath();
  if (shape === 'sturgeon') {
    ctx.moveTo(tailX + L * 0.06, -bodyH * 0.22); ctx.quadraticCurveTo(tailX - L * 0.14, -bodyH * 1.15 + ty, tailX - L * 0.25, -bodyH * 1.28 + ty);
    ctx.lineTo(tailX - L * 0.09, -bodyH * 0.15 + ty * 0.6); ctx.lineTo(tailX - L * 0.14, bodyH * 0.62 + ty * 0.5); ctx.quadraticCurveTo(tailX - L * 0.02, bodyH * 0.35, tailX + L * 0.06, bodyH * 0.2);
  } else if (shape === 'eel') {
    ctx.moveTo(tailX + L * 0.1, -bodyH * 0.5); ctx.quadraticCurveTo(tailX - L * 0.12, ty, tailX + L * 0.1, bodyH * 0.5);
  } else {
    const fork = shape === 'fusiform' || shape === 'elongated' ? L * 0.08 : L * 0.02, sp = bodyH * (shape === 'flat' ? 0.72 : 0.92);
    polyPath(ctx, [[tailX + L * 0.04, -bodyH * 0.22], [tailX - L * 0.18, -sp + ty], [tailX - L * 0.18 + fork, ty], [tailX - L * 0.18, sp + ty], [tailX + L * 0.04, bodyH * 0.22]]);
  }
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = hexAlpha(accentColor, jaw === 'fang' ? 0.45 : 0.75); ctx.beginPath();
  if (shape === 'eel') { ctx.moveTo(L * 0.12, -bodyH * 0.65); ctx.quadraticCurveTo(-L * 0.2, -bodyH * 1.35 + wag * 0.2, tailX + L * 0.06, -bodyH * 0.35 + ty * 0.5); ctx.lineTo(tailX + L * 0.06, -bodyH * 0.15); }
  else if (shape === 'sturgeon') polyPath(ctx, [[-L * 0.14, -bodyH * 0.55], [-L * 0.28, -bodyH * 1.2 + ty * 0.3], [-L * 0.34, -bodyH * 0.45]]);
  else { ctx.moveTo(species?.id === 'storm_marlin' ? L * 0.24 : L * 0.12, -bodyH * 0.72); ctx.quadraticCurveTo(0, -(species?.id === 'storm_marlin' ? bodyH * 1.95 : bodyH * 1.18), -L * 0.22, -bodyH * 0.55); }
  ctx.closePath(); ctx.fill();
  if (shape !== 'flat') { polyPath(ctx, [[-L * 0.08, bodyH * 0.66], [-L * 0.24, bodyH * 1.05 + ty * 0.25], [-L * 0.32, bodyH * 0.46]]); ctx.fill(); }

  const bg = ctx.createLinearGradient(0, -bodyH, 0, bodyH);
  bg.addColorStop(0, bodyColor); bg.addColorStop(0.55, blendHex(bodyColor, bellyColor, 0.35)); bg.addColorStop(1, bellyColor);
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
    ctx.moveTo(snoutX, jaw === 'underslung' ? bodyH * 0.1 : 0); ctx.quadraticCurveTo(L * 0.22, -bodyH * 0.96, -L * 0.08, -bodyH * 0.82);
    ctx.quadraticCurveTo(-L * 0.34, -bodyH * 0.55, tailX + L * 0.03, -bodyH * 0.22 + ty * 0.25); ctx.lineTo(tailX + L * 0.03, bodyH * 0.22 + ty * 0.25);
    ctx.quadraticCurveTo(-L * 0.34, bodyH * 0.55, -L * 0.08, bodyH * 0.82); ctx.quadraticCurveTo(L * 0.24, bodyH * 0.94, snoutX, jaw === 'underslung' ? bodyH * 0.18 : 0.08 * bodyH);
  }
  ctx.closePath(); ctx.fill();

  ctx.save(); ctx.clip();
  if (pattern === 'bars') {
    ctx.fillStyle = hexAlpha(accentColor, 0.32); for (let bx = -L * 0.28; bx <= L * 0.22; bx += L * 0.11) ctx.fillRect(bx, -bodyH, L * 0.045, bodyH * 1.45);
  } else if (pattern === 'stripes') {
    ctx.strokeStyle = hexAlpha(accentColor, 0.45); ctx.lineWidth = Math.max(1.2, L * 0.025);
    for (const oy of [-bodyH * 0.3, 0, bodyH * 0.22]) { ctx.beginPath(); ctx.moveTo(-L * 0.36, oy); ctx.quadraticCurveTo(0, oy - bodyH * 0.08, L * 0.3, oy); ctx.stroke(); }
  } else if (pattern === 'spots' || pattern === 'biolum') {
    const col = pattern === 'biolum' ? accentColor : hexAlpha(accentColor, 0.52);
    for (let i = 0; i < (pattern === 'biolum' ? 7 : 9); i++) fillDisc(ctx, -L * 0.28 + (pattern === 'biolum' ? i * L * 0.075 : (i % 5) * L * 0.12), pattern === 'biolum' ? bodyH * 0.26 : -bodyH * 0.42 + Math.floor(i / 5) * bodyH * 0.36, Math.max(1.3, L * 0.026), col);
  } else if (pattern === 'scutes') {
    ctx.fillStyle = accentColor;
    for (let sx = -L * 0.26; sx <= L * 0.22; sx += L * 0.085) for (const [y0, y1] of [[-bodyH * 0.58, -bodyH * 0.85], [0, -bodyH * 0.14], [0, bodyH * 0.14]]) { polyPath(ctx, [[sx - L * 0.024, y0], [sx, y1], [sx + L * 0.024, y0]]); ctx.fill(); }
  }
  ctx.restore();

  if (jaw === 'fang') {
    ctx.strokeStyle = '#eef7ff'; ctx.lineWidth = Math.max(1, L * 0.018); ctx.fillStyle = '#141926';
    polyPath(ctx, [[snoutX * 0.72, bodyH * 0.12], [snoutX * 0.99, bodyH * 0.02], [snoutX * 0.95, bodyH * 0.42]]); ctx.fill();
    for (let i = 0; i < 4; i++) { const fx = snoutX * (0.76 + i * 0.055); ctx.beginPath(); ctx.moveTo(fx, bodyH * 0.08); ctx.lineTo(fx + L * 0.012, bodyH * 0.24); ctx.moveTo(fx + L * 0.01, bodyH * 0.34); ctx.lineTo(fx + L * 0.02, bodyH * 0.18); ctx.stroke(); }
    if (hasGlow && shape === 'deep') { ctx.strokeStyle = hexAlpha(accentColor, 0.75); ctx.beginPath(); ctx.moveTo(L * 0.36, -bodyH * 0.42); ctx.quadraticCurveTo(snoutX * 1.1, -bodyH * 0.78, snoutX * 1.18, -bodyH * 0.12); ctx.stroke(); fillDisc(ctx, snoutX * 1.18, -bodyH * 0.12, Math.max(2.2, L * 0.042), accentColor); }
  }
  if (vis.barbels) {
    ctx.strokeStyle = bellyColor; ctx.lineWidth = Math.max(1, L * 0.016);
    for (let i = 0; i < 2; i++) { const bx = L * (0.34 + i * 0.055); ctx.beginPath(); ctx.moveTo(bx, bodyH * 0.26); ctx.quadraticCurveTo(bx - L * 0.02, bodyH * 0.54, bx - L * 0.04, bodyH * 0.62); ctx.stroke(); }
  }

  ctx.fillStyle = hexAlpha(accentColor, 0.65); polyPath(ctx, [[L * 0.16, bodyH * 0.18], [L * 0.02, bodyH * 0.64], [L * 0.04, bodyH * 0.22]]); ctx.fill();
  ctx.strokeStyle = hexAlpha('#09131c', 0.42); ctx.lineWidth = Math.max(1, L * 0.016); ctx.beginPath(); ctx.arc(L * 0.2, 0, bodyH * 0.44, -Math.PI * 0.35, Math.PI * 0.38); ctx.stroke();

  const eyeX = L * 0.33, eyeY = -bodyH * 0.18, eyeR = Math.max(2, L * (jaw === 'fang' ? 0.052 : 0.042));
  fillDisc(ctx, eyeX, eyeY, eyeR, hasGlow ? accentColor : '#f2d98d');
  fillDisc(ctx, eyeX + eyeR * 0.15, eyeY, eyeR * 0.56, '#090e14');
  fillDisc(ctx, eyeX + eyeR * 0.25, eyeY - eyeR * 0.25, eyeR * 0.24, '#ffffff');
  ctx.restore();
}

export function drawFishThumbnail(canvasOrCtx, species, width = 96, height = 44) {
  let ctx = canvasOrCtx;
  if (canvasOrCtx && typeof canvasOrCtx.getContext === 'function') { canvasOrCtx.width = width; canvasOrCtx.height = height; ctx = canvasOrCtx.getContext('2d'); }
  if (!ctx || !species) return;
  ctx.clearRect(0, 0, width, height);
  drawFish(ctx, species, { x: width * 0.52, y: height * 0.52, lengthPx: Math.min(width * 0.66, 66), phase: 0.4, flexAmp: 0.06, isNight: Boolean(species.visual?.glow) });
}
