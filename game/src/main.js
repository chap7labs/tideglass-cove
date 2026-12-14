// Tideglass Cove entrypoint: simulation loop, input wiring, canvas rendering, and window.tideglass control API.

import { getSpotById, SPOTS } from './data/spots.js';
import { getSpeciesById, SPECIES } from './data/species.js';
import { getLureById, getRodById } from './data/gear.js';
import { TideClock } from './world/tideClock.js';
import { Ecosystem } from './world/ecosystem.js';
import { CastPhysics } from './fishing/castPhysics.js';
import { FishFight } from './fishing/fishFight.js';
import { evaluateCatch } from './fishing/catchEvaluator.js';
import { DayState } from './economy/dayLedger.js';
import { DockShop } from './economy/dockShop.js';
import { SoundEngine } from './audio/soundEngine.js';
import { InputController } from './input/controls.js';
import { BackdropCache, depthToY, STAGE_H, STAGE_W } from './render/backdropCache.js';
import { WaterRenderer } from './render/waterRenderer.js';
import { drawFish } from './render/fishRenderer.js';
import { RodLineRenderer } from './render/rodLineRenderer.js';
import { ScaleOverlay } from './render/scaleOverlay.js';
import { HudRenderer } from './render/hudRenderer.js';
import { LedgerView } from './ui/ledgerView.js';

export function mountTideglassGame() {
  const canvas = document.getElementById('tideglass-canvas');
  const stage = document.getElementById('stage');
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  const tideClock = new TideClock('amber_dusk', 180);
  const ecosystem = new Ecosystem(20261213);
  const castPhysics = new CastPhysics();
  const fishFight = new FishFight();
  const dayState = new DayState(60);
  const dockShop = new DockShop(dayState);
  const sound = new SoundEngine();
  const backdropCache = new BackdropCache();
  const waterRenderer = new WaterRenderer();
  const rodLineRenderer = new RodLineRenderer();
  const scaleOverlay = new ScaleOverlay();
  const hudRenderer = new HudRenderer();
  let spotId = 'timber_pier';
  let simTime = 0;

  const toggleLedger = (force) => {
    const next = typeof force === 'boolean' ? force : !ledgerView.isOpen;
    if (next) { scaleOverlay.close(); ledgerView.open(); } else ledgerView.close();
  };
  const resetScene = () => { scaleOverlay.close(); toggleLedger(false); fishFight.active = false; };
  const setSpot = (id) => {
    const s = getSpotById(id);
    spotId = s.id;
    castPhysics.reset();
    fishFight.active = false;
    scaleOverlay.close();
    ecosystem.populate(spotId, tideClock.currentId, 16);
    hudRenderer.showToast(`${s.name.toUpperCase()} · MAX ${s.maxDepth}m`);
  };
  const setTide = (id) => {
    const t = tideClock.setTide(id);
    ecosystem.populate(spotId, t.id, 16);
    hudRenderer.showToast(`${t.name.toUpperCase()} TIDE`);
  };

  const ledgerView = new LedgerView(document.getElementById('ledger-overlay'), {
    dayState,
    dockShop,
    onClose: () => toggleLedger(false),
    onEndDay: () => {
      const sum = dayState.endDayRollover();
      setTide('dawn_ebb');
      hudRenderer.showToast(`DAY ${dayState.day} DAWN · CREEL BANKED`);
      return sum;
    },
    onGearChanged: () => renderFrame(),
  });
  ecosystem.populate(spotId, tideClock.currentId, 16);

  const input = new InputController(canvas, {
    onGesture: () => sound.unlock(),
    onPrimaryDown: () => {
      if (ledgerView.isOpen || fishFight.active) return;
      if (scaleOverlay.isOpen) { scaleOverlay.close(); castPhysics.reset(); return; }
      if (castPhysics.phase === 'idle') castPhysics.startCharge();
      else if (castPhysics.phase === 'bite') {
        const res = castPhysics.attemptStrike();
        if (res.hit) {
          const lure = dockShop.equippedLure;
          const sp = res.candidate?.species ?? ecosystem.pickCatchCandidate(castPhysics.depthM, spotId, tideClock.currentId, lure).species;
          const splashX = castPhysics.xNorm * STAGE_W;
          fishFight.start({ candidate: res.candidate, species: sp, distanceM: Math.max(10, castPhysics.xNorm * 26), depthM: castPhysics.depthM, rodData: dockShop.equippedRod, lureData: lure, rng: ecosystem.rng });
          castPhysics.reset();
          waterRenderer.biteRings = [];
          waterRenderer.spawnSplash(splashX, 1.3);
          sound.waterPlop();
        }
      }
    },
    onPrimaryUp: () => {
      if (!ledgerView.isOpen && !scaleOverlay.isOpen && !fishFight.active && castPhysics.phase === 'charging') {
        castPhysics.releaseCast(dockShop.equippedRod, dockShop.equippedLure, spotId);
        sound.castWhoosh();
      }
    },
    onSpotKey: (i) => { if (SPOTS[i] && !ledgerView.isOpen) setSpot(SPOTS[i].id); },
    onCycleTide: () => { if (!ledgerView.isOpen) setTide(tideClock.cycleNext().id); },
    onToggleLedger: () => toggleLedger(),
    onToggleMute: () => { sound.toggleMute(); hudRenderer.showToast(sound.muted ? 'AUDIO MUTED' : 'AUDIO ACTIVE', 1.6); },
    onEscape: () => { if (ledgerView.isOpen) toggleLedger(false); },
  });

  const bindBtn = (id, fn) => document.getElementById(id)?.addEventListener('click', fn);
  document.getElementById('dock-rail')?.addEventListener('pointerdown', (e) => e.stopPropagation());
  bindBtn('btn-tide', () => { sound.unlock(); setTide(tideClock.cycleNext().id); });
  bindBtn('btn-ledger', () => { sound.unlock(); toggleLedger(); });
  bindBtn('btn-mute', () => sound.toggleMute());

  function stepSimulation(dt) {
    simTime += dt;
    hudRenderer.update(dt);
    scaleOverlay.update(dt);
    if (ledgerView.isOpen) return;

    const spot = getSpotById(spotId);
    if (tideClock.update(dt)) ecosystem.populate(spotId, tideClock.currentId, 16);
    const rod = dockShop.equippedRod;
    const lure = dockShop.equippedLure;
    const fIn = input.getFightInput();

    if (fishFight.active) {
      const st = fishFight.update(dt, fIn, ecosystem.rng);
      if (fIn.reel) (st === 'SURGE' ? sound.dragScream(fishFight.tension) : sound.reelClick());
      for (const e of fishFight.consumeEvents()) {
        if (e.type === 'breach_leap') {
          sound.breachSplash();
          waterRenderer.spawnSplash(Math.max(240, Math.min(1180, 210 + (fishFight.distanceM / Math.max(12, fishFight.maxDistanceM)) * 900)), 1.45);
        } else if (e.type === 'line_snapped') {
          castPhysics.reset();
          hudRenderer.showToast('LINE SNAPPED! EASE DRAG DURING SURGE', 3.4);
        } else if (e.type === 'fish_landed') {
          const rec = evaluateCatch({ species: e.species, weightRatio: e.candidate?.weightRatio, spotId, tideId: tideClock.currentId, strata: e.species.strata, rodData: rod, lureData: lure, dayState, rng: ecosystem.rng });
          castPhysics.reset();
          scaleOverlay.open(rec);
          sound.scaleChime(rec.grade);
        }
      }
    } else if (!scaleOverlay.isOpen) {
      if (fIn.reel && ['sinking', 'waiting'].includes(castPhysics.phase)) {
        castPhysics.reelNudge(dt, lure, spotId);
        sound.reelClick();
      }
      castPhysics.update(dt, { rodData: rod, lureData: lure, spotId, tideId: tideClock.currentId, ecosystem, rng: ecosystem.rng });
      for (const e of castPhysics.consumeEvents()) {
        if (e.type === 'splash') { sound.waterPlop(); waterRenderer.spawnSplash(e.xNorm * STAGE_W, 1.0); }
        else if (e.type === 'bite_alert') { sound.biteAlert(); waterRenderer.triggerBitePulse(e.xNorm * STAGE_W, depthToY(e.depthM, spot.maxDepth)); }
        else if (e.type === 'early_pull') hudRenderer.showToast('PULLED EARLY — WAIT FOR BITE!', 2.0);
      }
    }
    ecosystem.update(dt, castPhysics, lure, rod);
    waterRenderer.update(dt, { tide: tideClock.current, fightState: fishFight, lureState: castPhysics, spot });
  }

  function renderFrame() {
    const spot = getSpotById(spotId);
    const tide = tideClock.current;
    const rod = dockShop.equippedRod;
    const lure = dockShop.equippedLure;
    const bg = backdropCache.getBackdrop(spot.id, tide.id);
    if (bg) ctx.drawImage(bg, 0, 0);
    waterRenderer.renderSkyEffects(ctx, { spot, tide, time: simTime });

    for (const f of ecosystem.fishes) {
      if (fishFight.active && fishFight.candidate?.uid === f.uid) continue;
      drawFish(ctx, f.species, {
        x: f.x * STAGE_W, y: depthToY(f.depthM, spot.maxDepth),
        lengthPx: Math.min(92, Math.max(30, (f.species.minCm + f.species.maxCm) * 0.42 * f.sizeScale)),
        dir: f.dir, phase: simTime * 5.2 + f.phase, flexAmp: f.state === 'nibbling' ? 0.22 : 0.12,
        alpha: f.species.strata === 'trench' && !tide.isNight ? 0.85 : 0.94, isNight: tide.isNight,
      });
    }

    let hookedPos = null;
    if (fishFight.active && fishFight.species) {
      const fx = 220 + Math.max(0.06, Math.min(1, fishFight.distanceM / Math.max(12, fishFight.maxDistanceM))) * 880;
      const fy = fishFight.state === 'BREACH' ? 236 - Math.abs(Math.sin(simTime * 5)) * 42 : depthToY(fishFight.depthM, spot.maxDepth);
      hookedPos = { x: fx, y: fy };
      const wr = fishFight.candidate?.weightRatio ?? 0.7;
      drawFish(ctx, fishFight.species, {
        x: fx, y: fy, lengthPx: Math.min(172, Math.max(68, (fishFight.species.minCm + fishFight.species.maxCm) * 0.77 * (0.9 + wr * 0.14))),
        dir: fishFight.state === 'SURGE' ? 1 : -1,
        angle: fishFight.state === 'BREACH' ? -0.45 * fishFight.breachSide : (fishFight.state === 'SURGE' ? 0.14 : -0.1),
        phase: simTime * (fishFight.state === 'SURGE' ? 14 : 7), flexAmp: fishFight.state === 'SURGE' ? 0.24 : 0.14,
        highlight: true, isNight: tide.isNight,
      });
    }

    waterRenderer.renderWater(ctx, { spot, tide, castPhysics, fishFight, lureData: lure, rodData: rod, hookedPos, time: simTime });
    rodLineRenderer.render(ctx, { spot, castPhysics, fishFight, rodData: rod, lureData: lure, hookedPos, time: simTime });
    scaleOverlay.render(ctx, dayState);
    hudRenderer.renderSkyHud(ctx, { spot, tide, dayState, castPhysics, fishFight, scaleOpen: scaleOverlay.isOpen, ledgerOpen: ledgerView.isOpen });
    hudRenderer.syncDockRail({ spotId: spot.id, tide, rodData: rod, lureData: lure, muted: sound.muted, castPhase: castPhysics.phase, fightActive: fishFight.active, onSelectSpot: setSpot });
  }

  const fit = () => { if (stage) stage.style.transform = `scale(${Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H)})`; };
  window.addEventListener('resize', fit);
  fit();

  let lastTs = performance.now();
  const loop = (now) => {
    stepSimulation(Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000)));
    lastTs = now;
    renderFrame();
    requestAnimationFrame(loop);
  };
  renderFrame();

  const api = {
    setSpot, setTide,
    equipRod:(id)=>{const r=getRodById(id);dockShop.ownedRods.add(r.id);dockShop.equippedRodId=r.id;if(ledgerView.isOpen)ledgerView.render();renderFrame();return r;},
    equipLure:(id)=>{const l=getLureById(id);dockShop.ownedLures.add(l.id);dockShop.equippedLureId=l.id;if(ledgerView.isOpen)ledgerView.render();renderFrame();return l;},
    seedDayProgress(o={}){
      if(o.spotId)setSpot(o.spotId);if(o.tideId)setTide(o.tideId);if(typeof o.day==='number')dayState.day=o.day;
      dayState.creel=[];dayState.totalDayWorth=0;dayState.totalDayWeightKg=0;dayState.discoveredIds.clear();dayState.personalBestBySpecies.clear();
      for(let i=0;i<Math.min(SPECIES.length,o.discoveredCount??16);i++){
        const sp=SPECIES[i];dayState.discoveredIds.add(sp.id);
        dayState.personalBestBySpecies.set(sp.id,{weightKg:Number(((sp.minKg+sp.maxKg)*0.58).toFixed(2)),lengthCm:Math.round((sp.minCm+sp.maxCm)*0.58),grade:sp.rarity==='trophy'?'TROPHY':'PRIME'});
      }
      for(let i=0;i<(o.catchesCount??8);i++){
        const sp=SPECIES[(i*3)%SPECIES.length];
        evaluateCatch({species:sp,weightRatio:0.48+(i%4)*0.14,spotId,tideId:tideClock.currentId,strata:sp.strata,rodData:dockShop.equippedRod,lureData:dockShop.equippedLure,dayState,rng:ecosystem.rng});
      }
      if(typeof o.bankroll==='number')dayState.bankroll=o.bankroll;
      if(ledgerView.isOpen)ledgerView.render();renderFrame();return api.getState();
    },
    castTo(o={}){
      resetScene();castPhysics.phase=o.phase||'waiting';castPhysics.xNorm=o.xNorm??0.62;
      castPhysics.depthM=Math.min(getSpotById(spotId).maxDepth,o.depthM??8);castPhysics.waitTimer=0.5;renderFrame();return api.getState();
    },
    triggerBite(o={}){
      const spot=getSpotById(spotId);resetScene();
      const sp=o.speciesId?getSpeciesById(o.speciesId):ecosystem.pickCatchCandidate(o.depthM??castPhysics.depthM??6,spotId,tideClock.currentId,dockShop.equippedLure).species;
      castPhysics.phase='bite';castPhysics.xNorm=o.xNorm??0.62;castPhysics.depthM=Math.min(spot.maxDepth,o.depthM??6.5);
      castPhysics.biteWindow=castPhysics.maxBiteWindow;castPhysics.hookedCandidate={uid:'bite_cand',species:sp,weightRatio:o.weightRatio??0.72};
      waterRenderer.triggerBitePulse(castPhysics.xNorm*STAGE_W,depthToY(castPhysics.depthM,spot.maxDepth));renderFrame();return api.getState();
    },
    setFightPhase(o={}){
      scaleOverlay.close();toggleLedger(false);castPhysics.reset();waterRenderer.biteRings=[];
      const sp=getSpeciesById(o.speciesId||'silver_sturgeon');
      if(!fishFight.active||o.speciesId)fishFight.start({candidate:{uid:'fight_cand',species:sp,weightRatio:o.weightRatio??0.78},species:sp,distanceM:o.distanceM??14,depthM:o.depthM??8,rodData:dockShop.equippedRod,lureData:dockShop.equippedLure,rng:ecosystem.rng});
      else if(o.weightRatio!==undefined&&fishFight.candidate)fishFight.candidate.weightRatio=o.weightRatio;
      for(const k of['state','tension','distanceM','depthM','rodLean','breachSide'])if(o[k]!==undefined)fishFight[k]=o[k];
      fishFight.rodBend=Math.min(1,Math.max(0.18,fishFight.tension*1.05));renderFrame();return api.getState();
    },
    landCatch(o={}){
      resetScene();castPhysics.reset();const sp=getSpeciesById(o.speciesId||'silver_sturgeon');
      const rec=evaluateCatch({species:sp,weightRatio:o.weightRatio??0.88,spotId,tideId:tideClock.currentId,strata:sp.strata,rodData:dockShop.equippedRod,lureData:dockShop.equippedLure,dayState,rng:ecosystem.rng});
      if(typeof o.weightKg==='number')rec.weightKg=o.weightKg;if(o.grade)rec.grade=o.grade;
      scaleOverlay.open(rec);scaleOverlay.animTime=1.0;renderFrame();return rec;
    },
    openLedger:(open=true)=>{toggleLedger(Boolean(open));renderFrame();return ledgerView.isOpen;},
    stepFrame:(dt=1/60)=>stepSimulation(dt),
    renderFrame,
    getState:()=>({spotId,tideId:tideClock.currentId,rodId:dockShop.equippedRodId,lureId:dockShop.equippedLureId,castPhase:castPhysics.phase,fightActive:fishFight.active,fightState:fishFight.state,tension:Number(fishFight.tension.toFixed(3)),creelCount:dayState.creel.length,day:dayState.day,dayWorth:dayState.totalDayWorth,bankroll:dayState.bankroll,discoveredCount:dayState.discoveredIds.size,scaleOpen:scaleOverlay.isOpen,ledgerOpen:ledgerView.isOpen}),
  };
  window.tideglass = api;
  const shot=typeof window!=='undefined'?new URLSearchParams(window.location.search).get('shot'):null;
  if(shot==='1'){
    api.seedDayProgress({spotId:'lantern_shoal',tideId:'amber_dusk',day:4,catchesCount:6,discoveredCount:14,bankroll:248});
    api.equipRod('shoal_seeker');api.equipLure('amber_wakebait');
    api.setFightPhase({speciesId:'dusk_amberjack',state:'SURGE',tension:0.82,distanceM:12.2,depthM:3.2,rodLean:-0.35,weightRatio:0.94});
    const fx=220+Math.max(0.06,Math.min(1,fishFight.distanceM/Math.max(12,fishFight.maxDistanceM)))*880,fy=depthToY(3.2,getSpotById('lantern_shoal').maxDepth);
    waterRenderer.spawnSplash(fx,1.55);waterRenderer.spawnBubbles(fx-30,fy,12);
    for(let i=0;i<6;i++)api.stepFrame(1/60);
    api.setFightPhase({state:'SURGE',tension:0.82,distanceM:12.2,depthM:3.2,rodLean:-0.35,weightRatio:0.94});
    waterRenderer.spawnSplash(fx,1.45);waterRenderer.spawnBubbles(fx-28,fy,12);
    api.renderFrame();
  }else if(shot==='2'){
    api.setSpot('outer_shelf');api.setTide('lantern_night');api.equipRod('salt_fiberglass');api.equipLure('phosphor_squid');
    api.triggerBite({xNorm:0.62,depthM:16.0,speciesId:'abyssal_lanternfish',weightRatio:0.85});
    for(let i=0;i<16;i++)api.stepFrame(1/60);api.renderFrame();
  }else if(shot==='3'){
    api.setSpot('salt_arch');api.setTide('high_noon');
    api.landCatch({speciesId:'silver_sturgeon',weightRatio:0.839,weightKg:8.4,grade:'TROPHY'});api.renderFrame();
  }else if(shot==='4'){
    api.seedDayProgress({spotId:'outer_shelf',tideId:'amber_dusk',day:5,catchesCount:8,discoveredCount:16,bankroll:640});
    api.openLedger(true);api.renderFrame();
  }else requestAnimationFrame(loop);
  return api;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mountTideglassGame());
  else mountTideglassGame();
}
