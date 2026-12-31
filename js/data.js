'use strict';

/* ============================================================
   МЕЛЛСТРОЙ: ШЛЯПА-ТАЙКУН — idle-merge про мем-Меллстроев.
   Валюта — мем-шляпы, энергия — хайп, на поле — 12 мем-Меллстроев.
   ============================================================ */

const COLS = 6, ROWS = 6, CELLS = COLS * ROWS;

const CFG = {
  saveKey: 'mellstroy_hats_v4',
  /* хайп (энергия) */
  energyMax: 40,
  energyMs: 30000,
  adEnergy: 15,
  adEnergyCd: 45000,
  energyPack: 10,
  energyCost: 150,
  /* реклама и бонусы */
  chestCost: 600,
  adChestCd: 600000,
  boostSec: 60,
  boostMul: 2,
  offlineCap: 7200,
  offlineShare: 0.5,
  interstitialEvery: 3,
  interstitialMin: 90000,
  /* прогрессия */
  multBase: 1.5,        // множитель дохода за уровень «Прокачки мема»
  multCost: 800,
  multGrow: 2.3,
  capStep: 20, capMax: 3, capCost: 1800, capGrow: 2.4,
  regenStep: 0.8, regenMax: 3, regenCost: 2600, regenGrow: 2.4,
  collBonus: 0.05,      // +5% дохода за каждый открытый мем
  relicBonus: 0.15,     // +15% дохода за каждую легенду ребёрна
  rebirthMin: 25000,
  rebirthFactor: 15000,
  /* Мем-пушка: дроп и авто-спавн */
  fountains: [
    { drop: [[1, 85], [2, 15]], auto: 18, cost: 0 },
    { drop: [[2, 70], [3, 30]], auto: 12, cost: 1500 },
    { drop: [[3, 70], [4, 30]], auto: 8, cost: 12000 },
    { drop: [[4, 70], [5, 30]], auto: 5, cost: 90000 },
  ],
};

const CHAIN = {
  prefix: 'k',
  income: [0.5, 1.2, 3, 7.5, 19, 48, 120, 300, 750, 1900, 4800, 12000],
  names: {
    ru: ['Школьник', 'Меллстрой', 'Часовщик', 'Стример', 'Шляпник', 'Жирный', 'Плакса', 'Гигачад', 'Космо', 'Магнат', 'Легенда', 'Мем-Бог'],
    en: ['Schoolkid', 'Mellstroy', 'Watch Guy', 'Streamer', 'Hat Guy', 'Chubby', 'Crier', 'Gigachad', 'Cosmo', 'Tycoon', 'Legend', 'Meme God'],
  },
};

const FNT_NAMES = {
  ru: ['Мем-пушка', 'Неон-пушка', 'Гига-пушка', 'Легенд-пушка'],
  en: ['Meme Cannon', 'Neon Cannon', 'Giga Cannon', 'Legend Cannon'],
};

/* ---------------- Локализация ---------------- */

const STR = {
  ru: {
    title: 'Меллстрой: Шляпа-Тайкун',
    lvl: 'Ур.', perSec: 'шляп/с', cur: 'шляп',
    upg: 'Улучшения', chest: 'Сундук', coll: 'Коллекция', rebirth: 'Ребёрн', boost: 'Буст',
    close: 'Закрыть', buy: 'Купить', upgrade: 'Улучшить', maxed: 'Максимум', watchAd: 'Смотреть',
    noSpace: 'Нет свободного места', noSpaceChest: 'Нужно 3 свободные клетки на поле', noEnergy: 'Хайп закончился', maxLvl: 'Максимальный уровень',
    energyFull: 'Хайп заполнен', wait: 'Подождите немного', noCoins: 'Не хватает шляп',
    adFail: 'Реклама не загрузилась',
    energyWord: 'хайпа', levelUp: (l) => 'Уровень ' + l + '! Хайп восстановлен',
    upgraded: 'Прокачано!', chestGot: (c) => 'Сундук открыт: +' + c + ' шляп',
    spawn: 'Создать', spawnBtn: 'Создать Меллстроя', fntAuto: (s) => 'Авто через ' + s, fntDrop: (a, b) => 'Дроп: ' + a + '–' + b + ' ур.',
    fntName: (t) => FNT_NAMES.ru[t - 1],
    boostTitle: 'Буст ×2', boostDesc: (s) => 'Удвоить добычу мем-шляп на ' + s + ' секунд за просмотр рекламы.',
    boostStart: 'Доход ×2 на 60 секунд!', boostEnd: 'Буст закончился', boostLeft: (s) => 'Буст ещё ' + s + ' с',
    adEnergyTitle: 'Хайп за рекламу',
    offlineTitle: 'Пока вас не было', offlineDesc: (t, s) => 'Прошло ' + t + '. Меллстрои натаскали ' + s + ' шляп.',
    offlineTake: 'Забрать', offlineX2: 'Забрать ×2',
    chestTitle: 'Сундук Меллстроев', chestDesc: 'Три Меллстроя 2–5 уровня и горсть мем-шляп.',
    chestFree: 'Бесплатно за рекламу', chestFreeCd: 'Следующий через', chestBuy: (c) => 'Купить за ' + c + ' шляп',
    upgTitle: 'Улучшения',
    upFnt: 'Уровень Мем-пушки', upFntNext: (d, a) => 'Дроп ' + d + ' ур. · авто каждые ' + a + ' с',
    upMult: 'Прокачка мема', upMultDesc: (cur, next) => 'Множитель дохода ×' + cur + ' → ×' + next,
    upCap: 'Ёмкость хайпа', upCapDesc: (cur, next) => 'Максимум хайпа ' + cur + ' → ' + next, upCapMax: (cur) => 'Максимум хайпа: ' + cur,
    upRegen: 'Скорость хайпа', upRegenDesc: (cur, next) => 'Восстановление ' + cur + ' с → ' + next + ' с', upRegenMax: (cur) => 'Максимум: 1 ед. за ' + cur + ' с',
    collTitle: 'Коллекция Меллстроев', collBonus: (p) => 'Бонус коллекции: +' + p + '% к доходу',
    collLocked: '???',
    rebTitle: 'Перерождение',
    rebNeed: (v) => 'Заработайте всего ' + v + ' шляп, чтобы открыть перерождение.',
    rebInfo: (r, p) => 'Легенд: ' + r + ' (+' + p + '% к доходу навсегда).',
    rebGain: (n) => 'Сейчас вы получите легенд: ' + n,
    rebReset: 'Ребёрн сбросит поле, шляпы, улучшения и уровень. Коллекция и легенды останутся.',
    rebBtn: 'В ребёрн!', rebConfirm: 'Точно? Прогресс сбросится',
    rebDone: (n) => 'Ребёрн! Получено легенд: ' + n,
    tutorial: 'Жми «Создать Меллстроя» или на Мем-пушку. Соединяй одинаковых Меллстроев — каждый приносит мем-шляпы каждую секунду!',
    rebDot: 'Доступен ребёрн!', unlock: (n) => 'Открыт мем: ' + n,
  },
  en: {
    title: 'Mellstroy: Hat Tycoon',
    lvl: 'Lv.', perSec: 'hats/s', cur: 'hats',
    upg: 'Upgrades', chest: 'Chest', coll: 'Collection', rebirth: 'Prestige', boost: 'Boost',
    close: 'Close', buy: 'Buy', upgrade: 'Upgrade', maxed: 'Max', watchAd: 'Watch',
    noSpace: 'No free space', noSpaceChest: 'Free up 3 cells on the board to open a chest', noEnergy: 'Out of hype', maxLvl: 'Max level',
    energyFull: 'Hype is full', wait: 'Please wait a bit', noCoins: 'Not enough hats',
    adFail: 'Ad failed to load',
    energyWord: 'hype', levelUp: (l) => 'Level ' + l + '! Hype restored',
    upgraded: 'Upgraded!', chestGot: (c) => 'Chest opened: +' + c + ' hats',
    spawn: 'Spawn', spawnBtn: 'Spawn Mellstroy', fntAuto: (s) => 'Auto in ' + s, fntDrop: (a, b) => 'Drop: lv.' + a + '–' + b,
    fntName: (t) => FNT_NAMES.en[t - 1],
    boostTitle: '×2 Boost', boostDesc: (s) => 'Double meme-hat income for ' + s + ' seconds by watching an ad.',
    boostStart: 'Income ×2 for 60 seconds!', boostEnd: 'Boost ended', boostLeft: (s) => 'Boost for ' + s + 's more',
    adEnergyTitle: 'Hype for an ad',
    offlineTitle: 'While you were away', offlineDesc: (t, s) => 'You were away for ' + t + '. Your Mellstroys brought ' + s + ' hats.',
    offlineTake: 'Collect', offlineX2: 'Collect ×2',
    chestTitle: 'Chest of Mellstroys', chestDesc: 'Three level 2–5 Mellstroys and a handful of meme hats.',
    chestFree: 'Free (watch ad)', chestFreeCd: 'Next in', chestBuy: (c) => 'Buy for ' + c + ' hats',
    upgTitle: 'Upgrades',
    upFnt: 'Meme Cannon level', upFntNext: (d, a) => 'Drop lv.' + d + ' · auto every ' + a + 's',
    upMult: 'Meme power', upMultDesc: (cur, next) => 'Income multiplier ×' + cur + ' → ×' + next,
    upCap: 'Hype capacity', upCapDesc: (cur, next) => 'Max hype ' + cur + ' → ' + next, upCapMax: (cur) => 'Max hype: ' + cur,
    upRegen: 'Hype speed', upRegenDesc: (cur, next) => 'Regen ' + cur + 's → ' + next + 's', upRegenMax: (cur) => 'Max: 1 per ' + cur + 's',
    collTitle: 'Mellstroy Collection', collBonus: (p) => 'Collection bonus: +' + p + '% income',
    collLocked: '???',
    rebTitle: 'Prestige',
    rebNeed: (v) => 'Earn ' + v + ' hats in total to unlock prestige.',
    rebInfo: (r, p) => 'Legends: ' + r + ' (+' + p + '% income forever).',
    rebGain: (n) => 'Legends you will get now: ' + n,
    rebReset: 'Prestige resets the board, hats, upgrades and level. Collection and legends are kept.',
    rebBtn: 'Prestige!', rebConfirm: 'Sure? Progress will be reset',
    rebDone: (n) => 'Prestige! Legends gained: ' + n,
    tutorial: 'Tap "Spawn Mellstroy" or the Meme Cannon. Merge identical Mellstroys — each one brings meme hats every second!',
    rebDot: 'Prestige available!', unlock: (n) => 'Meme unlocked: ' + n,
  },
};

/* ---------------- Утилиты ---------------- */

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

function parseId(id) {
  if (!id || id[0] !== 'k') return null;
  return { lvl: +id.slice(1) };
}

function incomeOf(id) {
  const p = parseId(id);
  return p ? CHAIN.income[p.lvl - 1] : 0;
}

function nextId(id) {
  const p = parseId(id);
  if (!p || p.lvl >= CHAIN.income.length) return null;
  return 'k' + (p.lvl + 1);
}

function itemName(id, lang) {
  const p = parseId(id);
  return p ? CHAIN.names[lang][p.lvl - 1] : '';
}

function fmtInt(n) {
  n = Math.floor(n);
  if (n < 1000000) {
    const s = String(n);
    let out = '';
    for (let i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) out += ' ';
      out += s[i];
    }
    return out;
  }
  return (n / 1000000).toFixed(2).replace(/\.?0+$/, '') + 'M';
}

function fmtRate(r) {
  if (r <= 0) return '0';
  if (r < 10) return r.toFixed(1).replace(/\.0$/, '');
  if (r < 1000) return Math.round(r).toString();
  if (r < 1e6) return (r / 1000).toFixed(r < 10000 ? 1 : 0).replace(/\.0$/, '') + 'K';
  return (r / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
}

function fmtMult(m) {
  if (m < 10) return m.toFixed(2).replace(/\.?0+$/, '');
  if (m < 1000) return m.toFixed(0);
  return fmtRate(m);
}

function fmtDur(sec) {
  sec = Math.max(0, Math.round(sec));
  const en = (typeof document !== 'undefined' && document.documentElement.lang === 'en');
  if (sec < 60) return sec + (en ? 's' : ' с');
  const m = Math.floor(sec / 60), h = Math.floor(m / 60);
  if (h > 0) return en ? (h + 'h ' + (m % 60) + 'm') : (h + ' ч ' + (m % 60) + ' мин');
  return en ? (m + 'm') : (m + ' мин');
}

function fmtTime(sec) {
  sec = Math.max(0, sec | 0);
  const m = (sec / 60) | 0, s = sec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}
