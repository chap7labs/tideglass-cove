// Animated water surface, caustics, splashes, wake bubbles, BITE! strike rings, and diegetic reef depth markers.

import { depthToY, fillDisc, HORIZON_Y, polyPath, STAGE_W, strokeFillText, WATER_BOTTOM_Y } from './backdropCache.js';
import { formatDepthBadge } from '../fishing/castPhysics.js';
import { classifyDepthStrata } from '../data/spots.js';

export class WaterRenderer {
  constructor() {
    this.splashes = []; this.bubbles = []; this.biteRings = [];
    this.motes = Array.from({ length: 34 }, (_, i) => ({ x: (i * 97) % STAGE_W, y: HORIZON_Y + 24 + ((i * 53) % (WATER_BOTTOM_Y - HORIZON_Y - 40)), r: 1 + (i % 3) * 0.6, a: 0.14 + (i % 4) * 0.06 }));
  }

  spawnSplash(x, intensity = 1) {
    const n = Math.round(7 + intensity * 8);
    for (let i = 0; i < n; i++) {
      const s = (i / Math.max(1, n - 1) - 0.5) * 2;
      this.splashes.push({ x: x + s * 12, y: HORIZON_Y, vx: s * (48 + intensity * 65), vy: -(55 + (1 - Math.abs(s)) * 90 * intensity), life: 0, maxLife: 0.48 + Math.abs(s) * 0.18, r: 2.2 + intensity * 1.4 });
    }
    this.biteRings.push({ x, y: HORIZON_Y + 2, life: 0, maxLife: 0.7, maxR: 38 * intensity, color: 'rgba(235,248,255,0.75)' });
  }

  spawnBubbles(x, y, count = 4) {
    for (let i = 0; i < count; i++) this.bubbles.push({ x: x + (Math.random() - 0.5) * 18, y: y + (Math.random() - 0.5) * 10, vy: -(28 + Math.random() * 28), r: 1.5 + Math.random() * 2.5, life: 0, maxLife: 0.9 + Math.random() * 0.8 });
  }

  triggerBitePulse(x, y) { this.biteRings.push({ x, y, life: 0, maxLife: 0.95, maxR: 64, color: '#ffcf5c' }); this.spawnBubbles(x, y, 6); }

  update(dt, { tide, fightState, lureState, spot }) {
    const driftVx = (tide?.currentDir ?? 1) * (tide?.currentSpeed ?? 1) * 18;
    for (const m of this.motes) m.x = (m.x + driftVx * dt + STAGE_W) % STAGE_W;
    this.splashes = this.splashes.filter((p) => (p.life += dt) < p.maxLife && ((p.x += p.vx * dt), (p.y += p.vy * dt), (p.vy += 260 * dt), true));
    this.bubbles = this.bubbles.filter((b) => (b.life += dt) < b.maxLife && (b.y += b.vy * dt) > HORIZON_Y + 4 && ((b.x += Math.sin(b.life * 7 + b.r) * 10 * dt), true));
    this.biteRings = this.biteRings.filter((r) => (r.life += dt) < r.maxLife);
    if (fightState?.active && Math.random() < dt * (fightState.state === 'SURGE' ? 14 : 5)) {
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
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 230 + time * 18 * (tide?.currentDir ?? 1)) % (STAGE_W + 140)) - 70;
      const g = ctx.createLinearGradient(cx, HORIZON_Y, cx - 40, HORIZON_Y + 155);
      g.addColorStop(0, tide?.isNight ? 'rgba(155,205,255,0.08)' : 'rgba(255,246,210,0.09)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      polyPath(ctx, [[cx, HORIZON_Y], [cx + 38, HORIZON_Y], [cx - 10, HORIZON_Y + 155], [cx - 48, HORIZON_Y + 155]]); ctx.fill();
    }
    ctx.fillStyle = tide?.isNight ? 'rgba(142,235,224,0.32)' : 'rgba(220,240,246,0.25)';
    for (const m of this.motes) { ctx.globalAlpha = m.a; fillDisc(ctx, m.x, m.y, m.r); }
    ctx.restore();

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

    ctx.save();
    ctx.strokeStyle = 'rgba(220,246,255,0.65)'; ctx.lineWidth = 1.2;
    for (const b of this.bubbles) { ctx.globalAlpha = Math.max(0, 1 - b.life / b.maxLife); ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); }
    for (const p of this.splashes) { ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife); fillDisc(ctx, p.x, p.y, p.r, 'rgba(235,249,255,0.85)'); }
    if (fishFight?.active && fishFight.state === 'SURGE' && hookedPos) {
      const sx = hookedPos.x, sy = HORIZON_Y;
      ctx.strokeStyle = 'rgba(244,251,255,0.78)'; ctx.lineWidth = 2;
      for (const [rx, ry] of [[34, 6], [20, 3.5]]) { ctx.beginPath(); ctx.ellipse(sx - 6, sy + 2, rx, ry, 0, Math.PI, Math.PI * 2); ctx.stroke(); }
      for (let i = -4; i <= 4; i++) {
        const a = -Math.PI * 0.5 + i * 0.24, len = 14 + (4 - Math.abs(i)) * 4.5 + Math.sin(time * 22 + i) * 3;
        const dx = sx + Math.cos(a) * len * 1.15, dy = sy + Math.sin(a) * len;
        ctx.strokeStyle = 'rgba(235,248,255,0.75)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(sx + i * 3, sy); ctx.lineTo(dx, dy); ctx.stroke();
        fillDisc(ctx, dx, dy, 2.2, '#f5fbff');
      }
      ctx.strokeStyle = 'rgba(220,246,255,0.72)'; ctx.lineWidth = 1.3;
      for (let i = 0; i < 11; i++) {
        const bx = hookedPos.x - 24 - i * 11, by = hookedPos.y - i * 1.6 + Math.sin(time * 16 + i * 1.3) * 4;
        ctx.globalAlpha = 0.86 - i * 0.065; ctx.beginPath(); ctx.arc(bx, by, 3.8 - i * 0.2, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();

    const isBite = !fishFight?.active && castPhysics?.phase === 'bite';
    if (isBite && this.biteRings.length === 0) this.triggerBitePulse(castPhysics.xNorm * STAGE_W, depthToY(castPhysics.depthM, spot.maxDepth));
    for (const r of this.biteRings) {
      const t = r.life / r.maxLife, rad = 10 + t * r.maxR;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t); ctx.strokeStyle = r.color; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(r.x, r.y, rad * 0.62, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    if (isBite) {
      ctx.save();
      ctx.translate(castPhysics.xNorm * STAGE_W, Math.max(HORIZON_Y + 34, depthToY(castPhysics.depthM, spot.maxDepth) - 28));
      const p = 1 + Math.sin(time * 16) * 0.08; ctx.scale(p, p);
      strokeFillText(ctx, 'BITE! STRIKE [SPACE]', 0, 0, '800 24px system-ui, sans-serif', '#ffd65c', 'center', 5);
      ctx.restore();
    }

    const showLureDepth = Boolean(!fishFight?.active && castPhysics && ['sinking', 'waiting', 'bite'].includes(castPhysics.phase));
    const curD = showLureDepth ? castPhysics.depthM : 0;
    const curY = depthToY(curD, spot.maxDepth);
    ctx.save();
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (const [depth, label, key] of [[4, '4m SHALLOW', 'surface'], [9, '9m KELP', 'kelp'], [15, '15m REEF', 'reef'], [spot.maxDepth, `${spot.maxDepth}m TRENCH`, 'trench']]) {
      if (depth > spot.maxDepth + 0.1 || (!spot.strataBands[key] && depth !== spot.maxDepth)) continue;
      const y = depthToY(Math.min(depth, spot.maxDepth), spot.maxDepth);
      if (showLureDepth && Math.abs(y - curY) < 24) continue;
      ctx.strokeStyle = 'rgba(210,234,242,0.34)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(STAGE_W - 22, y); ctx.lineTo(STAGE_W - 14, y); ctx.stroke();
      ctx.font = '600 10.5px system-ui, sans-serif'; ctx.fillStyle = 'rgba(214,236,244,0.55)'; ctx.fillText(label, STAGE_W - 26, y);
    }
    if (showLureDepth) {
      const parts = (lureData?.name || '').trim().toUpperCase().split(/\s+/);
      const shortLure = parts.length > 2 ? `${parts[0]} ${parts[parts.length - 1]}` : parts.join(' ');
      ctx.strokeStyle = '#ffcf6e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(STAGE_W - 24, curY); ctx.lineTo(STAGE_W - 14, curY); ctx.stroke();
      strokeFillText(ctx, `${formatDepthBadge(curD, classifyDepthStrata(curD))} · ${shortLure} · ${rodData?.lineTestLb ?? 6}lb`, STAGE_W - 28, curY, '700 11.5px system-ui, sans-serif', '#ffe294', 'right', 3);
    }
    ctx.restore();
  }
}
