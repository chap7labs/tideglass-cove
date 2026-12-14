// Angler silhouette, parabolic bending rod with bite snap, tension/strike line, lure, and diegetic sky fight cluster.

import { depthToY, fillDisc, HORIZON_Y, polyPath, STAGE_W, strokeFillText } from './backdropCache.js';

export class RodLineRenderer {
  render(ctx, { spot, castPhysics, fishFight, lureData, hookedPos, time }) {
    const isBite = !fishFight?.active && castPhysics?.phase === 'bite';
    const lean = fishFight?.active ? (fishFight.rodLean ?? 0) : isBite ? 0.14 : 0;
    const biteSnap = isBite ? 0.32 + Math.abs(Math.sin(time * 20)) * 0.24 : 0;
    const bend = fishFight?.active ? (fishFight.rodBend ?? 0.35) : castPhysics?.phase === 'charging' ? 0.25 + castPhysics.chargePower * 0.35 : isBite ? 0.48 + biteSnap : 0.14;
    const anglerX = 158 + lean * 8, anglerY = 258;
    this._drawAngler(ctx, anglerX, anglerY, lean);

    const buttX = anglerX + 16, buttY = anglerY - 26;
    const baseA = -0.82 + lean * 0.22 - (castPhysics?.phase === 'charging' ? castPhysics.chargePower * 0.48 : 0);
    const pts = Array.from({ length: 11 }, (_, i) => {
      const t = i / 10, a = baseA + Math.pow(t, isBite ? 2.25 : 1.75) * (bend * 0.94);
      return [buttX + Math.cos(a) * 108 * t, buttY + Math.sin(a) * 108 * t];
    });
    const tip = pts[pts.length - 1];

    ctx.save(); ctx.lineCap = 'round';
    for (const [col, w] of [['#2d1c12', 4.2], ['#c49654', 1.6]]) { ctx.strokeStyle = col; ctx.lineWidth = w; polyPath(ctx, pts, false); ctx.stroke(); }
    fillDisc(ctx, pts[2][0] + 2, pts[2][1] + 4, 5.5, '#d6a44b');
    if (isBite) {
      ctx.strokeStyle = '#6cf7e6'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(tip[0], tip[1], 11 + Math.sin(time * 24) * 2, -0.35, 1.35); ctx.stroke();
      fillDisc(ctx, tip[0], tip[1], 4.2, '#ffe078');
    }
    ctx.restore();

    if (castPhysics?.phase === 'charging') {
      this._drawCastArc(ctx, tip[0], tip[1], (0.28 + castPhysics.chargePower * 0.62) * STAGE_W, HORIZON_Y);
      this._drawSkyChargeArc(ctx, tip, castPhysics.chargePower);
      return;
    }
    if (castPhysics?.phase === 'airborne') {
      this._drawCastArc(ctx, tip[0], tip[1], castPhysics.targetXNorm * STAGE_W, HORIZON_Y);
      const lx = castPhysics.xNorm * STAGE_W, ly = HORIZON_Y + castPhysics.lureYNorm * STAGE_W * 0.42;
      ctx.strokeStyle = '#d4eef7'; ctx.lineWidth = 1.4; polyPath(ctx, [tip, [lx, ly]], false); ctx.stroke();
      this._drawLure(ctx, lx, ly, lureData, time);
      return;
    }
    if (fishFight?.active && hookedPos) {
      const t = fishFight.tension ?? 0.3, surge = fishFight.state === 'SURGE';
      const entryX = Math.max(tip[0] + 25, hookedPos.x * 0.94 + tip[0] * 0.06), entryY = Math.min(HORIZON_Y + 2, hookedPos.y);
      const jitter = (surge || t > 0.7) ? Math.sin(time * 58) * (2.5 + t * 3) : 0;
      ctx.save(); ctx.strokeStyle = t >= 0.72 || surge ? '#ff554d' : t >= 0.44 ? '#f5bf47' : '#52ebba';
      ctx.lineWidth = t > 0.72 ? 2.4 : 1.7; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
      ctx.quadraticCurveTo((tip[0] + entryX) * 0.5, (tip[1] + entryY) * 0.5 + jitter, entryX, entryY);
      if (hookedPos.y > HORIZON_Y) ctx.lineTo(hookedPos.x, hookedPos.y);
      ctx.stroke(); ctx.restore();
      this._drawDiegeticTensionArc(ctx, tip, fishFight, time);
      return;
    }
    if (castPhysics && ['sinking', 'waiting', 'bite'].includes(castPhysics.phase)) {
      const lx = castPhysics.xNorm * STAGE_W, ly = depthToY(castPhysics.depthM, spot.maxDepth), entryY = HORIZON_Y + Math.sin(lx * 0.022 + time * 2.1) * 2;
      this._drawCastArc(ctx, tip[0], tip[1], lx, entryY, isBite ? 0.54 : 0.34, 88);
      ctx.save();
      if (isBite) {
        const sg = ctx.createLinearGradient(lx, entryY, lx, ly);
        sg.addColorStop(0, 'rgba(255,214,92,0.88)'); sg.addColorStop(0.52, 'rgba(94,247,228,0.94)'); sg.addColorStop(1, 'rgba(255,224,110,0.96)');
        ctx.strokeStyle = 'rgba(94,247,228,0.28)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(lx, entryY); ctx.lineTo(lx, ly); ctx.stroke();
        ctx.strokeStyle = sg; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
        ctx.quadraticCurveTo((tip[0] + lx) * 0.48, Math.max(tip[1] + 20, entryY - 10), lx, entryY); ctx.lineTo(lx, ly); ctx.stroke();
        for (let k = 1; k <= 3; k++) fillDisc(ctx, lx, entryY + (ly - entryY) * (k / 4), 2.8, k % 2 ? '#ffe484' : '#70ffeb');
      } else {
        ctx.strokeStyle = 'rgba(214,240,248,0.78)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
        ctx.quadraticCurveTo((tip[0] + lx) * 0.48, Math.max(tip[1] + 18, entryY - 12), lx, entryY); ctx.lineTo(lx, ly); ctx.stroke();
      }
      ctx.restore();
      this._drawLure(ctx, lx, ly, lureData, time);
    }
  }

  _drawAngler(ctx, x, y, lean) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(lean * 0.08);
    ctx.fillStyle = '#18212b'; ctx.fillRect(-9, -24, 7, 24); ctx.fillRect(2, -24, 7, 24);
    ctx.fillStyle = '#a86f24'; polyPath(ctx, [[-12, -20], [-9, -56], [10, -56], [13, -20]]); ctx.fill();
    ctx.strokeStyle = '#bd7f2b'; ctx.lineWidth = 6; ctx.lineCap = 'round'; polyPath(ctx, [[4, -48], [17, -30]], false); ctx.stroke();
    fillDisc(ctx, 1, -64, 7, '#deb794');
    ctx.fillStyle = '#c48329'; ctx.beginPath(); ctx.ellipse(0, -70, 14, 4, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -71, 7.5, Math.PI, 0); ctx.fill(); ctx.restore();
  }

  _drawCastArc(ctx, x0, y0, x1, y1, alpha = 0.65, lift = 118) {
    ctx.save(); ctx.setLineDash([5, 6]); ctx.strokeStyle = `rgba(255,224,150,${alpha})`; ctx.lineWidth = alpha < 0.5 ? 1.5 : 2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) * 0.5, Math.min(y0, y1) - lift, x1, y1); ctx.stroke(); ctx.restore();
  }

  _drawSkyChargeArc(ctx, tip, power) {
    const cx = Math.max(335, tip[0] + 86), cy = Math.min(185, Math.max(125, tip[1] + 18));
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(12,22,34,0.55)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, 60, -Math.PI * 0.8, Math.PI * 0.15); ctx.stroke();
    ctx.strokeStyle = '#ffcf66'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, cy, 60, -Math.PI * 0.8, -Math.PI * 0.8 + Math.PI * 0.95 * power); ctx.stroke();
    strokeFillText(ctx, `CAST ${Math.round(power * 100)}%`, cx + 18, cy - 8, '800 22px system-ui, sans-serif', '#ffe59c', 'left'); ctx.restore();
  }

  _drawDiegeticTensionArc(ctx, tip, fishFight, time) {
    const cx = Math.max(338, Math.min(430, tip[0] + 92)), cy = 158, r = 68, startA = Math.PI * 0.78, totalA = Math.PI * 1.12;
    const tension = Math.max(0, Math.min(1, fishFight.tension ?? 0.3));
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(6,14,24,0.62)'; ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(cx, cy, r, startA, startA + totalA); ctx.stroke();
    for (const [z0, z1, col] of [[0, 0.45, '#4ee3b5'], [0.45, 0.75, '#f2b744'], [0.75, 1.0, '#ff4d45']]) {
      ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, r, startA + totalA * z0, startA + totalA * z1); ctx.stroke();
    }
    const na = startA + totalA * tension;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#09121c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx + Math.cos(na) * r, cy + Math.sin(na) * r, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    strokeFillText(ctx, `${Math.round(tension * 100)}%`, cx, cy + 8, '800 19px system-ui, sans-serif', tension > 0.72 ? '#ff7d75' : '#f7f2e6', 'center');

    const cues = { SURGE: ['SURGE! · EASE DRAG', '#ff6459'], TIRED: ['TIRED! · REEL IN', '#5cf0c1'], BREACH: [`BREACH! · ${fishFight.breachSide > 0 ? 'LEAN LEFT' : 'LEAN RIGHT'}`, '#ffd45c'] };
    const [cueTitle, cueColor] = cues[fishFight.state] || cues.TIRED;
    const tx = cx + r + 26, pulse = fishFight.state === 'SURGE' ? (0.94 + Math.sin(time * 14) * 0.06) : 1;
    strokeFillText(ctx, fishFight.species?.name?.toUpperCase() || 'HOOKED', tx, cy - 35, '700 12px system-ui, sans-serif', '#f3e7cf', 'left', 4);
    ctx.save(); ctx.translate(tx, cy - 6); ctx.scale(pulse, pulse);
    strokeFillText(ctx, cueTitle, 0, 0, '900 31px system-ui, sans-serif', cueColor, 'left', 6); ctx.restore();

    const stamPct = Math.max(0, Math.min(1, (fishFight.fishStamina ?? 0) / Math.max(1, fishFight.maxStamina ?? 50)));
    const barW = 196, barH = 10, barY = cy + 12;
    ctx.fillStyle = 'rgba(6,13,22,0.78)'; ctx.fillRect(tx, barY, barW, barH);
    const sg = ctx.createLinearGradient(tx, 0, tx + barW, 0);
    sg.addColorStop(0, '#3be89e'); sg.addColorStop(0.58, '#f4b942'); sg.addColorStop(1, '#ff6d4d');
    ctx.fillStyle = sg; ctx.fillRect(tx, barY, barW * stamPct, barH);
    ctx.strokeStyle = 'rgba(235,244,250,0.58)'; ctx.lineWidth = 1.2; ctx.strokeRect(tx, barY, barW, barH);
    strokeFillText(ctx, `STAMINA ${Math.round(stamPct * 100)}% · ${fishFight.distanceM.toFixed(1)}m OUT`, tx + barW + 12, barY + 9, '800 13.5px system-ui, sans-serif', '#eef4f8', 'left', 4);
    ctx.restore();
  }

  _drawLure(ctx, x, y, lureData, time) {
    const cat = lureData?.category || 'popper';
    ctx.save(); ctx.translate(x, y);
    if (cat === 'glow') {
      const r = 18 + Math.sin(time * 5) * 3, g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
      g.addColorStop(0, 'rgba(110,250,225,0.85)'); g.addColorStop(1, 'rgba(110,250,225,0)');
      fillDisc(ctx, 0, 0, r, g); ctx.fillStyle = '#78ffe4'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    } else if (cat === 'spoon') {
      ctx.rotate(Math.sin(time * 6) * 0.35); ctx.fillStyle = '#e5edf2'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (cat === 'jig') {
      fillDisc(ctx, 3, 0, 4.5, '#d6a54b'); ctx.strokeStyle = '#f26a4b'; ctx.lineWidth = 2; polyPath(ctx, [[-10, -3], [0, 0], [-10, 3]], false); ctx.stroke();
    } else {
      ctx.fillStyle = '#e0533c'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f6eedc'; ctx.fillRect(-4, -3, 4, 6);
    }
    ctx.restore();
  }
}
