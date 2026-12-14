// Physical Brass Dock Spring Scale catch-landing overlay with vertical specimen hang and timber/parchment placard.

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
    scrim.addColorStop(0, 'rgba(6,12,20,0.2)'); scrim.addColorStop(0.09, 'rgba(6,12,20,0.44)');
    scrim.addColorStop(0.2, 'rgba(6,12,20,0.6)'); scrim.addColorStop(1, 'rgba(6,12,20,0.65)');
    ctx.fillStyle = scrim; ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    const dialX = 348, dialY = 205, dialR = 112;
    ctx.strokeStyle = '#756858'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(dialX, 0); ctx.lineTo(dialX, dialY - dialR - 34); ctx.stroke();
    ctx.strokeStyle = '#9e824c'; ctx.beginPath(); ctx.arc(dialX, dialY - dialR - 18, 16, 0, Math.PI * 2); ctx.stroke();

    const brass = ctx.createRadialGradient(dialX - 28, dialY - 28, 16, dialX, dialY, dialR + 12);
    brass.addColorStop(0, '#f2d388'); brass.addColorStop(0.6, '#b88739'); brass.addColorStop(1, '#5e4117');
    fillDisc(ctx, dialX, dialY, dialR + 12, brass); fillDisc(ctx, dialX, dialY, dialR - 4, '#f5ebd3');
    ctx.strokeStyle = '#755628'; ctx.lineWidth = 2; ctx.stroke();

    const startA = Math.PI * 0.75, sweepA = Math.PI * 1.5;
    ctx.strokeStyle = '#b54335'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(dialX, dialY, dialR - 16, startA + sweepA * (10 / 15), startA + sweepA); ctx.stroke();

    ctx.fillStyle = '#2d2116'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let kg = 0; kg <= 15; kg += 0.5) {
      const a = startA + sweepA * (kg / 15), major = kg % 1 === 0;
      ctx.strokeStyle = kg >= 10 ? '#962e23' : '#3b2b1b'; ctx.lineWidth = major ? 2.2 : 1;
      ctx.beginPath(); ctx.moveTo(dialX + Math.cos(a) * (dialR - (major ? 26 : 19)), dialY + Math.sin(a) * (dialR - (major ? 26 : 19)));
      ctx.lineTo(dialX + Math.cos(a) * (dialR - 9), dialY + Math.sin(a) * (dialR - 9)); ctx.stroke();
      if (major && kg % 3 === 0) { ctx.font = '700 13px system-ui, sans-serif'; ctx.fillText(String(kg), dialX + Math.cos(a) * (dialR - 40), dialY + Math.sin(a) * (dialR - 40)); }
    }
    ctx.font = '700 9.5px Georgia, serif'; ctx.fillStyle = '#6b5338'; ctx.fillText('TIDEGLASS COVE', dialX, dialY - 36);
    ctx.font = '700 9.5px system-ui, sans-serif'; ctx.fillText('SPRING SCALE · KG', dialX, dialY - 20);

    const ease = 1 - Math.pow(1 - Math.min(1, this.animTime / 0.45), 3);
    ctx.save(); ctx.translate(dialX, dialY); ctx.rotate(startA + sweepA * Math.min(1, Math.max(0, rec.weightKg / 15)) * ease);
    ctx.fillStyle = '#201812'; ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(dialR - 22, 0); ctx.lineTo(-14, 4); ctx.closePath(); ctx.fill();
    fillDisc(ctx, 0, 0, 9, '#d4a348'); ctx.restore();

    const hookTopY = dialY + dialR + 10, hookY = hookTopY + 46;
    ctx.fillStyle = '#8c6630'; ctx.fillRect(dialX - 8, hookTopY, 16, 22);
    ctx.strokeStyle = '#c4b8a3'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(dialX, hookTopY + 22); ctx.arc(dialX - 2, hookY - 8, 9, -Math.PI * 0.5, Math.PI * 0.95); ctx.stroke();

    ctx.save(); ctx.translate(dialX, hookY - 2); ctx.rotate(Math.sin(this.animTime * 2.2) * 0.04);
    drawFish(ctx, species, { lengthPx: Math.min(250, Math.max(125, 110 + (rec.lengthCm || 50) * 1.1)), verticalHang: true, phase: this.animTime * 2.6, flexAmp: 0.06, isNight: true });
    ctx.restore();

    this._drawPlacard(ctx, rec, dayState);
    ctx.restore();
  }

  _drawPlacard(ctx, rec, dayState) {
    const px = 512, py = 148, pw = 456, ph = 374;
    ctx.fillStyle = '#3c291b'; roundRect(ctx, px - 8, py - 8, pw + 16, ph + 16, 10); ctx.fill();
    ctx.strokeStyle = '#a87d44'; ctx.lineWidth = 2.5; ctx.stroke();
    const pg = ctx.createLinearGradient(0, py, 0, py + ph); pg.addColorStop(0, '#f7edd6'); pg.addColorStop(1, '#e6d4ae');
    ctx.fillStyle = pg; roundRect(ctx, px, py, pw, ph, 6); ctx.fill();
    for (const [rx, ry] of [[px + 12, py + 12], [px + pw - 12, py + 12], [px + 12, py + ph - 12], [px + pw - 12, py + ph - 12]]) fillDisc(ctx, rx, ry, 4, '#c79646');

    const gs = { TROPHY: ['#9e6314', '#fff5d6'], PRIME: ['#1f6356', '#e8faf4'], STANDARD: ['#4b5a63', '#eef4f7'] };
    const [gBg, gFg] = gs[rec.grade] || gs.STANDARD;
    drawBadge(ctx, px + 26, py + 24, 92, rec.grade, gBg, gFg);
    if (rec.isNewSpecies) drawBadge(ctx, px + 128, py + 24, 118, 'NEW SPECIES!', '#9c3227', '#fff5ed');

    ctx.textAlign = 'left'; ctx.fillStyle = '#24180f'; ctx.font = '700 32px Georgia, serif'; ctx.fillText(rec.name, px + 26, py + 82);
    ctx.fillStyle = '#695238'; ctx.font = '600 13px system-ui, sans-serif'; ctx.fillText(`${rec.strata.toUpperCase()} ZONE · ${rec.rarity.toUpperCase()}`, px + 26, py + 108);

    const boxY = py + 130;
    [['WEIGHT', `${rec.weightKg.toFixed(2)} kg`], ['LENGTH', `${rec.lengthCm} cm`], ['DOCK VALUE', `+$${rec.value}`]].forEach(([lbl, val], idx) => {
      const mx = px + 26 + idx * 138;
      ctx.fillStyle = '#efe2c5'; roundRect(ctx, mx, boxY, 128, 66, 5); ctx.fill();
      ctx.strokeStyle = '#c9b186'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#6e563b'; ctx.font = '700 11px system-ui, sans-serif'; ctx.fillText(lbl, mx + 12, boxY + 20);
      ctx.fillStyle = idx === 2 ? '#186647' : '#21160d'; ctx.font = '800 22px system-ui, sans-serif'; ctx.fillText(val, mx + 12, boxY + 46);
    });

    let infoY = py + 224;
    if (rec.completedOrders?.length) {
      const ord = rec.completedOrders[0];
      ctx.fillStyle = '#215446'; roundRect(ctx, px + 26, infoY - 12, pw - 52, 32, 4); ctx.fill();
      ctx.fillStyle = '#f2fcf8'; ctx.font = '700 12.5px system-ui, sans-serif'; ctx.fillText(`ORDER COMPLETE: ${ord.label} (+$${ord.bonusPayout})`, px + 38, infoY + 4);
      infoY += 40;
    }
    ctx.fillStyle = '#473624'; ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(`CREEL: ${dayState?.creel?.length ?? 1} FISH  ·  DAY WORTH: $${dayState?.totalDayWorth ?? rec.value}  ·  BANK: $${dayState?.bankroll ?? rec.value}`, px + 26, infoY + 14);

    const btnY = py + ph - 62;
    ctx.fillStyle = '#295d4c'; roundRect(ctx, px + 26, btnY, pw - 52, 42, 6); ctx.fill();
    ctx.strokeStyle = '#d4a656'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fdf8ec'; ctx.textAlign = 'center'; ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillText('[SPACE / CLICK] KEEP & CONTINUE', px + pw * 0.5, btnY + 21);
  }
}

function drawBadge(ctx, x, y, w, text, bg, fg) {
  ctx.fillStyle = bg; roundRect(ctx, x, y, w, 24, 4); ctx.fill();
  ctx.fillStyle = fg; ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w * 0.5, y + 12);
}
