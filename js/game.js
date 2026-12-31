'use strict';

/* ============================================================
   Меллстрой: Шляпа-Тайкун — idle-merge: 12 мем-Меллстроев,
   Мем-пушка вне поля, авто-спавн, улучшения, коллекция, ребёрн
   ============================================================ */

let S = null;            // состояние игры (сохраняется)
let LANG = 'ru';
let SEL = -1;            // выбранная клетка
let dragFrom = -1, dragX = 0, dragY = 0, dragging = false;
let saveTimer = 0, toastTimer = 0, lastTs = 0, lastUi = 0, hiddenAt = 0, fitRaf = 0;
let rebArmed = false;

/* Слабое/тач-устройство: реже обновляем DOM и меньше частиц эффектов */
const LOW_POWER = (() => {
  try {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    const cores = navigator.hardwareConcurrency || 8;
    const mem = navigator.deviceMemory || 8;
    return cores <= 4 || mem <= 3;
  } catch (e) { return false; }
})();
const UI_MS = LOW_POWER ? 120 : 70;
const FX_COUNT = LOW_POWER ? 5 : 9;
const svgCache = {};

const G = {
  busy: false, offline: 0, offlineShown: false, lastInter: 0,
  lastCoins: -1, lastRate: '', lastEnergy: '', lastTimer: null, lastBoost: '', boostCls: null,
  lastAutoTxt: '', lastSub: '', fntTier: 0, lowCls: null, rebReady: null, autoW: -1,
};
const E = {};
const cellEls = [];
const $ = (id) => document.getElementById(id);

function t(key, ...args) {
  const d = STR[LANG] || STR.ru;
  let v = d[key];
  if (v === undefined) v = STR.ru[key];
  if (v === undefined) return key;
  return (typeof v === 'function') ? v(...args) : v;
}

function xpNeed(l) { return 80 + (l - 1) * 60; }

/* ============================================================
   ПРОИЗВОДНЫЕ ВЕЛИЧИНЫ
   ============================================================ */

function energyCap(st) {
  const s = st || S;
  return CFG.energyMax + CFG.capStep * s.capLvl;
}
function regenMs() { return CFG.energyMs / (1 + CFG.regenStep * S.regenLvl); }
function multVal() { return Math.pow(CFG.multBase, S.multLvl); }
function collCount() {
  let n = 0;
  for (let i = 1; i <= CHAIN.income.length; i++) if (S.seen['k' + i]) n++;
  return n;
}
function totalMul() {
  return multVal() * (1 + CFG.collBonus * collCount()) * (1 + CFG.relicBonus * S.relics);
}
function autoSec() { return CFG.fountains[S.fntTier - 1].auto; }
function multCost() { return Math.round(CFG.multCost * Math.pow(CFG.multGrow, S.multLvl)); }
function capCost() { return Math.round(CFG.capCost * Math.pow(CFG.capGrow, S.capLvl)); }
function regenCost() { return Math.round(CFG.regenCost * Math.pow(CFG.regenGrow, S.regenLvl)); }

function relicsGain(total) {
  if (total < CFG.rebirthMin) return 0;
  return Math.max(1, Math.floor(Math.sqrt(total / CFG.rebirthFactor)));
}

function calcRate() {
  let base = 0;
  for (let i = 0; i < CELLS; i++) {
    const id = S.board[i];
    if (id) base += incomeOf(id);
  }
  return Math.round(base * totalMul() * 100) / 100;
}

function boostMul() {
  return (S.boostUntil && Date.now() < S.boostUntil) ? CFG.boostMul : 1;
}

function effIncome(id) {
  return incomeOf(id) * totalMul() * boostMul();
}

/* ============================================================
   СОСТОЯНИЕ
   ============================================================ */

function newState() {
  const b = new Array(CELLS).fill(null);
  b[14] = 'k2'; b[15] = 'k1';
  b[20] = 'k1'; b[21] = 'k1';
  return {
    v: 4, board: b,
    coins: 0, totalEarned: 0,
    energy: CFG.energyMax, energyTs: Date.now(),
    level: 1, xp: 0,
    boostUntil: 0, adEnergyAt: 0, adChestAt: 0, sinceAd: 0,
    seen: { k1: 1, k2: 1 },
    relics: 0, rebirths: 0,
    fntTier: 1, multLvl: 0, capLvl: 0, regenLvl: 0,
    autoTs: Date.now() + 18000,
    stats: { merges: 0, spawns: 0, chests: 0, ads: 0, rebirths: 0 },
    savedAt: Date.now(),
  };
}

function migrate(o) {
  o.coins = +o.coins || 0;
  o.totalEarned = +o.totalEarned || 0;
  o.level = Math.max(1, o.level | 0);
  o.xp = Math.max(0, o.xp | 0);
  o.fntTier = clamp(o.fntTier | 0, 1, CFG.fountains.length);
  o.multLvl = Math.max(0, o.multLvl | 0);
  o.capLvl = clamp(o.capLvl | 0, 0, CFG.capMax);
  o.regenLvl = clamp(o.regenLvl | 0, 0, CFG.regenMax);
  o.relics = Math.max(0, o.relics | 0);
  o.rebirths = Math.max(0, o.rebirths | 0);
  o.energy = clamp(o.energy | 0, 0, energyCap(o));
  o.energyTs = o.energyTs || Date.now();
  o.boostUntil = o.boostUntil || 0;
  o.adEnergyAt = o.adEnergyAt || 0;
  o.adChestAt = o.adChestAt || 0;
  o.sinceAd = o.sinceAd | 0;
  o.autoTs = o.autoTs || 0;
  const seen = {};
  for (let i = 1; i <= CHAIN.income.length; i++) if (o.seen && o.seen['k' + i]) seen['k' + i] = 1;
  o.seen = seen;
  const st = o.stats || {};
  o.stats = {
    merges: st.merges | 0, spawns: st.spawns | 0, chests: st.chests | 0,
    ads: st.ads | 0, rebirths: st.rebirths | 0,
  };
  if (!Array.isArray(o.board) || o.board.length !== CELLS) {
    o.board = new Array(CELLS).fill(null);
  } else {
    for (let i = 0; i < CELLS; i++) {
      const id = o.board[i];
      const p = id ? parseId(id) : null;
      if (!p || !(p.lvl >= 1 && p.lvl <= CHAIN.income.length)) o.board[i] = null;
    }
  }
  o.v = 4;
  return o;
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(CFG.saveKey);
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (!o || o.v !== 4) return null;
    return migrate(o);
  } catch (e) { return null; }
}

function save() {
  S.savedAt = Date.now();
  try { localStorage.setItem(CFG.saveKey, JSON.stringify(S)); } catch (e) {}
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { SDK.cloudSave(S); }, 4000);
}

/* ============================================================
   ИГРОВОЙ ЦИКЛ
   ============================================================ */

function tickEnergy() {
  const now = Date.now();
  const cap = energyCap();
  if (S.energy < cap) {
    const ms = regenMs();
    const steps = Math.floor((now - S.energyTs) / ms);
    if (steps > 0) {
      S.energy = Math.min(cap, S.energy + steps);
      S.energyTs = (S.energy >= cap) ? now : S.energyTs + steps * ms;
      G.lastEnergy = '';
    }
  } else {
    S.energyTs = now;
  }
}

function frame(ts) {
  if (!lastTs) lastTs = ts;
  let dt = (ts - lastTs) / 1000;
  lastTs = ts;
  if (dt < 0) dt = 0;
  if (dt > 0.5) dt = 0.5;

  const nowMs = Date.now();
  tickEnergy();
  if (S.rate > 0) {
    const gain = S.rate * boostMul() * dt;
    S.coins += gain;
    S.totalEarned += gain;
  }
  if (nowMs >= S.autoTs) autoSpawn(nowMs);
  if (S.boostUntil && nowMs >= S.boostUntil) {
    S.boostUntil = 0;
    toast(t('boostEnd'));
  }
  updateWallet(false);
  requestAnimationFrame(frame);
}

function updateWallet(force) {
  const pnow = performance.now();
  if (!force && pnow - lastUi < UI_MS) return;
  lastUi = pnow;
  const now = Date.now();

  const ci = Math.floor(S.coins);
  if (ci !== G.lastCoins) {
    G.lastCoins = ci;
    E.coinsTxt.textContent = fmtInt(ci);
  }

  const rt = '+' + fmtRate(S.rate * boostMul()) + ' ' + t('perSec');
  if (rt !== G.lastRate) { G.lastRate = rt; E.rateTxt.textContent = rt; }

  const cap = energyCap();
  const et = S.energy + '/' + cap;
  if (et !== G.lastEnergy) { G.lastEnergy = et; E.energyTxt.textContent = et; }
  if (S.energy < cap) {
    const left = Math.ceil(Math.max(0, regenMs() - (now - S.energyTs)) / 1000);
    const tt = fmtTime(left);
    if (tt !== G.lastTimer) { G.lastTimer = tt; E.energyTimer.textContent = tt; }
  } else if (G.lastTimer !== '') {
    G.lastTimer = '';
    E.energyTimer.textContent = '';
  }
  const full = S.energy >= cap;
  if (E.btnEnergyAd.classList.contains('off') !== full) E.btnEnergyAd.classList.toggle('off', full);

  /* буст */
  const bleft = S.boostUntil ? S.boostUntil - now : 0;
  if (bleft > 0) {
    if (G.boostCls !== true) { G.boostCls = true; E.btnBoost.classList.add('on'); }
    const bt = '×2 · ' + Math.ceil(bleft / 1000) + (LANG === 'ru' ? ' с' : 's');
    if (bt !== G.lastBoost) { G.lastBoost = bt; E.boostTxt.textContent = bt; }
  } else {
    if (G.boostCls !== false) {
      G.boostCls = false;
      E.btnBoost.classList.remove('on');
      G.lastBoost = '';
    }
    const bt = '×2 ' + t('boost');
    if (bt !== G.lastBoost) { G.lastBoost = bt; E.boostTxt.textContent = bt; }
  }

  /* кнопка фонтана: авто-спавн и энергия */
  const leftMs = Math.max(0, S.autoTs - now);
  const at = t('fntAuto', Math.ceil(leftMs / 1000));
  if (at !== G.lastAutoTxt) { G.lastAutoTxt = at; E.autoTxt.textContent = at; }
  const w = Math.round(clamp(1 - leftMs / (autoSec() * 1000), 0, 1) * 100);
  if (w !== G.autoW) { G.autoW = w; E.autoFill.style.width = w + '%'; }
  const low = S.energy <= 0;
  if (G.lowCls !== low) { G.lowCls = low; E.btnSpawn.classList.toggle('low', low); }

  /* индикатор перерождения */
  const ready = S.totalEarned >= CFG.rebirthMin;
  if (G.rebReady !== ready) { G.rebReady = ready; E.btnReb.classList.toggle('ready', ready); }
}

/* ============================================================
   ОТРИСОВКА
   ============================================================ */

function render() {
  renderHUD();
  renderSpawn();
  renderBoard();
  updateWallet(true);
}

function renderHUD() {
  E.lvlTxt.textContent = t('lvl') + ' ' + S.level;
  E.xpFill.style.width = Math.min(100, (S.xp / xpNeed(S.level)) * 100) + '%';
  const ready = S.totalEarned >= CFG.rebirthMin;
  if (G.rebReady !== ready) { G.rebReady = ready; E.btnReb.classList.toggle('ready', ready); }
}

function renderSpawn() {
  if (G.fntTier !== S.fntTier) {
    G.fntTier = S.fntTier;
    E.fntIco.innerHTML = fountainSVG(S.fntTier);
  }
  const f = CFG.fountains[S.fntTier - 1];
  const lv = f.drop.map((x) => x[0]);
  const a = Math.min.apply(null, lv), b = Math.max.apply(null, lv);
  const sub = t('fntDrop', a, b);
  if (sub !== G.lastSub) { G.lastSub = sub; E.spawnSub.textContent = sub; }
  const st = t('spawnBtn');
  if (E.spawnTxt.textContent !== st) E.spawnTxt.textContent = st;
}

function renderBoard() {
  for (let i = 0; i < CELLS; i++) {
    const el = cellEls[i];
    const id = S.board[i] || '';
    if (el.dataset.id !== id) {
      el.dataset.id = id;
      if (id) {
        el.innerHTML = svgCache[id] || (svgCache[id] = itemSVG(id));
      } else el.innerHTML = '';
    }
    el.classList.toggle('sel', i === SEL);
  }
}

function flash(i) {
  const el = cellEls[i];
  if (!el) return;
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}

function nopeCell(i) {
  const el = cellEls[i];
  if (!el) return;
  el.classList.remove('nope');
  void el.offsetWidth;
  el.classList.add('nope');
}

function nopeSpawn() {
  E.btnSpawn.classList.remove('nope');
  void E.btnSpawn.offsetWidth;
  E.btnSpawn.classList.add('nope');
}

function toast(msg) {
  E.toast.textContent = msg;
  E.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => E.toast.classList.remove('show'), 2100);
}

/* ---------------- Эффекты ---------------- */

function palOf(id) {
  const p = parseId(id);
  return p ? PAL[p.lvl - 1][0] : '#9fb0c6';
}

function fxBurst(i, color) {
  const cell = cellEls[i];
  if (!cell) return;
  const fx = document.createElement('div');
  fx.className = 'fx';
  let h = `<span class="ring" style="--c:${color}"></span>`;
  for (let k = 0; k < FX_COUNT; k++) {
    const a = Math.random() * Math.PI * 2;
    const R = cell.clientWidth * (0.45 + Math.random() * 0.5);
    h += `<span class="sp" style="--dx:${(Math.cos(a) * R).toFixed(0)}px;--dy:${(Math.sin(a) * R).toFixed(0)}px;--c:${color};animation-delay:${(Math.random() * 70) | 0}ms"></span>`;
  }
  fx.innerHTML = h;
  cell.appendChild(fx);
  setTimeout(() => fx.remove(), 850);
}

function floatText(i, text) {
  const cell = cellEls[i];
  if (!cell) return;
  const s = document.createElement('span');
  s.className = 'floatxt';
  s.textContent = text;
  cell.appendChild(s);
  setTimeout(() => s.remove(), 1050);
}

function screenFlash() {
  const f = E.flash;
  if (!f) return;
  f.classList.remove('on');
  void f.offsetWidth;
  f.classList.add('on');
}

/* ============================================================
   МЕХАНИКА
   ============================================================ */

function freeCells() {
  let n = 0;
  for (let j = 0; j < CELLS; j++) if (!S.board[j]) n++;
  return n;
}

function freeCellRandom() {
  const free = [];
  for (let j = 0; j < CELLS; j++) if (!S.board[j]) free.push(j);
  if (!free.length) return -1;
  return free[(Math.random() * free.length) | 0];
}

function pickDrop() {
  const table = CFG.fountains[S.fntTier - 1].drop;
  let r = Math.random() * 100;
  for (const row of table) {
    if (r < row[1]) return 'k' + row[0];
    r -= row[1];
  }
  return 'k' + table[0][0];
}

function spawnItem(id, idx, gainXp) {
  S.board[idx] = id;
  const isNew = !S.seen[id];
  S.seen[id] = 1;
  let leveled = false;
  if (gainXp) {
    S.xp += 1;
    leveled = checkLevel();
  }
  S.rate = calcRate();
  renderBoard();
  renderHUD();
  flash(idx);
  fxBurst(idx, palOf(id));
  floatText(idx, '+' + fmtRate(effIncome(id)) + ' ' + t('perSec'));
  if (isNew && !leveled) toast(t('unlock', itemName(id, LANG)));
  updateWallet(true);
}

function autoSpawn(nowMs) {
  const idx = freeCellRandom();
  if (idx >= 0) spawnItem(pickDrop(), idx, false);
  S.autoTs = nowMs + autoSec() * 1000;
}

function activateSpawn() {
  if (S.energy <= 0) { toast(t('noEnergy')); nopeSpawn(); return; }
  const idx = freeCellRandom();
  if (idx < 0) { toast(t('noSpace')); nopeSpawn(); return; }
  const cap = energyCap();
  if (S.energy >= cap) S.energyTs = Date.now();
  S.energy--;
  S.stats.spawns++;
  const id = pickDrop();
  spawnItem(id, idx, true);
  save();
}

function moveItem(a, b) {
  if (a < 0 || !S.board[a] || S.board[b]) return;
  S.board[b] = S.board[a];
  S.board[a] = null;
  SEL = -1;
  render();
  save();
}

function swapItems(a, b) {
  const t0 = S.board[a];
  S.board[a] = S.board[b];
  S.board[b] = t0;
  SEL = -1;
  render();
  save();
}

function doMerge(a, b) {
  const nid = nextId(S.board[a]);
  if (!nid) { toast(t('maxLvl')); SEL = -1; nopeCell(b); renderBoard(); return; }
  S.board[b] = nid;
  S.board[a] = null;
  const isNew = !S.seen[nid];
  S.seen[nid] = 1;
  SEL = -1;
  S.stats.merges++;
  S.xp += 2;
  const leveled = checkLevel();
  S.rate = calcRate();
  render();
  flash(b);
  fxBurst(b, palOf(nid));
  floatText(b, '+' + fmtRate(effIncome(nid)) + ' ' + t('perSec'));
  if (isNew) {
    if (leveled) setTimeout(() => toast(t('unlock', itemName(nid, LANG))), 1400);
    else toast(t('unlock', itemName(nid, LANG)));
  }
  save();
}

function clickCell(i) {
  const id = S.board[i];
  if (!id) {
    if (SEL >= 0) moveItem(SEL, i);
    return;
  }
  if (SEL === i) { SEL = -1; renderBoard(); return; }
  if (SEL >= 0 && S.board[SEL] === id) { doMerge(SEL, i); return; }
  SEL = i;
  renderBoard();
}

function dropOn(from, to) {
  if (from === to) { clickCell(from); return; }
  const a = S.board[from], b = S.board[to];
  if (!a) return;
  if (!b) { moveItem(from, to); return; }
  if (a === b) doMerge(from, to);
  else swapItems(from, to);
}

function checkLevel() {
  let leveled = false;
  while (S.xp >= xpNeed(S.level)) {
    S.xp -= xpNeed(S.level);
    S.level++;
    S.energy = energyCap();
    S.energyTs = Date.now();
    const bonus = 150 * S.level;
    S.coins += bonus;
    S.totalEarned += bonus;
    leveled = true;
  }
  if (leveled) {
    toast(t('levelUp', S.level));
    screenFlash();
    G.lastEnergy = '';
  }
  return leveled;
}

/* ============================================================
   МОДАЛЬНЫЕ ОКНА
   ============================================================ */

function modal(html) {
  rebArmed = false;
  E.modalRoot.innerHTML = `<div class="modal"><div class="sheet">${html}</div></div>`;
  E.modalRoot.classList.add('on');
}

function refreshModal(html) {
  const sheet = E.modalRoot.querySelector('.sheet');
  if (E.modalRoot.classList.contains('on') && sheet) sheet.innerHTML = html;
  else modal(html);
}

function closeModal() {
  E.modalRoot.innerHTML = '';
  E.modalRoot.classList.remove('on');
  rebArmed = false;
}

/* ---------------- Улучшения ---------------- */

function fntRow() {
  const tier = S.fntTier;
  const max = tier >= CFG.fountains.length;
  const f = CFG.fountains[tier - 1];
  const lv = f.drop.map((x) => x[0]);
  const range = Math.min.apply(null, lv) + '–' + Math.max.apply(null, lv);
  let nextHtml = '';
  if (!max) {
    const nf = CFG.fountains[tier];
    const nlv = nf.drop.map((x) => x[0]);
    const nrange = Math.min.apply(null, nlv) + '–' + Math.max.apply(null, nlv);
    nextHtml = `<small class="next">→ ${t('upFntNext', nrange, nf.auto)}</small>`;
  }
  return `<div class="shoprow">
    <div class="thumb">${fountainSVG(tier)}</div>
    <div class="shopinfo"><b>${t('fntName', tier)}</b><small>${t('upFntNext', range, f.auto)}</small>${nextHtml}</div>
    ${max ? `<span class="tag">${t('maxed')}</span>` : `<button class="btn gold upgbtn" data-upg="fnt"><small>${t('upgrade')}</small><b>${fmtInt(CFG.fountains[tier].cost)}</b></button>`}
  </div>`;
}

function upgHTML() {
  const mcur = multVal(), mnext = Math.pow(CFG.multBase, S.multLvl + 1);
  const cap = energyCap();
  const rcur = regenMs() / 1000;
  const rnext = (CFG.energyMs / (1 + CFG.regenStep * (S.regenLvl + 1))) / 1000;
  const one = (v) => (Math.round(v * 10) / 10).toString();
  const capMax = S.capLvl >= CFG.capMax;
  const regMax = S.regenLvl >= CFG.regenMax;

  let h = `<h2>${t('upgTitle')}</h2>`;
  h += fntRow();
  h += `<div class="shoprow">
    <div class="thumb">${itemSVG('k5')}</div>
    <div class="shopinfo"><b>${t('upMult')} ×${fmtMult(mcur)}</b><small>${t('upMultDesc', fmtMult(mcur), fmtMult(mnext))}</small></div>
    <button class="btn gold upgbtn" data-upg="mult"><small>${t('upgrade')}</small><b>${fmtInt(multCost())}</b></button>
  </div>`;
  h += `<div class="shoprow">
    <div class="thumb"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="rgba(111,227,255,.14)" stroke="#6fe3ff" stroke-width="1.4"/><path d="M13.2 4.6 7.4 12.4h3.7L10 19.4l6-8.2h-3.7z" fill="#6fe3ff"/></svg></div>
    <div class="shopinfo"><b>${t('upCap')} ${cap}</b><small>${capMax ? t('upCapMax', cap) : t('upCapDesc', cap, cap + CFG.capStep)}</small></div>
    ${capMax ? `<span class="tag">${t('maxed')}</span>` : `<button class="btn gold upgbtn" data-upg="cap"><small>${t('upgrade')}</small><b>${fmtInt(capCost())}</b></button>`}
  </div>`;
  h += `<div class="shoprow">
    <div class="thumb"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8.6" fill="none" stroke="#a78bfa" stroke-width="1.7"/><path d="M12 8.4V13l3.2 2" fill="none" stroke="#a78bfa" stroke-width="1.9" stroke-linecap="round"/><path d="M9.4 2.8h5.2M12 2.8v1.6" fill="none" stroke="#a78bfa" stroke-width="1.7" stroke-linecap="round"/></svg></div>
    <div class="shopinfo"><b>${t('upRegen')} ${one(rcur)} ${LANG === 'ru' ? 'с' : 's'}</b><small>${regMax ? t('upRegenMax', one(rcur)) : t('upRegenDesc', one(rcur), one(rnext))}</small></div>
    ${regMax ? `<span class="tag">${t('maxed')}</span>` : `<button class="btn gold upgbtn" data-upg="regen"><small>${t('upgrade')}</small><b>${fmtInt(regenCost())}</b></button>`}
  </div>`;
  h += `<div class="shoprow">
    <div class="thumb"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="rgba(255,166,43,.16)" stroke="#ffb347" stroke-width="1.4"/><path d="M12.7 6.2c.4 2-.4 3.2-1.4 4.4-.9 1-2 2.1-2 3.6 0 2.3 1.7 4.1 3.7 4.1s3.7-1.8 3.7-4.1c0-.9-.3-1.7-.8-2.4-.1.8-.5 1.4-1.1 1.7.4-1.7.1-3.9-1-5.5-.4-.6-.9-1.2-1.1-1.8z" fill="#ffb347"/><path d="M12.5 13.4c.8.8 1.3 1.6 1.3 2.5 0 .9-.6 1.5-1.5 1.5s-1.5-.6-1.5-1.5c0-.9.6-1.7 1.7-2.5z" fill="#fff3b0"/></svg></div>
    <div class="shopinfo"><b>${t('adEnergyTitle')}</b><small>${CFG.energyCost} ${LANG === 'ru' ? 'шляп' : 'hats'} → +${CFG.energyPack} ${t('energyWord')}</small></div>
    <button class="btn ${S.coins >= CFG.energyCost && S.energy < cap ? 'gold' : 'off'} upgbtn" data-buyenergy="1"><small>${t('buy')}</small><b>${CFG.energyCost}</b></button>
  </div>`;
  h += `<div class="row"><button class="btn" data-close>${t('close')}</button></div>`;
  return h;
}

function openUpg(soft) {
  const h = upgHTML();
  if (soft) refreshModal(h);
  else modal(h);
}

function upgrade(kind) {
  let cost = 0;
  if (kind === 'fnt') {
    if (S.fntTier >= CFG.fountains.length) return;
    cost = CFG.fountains[S.fntTier].cost;
    if (S.coins < cost) { toast(t('noCoins')); return; }
    S.coins -= cost;
    S.fntTier++;
    S.autoTs = Date.now() + autoSec() * 1000;
    G.fntTier = 0;
    G.autoW = -1;
  } else if (kind === 'mult') {
    cost = multCost();
    if (S.coins < cost) { toast(t('noCoins')); return; }
    S.coins -= cost;
    S.multLvl++;
    S.rate = calcRate();
  } else if (kind === 'cap') {
    if (S.capLvl >= CFG.capMax) return;
    cost = capCost();
    if (S.coins < cost) { toast(t('noCoins')); return; }
    S.coins -= cost;
    S.capLvl++;
    S.energy = Math.min(energyCap(), S.energy + CFG.capStep);
  } else if (kind === 'regen') {
    if (S.regenLvl >= CFG.regenMax) return;
    cost = regenCost();
    if (S.coins < cost) { toast(t('noCoins')); return; }
    S.coins -= cost;
    S.regenLvl++;
    S.energyTs = Date.now();
  } else {
    return;
  }
  toast(t('upgraded'));
  G.lastEnergy = '';
  render();
  save();
  bumpAd();
  openUpg(true);
}

function buyEnergy() {
  const cap = energyCap();
  if (S.energy >= cap) { toast(t('energyFull')); return; }
  if (S.coins < CFG.energyCost) { toast(t('noCoins')); return; }
  S.coins -= CFG.energyCost;
  const add = Math.min(CFG.energyPack, cap - S.energy);
  S.energy += add;
  if (S.energy >= cap) S.energyTs = Date.now();
  toast('+' + add + ' ' + t('energyWord'));
  G.lastEnergy = '';
  render();
  save();
  openUpg(true);
}

/* ---------------- Сундук ---------------- */

function openChestModal() {
  const left = Math.max(0, CFG.adChestCd - (Date.now() - S.adChestAt));
  const free = left <= 0;
  const enough = freeCells() >= 3;
  modal(`<h2>${t('chestTitle')}</h2><p>${t('chestDesc')}</p>
    ${enough ? '' : `<p class="warn">${t('noSpaceChest')}</p>`}
    <div class="shoprow">
      <div class="shopinfo"><b>${t('chestFree')}</b><small>${free ? '' : t('chestFreeCd') + ' ' + fmtTime(Math.ceil(left / 1000))}</small></div>
      <button class="btn gold ${free && enough ? '' : 'off'}" data-chestad="1">▶ ${t('watchAd')}</button>
    </div>
    <div class="shoprow">
      <div class="shopinfo"><b>${t('chestBuy', fmtInt(CFG.chestCost))}</b><small>${t('chestDesc')}</small></div>
      <button class="btn ${S.coins >= CFG.chestCost && enough ? 'gold' : 'off'}" data-chestbuy="1">${t('buy')}</button>
    </div>
    <div class="row"><button class="btn" data-close>${t('close')}</button></div>`);
}

function openChest() {
  const free = [];
  for (let j = 0; j < CELLS; j++) if (!S.board[j]) free.push(j);
  const n = Math.min(free.length, 3);
  const added = [];
  for (let k = 0; k < n; k++) {
    const r = Math.random();
    const lvl = r < 0.45 ? 2 : (r < 0.75 ? 3 : (r < 0.92 ? 4 : 5));
    const id = 'k' + lvl;
    const idx = free.splice((Math.random() * free.length) | 0, 1)[0];
    S.board[idx] = id;
    S.seen[id] = 1;
    added.push(idx);
  }
  const coins = 80 + ((Math.random() * 120) | 0) + S.level * 30;
  S.coins += coins;
  S.totalEarned += coins;
  S.stats.chests++;
  S.rate = calcRate();
  closeModal();
  render();
  for (const idx of added) {
    flash(idx);
    fxBurst(idx, palOf(S.board[idx]));
    floatText(idx, '+' + fmtRate(effIncome(S.board[idx])) + ' ' + t('perSec'));
  }
  toast(t('chestGot', fmtInt(coins)));
  save();
  bumpAd();
}

async function onChestAd() {
  if (freeCells() < 3) { toast(t('noSpaceChest')); return; }
  const left = CFG.adChestCd - (Date.now() - S.adChestAt);
  if (left > 0) { toast(t('wait')); return; }
  if (G.busy) return;
  G.busy = true;
  const ok = await SDK.showRewarded();
  G.busy = false;
  if (!ok) { toast(t('adFail')); return; }
  G.lastInter = Date.now();
  S.adChestAt = Date.now();
  S.stats.ads++;
  openChest();
}

function onChestBuy() {
  if (freeCells() < 3) { toast(t('noSpaceChest')); return; }
  if (S.coins < CFG.chestCost) { toast(t('noCoins')); return; }
  S.coins -= CFG.chestCost;
  openChest();
}

/* ---------------- Коллекция ---------------- */

function openColl() {
  const pct = Math.round(collCount() * CFG.collBonus * 100);
  let h = `<h2>${t('collTitle')}</h2><div class="collsub">${t('collBonus', pct)}</div><div class="collgrid">`;
  CHAIN.income.forEach((v, i) => {
    const id = 'k' + (i + 1);
    const seen = !!S.seen[id];
    h += `<div class="collitem ${seen ? '' : 'locked'}">${itemSVG(id)}<span>${seen ? itemName(id, LANG) : t('collLocked')}</span><i>${seen ? '+' + fmtRate(v) + ' ' + t('perSec') : ''}</i></div>`;
  });
  h += '</div>';
  h += `<div class="row"><button class="btn" data-close>${t('close')}</button></div>`;
  modal(h);
}

/* ---------------- Перерождение ---------------- */

function openReb() {
  const total = S.totalEarned;
  const unlocked = total >= CFG.rebirthMin;
  const gain = relicsGain(total);
  let h = `<h2>${t('rebTitle')}</h2>`;
  h += `<p>${t('rebInfo', S.relics, S.relics * Math.round(CFG.relicBonus * 100))}</p>`;
  if (!unlocked) {
    h += `<p>${t('rebNeed', fmtInt(CFG.rebirthMin))}</p>`;
  } else {
    h += `<div class="shoprow">
      <div class="thumb">${itemSVG('k12')}</div>
      <div class="shopinfo"><b>${t('rebGain', gain)}</b><small>${t('rebReset')}</small></div>
    </div>`;
  }
  h += `<div class="row"><button class="btn" data-close>${t('close')}</button>`;
  if (unlocked) h += `<button class="btn gold" data-rebgo="1">${t('rebBtn')}</button>`;
  h += `</div>`;
  modal(h);
}

function doRebirth() {
  const gain = relicsGain(S.totalEarned);
  if (gain <= 0) return;
  S.relics += gain;
  S.rebirths++;
  S.stats.rebirths++;
  S.coins = 0;
  S.totalEarned = 0;
  S.level = 1;
  S.xp = 0;
  S.fntTier = 1;
  S.multLvl = 0;
  S.capLvl = 0;
  S.regenLvl = 0;
  S.boostUntil = 0;
  S.sinceAd = 0;
  S.board = new Array(CELLS).fill(null);
  S.board[14] = 'k2'; S.board[15] = 'k1';
  S.board[20] = 'k1'; S.board[21] = 'k1';
  S.seen.k1 = 1; S.seen.k2 = 1;
  S.energy = energyCap();
  S.energyTs = Date.now();
  S.autoTs = Date.now() + autoSec() * 1000;
  SEL = -1;
  S.rate = calcRate();
  closeModal();
  G.fntTier = 0;
  G.lastSub = '';
  G.lastRate = '';
  G.lastEnergy = '';
  G.lastBoost = '';
  G.boostCls = null;
  G.lastCoins = -1;
  G.autoW = -1;
  render();
  screenFlash();
  for (const i of [14, 15, 20, 21]) {
    flash(i);
    fxBurst(i, palOf(S.board[i]));
  }
  toast(t('rebDone', gain));
  save();
}

/* ---------------- Буст ---------------- */

function openBoostModal() {
  const left = S.boostUntil - Date.now();
  if (left > 0) { toast(t('boostLeft', Math.ceil(left / 1000))); return; }
  modal(`<h2>${t('boostTitle')}</h2><p>${t('boostDesc', CFG.boostSec)}</p>
    <div class="row">
      <button class="btn" data-close>${t('close')}</button>
      <button class="btn gold" data-boostgo="1">×2 ${t('boost')}</button>
    </div>`);
}

async function onBoostAd() {
  if (G.busy) return;
  G.busy = true;
  const ok = await SDK.showRewarded();
  G.busy = false;
  if (!ok) { toast(t('adFail')); return; }
  G.lastInter = Date.now();
  S.boostUntil = Date.now() + CFG.boostSec * 1000;
  S.stats.ads++;
  closeModal();
  toast(t('boostStart'));
  updateWallet(true);
  save();
}

/* ---------------- Энергия за рекламу ---------------- */

async function onEnergyAd() {
  const cap = energyCap();
  if (S.energy >= cap) { toast(t('energyFull')); return; }
  if (Date.now() - S.adEnergyAt < CFG.adEnergyCd) { toast(t('wait')); return; }
  if (G.busy) return;
  G.busy = true;
  const ok = await SDK.showRewarded();
  G.busy = false;
  if (!ok) { toast(t('adFail')); return; }
  G.lastInter = Date.now();
  S.adEnergyAt = Date.now();
  const add = Math.min(CFG.adEnergy, cap - S.energy);
  S.energy += add;
  if (S.energy >= cap) S.energyTs = Date.now();
  S.stats.ads++;
  toast('+' + add + ' ' + t('energyWord'));
  G.lastEnergy = '';
  updateWallet(true);
  save();
}

/* ---------------- Оффлайн-доход ---------------- */

function bumpAd() {
  S.sinceAd++;
  if (S.sinceAd >= CFG.interstitialEvery && Date.now() - G.lastInter >= CFG.interstitialMin) {
    S.sinceAd = 0;
    if (SDK.ok) {
      G.lastInter = Date.now();
      SDK.showInterstitial();
    }
  }
}

function offlineReward(seconds) {
  const capped = Math.min(seconds, CFG.offlineCap);
  return { capped, earn: Math.floor(S.rate * capped * CFG.offlineShare) };
}

function showOfflineModal(capped, earn) {
  G.offline = earn;
  modal(`<h2>${t('offlineTitle')}</h2>
    <p>${t('offlineDesc', fmtDur(capped), fmtInt(earn))}</p>
    <div class="row">
      <button class="btn" data-offtake="1">${t('offlineTake')}</button>
      <button class="btn gold" data-offx2="1">${t('offlineX2')}</button>
    </div>`);
}

function checkOffline() {
  if (G.offlineShown) return;
  G.offlineShown = true;
  const now = Date.now();
  const dt = (now - (S.savedAt || now)) / 1000;
  if (dt < 60 || S.rate <= 0) return;
  const r = offlineReward(dt);
  if (r.earn < 5) return;
  showOfflineModal(r.capped, r.earn);
}

function takeOffline(mult) {
  const add = G.offline * mult;
  S.coins += add;
  S.totalEarned += add;
  G.offline = 0;
  closeModal();
  toast('+' + fmtInt(add));
  renderHUD();
  updateWallet(true);
  save();
}

/* ============================================================
   СОБЫТИЯ
   ============================================================ */

function bindEvents() {
  E.board.addEventListener('pointerdown', (e) => {
    const c = e.target.closest ? e.target.closest('.cell') : null;
    if (!c) return;
    dragFrom = +c.dataset.i;
    dragging = false;
    dragX = e.clientX;
    dragY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (dragFrom < 0) return;
    if (Math.abs(e.clientX - dragX) > 8 || Math.abs(e.clientY - dragY) > 8) dragging = true;
  }, { passive: true });

  window.addEventListener('pointerup', (e) => {
    if (dragFrom < 0) return;
    const from = dragFrom;
    dragFrom = -1;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const tc = el && el.closest ? el.closest('.cell') : null;
    const to = tc ? +tc.dataset.i : from;
    if (dragging && to !== from) dropOn(from, to);
    else clickCell(from);
    dragging = false;
  });

  window.addEventListener('pointercancel', () => { dragFrom = -1; dragging = false; });

  E.board.addEventListener('contextmenu', (e) => e.preventDefault());

  E.btnSpawn.addEventListener('click', activateSpawn);
  E.btnEnergyAd.addEventListener('click', onEnergyAd);
  E.btnUpg.addEventListener('click', () => openUpg());
  E.btnChest.addEventListener('click', openChestModal);
  E.btnColl.addEventListener('click', openColl);
  E.btnReb.addEventListener('click', openReb);
  E.btnBoost.addEventListener('click', openBoostModal);

  E.modalRoot.addEventListener('click', (e) => {
    const tgt = e.target;
    if (!tgt || !tgt.closest) return;
    if (tgt.classList.contains('modal') || tgt.closest('[data-close]')) { closeModal(); return; }

    const up = tgt.closest('[data-upg]');
    if (up) { upgrade(up.dataset.upg); return; }
    if (tgt.closest('[data-buyenergy]')) { buyEnergy(); return; }
    if (tgt.closest('[data-chestad]')) { onChestAd(); return; }
    if (tgt.closest('[data-chestbuy]')) { onChestBuy(); return; }
    if (tgt.closest('[data-boostgo]')) { onBoostAd(); return; }

    const rb = tgt.closest('[data-rebgo]');
    if (rb) {
      if (!rebArmed) {
        rebArmed = true;
        rb.textContent = t('rebConfirm');
        rb.classList.remove('gold');
        rb.classList.add('danger');
      } else {
        doRebirth();
      }
      return;
    }

    if (tgt.closest('[data-offtake]')) { takeOffline(1); return; }

    if (tgt.closest('[data-offx2]')) {
      if (G.busy) return;
      G.busy = true;
      SDK.showRewarded().then((ok) => {
        G.busy = false;
        if (!ok) { toast(t('adFail')); return; }
        G.lastInter = Date.now();
        S.stats.ads++;
        takeOffline(2);
      });
      return;
    }
  });

  window.addEventListener('resize', scheduleFit);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', scheduleFit);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(scheduleFit).observe(E.boardWrap);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      save();
      SDK.cloudSave(S);
      hiddenAt = Date.now();
      SDK.gameplayStop();
    } else {
      lastTs = 0;
      SDK.gameplayStart();
      if (hiddenAt) {
        const dt = (Date.now() - hiddenAt) / 1000;
        hiddenAt = 0;
        if (dt >= 60 && S.rate > 0 && !E.modalRoot.classList.contains('on')) {
          const r = offlineReward(dt);
          if (r.earn >= 5) showOfflineModal(r.capped, r.earn);
        }
      }
    }
  });

  window.addEventListener('beforeunload', () => {
    S.savedAt = Date.now();
    try { localStorage.setItem(CFG.saveKey, JSON.stringify(S)); } catch (e) {}
    SDK.cloudSave(S);
  });
}

function scheduleFit() {
  if (fitRaf) return;
  fitRaf = requestAnimationFrame(() => { fitRaf = 0; fitBoard(); });
}

function fitBoard() {
  const w = E.boardWrap.clientWidth;
  const h = E.boardWrap.clientHeight;
  if (!w || !h) return;
  const size = Math.max(120, Math.min(Math.floor(Math.min(w, h)), 640));
  E.board.style.width = size + 'px';
  E.board.style.height = size + 'px';
  document.documentElement.style.setProperty('--cell', (size / COLS) + 'px');
}

/* ============================================================
   ЯЗЫК
   ============================================================ */

function applyLang(lang) {
  LANG = (lang === 'en') ? 'en' : 'ru';
  document.documentElement.lang = LANG;
  document.title = t('title');
  E.lblUpg.textContent = t('upg');
  E.lblChest.textContent = t('chest');
  E.lblColl.textContent = t('coll');
  E.lblReb.textContent = t('rebirth');
  G.lastRate = '';
  G.lastEnergy = '';
  G.lastCoins = -1;
  G.lastTimer = null;
  G.lastBoost = '';
  G.boostCls = null;
  G.lastSub = '';
  G.lastAutoTxt = '';
  if (S) render();
}

/* ============================================================
   СТАРТ
   ============================================================ */

function boot() {
  if (LOW_POWER) document.documentElement.classList.add('lowfx');
  ['board', 'coinsTxt', 'energyTxt', 'energyTimer', 'lvlTxt', 'xpFill', 'toast', 'modalRoot',
    'boardWrap', 'devad', 'flash', 'rateTxt', 'boostTxt', 'btnBoost', 'btnEnergyAd', 'btnUpg',
    'btnChest', 'btnColl', 'btnReb', 'btnSpawn', 'fntIco', 'spawnTxt', 'spawnSub', 'autoTxt',
    'autoFill', 'lblUpg', 'lblChest', 'lblColl', 'lblReb', 'defs', 'hatIco']
    .forEach((k) => { E[k] = $(k); });

  E.defs.innerHTML = buildDefs();

  for (let i = 0; i < CELLS; i++) {
    const c = document.createElement('div');
    c.className = 'cell';
    c.dataset.i = i;
    E.board.appendChild(c);
    cellEls.push(c);
  }

  const saved = loadLocal();
  const isNew = !saved;
  S = saved || newState();
  S.autoTs = Date.now() + autoSec() * 1000;
  S.energy = Math.min(S.energy, energyCap());
  S.rate = calcRate();

  applyLang('ru');
  bindEvents();
  fitBoard();
  render();

  requestAnimationFrame(frame);
  setInterval(save, 15000);

  if (isNew) setTimeout(() => { if (!E.modalRoot.classList.contains('on')) toast(t('tutorial')); }, 1200);

  const onSdk = async () => {
    SDK.loadingReady();
    SDK.gameplayStart();
    applyLang(SDK.lang);
    await SDK.playerInit();
    const cloud = await SDK.cloudLoad();
    if (cloud && cloud.v === 4 && Array.isArray(cloud.board) && cloud.board.length === CELLS
        && (cloud.savedAt || 0) > (S.savedAt || 0)) {
      S = migrate(cloud);
      S.autoTs = Date.now() + autoSec() * 1000;
      S.rate = calcRate();
      SEL = -1;
      G.fntTier = 0;
      G.lastSub = '';
      G.rebReady = null;
      render();
    } else if (saved && (!cloud || (S.savedAt || 0) > (cloud.savedAt || 0))) {
      /* локальный прогресс свежее облака — отправляем его на сервер */
      SDK.cloudSave(S);
    }
    setTimeout(() => SDK.showBanner(), 1500);
  };
  SDK.onLateInit = onSdk;

  SDK.init().then(async (ok) => {
    if (ok) await onSdk();
    checkOffline();
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
