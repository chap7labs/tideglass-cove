// Animated water surface, volumetric god-rays, depth caustics, splash crown, wake turbulence, and BITE! strike visuals.

import { depthToY, fillDisc, HORIZON_Y, polyPath, STAGE_W, strokeFillText, WATER_BOTTOM_Y } from './backdropCache.js';
import { formatDepthBadge } from '../fishing/castPhysics.js';
import { classifyDepthStrata } from '../data/spots.js';
import { drawFish } from './fishRenderer.js';

export class WaterRenderer {
  constructor() {
    this.splashes = []; this.bubbles = []; this.biteRings = [];
    this.motes = Array.from({ length: 34 }, (_, i) => ({ x: (i * 97) % STAGE_W, y: HORIZON_Y + 24 + ((i * 53) % (WATER_BOTTOM_Y - HORIZON_Y - 40)), r: 1 + (i % 3) * 0.6, a: 0.14 + (i % 4) * 0.06 }));
  }

  spawnSplash(x, intensity = 1) {
    const n = Math.round(9 + intensity * 10);
    for (let i = 0; i < n; i++) {
      const s = (i / Math.max(1, n - 1) - 0.5) * 2;
      this.splashes.push({ x: x + s * 14, y: HORIZON_Y, vx: s * (56 + intensity * 72), vy: -(64 + (1 - Math.abs(s)) * 105 * intensity), life: 0, maxLife: 0.52 + Math.abs(s) * 0.2, r: 2.3 + intensity * 1.5 });
    }
    this.biteRings.push({ x, y: HORIZON_Y + 2, life: 0, maxLife: 0.72, maxR: 44 * intensity, color: 'rgba(235,248,255,0.78)' });
  }

  spawnBubbles(x, y, count = 4) {
    for (let i = 0; i < count; i++) this.bubbles.push({ x: x + (Math.random() - 0.5) * 22, y: y + (Math.random() - 0.5) * 12, vy: -(30 + Math.random() * 30), r: 1.6 + Math.random() * 2.6, life: 0, maxLife: 0.9 + Math.random() * 0.8 });
  }

  triggerBitePulse(x, y) { this.biteRings.push({ x, y, life: 0, maxLife: 0.95, maxR: 72, color: '#ffcf5c' }); this.spawnBubbles(x, y, 8); }

  update(dt, { tide, fightState, lureState, spot }) {
    const driftVx = (tide?.currentDir ?? 1) * (tide?.currentSpeed ?? 1) * 18;
    for (const m of this.motes) m.x = (m.x + driftVx * dt + STAGE_W) % STAGE_W;
    this.splashes = this.splashes.filter((p) => (p.life += dt) < p.maxLife && ((p.x += p.vx * dt), (p.y += p.vy * dt), (p.vy += 260 * dt), true));
    this.bubbles = this.bubbles.filter((b) => (b.life += dt) < b.maxLife && (b.y += b.vy * dt) > HORIZON_Y + 4 && ((b.x += Math.sin(b.life * 7 + b.r) * 10 * dt), true));
    this.biteRings = this.biteRings.filter((r) => (r.life += dt) < r.maxLife);
    if (fightState?.active && Math.random() < dt * (fightState.state === 'SURGE' ? 16 : 5)) {
      this.spawnBubbles(Math.max(240, Math.min(1180, 210 + (fightState.distanceM / Math.max(12, fightState.maxDistanceM)) * 900)), depthToY(fightState.depthM, spot?.maxDepth ?? 14), 1);
    } else if (lureState?.phase === 'sinking' && Math.random() < dt * 4) {
      this.spawnBubbles(lureState.xNorm * STAGE_W, depthToY(lureState.depthM, spot?.maxDepth ?? 14), 1);
    }
  }

  renderSkyEffects(ctx, { spot, tide, time }) {
    if (spot?.id !== 'outer_shelf') return;
    const lx = 1044, ly = 120, sweep = Math.sin(time * 0.55) * 0.34 - 0.12, len = 680;
    const alpha = tide?.isNight ? 0.34 : tide?.id === 'amber_dusk' ? 0.2 : 0.08;
    ctx.save();
    const grad = ctx.createLinearGradient(lx, ly, lx - Math.cos(sweep) * len, ly + Math.sin(sweep) * len);
    grad.addColorStop(0, `rgba(255,236,168,${alpha})`); grad.addColorStop(1, 'rgba(255,236,168,0)');
    ctx.fillStyle = grad;
    polyPath(ctx, [[lx, ly], [lx - Math.cos(sweep - 0.11) * len, Math.min(HORIZON_Y, ly + Math.sin(sweep - 0.11) * len)], [lx - Math.cos(sweep + 0.11) * len, Math.min(HORIZON_Y, ly + Math.sin(sweep + 0.11) * len)]]);
    ctx.fill(); ctx.restore();
  }

  renderWater(ctx, { spot, tide, castPhysics, fishFight, lureData, rodData, hookedPos, time }) {
    // Volumetric underwater god-rays & soft depth caustics
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 230 + time * 18 * (tide?.currentDir ?? 1)) % (STAGE_W + 140)) - 70;
      const g = ctx.createLinearGradient(cx, HORIZON_Y, cx - 68, HORIZON_Y + 260);
      g.addColorStop(0, tide?.isNight ? 'rgba(130,210,255,0.09)' : 'rgba(255,244,200,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      polyPath(ctx, [[cx, HORIZON_Y], [cx + 46, HORIZON_Y], [cx - 24, HORIZON_Y + 265], [cx - 72, HORIZON_Y + 265]]); ctx.fill();
    }
    ctx.strokeStyle = tide?.isNight ? 'rgba(98,210,225,0.07)' : 'rgba(255,238,195,0.08)'; ctx.lineWidth = 2;
    for (let row = 0; row < 3; row++) {
      const baseY = HORIZON_Y + 52 + row * 78;
      ctx.beginPath();
      for (let x = 220; x <= STAGE_W; x += 28) {
        const cy = baseY + Math.sin(x * 0.018 + time * 1.6 + row * 1.9) * 8;
        if (x === 220) ctx.moveTo(x, cy); else ctx.lineTo(x, cy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = tide?.isNight ? 'rgba(142,235,224,0.32)' : 'rgba(220,240,246,0.25)';
    for (const m of this.motes) { ctx.globalAlpha = m.a; fillDisc(ctx, m.x, m.y, m.r); }
    ctx.globalAlpha = 0.22; ctx.fillStyle = tide?.isNight ? '#06131f' : '#0f2430';
    ctx.beginPath(); ctx.moveTo(260, WATER_BOTTOM_Y + 12);
    for (let x = 260; x <= STAGE_W; x += 80) ctx.lineTo(x, WATER_BOTTOM_Y - 14 - Math.abs(Math.sin(x * 0.013)) * 22);
    ctx.lineTo(STAGE_W, WATER_BOTTOM_Y + 12); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Animated surface wave & celestial glint
    ctx.save();
    ctx.strokeStyle = tide?.isNight ? 'rgba(170,218,245,0.45)' : 'rgba(255,244,214,0.56)'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 216; x <= STAGE_W; x += 18) {
      const wy = HORIZON_Y + Math.sin(x * 0.022 + time * 2.1) * 2.4 + Math.cos(x * 0.048 - time * 1.4) * 1.2;
      if (x === 216) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
    }
    ctx.stroke();
    const glintX = tide?.id === 'high_noon' ? 790 : tide?.id === 'lantern_night' ? 905 : 930;
    ctx.fillStyle = tide?.palette?.sunColor ?? '#ffd399';
    for (let i = 0; i < 9; i++) {
      const gw = 44 - i * 3 + Math.sin(time * 3 + i) * 7;
      ctx.globalAlpha = 0.26 - i * 0.024;
      ctx.fillRect(glintX - gw * 0.5 + Math.sin(time * 2.2 + i) * 5, HORIZON_Y + 8 + i * 11, gw, 2.2);
    }
    ctx.restore();

    // Bubbles, splash particles, and explosive SURGE splash crown + wake turbulence
    ctx.save();
    ctx.strokeStyle = 'rgba(220,246,255,0.68)'; ctx.lineWidth = 1.2;
    for (const b of this.bubbles) { ctx.globalAlpha = Math.max(0, 1 - b.life / b.maxLife); ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); }
    for (const p of this.splashes) { ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife); fillDisc(ctx, p.x, p.y, p.r, 'rgba(235,249,255,0.88)'); }
    if (fishFight?.active && (fishFight.state === 'SURGE' || fishFight.breaching) && hookedPos) {
      const isBr = Boolean(fishFight.breaching), sx = hookedPos.breachX ?? Math.max(245, hookedPos.x * 0.94 + 225 * 0.06), sy = HORIZON_Y;
      const haloR = isBr ? 72 : 56, halo = ctx.createRadialGradient(sx, sy - 8, 4, sx, sy - 8, haloR);
      halo.addColorStop(0, isBr ? 'rgba(255,255,255,0.62)' : 'rgba(245,252,255,0.45)'); halo.addColorStop(1, 'rgba(245,252,255,0)');
      fillDisc(ctx, sx, sy - 8, haloR, halo);
      ctx.strokeStyle = 'rgba(248,253,255,0.92)'; ctx.lineWidth = isBr ? 2.8 : 2.4;
      for (const [rx, ry] of (isBr ? [[58, 10], [38, 6.5], [20, 3.5]] : [[44, 8], [28, 5], [14, 2.5]])) {
        ctx.beginPath(); ctx.ellipse(sx, sy + 2, rx, ry, 0, Math.PI, Math.PI * 2); ctx.stroke();
      }
      const rayMax = isBr ? 9 : 7;
      for (let i = -rayMax; i <= rayMax; i++) {
        const a = -Math.PI * 0.5 + i * (isBr ? 0.14 : 0.16), len = (isBr ? 26 : 18) + (rayMax - Math.abs(i)) * (isBr ? 5.2 : 4.2) + Math.sin(time * 24 + i) * 3.5;
        const dx = sx + Math.cos(a) * len * 1.25, dy = sy + Math.sin(a) * len;
        ctx.strokeStyle = 'rgba(242,252,255,0.88)'; ctx.lineWidth = isBr ? 2.1 : 1.7;
        ctx.beginPath(); ctx.moveTo(sx + i * 2.8, sy); ctx.lineTo(dx, dy); ctx.stroke();
        fillDisc(ctx, dx, dy, isBr ? 3.1 : 2.4, '#ffffff');
        if (i % 2 === 0) fillDisc(ctx, dx + Math.cos(a) * 12, dy + Math.sin(a) * 12 - 3, isBr ? 2.4 : 1.8, 'rgba(235,250,255,0.94)');
        if (isBr && i % 3 === 0) fillDisc(ctx, dx + Math.cos(a) * 24, dy + Math.sin(a) * 22 - 6, 1.9, '#ffffff');
      }
      ctx.strokeStyle = 'rgba(220,246,255,0.78)'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 14; i++) {
        const bx = (isBr ? sx - 12 : hookedPos.x - 28) - i * 10, by = (isBr ? sy + 24 + i * 2.4 : hookedPos.y - i * 1.4) + Math.sin(time * 16 + i * 1.2) * 4;
        ctx.globalAlpha = Math.max(0.14, 0.9 - i * 0.055); ctx.beginPath(); ctx.arc(bx, by, Math.max(1.2, 4.4 - i * 0.22), 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();

    // Bite rings, lunging Abyssal Lanternfish striker, and high-contrast BITE! - STRIKE flash
    const isBite = !fishFight?.active && castPhysics?.phase === 'bite';
    if (isBite) {
      const lx = castPhysics.xNorm * STAGE_W, ly = depthToY(castPhysics.depthM, spot.maxDepth);
      if (this.biteRings.length === 0) this.triggerBitePulse(lx, ly);
      for (let i = 0; i < 3; i++) {
        const rad = 22 + i * 24 + Math.sin(time * 4.5 + i) * 2.5, col = i % 2 === 0 ? '#ffcf5c' : '#5ef7e4';
        ctx.save(); ctx.globalAlpha = 0.94 - i * 0.14; ctx.shadowColor = col; ctx.shadowBlur = 10;
        ctx.strokeStyle = col; ctx.lineWidth = 3.8 - i * 0.45;
        ctx.beginPath(); ctx.arc(lx, ly, rad, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (castPhysics.hookedCandidate?.species) {
        const sp = castPhysics.hookedCandidate.species, L = Math.min(118, Math.max(66, (sp.minCm + sp.maxCm) * 1.06));
        drawFish(ctx, sp, { x: lx + L * 0.56, y: ly + 10, lengthPx: L, dir: -1, angle: -0.18, phase: time * 11, flexAmp: 0.2, highlight: true, isNight: tide?.isNight, biteLure: true });
      }
      ctx.save();
      const ty = Math.max(HORIZON_Y + 42, ly - 88);
      const fg = ctx.createRadialGradient(lx, ty - 6, 6, lx, ty - 6, 130);
      fg.addColorStop(0, 'rgba(255,212,92,0.34)'); fg.addColorStop(0.5, 'rgba(94,247,228,0.18)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
      fillDisc(ctx, lx, ty - 6, 130, fg);
      ctx.translate(lx, ty); const p = 1 + Math.sin(time * 16) * 0.04; ctx.scale(p, p);
      strokeFillText(ctx, 'BITE! — STRIKE', 0, 0, '900 34px system-ui, sans-serif', '#ffe173', 'center', 7);
      ctx.restore();
    } else {
      for (const r of this.biteRings) {
        const t = r.life / r.maxLife, rad = 10 + t * r.maxR;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t); ctx.strokeStyle = r.color; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }

    // Right-edge depth markers (suppressed active callout during fight so zero text touches hooked fish)
    const showLureDepth = Boolean(!fishFight?.active && castPhysics && ['sinking', 'waiting', 'bite'].includes(castPhysics.phase));
    const curD = showLureDepth ? castPhysics.depthM : 0, curY = depthToY(curD, spot.maxDepth);
    ctx.save(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (const [depth, label, key] of [[4, '4m SHALLOW', 'surface'], [9, '9m KELP', 'kelp'], [15, '15m REEF', 'reef'], [spot.maxDepth, `${spot.maxDepth}m TRENCH`, 'trench']]) {
      if (depth > spot.maxDepth + 0.1 || (!spot.strataBands[key] && depth !== spot.maxDepth)) continue;
      const y = depthToY(Math.min(depth, spot.maxDepth), spot.maxDepth);
      if (showLureDepth && Math.abs(y - curY) < 24) continue;
      ctx.strokeStyle = 'rgba(210,234,242,0.34)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(STAGE_W - 22, y); ctx.lineTo(STAGE_W - 14, y); ctx.stroke();
      ctx.font = '600 10.5px system-ui, sans-serif'; ctx.fillStyle = 'rgba(214,236,244,0.58)'; ctx.fillText(label, STAGE_W - 26, y);
    }
    if (showLureDepth) {
      const parts = (lureData?.name || '').trim().toUpperCase().split(/\s+/);
      const shortLure = parts.length > 2 ? `${parts[0]} ${parts[parts.length - 1]}` : parts.join(' ');
      if (['waiting', 'bite'].includes(castPhysics.phase) && curD >= 10) {
        const tag = `${curD >= 15 ? 'DEEP JIG' : 'REEF JIG'} · ${formatDepthBadge(curD, classifyDepthStrata(curD))}`;
        strokeFillText(ctx, tag, castPhysics.xNorm * STAGE_W + 18, HORIZON_Y + 74, '800 14px system-ui, sans-serif', '#78ffe4', 'left', 4);
      }
      ctx.strokeStyle = '#ffcf6e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(STAGE_W - 24, curY); ctx.lineTo(STAGE_W - 14, curY); ctx.stroke();
      strokeFillText(ctx, `${formatDepthBadge(curD, classifyDepthStrata(curD))} · ${shortLure} · ${rodData?.lineTestLb ?? 6}lb`, STAGE_W - 28, curY, '700 11.5px system-ui, sans-serif', '#ffe294', 'right', 3);
    }
    ctx.restore();
  }
}
