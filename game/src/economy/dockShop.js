// Dock Shop logic: buying, equipping, and unlocking rods/lines and lures, plus stat delta comparisons.

import { getLureById, getRodById, LURES, RODS } from '../data/gear.js';

export class DockShop {
  constructor(dayState) {
    this.dayState = dayState;
    this.ownedRods = new Set(['cedar_cane']);
    this.ownedLures = new Set(['cork_popper']);
    this.equippedRodId = 'cedar_cane';
    this.equippedLureId = 'cork_popper';
  }

  get equippedRod() { return getRodById(this.equippedRodId); }
  get equippedLure() { return getLureById(this.equippedLureId); }

  getRodStatDeltas(candidateId) {
    const cur = this.equippedRod, next = getRodById(candidateId);
    return {
      Cast: Math.round((next.castPower - cur.castPower) * 100),
      Depth: 0,
      Tension: Math.round((next.tensionLimit - cur.tensionLimit) * 100),
      Visibility: Math.round((next.lineVisibility - cur.lineVisibility) * 100),
    };
  }

  getLureStatDeltas(candidateId) {
    const cur = this.equippedLure, next = getLureById(candidateId);
    return {
      Cast: Math.round((next.castBonus - cur.castBonus) * 100),
      Depth: Number((next.sinkRate - cur.sinkRate).toFixed(2)),
      Tension: 0,
      Attraction: Math.round((next.attraction - cur.attraction) * 100),
    };
  }

  unlockAndEquip(rodId, lureId) {
    if (rodId) { const r = getRodById(rodId); this.ownedRods.add(r.id); this.equippedRodId = r.id; }
    if (lureId) { const l = getLureById(lureId); this.ownedLures.add(l.id); this.equippedLureId = l.id; }
  }

  _buyOrEquip(id, list, owned, eqKey, label) {
    const item = list.find((x) => x.id === id);
    if (!item) return { ok: false, reason: `Unknown ${label}` };
    if (owned.has(item.id)) { this[eqKey] = item.id; return { ok: true, action: 'equipped', item }; }
    if (!this.dayState.spendGold(item.cost)) return { ok: false, reason: 'Insufficient funds', needed: item.cost };
    owned.add(item.id); this[eqKey] = item.id;
    return { ok: true, action: 'purchased', item };
  }

  buyOrEquipRod(rodId) { return this._buyOrEquip(rodId, RODS, this.ownedRods, 'equippedRodId', 'rod'); }
  buyOrEquipLure(lureId) { return this._buyOrEquip(lureId, LURES, this.ownedLures, 'equippedLureId', 'lure'); }
}
