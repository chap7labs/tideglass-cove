// Offscreen sky + shoreline + water-strata backdrop cache and shared 2D canvas helpers.

import { getSpotById } from '../data/spots.js';
import { getTideById } from '../world/tideClock.js';
import { createRng } from '../world/ecosystem.js';

export const STAGE_W = 1280, STAGE_H = 720, HORIZON_Y = 274, WATER_BOTTOM_Y = 668;

export function depthToY(depthM, maxDepth = 12) {
  return HORIZON_Y + 10 + Math.max(0, Math.min(1, depthM / Math.max(4, maxDepth || 12))) * (WATER_BOTTOM_Y - HORIZON_Y - 26);
}

export function hexAlpha(hex, alpha) {
  const c = (hex || '#88aabb').replace('#', '');
  const n = parseInt(c.length === 3 ? c.replace(/(.)/g, '$1$1') : c, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

export function blendHex(a, b, t) {
  const pa = parseInt((a || '#557788').replace('#', ''), 16), pb = parseInt((b || '#ddeeff').replace('#', ''), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

export function strokeFillText(ctx, text, x, y, font, fill, align = 'left', lw = 4) {
  ctx.font = font; ctx.textAlign = align; ctx.lineWidth = lw;
  ctx.strokeStyle = 'rgba(6,12,20,0.9)'; ctx.strokeText(text, x, y);
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
}

export function polyPath(ctx, pts, close = true) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}

export function fillDisc(ctx, x, y, r, style) {
  if (style) ctx.fillStyle = style;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export class BackdropCache {
  constructor() { this.cache = new Map(); }

  getBackdrop(spotId, tideId) {
    const key = `${spotId}_${tideId}`;
    if (this.cache.has(key)) return this.cache.get(key);
    const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    if (!canvas) return null;
    canvas.width = STAGE_W; canvas.height = STAGE_H;
    this._paint(canvas.getContext('2d'), getSpotById(spotId), getTideById(tideId));
    this.cache.set(key, canvas);
    return canvas;
  }

  _paint(ctx, spot, tide) {
    const pal = tide.palette, key = `${spot.id}_${tide.id}`;
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
    const rng = createRng(h >>> 0);

    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
    sky.addColorStop(0, pal.skyTop); sky.addColorStop(0.68, pal.skyBottom); sky.addColorStop(1, pal.horizonGlow);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, STAGE_W, HORIZON_Y);

    if (tide.isNight) for (let i = 0; i < 72; i++) fillDisc(ctx, rng() * STAGE_W, rng() * (HORIZON_Y - 38), 0.6 + rng() * 1.4, `rgba(225,238,255,${(0.25 + rng() * 0.65).toFixed(2)})`);

    const sunX = tide.id === 'high_noon' ? 790 : tide.id === 'lantern_night' ? 905 : 930;
    const sunY = tide.id === 'high_noon' ? 84 : tide.id === 'lantern_night' ? 92 : tide.id === 'dawn_ebb' ? 216 : 230;
    const orbR = tide.isNight ? 24 : 32;
    const halo = ctx.createRadialGradient(sunX, sunY, orbR * 0.3, sunX, sunY, orbR * 5);
    halo.addColorStop(0, pal.sunColor); halo.addColorStop(0.32, tide.isNight ? 'rgba(180,210,255,0.24)' : 'rgba(255,196,120,0.34)'); halo.addColorStop(1, 'rgba(0,0,0,0)');
    fillDisc(ctx, sunX, sunY, orbR * 5, halo); fillDisc(ctx, sunX, sunY, orbR, pal.sunColor);

    ctx.fillStyle = tide.isNight ? 'rgba(42,68,96,0.24)' : 'rgba(255,240,224,0.2)';
    for (let i = 0; i < 6; i++) {
      const cx = 140 + i * 210 + rng() * 60, cy = 62 + rng() * 115;
      for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(cx + j * 38, cy + (j % 2) * 7, 56 + rng() * 28, 12 + rng() * 7, 0, 0, Math.PI * 2); ctx.fill(); }
    }

    for (const [w, mh, col, a] of [[1280, 52, tide.isNight ? '#0e1d30' : pal.fogColor, 0.55], [640, 38, tide.isNight ? '#0a1626' : '#3a4b5c', 0.5]]) {
      const pts = [[0, HORIZON_Y]];
      for (let i = 0; i <= 10; i++) pts.push([(w * i) / 10, HORIZON_Y - (i === 0 || i === 10 ? 4 : 12 + rng() * mh)]);
      pts.push([w, HORIZON_Y]);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; polyPath(ctx, pts); ctx.fill(); ctx.restore();
    }

    const wg = ctx.createLinearGradient(0, HORIZON_Y, 0, STAGE_H);
    wg.addColorStop(0, pal.waterTop); wg.addColorStop(0.42, blendHex(pal.waterTop, pal.waterDeep, 0.48)); wg.addColorStop(1, pal.waterDeep);
    ctx.fillStyle = wg; ctx.fillRect(0, HORIZON_Y, STAGE_W, STAGE_H - HORIZON_Y);

    const shades = { trench: 'rgba(2,6,14,0.34)', reef: 'rgba(6,18,28,0.2)', kelp: 'rgba(20,62,54,0.16)', surface: 'rgba(130,210,230,0.07)' };
    for (const [k, band] of Object.entries(spot.strataBands)) {
      if (!band) continue;
      const y0 = depthToY(band[0], spot.maxDepth);
      ctx.fillStyle = shades[k]; ctx.fillRect(0, y0, STAGE_W, Math.max(4, depthToY(band[1], spot.maxDepth) - y0));
    }

    ctx.save(); ctx.globalAlpha = tide.isNight ? 0.08 : 0.12;
    for (let i = 0; i < 5; i++) {
      const rx = 310 + i * 190, g = ctx.createLinearGradient(rx, HORIZON_Y, rx - 70, HORIZON_Y + 260);
      g.addColorStop(0, pal.sunColor); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g;
      polyPath(ctx, [[rx, HORIZON_Y], [rx + 66, HORIZON_Y], [rx - 28, HORIZON_Y + 265], [rx - 96, HORIZON_Y + 265]]); ctx.fill();
    }
    ctx.restore();

    const seaPts = [[0, HORIZON_Y + 12], [145, HORIZON_Y + 115], [255, HORIZON_Y + 260], [390, WATER_BOTTOM_Y - 34]];
    for (let x = 440; x <= STAGE_W; x += 90) seaPts.push([x, WATER_BOTTOM_Y + (spot.id === 'outer_shelf' && x > 860 ? 14 : -18 - rng() * 34)]);
    seaPts.push([STAGE_W, STAGE_H], [0, STAGE_H]);
    ctx.fillStyle = tide.isNight ? '#07111a' : '#12222c'; polyPath(ctx, seaPts); ctx.fill();

    if (spot.strataBands.reef) {
      ctx.fillStyle = tide.isNight ? '#112536' : '#1e3947';
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(460 + i * 135 + rng() * 35, WATER_BOTTOM_Y - 26 - rng() * 24, 42 + rng() * 24, 18 + rng() * 14, 0, Math.PI, Math.PI * 2); ctx.fill(); }
    }
    if (['timber_pier', 'kelp_break', 'lantern_shoal'].includes(spot.id)) {
      ctx.strokeStyle = tide.isNight ? 'rgba(32,82,74,0.45)' : 'rgba(54,108,74,0.48)'; ctx.lineWidth = 4;
      for (let i = 0; i < (spot.id === 'kelp_break' ? 16 : 8); i++) {
        const kx = 290 + rng() * 820, kt = HORIZON_Y + 45 + rng() * 140;
        ctx.beginPath(); ctx.moveTo(kx, WATER_BOTTOM_Y - 12); ctx.bezierCurveTo(kx - 22, (WATER_BOTTOM_Y + kt) * 0.5, kx + 24, (WATER_BOTTOM_Y + kt) * 0.35, kx + 6, kt); ctx.stroke();
      }
    }
    if (spot.id === 'sunken_bell') {
      ctx.save(); ctx.translate(820, WATER_BOTTOM_Y - 48); ctx.fillStyle = '#3c4a47';
      ctx.beginPath(); ctx.moveTo(-26, 22); ctx.quadraticCurveTo(-22, -22, 0, -26); ctx.quadraticCurveTo(22, -22, 26, 22); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    if (tide.isNight) for (let i = 0; i < 36; i++) fillDisc(ctx, 260 + rng() * 960, HORIZON_Y + 120 + rng() * 260, 1.2 + rng() * 2, rng() < 0.5 ? 'rgba(92,240,220,0.36)' : 'rgba(130,175,255,0.3)');

    this._drawLandmark(ctx, spot, tide);
    this._drawDock(ctx, spot, tide);
  }

  _drawLandmark(ctx, spot, tide) {
    ctx.fillStyle = tide.isNight ? '#111a26' : '#2c333b';
    if (spot.id === 'kelp_break') {
      for (const [sx, w, h] of [[650, 74, 96], [1035, 86, 118]]) {
        polyPath(ctx, [[sx - w * 0.5, HORIZON_Y + 6], [sx - w * 0.25, HORIZON_Y - h * 0.72], [sx + w * 0.08, HORIZON_Y - h], [sx + w * 0.45, HORIZON_Y - h * 0.4], [sx + w * 0.55, HORIZON_Y + 6]]);
        ctx.fill();
      }
    } else if (spot.id === 'lantern_shoal') {
      ctx.beginPath(); ctx.ellipse(830, HORIZON_Y + 4, 88, 24, 0, Math.PI, Math.PI * 2); ctx.fill();
      this._drawLantern(ctx, 830, HORIZON_Y - 12, tide);
    } else if (spot.id === 'salt_arch') {
      polyPath(ctx, [[740, HORIZON_Y + 8], [768, 178], [818, 126], [912, 108], [1004, 134], [1046, 174], [1165, 198], [1188, HORIZON_Y + 8], [978, HORIZON_Y + 8], [964, 186], [902, 168], [834, 184], [812, HORIZON_Y + 8]]); ctx.fill();
      ctx.fillStyle = tide.isNight ? '#1b2838' : '#4a535c';
      polyPath(ctx, [[820, 134], [912, 114], [996, 140], [1038, 176], [964, 162], [902, 150], [832, 162]]); ctx.fill();
    } else if (spot.id === 'sunken_bell') {
      const bx = 810, by = HORIZON_Y - 6;
      ctx.strokeStyle = '#475259'; ctx.lineWidth = 3; polyPath(ctx, [[bx - 18, by + 10], [bx - 8, by - 46], [bx + 8, by - 46], [bx + 18, by + 10]], false); ctx.stroke();
      ctx.fillStyle = '#384147'; ctx.fillRect(bx - 22, by + 2, 44, 10);
      ctx.fillStyle = '#c48d44'; ctx.beginPath(); ctx.arc(bx, by - 24, 7, Math.PI, 0); ctx.lineTo(bx + 9, by - 14); ctx.lineTo(bx - 9, by - 14); ctx.closePath(); ctx.fill();
    } else if (spot.id === 'outer_shelf') {
      polyPath(ctx, [[920, HORIZON_Y + 6], [985, 224], [1280, 214], [1280, HORIZON_Y + 6]]); ctx.fill();
      const lx = 1044, ly = 223;
      ctx.fillStyle = '#d9d3c5'; polyPath(ctx, [[lx - 15, ly], [lx - 9, ly - 96], [lx + 9, ly - 96], [lx + 15, ly]]); ctx.fill();
      ctx.fillStyle = '#9c362e'; ctx.fillRect(lx - 12, ly - 54, 24, 18);
      ctx.fillStyle = '#202830'; ctx.fillRect(lx - 12, ly - 108, 24, 12);
      ctx.fillStyle = '#ffe596'; ctx.fillRect(lx - 7, ly - 106, 14, 8);
    }
  }

  _drawDock(ctx, spot, tide) {
    const wood = tide.isNight ? '#241811' : '#4a3222';
    for (const px of [44, 122, 198]) { ctx.fillStyle = wood; ctx.fillRect(px - 6, 256, 12, 230); ctx.fillStyle = 'rgba(20,56,48,0.45)'; ctx.fillRect(px - 6, HORIZON_Y, 12, 52); }
    ctx.fillStyle = tide.isNight ? '#332318' : '#664732'; ctx.fillRect(0, 258, 226, 10);
    ctx.fillStyle = wood; ctx.fillRect(0, 268, 226, 8);
    for (const bx of [54, 206]) { ctx.fillStyle = '#382519'; ctx.fillRect(bx - 6, 244, 12, 15); ctx.fillStyle = '#a88c66'; ctx.fillRect(bx - 7, 248, 14, 4); }
    if (spot.id === 'timber_pier' || spot.id === 'lantern_shoal') {
      this._drawLantern(ctx, 76, 258, tide);
      if (spot.id === 'lantern_shoal') this._drawLantern(ctx, 194, 258, tide);
    }
  }

  _drawLantern(ctx, x, baseY, tide) {
    ctx.strokeStyle = '#342318'; ctx.lineWidth = 4; polyPath(ctx, [[x, baseY], [x, baseY - 58], [x + 16, baseY - 58]], false); ctx.stroke();
    const lx = x + 16, ly = baseY - 48, r = tide.isNight || tide.id === 'amber_dusk' ? 48 : 20;
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, r);
    g.addColorStop(0, '#ffe399'); g.addColorStop(0.35, 'rgba(255,174,72,0.48)'); g.addColorStop(1, 'rgba(255,174,72,0)');
    fillDisc(ctx, lx, ly, r, g);
    ctx.fillStyle = '#ffd275'; ctx.fillRect(lx - 4, ly - 5, 8, 10);
  }
}
