// Physical Brass Dock Spring Scale catch-landing overlay with vertical specimen hang and high-contrast placard.

import { drawFish } from './fishRenderer.js';
import { getSpeciesById } from '../data/species.js';
import { fillDisc, roundRect, STAGE_H, STAGE_W } from './backdropCache.js';

export class ScaleOverlay {
  constructor() { this.record = null; this.animTime = 0; }
  open(record) { this.record = record; this.animTime = 0; }
  close() { this.record = null; }
  get isOpen() { return Boolean(this.record); }
  update(dt) { if (this.record) this.animTime += dt; }

  render(ctx, dayState) {
    if (!this.record) return;
    const rec = this.record, species = getSpeciesById(rec.speciesId);
    ctx.save();
    const scrim = ctx.createLinearGradient(0, 0, 0, STAGE_H);
    scrim.addColorStop(0, 'rgba(6,12,20,0.22)'); scrim.addColorStop(0.09, 'rgba(6,12,20,0.46)');
    scrim.addColorStop(0.2, 'rgba(6,12,20,0.62)'); scrim.addColorStop(1, 'rgba(6,12,20,0.68)');
    ctx.fillStyle = scrim; ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    const dialX = 348, dialY = 205, dialR = 112;
    ctx.strokeStyle = '#756858'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(dialX, 0); ctx.lineTo(dialX, dialY - dialR - 34); ctx.stroke();
    ctx.strokeStyle = '#9e824c'; ctx.beginPath(); ctx.arc(dialX, dialY - dialR - 18, 16, 0, Math.PI * 2); ctx.stroke();

    const brass = ctx.createRadialGradient(dialX - 28, dialY - 28, 16, dialX, dialY, dialR + 12);
    brass.addColorStop(0, '#f2d388'); brass.addColorStop(0.6, '#b88739'); brass.addColorStop(1, '#5e4117');
    fillDisc(ctx, dialX, dialY, dialR + 12, brass); fillDisc(ctx, dialX, dialY, dialR - 4, '#f8efd9');
    ctx.strokeStyle = '#755628'; ctx.lineWidth = 2; ctx.stroke();

    const startA = Math.PI * 0.75, sweepA = Math.PI * 1.5;
    ctx.strokeStyle = '#b54335'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(dialX, dialY, dialR - 16, startA + sweepA * (10 / 15), startA + sweepA); ctx.stroke();

    ctx.fillStyle = '#241a10'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let kg = 0; kg <= 15; kg += 0.5) {
      const a = startA + sweepA * (kg / 15), major = kg % 1 === 0;
      ctx.strokeStyle = kg >= 10 ? '#962e23' : '#3b2b1b'; ctx.lineWidth = major ? 2.2 : 1;
      ctx.beginPath(); ctx.moveTo(dialX + Math.cos(a) * (dialR - (major ? 26 : 19)), dialY + Math.sin(a) * (dialR - (major ? 26 : 19)));
      ctx.lineTo(dialX + Math.cos(a) * (dialR - 9), dialY + Math.sin(a) * (dialR - 9)); ctx.stroke();
      if (major && kg % 3 === 0) { ctx.font = '800 13.5px system-ui, sans-serif'; ctx.fillText(String(kg), dialX + Math.cos(a) * (dialR - 40), dialY + Math.sin(a) * (dialR - 40)); }
    }
    ctx.font = '700 9.5px Georgia, serif'; ctx.fillStyle = '#634b31'; ctx.fillText('TIDEGLASS COVE', dialX, dialY - 38);
    ctx.font = '700 9.5px system-ui, sans-serif'; ctx.fillText('SPRING SCALE · KG', dialX, dialY - 18);

    const ease = 1 - Math.pow(1 - Math.min(1, this.animTime / 0.45), 3);
    ctx.save(); ctx.translate(dialX, dialY); ctx.rotate(startA + sweepA * Math.min(1, Math.max(0, rec.weightKg / 15)) * ease);
    ctx.fillStyle = '#1b140e'; ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(dialR - 22, 0); ctx.lineTo(-14, 4); ctx.closePath(); ctx.fill();
    fillDisc(ctx, 0, 0, 9, '#d4a348'); ctx.restore();

    const hookTopY = dialY + dialR + 10, hookY = hookTopY + 46;
    ctx.fillStyle = '#8c6630'; ctx.fillRect(dialX - 8, hookTopY, 16, 22);
    ctx.strokeStyle = '#c4b8a3'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(dialX, hookTopY + 22); ctx.arc(dialX - 2, hookY - 8, 9, -Math.PI * 0.5, Math.PI * 0.95); ctx.stroke();

    ctx.save(); ctx.translate(dialX, hookY - 2); ctx.rotate(Math.sin(this.animTime * 2.2) * 0.04);
    drawFish(ctx, species, { lengthPx: Math.min(256, Math.max(130, 114 + (rec.lengthCm || 50) * 1.1)), verticalHang: true, hanging: true, phase: this.animTime * 2.6, flexAmp: 0.06, isNight: true });
    ctx.restore();

    this._drawPlacard(ctx, rec, dayState);
    ctx.restore();
  }

  _drawPlacard(ctx, rec, dayState) {
    const px = 512, py = 148, pw = 456, ph = 374;
    ctx.fillStyle = '#382517'; roundRect(ctx, px - 8, py - 8, pw + 16, ph + 16, 10); ctx.fill();
    ctx.strokeStyle = '#b38748'; ctx.lineWidth = 2.5; ctx.stroke();
    const pg = ctx.createLinearGradient(0, py, 0, py + ph); pg.addColorStop(0, '#fbf3df'); pg.addColorStop(1, '#e8d4ab');
    ctx.fillStyle = pg; roundRect(ctx, px, py, pw, ph, 6); ctx.fill();
    for (const [rx, ry] of [[px + 12, py + 12], [px + pw - 12, py + 12], [px + 12, py + ph - 12], [px + pw - 12, py + ph - 12]]) fillDisc(ctx, rx, ry, 4, '#c79646');

    const gs = { TROPHY: ['#915108', '#fff8df'], PRIME: ['#195a4d', '#e8faf4'], STANDARD: ['#44535c', '#eef4f7'] };
    const [gBg, gFg] = gs[rec.grade] || gs.STANDARD;
    drawBadge(ctx, px + 26, py + 22, 98, rec.grade, gBg, gFg);
    if (rec.isNewSpecies) drawBadge(ctx, px + 134, py + 22, 120, 'NEW SPECIES!', '#962c22', '#fff5ed');

    ctx.textAlign = 'left'; ctx.fillStyle = '#1b1109'; ctx.font = '800 33px Georgia, serif'; ctx.fillText(rec.name, px + 26, py + 82);
    ctx.fillStyle = '#5a442b'; ctx.font = '700 13px system-ui, sans-serif'; ctx.fillText(`${rec.strata.toUpperCase()} ZONE · ${rec.rarity.toUpperCase()}`, px + 26, py + 107);

    const boxY = py + 126;
    [['WEIGHT', `${rec.weightKg.toFixed(2)} KG`], ['LENGTH', `${rec.lengthCm} CM`], ['DOCK VALUE', `+$${rec.value}`]].forEach(([lbl, val], idx) => {
      const mx = px + 26 + idx * 138;
      ctx.fillStyle = '#f6ebd2'; roundRect(ctx, mx, boxY, 128, 72, 5); ctx.fill();
      ctx.strokeStyle = '#b49869'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#5c462d'; ctx.font = '800 11px system-ui, sans-serif'; ctx.fillText(lbl, mx + 12, boxY + 21);
      ctx.fillStyle = idx === 2 ? '#0e5c3e' : '#180f08'; ctx.font = '900 24px system-ui, sans-serif'; ctx.fillText(val, mx + 12, boxY + 51);
    });

    let infoY = py + 224;
    if (rec.completedOrders?.length) {
      const ord = rec.completedOrders[0];
      ctx.fillStyle = '#1b4f41'; roundRect(ctx, px + 26, infoY - 12, pw - 52, 32, 4); ctx.fill();
      ctx.fillStyle = '#f4fcf9'; ctx.font = '700 12.5px system-ui, sans-serif'; ctx.fillText(`ORDER COMPLETE: ${ord.label} (+$${ord.bonusPayout})`, px + 38, infoY + 4);
      infoY += 40;
    }
    ctx.fillStyle = '#382818'; ctx.font = '700 14.5px system-ui, sans-serif';
    ctx.fillText(`CREEL: ${dayState?.creel?.length ?? 1} FISH  ·  DAY WORTH: $${dayState?.totalDayWorth ?? rec.value}  ·  BANK: $${dayState?.bankroll ?? rec.value}`, px + 26, infoY + 14);

    const btnY = py + ph - 62;
    ctx.fillStyle = '#245746'; roundRect(ctx, px + 26, btnY, pw - 52, 42, 6); ctx.fill();
    ctx.strokeStyle = '#d4a656'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#fdf8ec'; ctx.textAlign = 'center'; ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillText('[SPACE / CLICK] KEEP & CONTINUE', px + pw * 0.5, btnY + 21);
  }
}

function drawBadge(ctx, x, y, w, text, bg, fg) {
  ctx.fillStyle = bg; roundRect(ctx, x, y, w, 25, 4); ctx.fill();
  ctx.fillStyle = fg; ctx.font = '900 12.5px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w * 0.5, y + 12.5);
}
