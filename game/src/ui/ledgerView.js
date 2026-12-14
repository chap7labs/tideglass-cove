// Unified Dock Ledger & Tackle Shop modal displaying Orders, Species Log thumbnails, and Rod/Lure upgrades simultaneously.

import { SPECIES } from '../data/species.js';
import { LURES, RODS } from '../data/gear.js';
import { drawFishThumbnail } from '../render/fishRenderer.js';

export class LedgerView {
  constructor(container, { dayState, dockShop, onClose, onEndDay, onGearChanged }) {
    this.container = container; this.dayState = dayState; this.dockShop = dockShop;
    this.onClose = onClose; this.onEndDay = onEndDay; this.onGearChanged = onGearChanged;
    this.isOpen = false; this.notice = '';
  }

  open() {
    this.isOpen = true; this.notice = ''; this.render();
    if (this.container) { this.container.classList.remove('hidden'); this.container.setAttribute('aria-hidden', 'false'); }
  }

  close() {
    this.isOpen = false;
    if (this.container) { this.container.classList.add('hidden'); this.container.setAttribute('aria-hidden', 'true'); }
  }

  render() {
    if (!this.container) return;
    const ds = this.dayState, shop = this.dockShop, orders = ds.activeOrders;
    const sortedSp = [...SPECIES].sort((a, b) => (ds.discoveredIds.has(a.id) ? 0 : 1) - (ds.discoveredIds.has(b.id) ? 0 : 1));
    const rods = sortShop(RODS, shop.equippedRodId, shop.ownedRods, ds.bankroll);
    const lures = sortShop(LURES, shop.equippedLureId, shop.ownedLures, ds.bankroll);

    this.container.innerHTML = `<div class="ledger-header">
      <div class="ledger-title-wrap"><h2>DOCK LEDGER &amp; TACKLE SHOP</h2><div class="ledger-subtitle">Tideglass Cove Harbormaster Log · Day ${ds.day}</div></div>
      <div class="ledger-metrics"><div class="metric-chip">DAY WORTH: <strong>$${ds.totalDayWorth}</strong></div><div class="metric-chip"><strong>${ds.creel.length}</strong> CATCHES · <strong>${ds.totalDayWeightKg.toFixed(1)} kg</strong></div><div class="metric-chip">BANKROLL: <strong>$${ds.bankroll}</strong></div></div>
      <div class="ledger-header-btns"><button type="button" class="timber-btn" id="btn-end-day">End Day &amp; Bank</button><button type="button" class="timber-btn secondary" id="btn-close-ledger">Close [ESC]</button></div>
    </div><div class="ledger-scope-banner">6 WATERS · 4 TIDES · 48 SPECIES · 24 RODS · 24 LURES · 24 ORDERS</div><div class="ledger-body">
      <div class="parchment-col ledger-left">
        <div class="panel-box orders-panel"><div class="panel-head"><h3>ACTIVE DOCK ORDERS</h3><span class="panel-badge">${ds.completedOrderIds.size}/24 COMPLETED</span></div>
          <div class="orders-list">${orders.slice(0, 2).map((o) => { const p = ds.getOrderProgress(o.id); return `<div class="order-row"><span class="order-label">${o.label}</span><span class="order-meta"><span class="order-prog">${p.current}/${p.required}</span><span class="order-bonus">+$${o.bonusPayout}</span></span></div>`; }).join('') || '<div class="order-row"><span class="order-label">All 24 Harbor Orders Fulfilled!</span></div>'}</div>
        </div>
        <div class="panel-box species-panel grow"><div class="panel-head"><h3>SPECIES FIELD LOG</h3><span class="panel-badge">${ds.discoveredIds.size}/48 LOGGED</span></div>
          ${this.notice ? `<div class="day-toast">${this.notice}</div>` : ''}
          <div class="scroll-list"><div class="species-grid">${sortedSp.map((sp) => { const found = ds.discoveredIds.has(sp.id), pb = ds.personalBestBySpecies.get(sp.id); return `<div class="species-card ${found ? '' : 'unknown'}"><canvas class="species-thumb" width="96" height="44" data-species="${found ? sp.id : ''}"></canvas><div class="species-name">${found ? sp.name : 'Undiscovered'}</div><div class="species-pb">${found && pb ? `${pb.weightKg.toFixed(2)} kg · ${pb.grade}` : sp.strata.toUpperCase()}</div></div>`; }).join('')}</div></div>
        </div>
      </div>
      <div class="parchment-col"><div class="shop-split">
        <div class="panel-box"><div class="panel-head"><h3>RODS &amp; PAIRED LINES</h3><span class="panel-badge">EQUIPPED: ${shop.equippedRod.name}</span></div><div class="scroll-list"><div class="shop-list">${rods.map((r) => shopRow(r, true, shop, ds.bankroll)).join('')}</div></div></div>
        <div class="panel-box"><div class="panel-head"><h3>LURES &amp; DEEP JIGS</h3><span class="panel-badge">EQUIPPED: ${shop.equippedLure.name}</span></div><div class="scroll-list"><div class="shop-list">${lures.map((l) => shopRow(l, false, shop, ds.bankroll)).join('')}</div></div></div>
      </div></div>
    </div>`;

    for (const c of this.container.querySelectorAll('.species-thumb[data-species]')) {
      const sp = c.dataset.species && SPECIES.find((s) => s.id === c.dataset.species);
      if (sp) drawFishThumbnail(c, sp, 96, 44);
    }
    this.container.querySelector('#btn-close-ledger')?.addEventListener('click', () => this.onClose?.());
    this.container.querySelector('#btn-end-day')?.addEventListener('click', () => {
      const sum = this.onEndDay?.();
      if (sum) this.notice = `Day ${sum.day} banked: ${sum.catchesCount} fish (${sum.totalWeightKg.toFixed(1)} kg) · $${sum.totalWorth}. Welcome to Day ${ds.day}!`;
      this.render();
    });
    for (const btn of this.container.querySelectorAll('[data-shop-kind]')) {
      btn.addEventListener('click', () => {
        const res = btn.dataset.shopKind === 'rod' ? shop.buyOrEquipRod(btn.dataset.shopId) : shop.buyOrEquipLure(btn.dataset.shopId);
        if (res.ok) { this.notice = `${res.action === 'purchased' ? 'Purchased & equipped' : 'Equipped'} ${res.item.name}.`; this.onGearChanged?.(); this.render(); }
      });
    }
  }
}

function sortShop(items, eqId, owned, bankroll) {
  const rank = (it) => (it.id === eqId ? 0 : owned.has(it.id) ? 1 : it.cost <= bankroll ? 2 : 3);
  return [...items].sort((a, b) => rank(a) - rank(b) || a.cost - b.cost);
}
function fmtDelta(val, unit, inv = false) { return !val ? '' : `<span class="${(inv ? val < 0 : val > 0) ? 'delta-pos' : 'delta-neg'}">${val > 0 ? '+' : ''}${val}${unit}</span>`; }
function cleanFlavor(s = '') {
  return s.split(',').map((p) => p.trim()).filter((p) => p && !/^[+-]?\d+%\s*(Cast|Tension|Attract|Flex|Surface Attract)/i.test(p)).join(', ');
}
function shopRow(item, isRod, shop, bankroll) {
  const eq = isRod ? shop.equippedRodId === item.id : shop.equippedLureId === item.id, owned = (isRod ? shop.ownedRods : shop.ownedLures).has(item.id);
  const d = isRod ? shop.getRodStatDeltas(item.id) : shop.getLureStatDeltas(item.id);
  const deltas = eq ? `<span class="delta-neutral">${isRod ? 'Active Rod &amp; Line' : 'Active Lure'}</span>` : isRod ? `${fmtDelta(d.Cast, '% Cast')} ${fmtDelta(d.Tension, '% Tension')} ${fmtDelta(d.Visibility, '% Vis', true)}` : `${fmtDelta(d.Cast, '% Cast')} ${fmtDelta(d.Depth, ' m/s Depth')} ${fmtDelta(d.Attraction, '% Attract')}`;
  const note = cleanFlavor(item.deltaSummary);
  return `<div class="shop-row shop-item ${eq ? 'equipped' : ''}"><div class="shop-info"><div class="shop-name">${item.name} <span class="shop-sub">· ${isRod ? item.lineName : item.targetStrata.toUpperCase()}</span></div><div class="shop-deltas">${deltas}${note ? ` <span class="delta-neutral">${note}</span>` : ''}</div></div><button type="button" class="shop-btn ${eq ? 'equipped' : owned ? 'equip' : ''}" data-shop-kind="${isRod ? 'rod' : 'lure'}" data-shop-id="${item.id}" ${eq || (!owned && bankroll < item.cost) ? 'disabled' : ''}>${eq ? 'EQUIPPED' : owned ? 'EQUIP' : `BUY $${item.cost}`}</button></div>`;
}
