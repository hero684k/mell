'use strict';

/* ============================================================
   МЕЛЛСТРОЙ: ШЛЯПА-ТАЙКУН — оригинальный SVG-арт:
   12 мем-персонажей, мем-шляпа (валюта), Мем-пушка (спавнер).
   ============================================================ */

const INK = '#1b1230';

const PAL = [
  ['#ffd166', '#f59e0b'], // 1 Школьник
  ['#a78bfa', '#6d28d9'], // 2 Меллстрой
  ['#4ade80', '#15803d'], // 3 Часовщик
  ['#38bdf8', '#c026d3'], // 4 Стример
  ['#fb7185', '#e11d48'], // 5 Шляпник
  ['#fbbf24', '#f97316'], // 6 Жирный
  ['#60a5fa', '#2563eb'], // 7 Плакса
  ['#34d399', '#059669'], // 8 Гигачад
  ['#c084fc', '#7c3aed'], // 9 Космо
  ['#facc15', '#b45309'], // 10 Магнат
  ['#fde68a', '#f59e0b'], // 11 Легенда
  ['#f472b6', '#8b5cf6'], // 12 Мем-Бог
];

/* ---------------- Defs ---------------- */

function grad(id, a, b, x2, y2, x1, y1) {
  return `<linearGradient id="${id}" x1="${x1 || 0}" y1="${y1 || 0}" x2="${x2 === undefined ? 0.4 : x2}" y2="${y2 === undefined ? 1 : y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
}

function buildDefs() {
  let s = '<svg width="0" height="0" style="position:absolute;visibility:hidden" aria-hidden="true"><defs>';
  s += grad('skinG', '#ffe3c7', '#edb088');
  s += grad('skinShade', 'rgba(140,60,40,0)', 'rgba(110,40,30,.28)');
  s += grad('eyeG', '#ffffff', '#e6deef');
  s += `<radialGradient id="irisG" cx="0.42" cy="0.34" r="0.72"><stop offset="0" stop-color="#b07a45"/><stop offset=".55" stop-color="#6e4427"/><stop offset="1" stop-color="#2b170c"/></radialGradient>`;
  s += grad('goldG', '#fff3b0', '#f5a623');
  s += grad('goldDeep', '#ffd75e', '#c2740a');
  s += grad('hoodG', '#463466', '#1a132c');
  s += grad('purpleG', '#9b6cff', '#4c1d95');
  s += grad('pinkG', '#ff8de0', '#c026d3');
  s += grad('blueG', '#7cc0ff', '#1d4ed8');
  s += grad('greenG', '#5ee98a', '#15803d');
  s += grad('redG', '#ff6b7f', '#c81e3a');
  s += grad('orangeG', '#ffc15e', '#f97316');
  s += grad('cyberG', '#67e8f9', '#6366f1');
  s += grad('cosmicG', '#5b21b6', '#140f38');
  s += grad('cosmoSkinG', '#8f72ff', '#2b1b6b');
  s += grad('goldSkinG', '#ffe7a3', '#eeb04a');
  s += grad('godSkinG', '#fff6cf', '#ffb52e');
  s += grad('whiteG', '#ffffff', '#d7e2ff');
  s += grad('holyG', '#fff9e3', '#ffd166');
  s += grad('greenScreenG', '#4ade80', '#15803d');
  s += grad('blueSkyG', '#7dd3fc', '#2563eb');
  s += grad('suitG', '#3d2b6e', '#140d2b');
  s += grad('wingG', '#fffdf2', '#ffdf8a');
  s += `<radialGradient id="godHaloG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff8d6"/><stop offset=".55" stop-color="#ffd45e" stop-opacity=".8"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>`;
  s += `<linearGradient id="capShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.25" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".3"/></linearGradient>`;
  s += '</defs></svg>';
  return s;
}

/* ---------------- Мелкие помощники ---------------- */

function starPts(cx, cy, n, r1, r2, rot) {
  const a0 = (rot === undefined ? -Math.PI / 2 : rot);
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = a0 + i * Math.PI / n;
    const r = (i % 2) ? r2 : r1;
    p.push((cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1));
  }
  return p.join(' ');
}

function spark(x, y, s, c, o) {
  const k = Math.round(s * 0.27 * 100) / 100;
  return `<path d="M${x},${y - s} L${x + k},${y - k} L${x + s},${y} L${x + k},${y + k} L${x},${y + s} L${x - k},${y + k} L${x - s},${y} L${x - k},${y - k}Z" fill="${c || '#fff'}" opacity="${o || 0.95}"/>`;
}

/* ---------------- Мем-шляпа (валюта) ---------------- */

/* Канонический рисунок шапки с пропеллером: координаты 100×100, центр (50, 22) */
function capArt(o) {
  o = o || {};
  const c1 = o.c1 || '#3b82f6', c2 = o.c2 || '#22c55e', c3 = o.c3 || '#facc15', c4 = o.c4 || '#ef4444';
  const p1 = o.p1 || '#ffd23f', p2 = o.p2 || '#ff8a3d';
  return `
    <path d="M25 34 C25 22 31 14 40 11 C42 10.4 44 10 46 9.7 C47 9.5 48.5 9.4 50 9.4 C52 9.4 54 9.6 56 10 C64 12.5 71 19 73.5 28 C74.3 30.2 75 32.2 75 34 Z" fill="${c2}"/>
    <path d="M25 34 C25 22 31 14 40 11 C42 10.4 44 10 46 9.7 C42 16 39 24 38 34 Z" fill="${c1}"/>
    <path d="M46 9.7 C47 9.5 48.5 9.4 50 9.4 C49 17 49 25 50 34 L38 34 C39 24 42 16 46 9.7 Z" fill="${c2}"/>
    <path d="M50 9.4 C52 9.4 54 9.6 56 10 C59 17 61 25 62.5 34 L50 34 C49 25 49 17 50 9.4 Z" fill="${c3}"/>
    <path d="M56 10 C64 12.5 71 19 73.5 28 C74.3 30.2 75 32.2 75 34 L62.5 34 C61 25 59 17 56 10 Z" fill="${c4}"/>
    <path d="M25 34 C25 22 31 14 40 11 C42 10.4 44 10 46 9.7 C47 9.5 48.5 9.4 50 9.4 C52 9.4 54 9.6 56 10 C64 12.5 71 19 73.5 28 C74.3 30.2 75 32.2 75 34 Z" fill="url(#capShade)"/>
    <path d="M30 22 C32 16.5 37 12.5 43.5 10.7" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M25 34 C25 22 31 14 40 11 C42 10.4 44 10 46 9.7 C47 9.5 48.5 9.4 50 9.4 C52 9.4 54 9.6 56 10 C64 12.5 71 19 73.5 28 C74.3 30.2 75 32.2 75 34" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="22.5" y="31" width="55" height="6.5" rx="3.2" fill="#1e1b3a" stroke="${INK}" stroke-width="2.2"/>
    <path d="M28 33.4 H45" stroke="rgba(255,255,255,.28)" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M46 35 C58 33.5 72 36.5 79 41.5 C71 45.5 55 44 43 40 Z" fill="#29234f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M56 37.2 C64 37.4 71 39.4 75 41.3" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M50 9 V4" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <g transform="rotate(-9 50 4)">
      <ellipse cx="38.5" cy="4" rx="10.5" ry="3.4" fill="${p1}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="61.5" cy="4" rx="10.5" ry="3.4" fill="${p2}" stroke="${INK}" stroke-width="2"/>
      <path d="M33 3.2 C35 2.4 37.5 2.3 40 2.6" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2" stroke-linecap="round"/>
    </g>
    <circle cx="50" cy="4" r="3.2" fill="#fff3b0" stroke="${INK}" stroke-width="1.8"/>
  `;
}

function hatSVG() {
  return `<svg viewBox="0 0 48 48" class="hatsvg" aria-hidden="true"><g transform="translate(24 24.5) rotate(-7) scale(.74) translate(-50.8 -22)">${capArt()}</g></svg>`;
}

/* ---------------- Шапка с пропеллером (на голове персонажа) ---------------- */

function capSVG(o) {
  o = o || {};
  return `<g transform="translate(${o.x || 0} ${o.y || 0}) scale(${o.s || 1})">${capArt(o)}</g>`;
}

/* ---------------- Голова Меллстроя (базовая) ---------------- */

function mellHead(o) {
  o = o || {};
  const sk = o.skin || 'url(#skinG)';
  const hair = o.hair || '#33221f';
  const line = o.line || INK;
  const nose = o.nose || '#b9785c';
  const browC = o.browColor || '#2b1b18';
  const eyes = o.eyes || 'normal';
  const brows = o.brows || 'cocky';
  const mouth = o.mouth || 'smirk';
  const ey = o.ey || 43;
  let s = '';

  // уши
  s += `<ellipse cx="26" cy="43" rx="5.2" ry="7.2" fill="${sk}" stroke="${INK}" stroke-width="2.2"/>`;
  s += `<path d="M25.4 40.2 C23.2 42 23.4 44.8 25.2 46.4" fill="none" stroke="${nose}" stroke-width="1.5" stroke-linecap="round"/>`;
  s += `<ellipse cx="74" cy="43" rx="5.2" ry="7.2" fill="${sk}" stroke="${INK}" stroke-width="2.2"/>`;
  s += `<path d="M74.6 40.2 C76.8 42 76.6 44.8 74.8 46.4" fill="none" stroke="${nose}" stroke-width="1.5" stroke-linecap="round"/>`;

  // шея + тень под подбородком
  s += `<rect x="42.5" y="60" width="15" height="17" rx="5" fill="${sk}" stroke="${INK}" stroke-width="2.2"/>`;
  s += `<path d="M43.5 61.5 C46.5 66.5 53.5 66.5 56.5 61.5 L56.5 68.5 C52.5 71 47.5 71 43.5 68.5 Z" fill="rgba(100,45,30,.28)"/>`;

  // лицо
  s += `<path d="M28 35 C28 19 38 12 50 12 C62 12 72 19 72 35 L71 50 C69.5 61 61 68 50 68 C39 68 30.5 61 29 50 Z" fill="${sk}" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>`;
  // объём: тень у правого края и под скулами
  s += `<path d="M70.6 39 C71.4 47 69.6 57 62.5 63.6 C67.6 58.6 69 49.6 68.6 41 Z" fill="rgba(120,50,30,.18)"/>`;
  s += `<path d="M31 51.5 C34 60.5 41 66 50 66 C59 66 66 60.5 69 51.5 C65 58.4 58 62.2 50 62.2 C42 62.2 35 58.4 31 51.5 Z" fill="rgba(130,55,35,.15)"/>`;
  // блик на лбу
  s += `<ellipse cx="42" cy="26" rx="7.5" ry="3.6" fill="#ffffff" opacity=".2" transform="rotate(-18 42 26)"/>`;

  // причёска
  if (o.hairStyle === 'buzz') {
    s += `<path d="M27 38 C26 22 36 9 50 9 C64 9 74 22 73 38 C71 30 66 25 58 23.6 C53 22.8 47 22.8 42 23.6 C34 25 29 30 27 38 Z" fill="${hair}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
  } else {
    s += `<path d="M26.5 39 C25.2 23 34 10 43 8 L45.8 3.6 L50.6 7.2 L55.4 3 L58.6 8.2 C67 11.6 74.4 23 73.5 39 C72 31 68 26 63 24 C58 22.5 53 22 50 22 C47 22 42 22.5 37 24 C32 26 28 31 26.5 39 Z" fill="${hair}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
  }
  s += `<path d="M34 21 C36.4 16.2 41 12.8 46.5 11.4 M54 11.8 C59.6 13.2 64 16.6 66.6 21.6" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="2.1" stroke-linecap="round"/>`;
  s += `<path d="M41 21.6 C45 20.2 55 20.2 59 21.6" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1.8" stroke-linecap="round"/>`;

  // щёки
  if (o.blush || eyes === 'big') {
    s += `<ellipse cx="34.5" cy="52.4" rx="4.8" ry="2.8" fill="#ff7a90" opacity=".3"/><ellipse cx="65.5" cy="52.4" rx="4.8" ry="2.8" fill="#ff7a90" opacity=".3"/>`;
  }
  if (o.freckles) {
    s += `<g fill="#b9785c" opacity=".65"><circle cx="33.4" cy="49.4" r=".8"/><circle cx="36.4" cy="50.8" r=".7"/><circle cx="31.6" cy="51.8" r=".65"/><circle cx="66.6" cy="49.4" r=".8"/><circle cx="63.6" cy="50.8" r=".7"/><circle cx="68.4" cy="51.8" r=".65"/></g>`;
  }
  // щетина
  if (o.stubble) {
    s += `<path d="M30.4 50 C32 60.5 40 67 50 67 C60 67 68 60.5 69.6 50 C66.4 56 59 59.6 50 59.6 C41 59.6 33.6 56 30.4 50 Z" fill="#3a2622" opacity=".2"/>`;
    s += `<g fill="#3a2622" opacity=".5"><circle cx="36" cy="57.5" r=".65"/><circle cx="39.5" cy="61.2" r=".6"/><circle cx="43.6" cy="63.8" r=".6"/><circle cx="48" cy="65" r=".55"/><circle cx="52.4" cy="65" r=".55"/><circle cx="56.6" cy="63.8" r=".6"/><circle cx="60.6" cy="61.2" r=".6"/><circle cx="64" cy="57.5" r=".65"/></g>`;
  }

  // брови
  if (brows === 'cocky') {
    s += `<path d="M34.2 36.2 Q40 32.8 46.2 35.4 M53.8 33.8 Q60 30.2 66.2 33.2" fill="none" stroke="${browC}" stroke-width="2.9" stroke-linecap="round"/>`;
  } else if (brows === 'raised') {
    s += `<path d="M34.2 35.4 Q40 30.6 46.6 34.2 M53.4 33.8 Q60 29.6 66.2 33.8" fill="none" stroke="${browC}" stroke-width="2.7" stroke-linecap="round"/>`;
  } else if (brows === 'sad') {
    s += `<path d="M34.5 37.2 Q39.5 33.6 46 32.6 M54 32.6 Q60.5 33.6 65.5 37.2" fill="none" stroke="${browC}" stroke-width="2.7" stroke-linecap="round"/>`;
  } else if (brows === 'stern') {
    s += `<path d="M33.8 34.2 L46.6 37.6 M66.2 34.2 L53.4 37.6" fill="none" stroke="${browC}" stroke-width="3.1" stroke-linecap="round"/>`;
  }

  // вспомогательная отрисовка открытого глаза
  function openEye(cx, big) {
    const rx = big ? 6.6 : 6.2, ry = big ? 5.6 : 4.9;
    const ix = cx + (cx < 50 ? 1.3 : 1.1);
    const ir = big ? 3.5 : 3.2;
    let e = '';
    e += `<ellipse cx="${cx}" cy="${ey}" rx="${rx}" ry="${ry}" fill="url(#eyeG)" stroke="#2a1620" stroke-width="1.5"/>`;
    e += `<circle cx="${ix}" cy="${ey + 0.6}" r="${ir}" fill="url(#irisG)"/>`;
    e += `<circle cx="${ix}" cy="${ey + 0.6}" r="${(ir * 0.48).toFixed(2)}" fill="#160c09"/>`;
    e += `<circle cx="${ix - 1.1}" cy="${ey - 0.7}" r="${big ? 1.25 : 1.1}" fill="#fff"/>`;
    e += `<circle cx="${ix + 1.2}" cy="${ey + 1.8}" r=".6" fill="#fff" opacity=".75"/>`;
    e += `<path d="M${cx - rx + 0.6} ${ey - ry + 1.6} Q${cx} ${ey - ry - 0.9} ${cx + rx - 0.6} ${ey - ry + 1.6}" fill="none" stroke="#2a1620" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>`;
    return e;
  }

  if (eyes === 'normal' || eyes === 'big') {
    s += openEye(41, eyes === 'big') + openEye(59, eyes === 'big');
  } else if (eyes === 'wink') {
    s += openEye(41, false);
    s += `<path d="M53.4 44.6 Q59 39.6 64.6 43.4" fill="none" stroke="${line}" stroke-width="2.8" stroke-linecap="round"/>`;
    s += `<path d="M63.6 42.2 L66.6 40.8 M61.4 40.8 L63 38.6" fill="none" stroke="${line}" stroke-width="1.7" stroke-linecap="round"/>`;
  } else if (eyes === 'glow') {
    const ec = o.eyeColor || '#7df9ff';
    s += `<ellipse cx="41" cy="${ey}" rx="8.4" ry="6.2" fill="${ec}" opacity=".24"/><ellipse cx="59" cy="${ey}" rx="8.4" ry="6.2" fill="${ec}" opacity=".24"/>`;
    s += `<ellipse cx="41" cy="${ey}" rx="6.2" ry="4.7" fill="#0d1633" stroke="${line}" stroke-width="1.4"/><ellipse cx="59" cy="${ey}" rx="6.2" ry="4.7" fill="#0d1633" stroke="${line}" stroke-width="1.4"/>`;
    s += `<ellipse cx="41" cy="${ey}" rx="4.4" ry="2.9" fill="${ec}"/><ellipse cx="59" cy="${ey}" rx="4.4" ry="2.9" fill="${ec}"/>`;
    s += `<circle cx="41" cy="${ey}" r="1.6" fill="#fff"/><circle cx="59" cy="${ey}" r="1.6" fill="#fff"/>`;
    s += `<circle cx="42.4" cy="${ey + 1.3}" r=".8" fill="#fff" opacity=".7"/><circle cx="60.4" cy="${ey + 1.3}" r=".8" fill="#fff" opacity=".7"/>`;
  } else if (eyes === 'smile') {
    s += `<path d="M35 44 Q41 39.2 47 44 M53 44 Q59 39.2 65 44" fill="none" stroke="${line}" stroke-width="2.7" stroke-linecap="round"/>`;
  } else if (eyes === 'smug') {
    s += `<path d="M35 43 Q41 47 47 43.5 M53 43.5 Q59 47 65 43" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/>`;
  } else if (eyes === 'tear') {
    s += `<path d="M35 39.5 L45 43.5 L35 47.5 M65 39.5 L55 43.5 L65 47.5" fill="none" stroke="${line}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // нос
  s += `<path d="M50.8 44.4 C49.4 47.8 49.4 50 51.6 51 C53 51.7 54.8 51.2 55.4 50.2" fill="none" stroke="${nose}" stroke-width="1.8" stroke-linecap="round"/>`;
  s += `<ellipse cx="50.4" cy="48.2" rx=".9" ry="1.9" fill="#fff" opacity=".25"/>`;

  // рот
  if (mouth === 'smirk') {
    s += `<path d="M42 55.4 Q50 60.6 59.6 54.6" fill="none" stroke="${line}" stroke-width="2.4" stroke-linecap="round"/><path d="M60.2 53.8 Q62.2 54.6 62.8 56.2" fill="none" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/>`;
    s += `<path d="M38.6 53.4 Q39.6 55.4 41.4 56" fill="none" stroke="${line}" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>`;
  } else if (mouth === 'smug') {
    s += `<path d="M41.4 55 Q50 62.6 60.6 53.6" fill="none" stroke="${line}" stroke-width="2.5" stroke-linecap="round"/><path d="M61.2 52.8 Q63.2 53.8 63.8 55.6" fill="none" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/>`;
  } else if (mouth === 'small') {
    s += `<path d="M45 56 Q50 59.2 55 55.6" fill="none" stroke="${line}" stroke-width="2.2" stroke-linecap="round"/>`;
  } else if (mouth === 'smile') {
    s += `<path d="M41 54.4 Q50 63.8 59 54.4 Z" fill="#3a1420" stroke="${line}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<path d="M43.4 55.4 Q50 57.8 56.6 55.4 L56 57.4 Q50 59.4 44 57.4 Z" fill="#fff"/>`;
    s += `<ellipse cx="50" cy="60.8" rx="4.4" ry="1.9" fill="#ff6b8a"/>`;
    s += `<path d="M38.8 52.6 Q40 54.6 41.8 55.4 M61.2 52.6 Q60 54.6 58.2 55.4" fill="none" stroke="${line}" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`;
  } else if (mouth === 'grin') {
    s += `<path d="M39.4 53.4 Q50 65.8 60.6 53.4 Q50 56 39.4 53.4 Z" fill="#3a1420" stroke="${line}" stroke-width="2.3" stroke-linejoin="round"/>`;
    s += `<path d="M41.6 54.6 Q50 57.2 58.4 54.6 L56.8 57.6 Q50 59.8 43.2 57.6 Z" fill="#fff"/>`;
    s += `<path d="M45.4 60.6 Q50 58.7 54.6 60.6 Q52.4 63.2 50 63.2 Q47.6 63.2 45.4 60.6 Z" fill="#ff6b8a"/>`;
  } else if (mouth === 'wail') {
    s += `<ellipse cx="50" cy="58" rx="8.4" ry="7" fill="#3a1420" stroke="${line}" stroke-width="2.2"/>`;
    s += `<path d="M42.8 54.6 Q50 57 57.2 54.6 L56.2 57 Q50 58.6 43.8 57 Z" fill="#fff"/>`;
    s += `<ellipse cx="50" cy="62" rx="4.8" ry="2.2" fill="#ff6b8a"/>`;
  } else if (mouth === 'neutral') {
    s += `<path d="M44 56.4 Q50 58 56 56" fill="none" stroke="${line}" stroke-width="2.3" stroke-linecap="round"/>`;
  }
  return s;
}

/* ---------------- 12 мем-Меллстроев ---------------- */

/* 1. Школьник — шляпа с пропеллером + рюкзак */
function lvl1() {
  return `
  <circle cx="50" cy="52" r="41" fill="url(#blueSkyG)" opacity=".2"/>
  <path d="M40 64 C40 53 60 53 60 64" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M40 64 C40 53 60 53 60 64" fill="none" stroke="#60a5fa" stroke-width="3" stroke-linecap="round"/>
  <path d="M13 100 C14 84 26 74 39 71 L61 71 C74 74 86 84 87 100 Z" fill="url(#blueG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <rect x="22" y="81" width="18" height="13" rx="5" fill="#1e40af" stroke="${INK}" stroke-width="1.8"/>
  <path d="M26 86 H36" stroke="rgba(255,255,255,.45)" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M62 68 V92" fill="none" stroke="${INK}" stroke-width="2.2" stroke-dasharray="2.5 3.5" stroke-linecap="round" opacity=".55"/>
  <path d="M27 100 C27 84 34 76 42 73 L58 73 C66 76 73 84 73 100 Z" fill="#f5f7ff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M42 73 L50 82 L58 73 L53 71 L50 76 L47 71 Z" fill="#dbe4ff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M47 80 L53 80 L54.5 92 L50 97 L45.5 92 Z" fill="url(#blueG)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M31 78 C33 84 34 92 34 100 L40 100 C40 92 39 84 37 78 Z" fill="#3b82f6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M69 78 C67 84 66 92 66 100 L60 100 C60 92 61 84 63 78 Z" fill="#3b82f6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  <rect x="32.5" y="86" width="6" height="4" rx="1.2" fill="#ffd23f" stroke="${INK}" stroke-width="1.2"/>
  <rect x="61.5" y="86" width="6" height="4" rx="1.2" fill="#ffd23f" stroke="${INK}" stroke-width="1.2"/>
  ${mellHead({ hair: '#6b4a35', hairStyle: 'buzz', brows: 'raised', eyes: 'big', mouth: 'smile', blush: true, freckles: true, nose: '#c98a6a' })}
  ${capSVG()}
  ${spark(86, 28, 4, '#fff3b0', 0.9)}
  `;
}

/* 2. Меллстрой — база: чёрное худи, цепь, ёжик */
function lvl2() {
  return `
  <circle cx="50" cy="54" r="40" fill="url(#purpleG)" opacity=".24"/>
  <path d="M27 77 C27 62 73 62 73 77 C73 86 27 86 27 77 Z" fill="#4a3970" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M10 100 C11 84 24 74 39 71 L61 71 C76 74 89 84 90 100 Z" fill="url(#hoodG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M38 74 C42 86 44 92 44 100" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="2"/>
  <path d="M62 74 C58 86 56 92 56 100" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/>
  <path d="M42 75 L41 93" stroke="#d9cff5" stroke-width="2" stroke-linecap="round"/>
  <path d="M58 75 L59 93" stroke="#d9cff5" stroke-width="2" stroke-linecap="round"/>
  <circle cx="41" cy="94" r="1.8" fill="#ffd23f"/><circle cx="59" cy="94" r="1.8" fill="#ffd23f"/>
  <path d="M36 73 Q50 89 64 73" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M36 73 Q50 89 64 73" fill="none" stroke="url(#goldG)" stroke-width="3" stroke-linecap="round"/>
  <circle cx="50" cy="85" r="3.6" fill="url(#goldG)" stroke="${INK}" stroke-width="1.6"/>
  ${mellHead({ hairStyle: 'buzz', mouth: 'smug', stubble: true })}
  <path d="M33 73 C35 84 42 86 45 77" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M67 73 C65 84 58 86 55 77" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="75.5" cy="51.5" r="3.1" fill="none" stroke="${INK}" stroke-width="3.4"/>
  <circle cx="75.5" cy="51.5" r="3.1" fill="none" stroke="url(#goldG)" stroke-width="1.8"/>
  ${spark(88, 26, 4.5, '#ffe9a8', 0.9)}
  `;
}

/* 3. Часовщик — зелёная футболка и огромные золотые часы */
function lvl3() {
  return `
  <circle cx="50" cy="54" r="40" fill="url(#greenG)" opacity=".2"/>
  <path d="M10 100 C11 84 24 74 39 71 L61 71 C76 74 89 84 90 100 Z" fill="url(#greenG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <g fill="#0f5132" opacity=".42">
    <circle cx="22" cy="87" r="3.2"/><circle cx="30" cy="95" r="2.2"/><circle cx="18" cy="97" r="2"/>
    <circle cx="78" cy="88" r="3"/><circle cx="70" cy="96" r="2.2"/><circle cx="85" cy="96" r="1.8"/>
    <path d="M25 80 l4 4 M76 80 l-4 4 M34 90 l3 2 M47 92 l3 2" fill="none" stroke="#0f5132" stroke-width="2" stroke-linecap="round"/>
  </g>
  <path d="M40 72 C44 80 56 80 60 72" fill="none" stroke="${INK}" stroke-width="2.2"/>
  <path d="M34 74 Q50 92 66 74" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
  <path d="M34 74 Q50 92 66 74" fill="none" stroke="url(#goldG)" stroke-width="3.6" stroke-linecap="round"/>
  <circle cx="50" cy="88" r="4" fill="url(#goldG)" stroke="${INK}" stroke-width="1.6"/>
  ${mellHead({ hairStyle: 'buzz', mouth: 'grin', brows: 'cocky', stubble: true })}
  <path d="M68 100 L63 82 C61 75 67 71 74 73 L79 79 L86 100 Z" fill="url(#skinG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="80" cy="67" r="10" fill="url(#skinG)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M74 64 Q80 62 86 65 M74.5 68.5 Q80 66.5 86 69.5" fill="none" stroke="#b9785c" stroke-width="1.6" stroke-linecap="round"/>
  <rect x="64" y="92" width="24" height="7" rx="3.5" fill="url(#goldG)" stroke="${INK}" stroke-width="2.2"/>
  <circle cx="78.5" cy="84" r="11.5" fill="url(#goldG)" stroke="${INK}" stroke-width="2.6"/>
  <circle cx="78.5" cy="84" r="8.3" fill="#fff7e0" stroke="${INK}" stroke-width="1.6"/>
  <path d="M78.5 84 V78.8 M78.5 84 L82.4 86.2" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
  <circle cx="78.5" cy="84" r="1.4" fill="#c81e3a"/>
  <g fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"><path d="M78.5 77.4 v1.2"/><path d="M85.1 84 h-1.2"/><path d="M78.5 90.6 v-1.2"/><path d="M71.9 84 h1.2"/></g>
  <circle cx="91" cy="83" r="2.8" fill="url(#goldG)" stroke="${INK}" stroke-width="1.6"/>
  ${spark(92, 66, 5, '#fff3b0', 0.95)}
  ${spark(60, 96, 3.5, '#fff', 0.85)}
  ${spark(91, 94, 3, '#fff', 0.8)}
  `;
}

/* 4. Стример — наушники, микрофон, неон */
function lvl4() {
  return `
  <circle cx="50" cy="52" r="41" fill="url(#cyberG)" opacity=".2"/>
  <path d="M10 100 C11 84 24 74 39 71 L61 71 C76 74 89 84 90 100 Z" fill="url(#purpleG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M21 84 C25 80 29 78 34 77" fill="none" stroke="#7df9ff" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M79 84 C75 80 71 78 66 77" fill="none" stroke="#ff7ad9" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M42 75 L41 92 M58 75 L59 92" fill="none" stroke="#ff9be5" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="41" cy="93" r="2" fill="#7df9ff"/><circle cx="59" cy="93" r="2" fill="#7df9ff"/>
  ${mellHead({ eyes: 'wink', mouth: 'grin', brows: 'raised' })}
  <path d="M23 42 C23 11 77 11 77 42" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
  <path d="M23 42 C23 11 77 11 77 42" fill="none" stroke="url(#cyberG)" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M31.5 24 C35 20.5 42 17.8 50 17.4" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.8" stroke-linecap="round"/>
  <rect x="15" y="34" width="13" height="21" rx="6" fill="url(#pinkG)" stroke="${INK}" stroke-width="2.4"/>
  <rect x="20.5" y="37" width="5" height="15" rx="2.5" fill="#2a1650" opacity=".75"/>
  <rect x="72" y="34" width="13" height="21" rx="6" fill="url(#pinkG)" stroke="${INK}" stroke-width="2.4"/>
  <rect x="74.5" y="37" width="5" height="15" rx="2.5" fill="#2a1650" opacity=".75"/>
  <path d="M22 54 C24 64 33 69 43 66" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M22 54 C24 64 33 69 43 66" fill="none" stroke="#7df9ff" stroke-width="2" stroke-linecap="round"/>
  <g transform="rotate(-24 45 66)">
    <rect x="38" y="61" width="14" height="9.5" rx="4.75" fill="#2b2350" stroke="${INK}" stroke-width="2.2"/>
    <path d="M42 63.2 H48 M42 65.8 H48 M42 68.4 H48" fill="none" stroke="#7df9ff" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>
    <circle cx="50.5" cy="66" r="1.5" fill="#ff4d6d"/>
  </g>
  <g transform="translate(5 5)">
    <rect x="0" y="0" width="23" height="10.5" rx="5.25" fill="#ef4444" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="5.5" cy="5.3" r="1.8" fill="#fff"/>
    <text x="9.5" y="8.1" font-family="Arial,Helvetica,sans-serif" font-size="6.2" font-weight="900" fill="#fff" letter-spacing=".3">LIVE</text>
  </g>
  ${spark(86, 22, 4.5, '#7df9ff', 0.9)}
  ${spark(12, 70, 3.5, '#ff7ad9', 0.85)}
  `;
}

/* 5. Шляпник — оранжевая куртка, фиолетовый галстук и та самая мем-шляпа */
function lvl5() {
  return `
  <circle cx="50" cy="53" r="40" fill="url(#redG)" opacity=".18"/>
  <!-- куртка -->
  <path d="M9 100 C10 84 23 74 38 71 L62 71 C77 74 90 84 91 100 Z" fill="url(#orangeG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M46 94 L54 94 L52 100 L48 100 Z" fill="#7c2d12" opacity=".5"/>
  <!-- рубашка -->
  <path d="M39 72 L50 89 L61 72 Z" fill="#f7f8ff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <!-- жилет -->
  <path d="M38 72 L31 85 L43 96 L47 84 Z" fill="#7c2d12" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M62 72 L69 85 L57 96 L53 84 Z" fill="#7c2d12" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  <!-- галстук -->
  <path d="M47.5 78.5 L52.5 78.5 L54 90.5 L50 96.5 L46 90.5 Z" fill="url(#purpleG)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <!-- пуговицы и платок в кармане -->
  <circle cx="40" cy="91" r="1.8" fill="url(#goldG)" stroke="${INK}" stroke-width="1.1"/>
  <circle cx="60" cy="91" r="1.8" fill="url(#goldG)" stroke="${INK}" stroke-width="1.1"/>
  <path d="M71 88 L77 84 L79 90 Z" fill="#ffd23f" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
  ${mellHead({ hair: '#6b4a35', hairStyle: 'buzz', mouth: 'smug', brows: 'cocky', stubble: true })}
  ${capSVG({ s: 1.02, x: -1, y: 0 })}
  ${spark(88, 28, 5, '#fff3b0', 0.95)}
  ${spark(11, 38, 4, '#ffd23f', 0.85)}
  `;
}

/* 6. Жирный — большой улыбчивый Меллстрой в худи с золотой цепью */
function lvl6() {
  return `
  <circle cx="50" cy="54" r="42" fill="url(#orangeG)" opacity=".22"/>
  <!-- худи -->
  <path d="M4 100 C6 87 18 79 33 76 L67 76 C82 79 94 87 96 100 Z" fill="url(#hoodG)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M11 96 C16 88 23 84 31 82 M89 96 C84 88 77 84 69 82" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="2" stroke-linecap="round"/>
  <!-- капюшон -->
  <path d="M30 79 C35 70 65 70 70 79 C67 87 59 90 50 90 C41 90 33 87 30 79 Z" fill="#3a2c61" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <!-- уши -->
  <ellipse cx="14.5" cy="46" rx="4.8" ry="6.8" fill="url(#skinG)" stroke="${INK}" stroke-width="2.2"/>
  <path d="M14 43.2 C12.2 44.6 12.4 46.8 13.8 48.2" fill="none" stroke="#b9785c" stroke-width="1.5" stroke-linecap="round"/>
  <ellipse cx="85.5" cy="46" rx="4.8" ry="6.8" fill="url(#skinG)" stroke="${INK}" stroke-width="2.2"/>
  <path d="M86 43.2 C87.8 44.6 87.6 46.8 86.2 48.2" fill="none" stroke="#b9785c" stroke-width="1.5" stroke-linecap="round"/>
  <!-- голова -->
  <ellipse cx="50" cy="45" rx="35" ry="36" fill="url(#skinG)" stroke="${INK}" stroke-width="2.7"/>
  <ellipse cx="50" cy="45" rx="35" ry="36" fill="url(#skinShade)" opacity=".55"/>
  <ellipse cx="27" cy="54" rx="6" ry="3.6" fill="#ff8a7a" opacity=".32"/>
  <ellipse cx="73" cy="54" rx="6" ry="3.6" fill="#ff8a7a" opacity=".32"/>
  <!-- ёжик -->
  <path d="M16 39 C16 19 32 9 50 9 C68 9 84 19 84 39 C80 29 70 25 50 25 C30 25 20 29 16 39 Z" fill="#33221f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M36 17 C42 13.5 58 13.5 64 17" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2" stroke-linecap="round"/>
  <!-- брови -->
  <path d="M31 33.5 Q38 30 45 32.8 M55 32.8 Q62 30 69 33.5" fill="none" stroke="#2b1b18" stroke-width="2.8" stroke-linecap="round"/>
  <!-- глаза -->
  <ellipse cx="39" cy="41" rx="5.8" ry="4.6" fill="url(#eyeG)" stroke="#2a1620" stroke-width="1.5"/>
  <ellipse cx="61" cy="41" rx="5.8" ry="4.6" fill="url(#eyeG)" stroke="#2a1620" stroke-width="1.5"/>
  <circle cx="40.2" cy="41.6" r="2.6" fill="url(#irisG)"/>
  <circle cx="61.8" cy="41.6" r="2.6" fill="url(#irisG)"/>
  <circle cx="40.2" cy="41.6" r="1.15" fill="#160c09"/>
  <circle cx="61.8" cy="41.6" r="1.15" fill="#160c09"/>
  <circle cx="39.2" cy="40.4" r="1" fill="#fff"/>
  <circle cx="60.8" cy="40.4" r="1" fill="#fff"/>
  <!-- нос -->
  <path d="M50.5 43.5 C48.8 47.4 49.2 50 52 50.6" fill="none" stroke="#b9785c" stroke-width="1.9" stroke-linecap="round"/>
  <!-- ухмылка -->
  <path d="M40.5 53.5 Q50 60 59.5 53" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M59.8 52.6 Q62 53.4 62.6 55.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  <!-- двойной подбородок -->
  <path d="M24 59 Q50 68.5 76 59" fill="none" stroke="#b9785c" stroke-width="2.1" stroke-linecap="round" opacity=".65"/>
  <path d="M30 70 Q50 80.5 70 70" fill="none" stroke="#b9785c" stroke-width="2" stroke-linecap="round" opacity=".5"/>
  <!-- золотая цепь -->
  <path d="M31 86 Q50 99 69 86" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/>
  <path d="M31 86 Q50 99 69 86" fill="none" stroke="url(#goldG)" stroke-width="3" stroke-linecap="round"/>
  <circle cx="50" cy="93.5" r="4.2" fill="url(#goldG)" stroke="${INK}" stroke-width="1.7"/>
  <circle cx="50" cy="93.5" r="1.4" fill="#fff6c9"/>
  ${spark(86, 26, 4.2, '#fff3b0', 0.9)}
  `;
}

/* 7. Плакса — тучка, слёзы ручьём и ладошки на щеках */
function lvl7() {
  return `
  <circle cx="50" cy="55" r="41" fill="url(#blueG)" opacity=".22"/>
  <path d="M8 100 C9 84 22 75 38 72 L62 72 C78 75 91 84 92 100 Z" fill="url(#blueG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M20 88 C26 83 32 81 38 80" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M80 88 C74 83 68 81 62 80" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="2.2" stroke-linecap="round"/>
  <g transform="translate(50 59) scale(.92) translate(-50 -55)">
    ${mellHead({ eyes: 'tear', brows: 'sad', mouth: 'wail', hair: '#33221f', hairStyle: 'buzz', nose: '#c06a5a', blush: true })}
  </g>
  <!-- ладошки на щеках -->
  <ellipse cx="28.5" cy="62" rx="6.4" ry="7.8" fill="url(#skinG)" stroke="${INK}" stroke-width="2.2" transform="rotate(14 28.5 62)"/>
  <path d="M25.5 58.5 L26.6 64 M28.5 57.8 L29.2 63.5 M31.3 58.4 L31.5 63.4" fill="none" stroke="#c58a6e" stroke-width="1.3" stroke-linecap="round"/>
  <ellipse cx="71.5" cy="62" rx="6.4" ry="7.8" fill="url(#skinG)" stroke="${INK}" stroke-width="2.2" transform="rotate(-14 71.5 62)"/>
  <path d="M74.5 58.5 L73.4 64 M71.5 57.8 L70.8 63.5 M68.7 58.4 L68.5 63.4" fill="none" stroke="#c58a6e" stroke-width="1.3" stroke-linecap="round"/>
  <!-- слёзные ручьи -->
  <path d="M36.5 48.5 C28 58 22 71 26 86" fill="none" stroke="${INK}" stroke-width="6.8" stroke-linecap="round"/>
  <path d="M36.5 48.5 C28 58 22 71 26 86" fill="none" stroke="#4fb8ff" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M35.2 51.5 C30.5 59 26.8 69 27.8 79" fill="none" stroke="#d3f1ff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>
  <path d="M63.5 48.5 C72 58 78 71 74 86" fill="none" stroke="${INK}" stroke-width="6.8" stroke-linecap="round"/>
  <path d="M63.5 48.5 C72 58 78 71 74 86" fill="none" stroke="#4fb8ff" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M64.8 51.5 C69.5 59 73.2 69 72.2 79" fill="none" stroke="#d3f1ff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>
  <!-- брызги -->
  <g fill="#4fb8ff" stroke="${INK}" stroke-width="1.5">
    <circle cx="22" cy="89" r="3"/><circle cx="31" cy="93" r="2.4"/><circle cx="78" cy="89" r="3"/><circle cx="69" cy="93" r="2.4"/>
    <circle cx="17" cy="82" r="2"/><circle cx="83" cy="82" r="2"/>
  </g>
  <!-- тучка -->
  <g>
    <path d="M30 14 C25 14 24 7.2 30 6.4 C30 1.8 39 -0.2 43 2.6 C46 -0.8 56 -0.4 58 4 C65 3 69 9.4 64 14 Z" fill="#d7dcff" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
    <path d="M36 8 C38 5 43 4.5 46 6" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M25 17 l-2.2 4.2 M74 17 l2.2 4.2 M22 24 l-1.6 3 M77 24 l1.6 3" fill="none" stroke="#7dd3fc" stroke-width="2.2" stroke-linecap="round"/>
  </g>
  ${spark(88, 52, 3.5, '#bde9ff', 0.9)}
  `;
}

/* 8. Гигачад — квадратная челюсть, плечи, зелёный экран */
function lvl8() {
  return `
  <rect x="5" y="5" width="90" height="90" rx="21" fill="url(#greenScreenG)" opacity=".3"/>
  <circle cx="50" cy="54" r="40" fill="url(#greenG)" opacity=".16"/>
  <g fill="none" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round" opacity=".85">
    <path d="M12 22 V14 H20"/><path d="M88 22 V14 H80"/><path d="M12 78 V86 H20"/><path d="M88 78 V86 H80"/>
  </g>
  <!-- могучие плечи -->
  <path d="M2 100 C4 86 14 78 30 74 L36 66 L64 66 L70 74 C86 78 96 86 98 100 Z" fill="url(#skinG)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M10 92 C16 88 22 86 28 85 M90 92 C84 88 78 86 72 85" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="2" stroke-linecap="round"/>
  <!-- майка -->
  <path d="M31 75 L38 71 C41 82 45 88 50 89 C55 88 59 82 62 71 L69 75 L77 100 L23 100 Z" fill="#1e1b30" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M38 73 Q50 92 62 73" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  <path d="M38 73 Q50 92 62 73" fill="none" stroke="url(#goldG)" stroke-width="3.4" stroke-linecap="round"/>
  <polygon points="50,87 54,92 50,98 46,92" fill="url(#goldG)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <!-- шея -->
  <path d="M39 60 H61 V72 C56 78 44 78 39 72 Z" fill="url(#skinG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <!-- голова с квадратной челюстью -->
  <ellipse cx="25" cy="43" rx="5" ry="6.5" fill="url(#skinG)" stroke="${INK}" stroke-width="2.2"/>
  <ellipse cx="75" cy="43" rx="5" ry="6.5" fill="url(#skinG)" stroke="${INK}" stroke-width="2.2"/>
  <path d="M27 34 C27 19 37 10 50 10 C63 10 73 19 73 34 L75 50 C75 58 70 64 65 68 L57 72 H43 L35 68 C30 64 25 58 25 50 Z" fill="url(#skinG)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M25.5 35 C25.5 19 36 8 50 8 C64 8 74.5 19 74.5 35 C72 27 67 23 60 22 C55 21 45 21 40 22 C33 23 28 27 25.5 35 Z" fill="#2b1c18" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M37 14.5 C42 11.3 58 11.3 63 14.5" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="2" stroke-linecap="round"/>
  <!-- борода по челюсти -->
  <path d="M28.5 50 C30 58 35 63 40 65 L44 69 H56 L60 65 C65 63 70 58 71.5 50 C68 54 63 57 58 58 L50 60 L42 58 C37 57 32 54 28.5 50 Z" fill="#3b2a24" opacity=".92"/>
  <path d="M44 67 L47 64 L50 66 L53 64 L56 67 L52 70 H48 Z" fill="#2b1c18"/>
  <!-- скулы -->
  <path d="M31 46 L37 51 M69 46 L63 51" fill="none" stroke="#c58a6e" stroke-width="1.7" stroke-linecap="round" opacity=".8"/>
  <!-- суровые брови -->
  <path d="M33 34.5 L46.5 38 M67 34.5 L53.5 38" fill="none" stroke="#241512" stroke-width="3.4" stroke-linecap="round"/>
  <!-- глаза -->
  <ellipse cx="41" cy="41.5" rx="5.2" ry="3.6" fill="#fff" stroke="#2a1620" stroke-width="1.4"/>
  <ellipse cx="59" cy="41.5" rx="5.2" ry="3.6" fill="#fff" stroke="#2a1620" stroke-width="1.4"/>
  <circle cx="42.2" cy="41.9" r="2.2" fill="#3b6fd4"/><circle cx="60.2" cy="41.9" r="2.2" fill="#3b6fd4"/>
  <circle cx="42.2" cy="41.9" r="1" fill="#101a33"/><circle cx="60.2" cy="41.9" r="1" fill="#101a33"/>
  <circle cx="41.4" cy="41" r=".8" fill="#fff"/><circle cx="59.4" cy="41" r=".8" fill="#fff"/>
  <!-- нос -->
  <path d="M50.5 40 L48.6 49 C49.4 50.4 51.4 50.5 53 49.4" fill="none" stroke="#b9785c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- усы и рот -->
  <path d="M42 52.6 Q50 50 58 52.6" fill="none" stroke="#2b1c18" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M41.5 56 Q50 59.5 58.5 55.4" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
  <!-- молнии -->
  <path d="M10 32 L16 24 L14 33 L20 31 L11 44 L13 36 L8 38 Z" fill="#7dffb4" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M90 32 L84 24 L86 33 L80 31 L89 44 L87 36 L92 38 Z" fill="#7dffb4" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  ${spark(85, 62, 3.6, '#fff', 0.9)}
  `;
}
/* 9. Космо — скафандр, шлем, планеты */
function lvl9() {
  return `
  <circle cx="50" cy="54" r="42" fill="url(#cosmicG)" opacity=".3"/>
  <path d="M12 100 C13 84 25 75 39 73 L61 73 C75 75 87 84 88 100 Z" fill="url(#purpleG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M33 77 C36 86 37 93 37 100 L43 100 C43 93 42 85 40 78 Z" fill="#5b21b6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M67 77 C64 86 63 93 63 100 L57 100 C57 93 58 85 60 78 Z" fill="#5b21b6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  <rect x="42" y="83" width="16" height="12" rx="3.5" fill="#141033" stroke="${INK}" stroke-width="2"/>
  <circle cx="46.5" cy="89" r="2" fill="#7df9ff"/><circle cx="51.5" cy="89" r="2" fill="#ff7ad9"/><path d="M55.8 86 v6" stroke="#facc15" stroke-width="2" stroke-linecap="round"/>
  ${mellHead({ skin: 'url(#cosmoSkinG)', hair: '#241150', hairStyle: 'buzz', browColor: '#d9c7ff', eyes: 'glow', eyeColor: '#7df9ff', mouth: 'smug', nose: '#6d4fd0' })}
  <circle cx="50" cy="41" r="33" fill="rgba(125,211,252,.10)" stroke="#bae6fd" stroke-width="2.4"/>
  <path d="M27 34 C30 22 40 14 52 13" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M25 50 C25 60 30 68 38 72" fill="none" stroke="rgba(125,211,252,.5)" stroke-width="1.8" stroke-linecap="round"/>
  <rect x="30" y="70.5" width="40" height="7.5" rx="3.7" fill="#312e81" stroke="${INK}" stroke-width="2.2"/>
  <circle cx="37" cy="74.2" r="1.6" fill="#7df9ff"/><circle cx="50" cy="74.2" r="1.6" fill="#7df9ff"/><circle cx="63" cy="74.2" r="1.6" fill="#7df9ff"/>
  <g transform="rotate(-22 82 22)">
    <ellipse cx="82" cy="22" rx="13" ry="4" fill="none" stroke="#ffd23f" stroke-width="2.2"/>
    <circle cx="82" cy="22" r="7.4" fill="url(#pinkG)" stroke="${INK}" stroke-width="2"/>
    <path d="M78.5 18.4 C80.5 17 83 16.6 85.4 17.4" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1.4" stroke-linecap="round"/>
  </g>
  <circle cx="14" cy="30" r="5.4" fill="#6fe3ff" stroke="${INK}" stroke-width="2"/>
  <path d="M10.8 27.6 C11.8 26.2 13.4 25.4 15 25.2" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.4" stroke-linecap="round"/>
  ${spark(88, 60, 3.5, '#fff', 0.9)}
  ${spark(15, 58, 3, '#ffd23f', 0.9)}
  ${spark(74, 8, 2.6, '#fff', 0.85)}
  `;
}

/* 10. Магнат — цилиндр, монокль, золотой костюм */
function lvl10() {
  return `
  <circle cx="50" cy="54" r="41" fill="url(#goldG)" opacity=".2"/>
  <path d="M9 100 C10 83 23 74 38 71 L62 71 C77 74 90 83 91 100 Z" fill="url(#suitG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M40 71 L50 88 L60 71 Z" fill="#f7f8ff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M47.5 77 L52.5 77 L54 89 L50 95 L46 89 Z" fill="url(#goldG)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M38 72 L30 86 L41 94 L46 82 Z" fill="url(#goldG)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M62 72 L70 86 L59 94 L54 82 Z" fill="url(#goldG)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M70 85 L75 81 L77 87 Z" fill="#ef4444" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M20 86 C24 83 28 82 32 82" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2" stroke-linecap="round"/>
  ${mellHead({ mouth: 'smug', brows: 'cocky', hair: '#2a1c18', stubble: true })}
  <path d="M41 53.4 Q46 50.8 50 53.4 Q54 50.8 59 53.4" fill="none" stroke="#2a1c18" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M31 15 C31 8 34 4 36 2 H64 C66 4 69 8 69 15 Z" fill="#221833" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <rect x="31.5" y="11.5" width="37" height="5.5" fill="url(#goldG)" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="50" cy="18" rx="31" ry="5.6" fill="#2c2045" stroke="${INK}" stroke-width="2.4"/>
  <path d="M38 8.5 C39 6 40 4.4 41 3.4" fill="none" stroke="rgba(255,255,255,.32)" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="59.5" cy="42.5" r="8" fill="rgba(125,211,252,.16)" stroke="url(#goldG)" stroke-width="2.4"/>
  <path d="M66 47 C74 54 74 66 65 70" fill="none" stroke="url(#goldG)" stroke-width="2" stroke-linecap="round"/>
  ${spark(14, 30, 4, '#fff3b0', 0.95)}
  ${spark(88, 34, 3.4, '#fff', 0.9)}
  ${spark(83, 66, 3, '#ffd23f', 0.9)}
  `;
}

/* 11. Легенда — золотой ангел с большими крыльями, нимбом и мудрой улыбкой */
function lvl11() {
  return `
  <circle cx="50" cy="54" r="42" fill="url(#holyG)" opacity=".26"/>
  <!-- крылья: веер из трёх перьев с каждой стороны -->
  <g stroke="${INK}" stroke-width="2.3" stroke-linejoin="round">
    <path d="M34 72 C20 52 8 32 5 10 C14 22 26 40 36 62 Z" fill="url(#wingG)"/>
    <path d="M34 74 C22 62 10 48 2 36 C14 40 26 50 38 64 Z" fill="url(#wingG)"/>
    <path d="M34 76 C24 72 16 66 8 58 C18 58 28 62 38 68 Z" fill="url(#wingG)"/>
    <path d="M66 72 C80 52 92 32 95 10 C86 22 74 40 64 62 Z" fill="url(#wingG)"/>
    <path d="M66 74 C78 62 90 48 98 36 C86 40 74 50 62 64 Z" fill="url(#wingG)"/>
    <path d="M66 76 C76 72 84 66 92 58 C82 58 72 62 62 68 Z" fill="url(#wingG)"/>
  </g>
  <g fill="none" stroke="#e7b94c" stroke-width="1.5" stroke-linecap="round" opacity=".85">
    <path d="M32 68 C22 52 12 34 8 16 M32 71 C22 61 12 51 6 41 M32 74 C25 71 18 67 12 61"/>
    <path d="M68 68 C78 52 88 34 92 16 M68 71 C78 61 88 51 94 41 M68 74 C75 71 82 67 88 61"/>
  </g>
  <g opacity=".7" stroke="#ffe27a" stroke-width="2.2" stroke-linecap="round">
    <path d="M8 34 l-5 -3 M92 34 l5 -3 M30 8 l-2 -4 M70 8 l2 -4"/>
  </g>
  <!-- тело -->
  <path d="M11 100 C12 84 24 75 38 72 L62 72 C76 75 88 84 89 100 Z" fill="url(#goldG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M38 73 Q50 92 62 73" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>
  <path d="M38 73 Q50 92 62 73" fill="none" stroke="#fff7d6" stroke-width="2.8" stroke-linecap="round"/>
  <polygon points="50,87 53.5,92 50,98 46.5,92" fill="#fff7d6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M25 86 C28 94 30 97 32 100 M75 86 C72 94 70 97 68 100" fill="none" stroke="#c98f26" stroke-width="1.8" stroke-linecap="round" opacity=".65"/>
  ${mellHead({ skin: 'url(#goldSkinG)', hair: '#b9791a', hairStyle: 'buzz', browColor: '#6b3f06', eyes: 'glow', eyeColor: '#fff7c2', mouth: 'smile', nose: '#c08a3e' })}
  <ellipse cx="50" cy="5.5" rx="16" ry="4.4" fill="none" stroke="${INK}" stroke-width="5.4"/>
  <ellipse cx="50" cy="5.5" rx="16" ry="4.4" fill="none" stroke="#fff3a6" stroke-width="2.8"/>
  ${spark(86, 34, 4, '#fff8c9', 0.95)}
  ${spark(14, 46, 3.2, '#fff', 0.9)}
  ${spark(80, 84, 3.2, '#fff3b0', 0.9)}
  `;
}

/* 12. Мем-Бог — солнечный ореол, четыре руки, микрофон, геймпад, часы и шляпа */
function lvl12() {
  return `
  <circle cx="50" cy="40" r="44" fill="url(#godHaloG)" opacity=".65"/>
  <polygon points="${starPts(50, 40, 14, 38.5, 29)}" fill="#ffe27a" opacity=".95"/>
  <polygon points="${starPts(50, 40, 14, 32, 27, -Math.PI / 2 + Math.PI / 14)}" fill="#fff7cf" opacity=".9"/>
  <circle cx="50" cy="40" r="27" fill="url(#holyG)"/>
  <path d="M34 88 C22 90 15 86 13 79" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
  <path d="M34 88 C22 90 15 86 13 79" fill="none" stroke="url(#godSkinG)" stroke-width="4.6" stroke-linecap="round"/>
  <rect x="4.5" y="68" width="7" height="11" rx="2" fill="url(#goldG)" stroke="${INK}" stroke-width="1.6"/>
  <circle cx="8" cy="78" r="7.6" fill="url(#goldG)" stroke="${INK}" stroke-width="2"/>
  <circle cx="8" cy="78" r="4.6" fill="#fff7e0" stroke="${INK}" stroke-width="1.2"/>
  <path d="M8 78 V74.8 M8 78 L10.4 79.4" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M66 88 C78 90 85 86 87 79" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
  <path d="M66 88 C78 90 85 86 87 79" fill="none" stroke="url(#godSkinG)" stroke-width="4.6" stroke-linecap="round"/>
  <g transform="translate(87 77) scale(.36) translate(-50 -25)">
    ${capArt()}
  </g>
  <path d="M29 100 C29 86 37 77 50 77 C63 77 71 86 71 100 Z" fill="url(#purpleG)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M36 82 C40 88 44 91 50 92 C56 91 60 88 64 82" fill="none" stroke="url(#goldG)" stroke-width="3" stroke-linecap="round"/>
  <polygon points="50,87 53.4,91.4 50,96.4 46.6,91.4" fill="url(#goldG)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M38 84 C30 78 22 68 18 56" fill="none" stroke="${INK}" stroke-width="8.6" stroke-linecap="round"/>
  <path d="M38 84 C30 78 22 68 18 56" fill="none" stroke="url(#godSkinG)" stroke-width="4.4" stroke-linecap="round"/>
  <g transform="rotate(-26 18 48)">
    <rect x="13" y="42" width="10" height="15" rx="5" fill="#2b2350" stroke="${INK}" stroke-width="2"/>
    <path d="M16 45.5 H20 M16 49 H20 M16 52.5 H20" fill="none" stroke="#7df9ff" stroke-width="1.2" stroke-linecap="round"/>
    <rect x="15" y="56" width="6" height="6" rx="2" fill="url(#goldG)" stroke="${INK}" stroke-width="1.6"/>
  </g>
  <path d="M62 84 C70 78 78 68 82 56" fill="none" stroke="${INK}" stroke-width="8.6" stroke-linecap="round"/>
  <path d="M62 84 C70 78 78 68 82 56" fill="none" stroke="url(#godSkinG)" stroke-width="4.4" stroke-linecap="round"/>
  <g transform="rotate(16 83 49)">
    <rect x="73" y="43" width="20" height="11" rx="5.5" fill="#2b2350" stroke="${INK}" stroke-width="2"/>
    <path d="M78 46.5 v6 M75.2 49.5 h5.6" stroke="#ff7ad9" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="87.4" cy="49.8" r="1.6" fill="#7df9ff"/><circle cx="90.2" cy="48" r="1.6" fill="#ffd23f"/>
  </g>
  ${mellHead({ skin: 'url(#godSkinG)', hair: '#ffe9a8', hairStyle: 'buzz', browColor: '#b8862e', eyes: 'glow', eyeColor: '#7df9ff', mouth: 'small', nose: '#c8964a' })}
  <path d="M33.5 47 C35 58 42 66 50 68 C58 66 65 58 66.5 47 C62 52.5 57 54.5 50 55.5 C43 54.5 38 52.5 33.5 47 Z" fill="#fffdf5" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M43.5 55.4 Q50 62.4 56.5 55.4 Q50 57.8 43.5 55.4 Z" fill="#3a1420" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M45.6 56.4 Q50 58.2 54.4 56.4 L54 58 Q50 59.4 46 58 Z" fill="#fff"/>
  <path d="M40 54.2 Q44 52 47 54.6 M60 54.2 Q56 52 53 54.6" fill="none" stroke="#fffdf5" stroke-width="2.4" stroke-linecap="round"/>
  <ellipse cx="50" cy="33.5" rx="2.6" ry="1.8" fill="#7df9ff" stroke="${INK}" stroke-width="1.1"/>
  ${capSVG({ s: 0.6, x: 20, y: 5, c1: '#fff3b0', c2: '#ffd166', c3: '#fbbf24', c4: '#f59e0b', p1: '#ffffff', p2: '#ffe27a' })}
  ${spark(14, 24, 4.4, '#fff', 0.95)}
  ${spark(88, 22, 4, '#fff8c9', 0.95)}
  ${spark(92, 62, 3, '#ffd23f', 0.9)}
  ${spark(7, 54, 3, '#7df9ff', 0.9)}
  `;
}

function memeArt(l) {
  switch (l) {
    case 1: return lvl1();
    case 2: return lvl2();
    case 3: return lvl3();
    case 4: return lvl4();
    case 5: return lvl5();
    case 6: return lvl6();
    case 7: return lvl7();
    case 8: return lvl8();
    case 9: return lvl9();
    case 10: return lvl10();
    case 11: return lvl11();
    case 12: return lvl12();
  }
  return '';
}

function itemSVG(id) {
  const p = parseId(id);
  if (!p) return '';
  return `<svg viewBox="0 0 100 100" class="isvg${p.lvl >= 7 ? ' hi' : ''}">${memeArt(p.lvl)}</svg>`;
}

/* ---------------- Мем-пушка (спавнер) ---------------- */

const FNT_COLS = [
  ['#7dd3fc', '#2563eb', '#0f1f5c'],
  ['#f0abfc', '#c026d3', '#3b0f66'],
  ['#fde047', '#f59e0b', '#5c2a04'],
  ['#86efac', '#22d3ee', '#3b1d7a'],
];

function fountainSVG(tier) {
  const c = FNT_COLS[tier - 1];
  const accent = c[0], mid = c[1], dark = c[2];
  let ring = `<circle cx="50" cy="50" r="46.5" fill="none" stroke="${accent}" stroke-width="2.2" opacity=".55" stroke-dasharray="5 7" stroke-linecap="round"/>`;
  if (tier === 4) {
    ring = `<path d="M50 3.5 A46.5 46.5 0 0 1 92.5 28" fill="none" stroke="#ff7ad9" stroke-width="3" stroke-linecap="round"/>
      <path d="M94.5 41 A46.5 46.5 0 0 1 72 88" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>
      <path d="M58 95 A46.5 46.5 0 0 1 8 59" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round"/>
      <path d="M5.5 41 A46.5 46.5 0 0 1 36 7" fill="none" stroke="#67e8f9" stroke-width="3" stroke-linecap="round"/>`;
  } else if (tier === 3) {
    ring = `<circle cx="50" cy="50" r="46.5" fill="none" stroke="${accent}" stroke-width="2.4" opacity=".85"/>
      <circle cx="50" cy="50" r="43.5" fill="none" stroke="#fff3b0" stroke-width="1.2" opacity=".55" stroke-dasharray="2 5"/>`;
  }
  let extra = '';
  if (tier === 2) extra = `<path d="M10 34 C4 52 12 74 32 84" fill="none" stroke="#67e8f9" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>` + spark(16, 49, 3.6, '#67e8f9', 0.9);
  if (tier === 3) extra = spark(15, 31, 4.4, '#fff3b0', 0.95) + spark(24, 83, 3, '#fff', 0.85) + spark(88, 72, 3.4, '#fff3b0', 0.9);
  if (tier === 4) extra = spark(13, 25, 4.6, '#fff', 0.95) + spark(90, 76, 4, '#ffd23f', 0.95) + spark(22, 88, 3.2, '#7df9ff', 0.9);
  return `<svg viewBox="0 0 100 100" class="fntsvg" aria-hidden="true">
    <defs>
      <radialGradient id="fntC${tier}" cx="0.5" cy="0.35" r="0.75">
        <stop offset="0" stop-color="${dark}"/><stop offset="1" stop-color="${mid}"/>
      </radialGradient>
      <linearGradient id="fntB${tier}" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${mid}"/>
      </linearGradient>
    </defs>
    ${ring}
    <circle cx="50" cy="50" r="41" fill="url(#fntC${tier})" stroke="${accent}" stroke-width="1.8"/>
    <circle cx="50" cy="50" r="37" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1.2"/>
    <ellipse cx="50" cy="88" rx="29" ry="4.5" fill="#05040f" opacity=".5"/>
    <!-- подставка -->
    <rect x="18" y="81" width="65" height="10" rx="5" fill="${dark}" stroke="${INK}" stroke-width="2.4"/>
    <path d="M25 84.6 H58" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="70" cy="86" r="2" fill="${accent}"/><circle cx="76" cy="86" r="2" fill="${accent}"/>
    <!-- пушка -->
    <g transform="rotate(-36 46 60)">
      <rect x="20" y="53" width="42" height="14" rx="7" fill="${mid}" stroke="${INK}" stroke-width="2.4"/>
      <rect x="12" y="46" width="52" height="28" rx="14" fill="url(#fntB${tier})" stroke="${INK}" stroke-width="2.8"/>
      <path d="M23 52.5 C33 50 45 50.5 55 52.5" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2.3" stroke-linecap="round"/>
      <circle cx="13" cy="60" r="12" fill="${mid}" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="13" cy="60" r="5" fill="${accent}" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="39" cy="60" r="9" fill="${dark}" stroke="${INK}" stroke-width="2.2"/>
      <polygon points="${starPts(39, 60, 5, 6, 2.7)}" fill="#ffe27a" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
      <circle cx="56" cy="52" r="1.7" fill="${INK}" opacity=".55"/><circle cx="56" cy="68" r="1.7" fill="${INK}" opacity=".55"/>
      <rect x="61" y="40" width="22" height="40" rx="10" fill="${accent}" stroke="${INK}" stroke-width="2.8"/>
      <rect x="68" y="47" width="9" height="26" rx="4.5" fill="${INK}"/>
      <ellipse cx="71.5" cy="60" rx="2.4" ry="9" fill="#ffffff" opacity=".75"/>
      <path d="M65 45.5 C69 44.5 75 44.5 79 45.5" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <!-- вылетающие мемы -->
    <g transform="translate(69 7) rotate(14)">
      <path d="M7 15 L8 3 M7 8 H2 M7 8 H12" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="1.5" cy="5" rx="6" ry="2.2" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/>
      <ellipse cx="12.5" cy="5" rx="6" ry="2.2" fill="#ff8a3d" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="7" cy="5" r="2.2" fill="#fff3b0" stroke="${INK}" stroke-width="1.4"/>
    </g>
    ${spark(82, 21, 5.2, '#fff8c9', 0.95)}
    ${spark(90, 42, 3.2, '#ffffff', 0.85)}
    ${spark(63, 14, 3, '#ffffff', 0.8)}
    ${extra}
  </svg>`;
}
