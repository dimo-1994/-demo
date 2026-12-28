/**
 * 《断层指挥部》 / PROJECT: DELTA COMMAND — 可复现无头评估与 P0 断言套件
 * 用法：node eval_v10_suite.js [html_path]
 * 覆盖：版本对齐、确定性哈希、20配对种子(2035–2054)×双图×三类玩家意图(PASSIVE / NEWBIE / PRO)
 * 约束：全部指挥决策严格遵守非全知视野 isVisibleToTeam()
 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const htmlPath = process.argv[2] || path.join(__dirname, 'delta_command_demo.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
const inlineScript = scripts[scripts.length - 1][1];
new vm.Script(inlineScript, { filename: path.basename(htmlPath) });

// --- Static P0 Contract Checks ---
const titleMatch = html.match(/<title>([^<]+)<\/title>/);
const verMatch = html.match(/version:\s*'([^']+)'/);
const hasPreviewDraft = html.includes('function openDeployPreview') && html.includes('deployDraft = null');
const hasRightClickGuard2D = /canvas\.addEventListener\('pointerdown'[\s\S]{0,120}if \(e\.button !== 0\) return;/.test(html);
const hasRightClickGuard3D = /cv3\.addEventListener\('pointerdown'[\s\S]{0,120}if \(e\.button !== 0\) return;/.test(html);
const hasAllSqMouseExit = /squad-strip'\)\.addEventListener\('click'[\s\S]{0,180}allSquadsMode = false;/.test(html);
const hasAllSqHighlight = html.includes('const isSel = allSquadsMode || sq.id === selectedSquadId;');
const hasAllSqReset = /selectedSquadId = 0; allSquadsMode = false;/.test(html);
const hasEscCancel = html.includes("else if (k === 'escape')");
const hasSfxLimit = html.includes('const sfxLast = {};');

const p0Report = {
  title: titleMatch ? titleMatch[1] : 'MISSING',
  schemaVersion: verMatch ? verMatch[1] : 'MISSING',
  previewDraftSeparated: hasPreviewDraft,
  rightClickGuard2D: hasRightClickGuard2D,
  rightClickGuard3D: hasRightClickGuard3D,
  allSquadsMouseExit: hasAllSqMouseExit,
  allSquadsHighlightAll: hasAllSqHighlight,
  allSquadsResetOnRestart: hasAllSqReset,
  escCancel: hasEscCancel,
  sfxRateLimit: hasSfxLimit,
};
console.log('=== P0/P1 CONTRACT CHECKS ===');
console.log(JSON.stringify(p0Report, null, 2));

const simCode = inlineScript.slice(0, inlineScript.indexOf('  // Canvas Setup')) +
  '\nwindow.__api = { DATA_SCHEMA, MAP_LIBRARY, createSimState, stepSim, applyCommand, computeStateHash, defaultPlan, prepSquads, isVisibleToTeam };\n})();';
const sandbox = {
  console, Math, Date, Number, String, Boolean, Array, Object, JSON, Map, Set,
  parseInt, parseFloat, isNaN, isFinite,
  document: { getElementById: () => null, querySelectorAll: () => [], createElement: () => ({ getContext: () => ({}), width: 0, height: 0 }) },
  window: { addEventListener: () => {}, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1 },
  performance: { now: () => 0 }, requestAnimationFrame: () => {}
};
vm.createContext(sandbox);
vm.runInContext(simCode, sandbox);
const api = sandbox.window.__api;

function getPlan(mapId) {
  if (mapId === 'slice_02_siege_alley') {
    return [
      { sectorId: 'FRONT_W',  tactic: 'HOLD',    facing: 0, goCode: false },
      { sectorId: 'FLANK_NE', tactic: 'AMBUSH',  facing: Math.PI * 0.5, goCode: true },
      { sectorId: 'FRONT_W',  tactic: 'ASSAULT', facing: 0, goCode: false },
      { sectorId: 'ROOF_N',   tactic: 'HOLD',    facing: Math.PI * 0.4, goCode: false },
      { sectorId: 'STAGE_W',  tactic: 'ASSAULT', facing: 0, goCode: true },
    ];
  }
  return api.defaultPlan;
}

function runPersona(mapId, persona, seeds = 20, baseSeed = 2035) {
  const entry = api.MAP_LIBRARY[mapId];
  api.DATA_SCHEMA.map = entry.map;
  api.DATA_SCHEMA.enemyBlueprint = entry.enemyBlueprint;
  const plan = getPlan(mapId);

  let wins = 0, totalT = 0, totalBT = 0, totalRT = 0, totalSide = 0, nan = 0, wedged = 0, stuckEv = 0;
  let totalCapA = 0, totalCapC = 0, postureSw = 0, totalTimeline = 0;
  let hash2035 = '';

  for (let i = 0; i < seeds; i++) {
    const seed = baseSeed + i;
    const st = api.createSimState(seed, api.prepSquads, plan);
    st.phase = 'PLAY'; st.paused = false; st.autoGo = true;
    let lastPos = new Map(), prevP = st.posture, capA = false, capC = false;
    let didSplit = false, didFlank2 = false, didNewbiePush = false;

    for (let t = 0; t < 240 * 20; t++) {
      if (persona === 'NEWBIE') {
        if (!didNewbiePush && st.time >= 14.0) {
          didNewbiePush = true;
          const objB = api.DATA_SCHEMA.map.objective;
          api.applyCommand(st, { type: 'ASSIGN_SECTOR', sqId: 4, x: objB.x - 18, y: objB.y });
        }
        if (st.smokeCd <= 0 && st.time >= 16.0 && st.time <= 45) {
          const objB = api.DATA_SCHEMA.map.objective;
          api.applyCommand(st, { type: 'CALL_SMOKE', x: objB.x - 10, y: objB.y });
        }
      } else if (persona === 'PRO') {
        if (!didSplit && st.time >= 4.0) {
          didSplit = true;
          const objs = api.DATA_SCHEMA.map.objectives || [];
          const capCDef = objs.find((o) => o.key === 'C');
          if (capCDef) {
            api.applyCommand(st, { type: 'SET_TACTIC', sqId: 2, tactic: 'STEALTH' });
            api.applyCommand(st, { type: 'ASSIGN_SECTOR', sqId: 2, x: capCDef.x, y: capCDef.y });
          }
        }
        if (st.smokeCd <= 0 && st.time >= 11.0 && st.time <= 90) {
          const rTank = st.squads.find((s) => s.team === 'RED' && s.type === 'TANK');
          const rtu = rTank && rTank.units[0] && rTank.units[0].status === 'ALIVE' ? rTank.units[0] : null;
          if (rtu && api.isVisibleToTeam(st, rtu, 'BLUE')) {
            const objB = api.DATA_SCHEMA.map.objective;
            api.applyCommand(st, { type: 'CALL_SMOKE', x: (rtu.x + objB.x) * 0.52, y: (rtu.y + objB.y) * 0.52 });
          }
        }
        if (st.missileCd <= 0 && st.time >= 16.0) {
          const reds = st.squads.filter((s) => s.team === 'RED').flatMap((s) => s.units)
            .filter((u) => u.status === 'ALIVE' && u.layer !== -1 && api.isVisibleToTeam(st, u, 'BLUE'));
          if (reds.length > 0) {
            let best = reds[0], bestC = -1;
            for (const u of reds) {
              const c = reds.filter((v) => Math.hypot(u.x - v.x, u.y - v.y) < 92).length + (u.isTank ? 1.5 : 0);
              if (c > bestC) { bestC = c; best = u; }
            }
            api.applyCommand(st, { type: 'CALL_MISSILE', x: best.x, y: best.y });
          }
        }
        if (!didFlank2 && st.time >= 22.0) {
          didFlank2 = true;
          const objB = api.DATA_SCHEMA.map.objective;
          api.applyCommand(st, { type: 'ASSIGN_SECTOR', sqId: 4, x: objB.x - 24, y: objB.y });
        }
      }

      api.stepSim(st, 0.05);
      if (st.posture !== prevP) { postureSw++; prevP = st.posture; }
      if (st.objStates) {
        const a = st.objStates.find((x) => x.key === 'A');
        const c = st.objStates.find((x) => x.key === 'C');
        if (a && a.owner === 'BLUE') capA = true;
        if (c && c.owner === 'BLUE') capC = true;
      }
      if (st.tick % 80 === 0) {
        for (const sq of st.squads) for (const u of sq.units) {
          if (isNaN(u.x) || isNaN(u.y) || isNaN(u.hp)) nan++;
          if (u.status === 'ALIVE' && u.layer === 0 && !u.transit) {
            for (const w of api.DATA_SCHEMA.map.walls) {
              if (u.x > w.x + 2 && u.x < w.x + w.w - 2 && u.y > w.y + 2 && u.y < w.y + w.h - 2) wedged++;
            }
            const prev = lastPos.get(u.id);
            if (prev && u.reason && (u.reason.startsWith('MOVE_') || u.reason.startsWith('TO_ZIPLINE'))) {
              if (Math.hypot(u.x - prev.x, u.y - prev.y) < 16) stuckEv++;
            }
            lastPos.set(u.id, { x: u.x, y: u.y });
          }
        }
      }
      if (st.phase === 'END') break;
    }
    if (st.winner === 'BLUE') wins++;
    if (capA) totalCapA++;
    if (capC) totalCapC++;
    totalT += st.time; totalBT += st.blueTickets; totalRT += st.redTickets; totalSide += st.stats.tankSideHits;
    totalTimeline += (st.timeline ? st.timeline.length : 0);
    if (i === 0) hash2035 = api.computeStateHash(st);
  }
  return {
    mapId, persona, winPct: +(wins / seeds * 100).toFixed(1), wins, seeds,
    avgT: +(totalT / seeds).toFixed(1), avgBT: +(totalBT / seeds).toFixed(1), avgRT: +(totalRT / seeds).toFixed(1),
    sideHits: +(totalSide / seeds).toFixed(2), capA: +(totalCapA / seeds * 100).toFixed(0), capC: +(totalCapC / seeds * 100).toFixed(0),
    postureSw: +(postureSw / seeds).toFixed(1), avgTimeline: +(totalTimeline / seeds).toFixed(1),
    nan, wedged, stuckEv, hash2035
  };
}

console.log('=== PAIRED SEEDS (2035-2054) × 2 MAPS × 3 PERSONAS ===');
for (const mapId of ['slice_01_fault_ridge', 'slice_02_siege_alley']) {
  for (const persona of ['PASSIVE', 'NEWBIE', 'PRO']) {
    const r = runPersona(mapId, persona, 20, 2035);
    console.log(`${r.mapId} | ${r.persona.padEnd(7)} | win=${String(r.winPct).padStart(5)}% (${r.wins}/${r.seeds}) | T=${r.avgT}s | BT:RT=${r.avgBT}:${r.avgRT} | side=${r.sideHits} | A=${r.capA}% C=${r.capC}% | sw=${r.postureSw} | tl=${r.avgTimeline} | stuck=${r.stuckEv} wedged=${r.wedged} NaN=${r.nan} | ${r.hash2035}`);
  }
}

// Determinism check (same seed twice)
console.log('=== DETERMINISM DOUBLE-RUN (seed=2035) ===');
for (const mapId of ['slice_01_fault_ridge', 'slice_02_siege_alley']) {
  const a = runPersona(mapId, 'PASSIVE', 1, 2035).hash2035;
  const b = runPersona(mapId, 'PASSIVE', 1, 2035).hash2035;
  console.log(`${mapId} | det=${a === b ? 'PASS' : 'FAIL'} (${a} vs ${b})`);
}
