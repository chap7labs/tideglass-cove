// Day ledger & career state: bankroll, creel catches, species discovery, dock order progress, and day rollover.

import { DOCK_ORDERS, getActiveOrders } from '../data/orders.js';

export class DayState {
  constructor(initialBankroll = 60) {
    this.day = 1;
    this.bankroll = initialBankroll;
    this.creel = [];
    this.totalDayWorth = 0;
    this.totalDayWeightKg = 0;
    this.lifetimeCatches = 0;
    this.lifetimeWorth = 0;
    this.discoveredIds = new Set();
    this.personalBestBySpecies = new Map();
    this.completedOrderIds = new Set();
    this.orderProgress = new Map();
    this.lastDaySummary = null;
  }

  get activeOrders() {
    return getActiveOrders(this.completedOrderIds, 3);
  }

  spendGold(amount) {
    if (amount < 0 || this.bankroll < amount) return false;
    this.bankroll -= amount;
    return true;
  }

  recordCatch(catchRecord, matchFn) {
    this.creel.push(catchRecord);
    this.totalDayWorth += catchRecord.value;
    this.totalDayWeightKg = Number((this.totalDayWeightKg + catchRecord.weightKg).toFixed(2));
    this.bankroll += catchRecord.value;
    this.lifetimeCatches += 1;
    this.lifetimeWorth += catchRecord.value;
    this.discoveredIds.add(catchRecord.speciesId);

    const prevBest = this.personalBestBySpecies.get(catchRecord.speciesId);
    if (!prevBest || catchRecord.weightKg > prevBest.weightKg) {
      this.personalBestBySpecies.set(catchRecord.speciesId, {
        weightKg: catchRecord.weightKg,
        lengthCm: catchRecord.lengthCm,
        grade: catchRecord.grade,
      });
    }

    if (typeof matchFn === 'function') {
      for (const order of this.activeOrders) {
        if (matchFn(order, catchRecord)) {
          const nextCount = (this.orderProgress.get(order.id) ?? 0) + 1;
          this.orderProgress.set(order.id, nextCount);
          if (nextCount >= order.requiredCount) {
            this.completedOrderIds.add(order.id);
            this.bankroll += order.bonusPayout;
            this.totalDayWorth += order.bonusPayout;
            this.lifetimeWorth += order.bonusPayout;
            catchRecord.completedOrders.push(order);
          }
        }
      }
    }
    return catchRecord;
  }

  getOrderProgress(orderId) {
    const order = DOCK_ORDERS.find((o) => o.id === orderId);
    const current = this.orderProgress.get(orderId) ?? 0;
    return {
      current,
      required: order ? order.requiredCount : 1,
      completed: this.completedOrderIds.has(orderId),
    };
  }

  endDayRollover() {
    const summary = {
      day: this.day,
      catchesCount: this.creel.length,
      totalWeightKg: this.totalDayWeightKg,
      totalWorth: this.totalDayWorth,
      bestCatch: this.creel.reduce((best, cur) => (!best || cur.weightKg > best.weightKg ? cur : best), null),
      discoveredCount: this.discoveredIds.size,
    };
    this.lastDaySummary = summary;
    this.day += 1;
    this.creel = [];
    this.totalDayWorth = 0;
    this.totalDayWeightKg = 0;
    return summary;
  }
}
