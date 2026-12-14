// Upper-sky minimal telemetry (zero opaque boxes over water) and bottom dock-rail synchronization.

import { SPOTS } from '../data/spots.js';
import { STAGE_W } from './backdropCache.js';

export class HudRenderer {
  constructor() { this.toastText = ''; this.toastTimer = 0; this._lastRailKey = ''; }
  showToast(text, duration = 2.8) { this.toastText = text; this.toastTimer = duration; }
  update(dt) { if (this.toastTimer > 0 && (this.toastTimer = Math.max(0, this.toastTimer - dt)) === 0) this.toastText = ''; }

  renderSkyHud(ctx, { spot, tide, dayState, castPhysics, fishFight, scaleOpen, ledgerOpen }) {
    const bitePct = Math.min(95, Math.round(52 + (tide.biteMultiplier ?? 1) * 29));
    ctx.save(); ctx.textBaseline = 'top'; ctx.shadowColor = 'rgba(4,10,18,0.88)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 1;
    ctx.textAlign = 'left'; ctx.font = '800 17.5px Georgia, serif'; ctx.fillStyle = '#fbf2de';
    ctx.fillText(`${spot.name.toUpperCase()}  ·  ${tide.name.toUpperCase()}`, 24, 18);
    ctx.font = '600 11.5px system-ui, sans-serif'; ctx.fillStyle = 'rgba(235,224,202,0.84)';
    ctx.fillText(`MAX ${spot.maxDepth}m  ·  CURRENT ${spot.currentMultiplier.toFixed(2)}x  ·  BITE ${bitePct}%`, 24, 41);

    ctx.textAlign = 'right'; ctx.font = '800 17.5px system-ui, sans-serif'; ctx.fillStyle = '#ffe59c';
    ctx.fillText(`CREEL ${dayState.creel.length}  ·  $${dayState.totalDayWorth}`, STAGE_W - 24, 18);
    ctx.font = '600 11.5px system-ui, sans-serif'; ctx.fillStyle = 'rgba(235,224,202,0.84)';
    ctx.fillText(`DAY ${dayState.day}  ·  BANK $${dayState.bankroll}  ·  SPECIES ${dayState.discoveredIds.size}/48`, STAGE_W - 24, 41);

    ctx.textAlign = 'center';
    if (this.toastText) {
      ctx.font = '800 15.5px system-ui, sans-serif'; ctx.fillStyle = '#ffdf85'; ctx.fillText(this.toastText, STAGE_W * 0.5, 22);
    } else if (!scaleOpen && !ledgerOpen && !fishFight?.active && castPhysics?.phase !== 'bite') {
      const prompt = castPhysics?.phase === 'idle' ? 'HOLD [SPACE] OR CLICK TO CAST  ·  [L] LEDGER'
        : ['sinking', 'waiting'].includes(castPhysics?.phase) ? 'HOLD [SPACE] TO REEL SLOWLY  ·  WAIT FOR BITE' : '';
      if (prompt) { ctx.font = '700 12.5px system-ui, sans-serif'; ctx.fillStyle = 'rgba(246,238,220,0.84)'; ctx.fillText(prompt, STAGE_W * 0.5, 22); }
    }
    ctx.restore();
  }

  syncDockRail({ spotId, tide, rodData, lureData, muted, castPhase, fightActive, onSelectSpot }) {
    if (typeof document === 'undefined') return;
    const spotsEl = document.getElementById('rail-spots');
    if (spotsEl && spotsEl.childElementCount === 0) {
      SPOTS.forEach((s, idx) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'rail-pill'; b.dataset.spotId = s.id;
        b.innerHTML = `<span class="pill-key">${idx + 1}</span><span>${s.name.split(' ')[1] || s.name}</span>`;
        b.addEventListener('click', () => onSelectSpot?.(s.id)); spotsEl.appendChild(b);
      });
    }
    const key = `${spotId}|${tide.id}|${rodData.id}|${lureData.id}|${muted}|${castPhase}|${fightActive}`;
    if (key === this._lastRailKey) return;
    this._lastRailKey = key;
    if (spotsEl) for (const b of spotsEl.children) b.classList.toggle('active', b.dataset.spotId === spotId);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('rail-tide-label', tide.shortLabel);
    set('rail-gear-summary', `${rodData.name} · ${rodData.lineName} · ${lureData.name}`);
    set('rail-mute-label', muted ? 'MUTED' : 'SOUND');
    set('rail-hint', fightActive ? '[SPACE/HOLD] Reel · [A/D] Lean Rod' : castPhase === 'bite' ? '[SPACE/CLICK] STRIKE NOW!' : '[SPACE/HOLD] Cast & Reel · [A/D] Lean');
  }
}
