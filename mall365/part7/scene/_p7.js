// ================= ЧАСТЬ 7 · «Склад Б» =================
const ICON_PEN = `<g transform="translate(0 20) rotate(-40)"><rect x="-22" y="-110" width="44" height="170" rx="8" fill="#3d7be0" stroke="${ST}" stroke-width="6"/><path d="M-22 60 L0 110 L22 60Z" fill="#f3efe3" stroke="${ST}" stroke-width="6"/></g>`;
const ICON_TORN = `<g transform="translate(0 20)"><path d="M-80 -100 L60 -100 L60 -20 L40 -6 L58 12 L36 30 L56 50 L40 70 L60 100 L-80 100Z" fill="#f3efe3" stroke="${ST}" stroke-width="6"/><path d="M-60 -60 h90 M-60 -30 h80 M-60 0 h70 M-60 30 h76" stroke="#9fb8d8" stroke-width="5"/></g>`;
const ICON_KEY = `<g transform="translate(0 20) rotate(-30)"><circle cx="-60" cy="0" r="46" fill="none" stroke="#ffd23f" stroke-width="16"/><path d="M-14 0 H110 M70 0 V36 M96 0 V28" stroke="#ffd23f" stroke-width="16" stroke-linecap="round"/></g>`;
const ICON_CHALK = `<g transform="translate(0 20)"><rect x="-90" y="-20" width="180" height="40" rx="10" fill="#f4f2ec" stroke="${ST}" stroke-width="6" transform="rotate(-25)"/><path d="M-110 90 Q-40 40 20 70 T110 50" fill="none" stroke="#f4f2ec" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 0"/></g>`;
function uniform(x, y, sc = 1, o = {}) {
  let s = `<g transform="translate(${x} ${y}) scale(${sc})" stroke="${ST}" stroke-width="6" stroke-linejoin="round">`;
  s += `<path d="M0 -30 q0 -30 22 -30 q22 0 22 22" fill="none" stroke="#9aa3b6" stroke-width="8"/><path d="M-150 40 L0 -10 L150 40" fill="none" stroke="#9aa3b6" stroke-width="10"/>`;
  s += `<path d="M-150 40 Q-170 60 -175 120 L-185 420 L-130 420 L-120 160 L-110 520 L110 520 L120 160 L130 420 L185 420 L175 120 Q170 60 150 40 L40 20 L0 70 L-40 20Z" fill="#1d2433"/>`;
  s += `<path d="M-40 20 L0 70 L40 20 L20 10 L0 40 L-20 10Z" fill="#cfd6e4"/>`;
  for (let i = 0; i < 5; i++) s += `<circle cx="14" cy="${110 + i * 80}" r="9" fill="#c0c6d2" stroke-width="3"/>`;
  s += `<rect x="-160" y="70" width="44" height="26" rx="6" fill="#ffd23f" stroke-width="3"/><rect x="116" y="70" width="44" height="26" rx="6" fill="#ffd23f" stroke-width="3"/>`;
  return s + '</g>';
}
// герой в форме охраны (без рюкзака)
function heroU(x, y, h, view = 'front', pose = 'stand', k = 0) {
  let s = hero(x, y, h, view, pose, k).replace(/#2c3e63/g, '#1d2433').replace(/#1f2a40/g, '#141a26');
  if (view === 'front') s = s.replace(/stroke="#ff7a1a"/g, 'stroke="#ffd23f"');
  else s = s.replace(/<path d="M-\.1 -\.78[^>]*\/>/, '').replace(/<path d="M-\.065 -\.6[^>]*\/>/, '');
  // жёлтые погоны
  s += `<rect x="${f(x - h * .13)}" y="${f(y - h * .81)}" width="${f(h * .06)}" height="${f(h * .025)}" fill="#ffd23f" stroke="${ST}" stroke-width="2"/><rect x="${f(x + h * .07)}" y="${f(y - h * .81)}" width="${f(h * .06)}" height="${f(h * .025)}" fill="#ffd23f" stroke="${ST}" stroke-width="2"/>`;
  return s;
}
function keyring(x, y, sc = 1) {
  let s = `<g transform="translate(${x} ${y}) scale(${sc})"><circle cx="0" cy="0" r="40" fill="none" stroke="#c0c6d2" stroke-width="10"/>`;
  for (let i = 0; i < 6; i++) { const a = .6 + i * .35; s += `<g transform="rotate(${f(a * 57)}) translate(0 40)"><rect x="-8" y="0" width="16" height="70" rx="4" fill="#c9a94a" stroke="${ST}" stroke-width="3"/><circle cx="0" cy="0" r="12" fill="#c9a94a" stroke="${ST}" stroke-width="3"/></g>`; }
  return s + '</g>';
}
function hook(x, y) { return rect(x - 60, y - 20, 120, 24, '#5a6273', `rx="6" stroke="${ST}" stroke-width="4"`) + `<path d="M${x} ${y + 4} v30 q0 20 -20 20" fill="none" stroke="#9aa3b6" stroke-width="10" stroke-linecap="round"/>`; }
function storefronts(t, off) { // ночная галерея: витрины уходят назад при ходьбе
  let s = rect(-400, -400, 1880, 2800, '#07080c');
  s += `<path d="M-400 1500 L420 1000 L660 1000 L1480 1500Z" fill="#0d0f14"/>`;
  const names = ['КНИЖНЫЙ', 'АПТЕКА', 'ОБУВЬ', 'ИГРУШКИ', 'КИНО', 'ОДЕЖДА', 'СПОРТ', 'ЭЛЕКТРОНИКА'];
  for (let i = 0; i < 8; i++) {
    const q = ((i * .25 + off) % 2) / 2; const z = Math.pow(q, 1.6);
    const left = i % 2 === 0;
    const xw = left ? lerp(420, -700, z) : lerp(660, 1780, z), w = lerp(40, 900, z), h = lerp(80, 1400, z), yb = lerp(1000, 1700, z);
    const x = left ? xw - w : xw;
    s += rect(x, yb - h, w, h, '#11141c', `stroke="#20252f" stroke-width="${f(lerp(1, 6, z))}"`);
    if (z > .08) s += txt(x + w / 2, yb - h + h * .08, names[i], f(lerp(8, 60, z)), '#2e3442');
  }
  return s;
}
function chalkArrow(x, y, sc = 1, rot = 0, mess = 0, op = 1) {
  const j = (v) => f(v + mess * (Math.sin(v * 13.1) * 8));
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" opacity="${f(op)}"><path d="M-80 ${j(0)} L60 ${j(2)} M30 ${j(-30)} L64 0 L30 ${j(30)}" fill="none" stroke="#f4f2ec" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/></g>`;
}

// 0. Итог голосования части 6
add(0, S(1) - .15, t => {
  let s = rect(-400, -400, 1880, 2800, '#0b0d12');
  const tb = Wt(0, 'НАДЕТЬ');
  const dk = seg(t, .3, tb - .1), win = eout(seg(t, tb - .2, tb + .3));
  const ICON_UNI = `<g transform="translate(0 -60) scale(.42)">${uniform(0, 0, 1)}</g>`;
  s += choiceCard(t, lerp(795, 900, win), 900, '2', 'ВЫРВАТЬ|СТРАНИЦУ', ICON_TORN, -1, '#56627c', dk, 1 - .25 * win);
  s += choiceCard(t, lerp(285, 470, win), lerp(900, 860, win), '1', 'НАДЕТЬ|ФОРМУ', ICON_UNI, -1, '#ffd23f', 0, 1 + .25 * win);
  const sk = seg(t, tb, tb + .14);
  if (sk > 0) s += `<g transform="translate(540 1290) rotate(-4) scale(${f(lerp(1.6, 1, eout(sk)))})" opacity="${f(sk)}">${rect(-470, -56, 940, 112, '#e0322f', `rx="14" stroke="${ST}" stroke-width="6"`)}${txt(0, 18, 'ВЫ ВЫБРАЛИ: НАДЕТЬ ФОРМУ', 52, '#fff')}</g>`;
  return cam(s, 1, 540, 960, sk > 0 && sk < 1 ? Math.sin(t * 60) * .8 : 0);
}, .2);
HUDOFF.push([0, P(3, 0) - .1]);

// 1. У зеркала в форме → 02:00 → рука сама берёт ключи
add(S(1) - .15, S(2) - .25, t => {
  const tc = P(1, 1), tk = Wt(1, 'САМИ');
  if (t < tc) {
    let s = rect(-400, -400, 1880, 2800, '#11151d');
    s += rect(300, 480, 480, 1000, '#2a3142', `rx="20" stroke="${ST}" stroke-width="8"`) + rect(320, 500, 440, 960, '#1a2230', 'rx="14"');
    s += `<line x1="360" y1="560" x2="500" y2="760" stroke="#fff" stroke-width="8" opacity=".12"/>`;
    s += heroU(540, 1420, 820, 'front');
    return cam(s, lerp(1.0, 1.08, seg(t, S(1), tc)), 540, 1000);
  }
  let s = rect(-400, -400, 1880, 2800, '#0c0f16') + `<ellipse cx="540" cy="900" rx="600" ry="500" fill="#3d7be0" opacity=".1"/>`;
  s += rect(400, 520, 280, 100, '#07090d', `rx="14" stroke="#3a4560" stroke-width="5"`) + mono(540, 592, '02:00', 66, '#ff5a4a', 'middle');
  s += hook(540, 900);
  const grabbed = t >= tk;
  if (!grabbed) s += keyring(520, 990, 1.3);
  const hx = grabbed ? 560 : 900, hy = grabbed ? 1060 : 1300;
  s += `<g transform="translate(${hx} ${hy})"><ellipse rx="90" ry="64" fill="#e3c3a3" stroke="${ST}" stroke-width="6"/><rect x="60" y="-40" width="400" height="80" fill="#1d2433" stroke="${ST}" stroke-width="6"/></g>`;
  if (grabbed) s += keyring(520, 1110, 1.3);
  return cam(s, 1.1, 560, 960, grabbed && t < tk + .15 ? Math.sin(t * 80) * 1.2 : 0);
}, .25);

// 2. Заставка
add(S(2) - .25, P(3, 0) - .05, t => {
  let s = mallFloors(.8) + exitSign(860, 640, .8) + dust(t, 60, 9, 0, 0, 1080, 1920, '#cfe0ff', .45, 2.6) + darkness(.45);
  return cam(s, lerp(1.12, 1.04, eout(seg(t, S(2), S(2) + 5))), 540, 960);
}, .4);

// 3. Связка на крючке
add(P(3, 0) - .05, S(4) - .2, t => {
  let s = rect(-400, -400, 1880, 2800, '#0c0f16') + `<ellipse cx="540" cy="1000" rx="500" ry="400" fill="#3d7be0" opacity=".1"/>`;
  s += hook(540, 880) + keyring(520, 970, 1.6);
  const nk = seg(t, P(3, 2), P(3, 2) + .3);
  if (nk > 0) s += mono(540, 1300, 'ВЧЕРА — ПУСТО', 34, '#ffd23f', 'middle', `opacity="${f(nk)}"`);
  return cam(s, lerp(1.0, 1.15, seg(t, S(3), S(4))), 540, 1000);
}, .3);

// 4. Ночь 36: впервые глазами обходчика (POV), левая рука сжимается
add(S(4) - .2, S(6) - .25, t => {
  const step = t * 1.6;
  let s = storefronts(t, step * .5);
  // луч фонаря из правой руки по витринам
  const sw = Math.sin(t * 1.1) * 380;
  s += beam(820, 1900, 540 + sw, 900, 230, .9);
  // правая рука с фонарём
  s += `<g transform="translate(${f(800 + Math.sin(step * Math.PI) * 10)} ${f(1780 + Math.abs(Math.sin(step * Math.PI)) * 16)}) rotate(-20)"><rect x="-40" y="-150" width="80" height="170" rx="14" fill="#2a3142" stroke="${ST}" stroke-width="6"/><ellipse cx="0" cy="40" rx="80" ry="60" fill="#e3c3a3" stroke="${ST}" stroke-width="6"/><rect x="-60" y="60" width="120" height="400" fill="#1d2433" stroke="${ST}" stroke-width="6"/></g>`;
  // левая рука входит в кадр и сжимается в кулак
  const lk = eout(seg(t, Wt(5, 'ЛЕВАЯ') - .2, Wt(5, 'ЛЕВАЯ') + .4));
  if (lk > 0) {
    const fist = t > Wt(5, 'МОЯ') - .1;
    const lx = lerp(-200, 240, lk), ly = 1560;
    s += `<g transform="translate(${f(lx)} ${ly})"><rect x="-360" y="-20" width="360" height="120" fill="#1d2433" stroke="${ST}" stroke-width="6"/>${fist ? `<rect x="-20" y="-60" width="140" height="130" rx="40" fill="#e3c3a3" stroke="${ST}" stroke-width="6"/><path d="M20 -50 v100 M60 -54 v100" stroke="${ST}" stroke-width="4"/>` : `<ellipse cx="60" cy="10" rx="90" ry="60" fill="#e3c3a3" stroke="${ST}" stroke-width="6"/><path d="M110 -30 l70 -30 M120 0 l80 -10 M118 30 l74 10" stroke="#e3c3a3" stroke-width="26" stroke-linecap="round"/>`}</g>`;
    if (fist) s += `<rect x="-400" y="-400" width="1880" height="2800" fill="#3ddc84" opacity="${f(.12 * (1 - seg(t, Wt(5, 'МОЯ'), Wt(5, 'МОЯ') + .6)))}"/>`;
  }
  const bob = Math.abs(Math.sin(step * Math.PI)) * 14;
  return cam(s, 1.0, 540 + Math.sin(step * Math.PI) * 8, 960 + bob, Math.sin(step * Math.PI) * .8);
}, .3);

// 5. День 37: кресло охраны, обрывки сна
add(S(6) - .25, S(8) - .2, t => {
  const flashes = [P(7, 0) + .3, P(7, 0) + .7, P(7, 1) + .1];
  for (const tf of flashes) if (t > tf && t < tf + .12) {
    let s = storefronts(tf, tf) + beam(800, 1900, 400 + (tf * 97 % 400), 900, 200, 1);
    return `<g opacity=".8">${cam(s, 1.1, 540, 960, 3)}</g>` + rect(-10, -10, 1100, 1940, '#fff', 'opacity=".15"');
  }
  let s = monitors(t, { on: () => .7 });
  s = `<g opacity=".55">${s}</g>`;
  s += rect(380, 1220, 320, 260, '#2a3142', `rx="30" stroke="${ST}" stroke-width="6"`);
  s += heroU(540, 1520, 560, 'front');
  s += `<g transform="rotate(-8 540 1080)"><circle cx="540" cy="1020" r="40" fill="#2a1d14" opacity=".0"/></g>`;
  s += hook(900, 720) + keyring(880, 800, .9);
  const zz = (t * .8) % 1; if (t < P(6, 1)) s += txt(640 + zz * 40, 960 - zz * 80, 'z', 50, '#cfe0ff', `opacity="${f(1 - zz)}"`);
  return cam(s, lerp(1.0, 1.08, seg(t, S(6), S(8))), 560, 1000);
}, .25);

// 6. Схема: диктофон на всю ночь
add(S(8) - .2, S(9) - .25, t => {
  let s = blueprint(t, 'СХЕМА №14 · ПАМЯТЬ, КОТОРАЯ НЕ СПИТ');
  s += `<g opacity="${f(seg(t, S(8), S(8) + .5))}"><path d="M300 820 L780 820 L820 1420 L260 1420Z" fill="rgba(29,36,51,.5)" stroke="#fff" stroke-width="5"/><rect x="560" y="880" width="180" height="200" rx="10" fill="none" stroke="#fff" stroke-width="5"/>${mono(650, 1110, 'КАРМАН', 22, '#a9cbf5', 'middle')}</g>`;
  const pk = popScale(t, Wt(8, 'ТЕЛЕФОН') - .1);
  if (pk > 0) s += `<g transform="translate(620 900) scale(${f(pk)})">${rect(-40, -80, 80, 150, '#0d1018', `rx="12" stroke="#fff" stroke-width="5"`)}</g>`;
  const dk = seg(t, Wt(8, 'ДИКТОФОН'), Wt(8, 'ДИКТОФОН') + .3);
  if (dk > 0) s += `<g opacity="${f(dk)}"><circle cx="620" cy="880" r="16" fill="#ff4040" opacity="${f(.5 + .5 * Math.sin(t * 8))}"/>${mono(650, 888, 'REC', 24, '#ff4040')}</g>`;
  const bk = popScale(t, Wt(8, 'ПАУЭРБАНК') - .1);
  if (bk > 0) s += `<g transform="translate(700 1000) scale(${f(bk)})">${rect(-30, -50, 60, 100, 'none', `rx="8" stroke="#fff" stroke-width="5"`)}${rect(-18, -10, 24, 10, '#3ddc84')}</g>` + `<path d="M620 970 Q640 1020 670 1000" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 6"/>`;
  s += mono(540, 1520, typeText('ЗАПИСЬ ВСЮ НОЧЬ: 02:00 → 06:00', seg(t, P(8, 3), P(8, 3) + 1)), 30, '#3ddc84', 'middle');
  return cam(s, 1.02, 540, 1100);
}, .3);

// 7. День 38: экран телефона, волна; «Двенадцать» → пауза → «Тринадцать» → «Склад Б»
function waveScreen(t, o) {
  let s = rect(-400, -400, 1880, 2800, '#0a0c10');
  s += rect(250, 460, 580, 1180, '#0d1018', `rx="60" stroke="#3a4560" stroke-width="10"`) + rect(280, 520, 520, 1060, '#121a2a', 'rx="34"');
  s += mono(540, 600, 'ДИКТОФОН · ОБХОД', 26, '#9aa6bd', 'middle') + mono(540, 650, '03:00:00', 40, '#fff', 'middle');
  // волна: 120 столбиков, просмотр движется
  const r = rng(5);
  const cx0 = 300, w = 480, n = 60, base = 1000;
  for (let i = 0; i < n; i++) {
    const g = o.amp(i / n);
    const h = 8 + g * (60 + r() * 120);
    const col = o.col(i / n);
    s += rect(cx0 + i * (w / n), base - h / 2, w / n - 3, h, col, 'rx="2"');
  }
  s += `<line x1="${f(cx0 + o.head * w)}" y1="820" x2="${f(cx0 + o.head * w)}" y2="1180" stroke="#ffd23f" stroke-width="4"/>`;
  s += rect(300, 1300, 480, 10, '#2a3142', 'rx="5"') + rect(300, 1300, 480 * o.prog, 10, '#ffd23f', 'rx="5"') + `<circle cx="${f(300 + 480 * o.prog)}" cy="1305" r="16" fill="#ffd23f"/>`;
  if (o.label) s += mono(540, 760, o.label, 26, o.labelCol || '#fff', 'middle');
  return s;
}
add(S(9) - .25, S(16) - .2, t => {
  const t12 = S(12), t13 = S(13), tB = S(15);
  const prog = lerp(.05, .95, seg(t, S(9), S(16)));
  const head = .5;
  const amp = q => {
    // в окне «Пауза» — прямая линия; «13» — один пик
    if (t > t12 && t < t13 && Math.abs(q - .5) < .45) return 0;
    if (t >= t13 && t < t13 + 1.2) return Math.abs(q - .5) < .03 ? 2.5 : 0;
    return .5 + .5 * Math.sin(q * 40 + t * 6);
  };
  const col = q => (t >= t13 && t < t13 + 1.2 && Math.abs(q - .5) < .03) ? '#ff4040' : (t >= tB && Math.abs(q - .5) < .15 ? '#ffd23f' : '#6cc0ff');
  let label = '', lc = '#fff';
  if (t > S(11) && t < E(11) + .3) label = '«ОДИН… ДВА… ДВЕНАДЦАТЬ»';
  if (t > t12 && t < t13) { label = 'ТИШИНА'; lc = '#9aa6bd'; }
  if (t >= t13 && t < t13 + 1.5) { label = '«ТРИНАДЦАТЬ» · БЛИЖЕ К МИКРОФОНУ'; lc = '#ff4040'; }
  if (t >= tB) { label = '«СКЛАД Б. ПРОВЕРЕНО»'; lc = '#ffd23f'; }
  const s = waveScreen(t, { amp, col, head, prog, label, labelCol: lc });
  const zk = t >= t13 && t < t13 + 1.2 ? 1.12 : 1.0;
  return cam(s, lerp(1.0, 1.05, seg(t, S(9), S(16))) * zk, 540, 1040);
}, .3);

// 8. План ТЦ: склада Б нет
add(S(16) - .2, S(17) - .25, t => {
  let s = blueprint(t, 'ПЛАН ЦЕНТРА · СКЛАДЫ');
  const fl = [[120, 1000, 'ЭТАЖ 3'], [120, 1170, 'ЭТАЖ 2'], [120, 1340, 'ЭТАЖ 1']];
  fl.forEach(([x, y, nm]) => { s += rect(x, y - 140, 640, 140, 'none', 'stroke="#fff" stroke-width="4"'); for (let i = 1; i < 5; i++) s += `<line x1="${x + i * 128}" y1="${y - 140}" x2="${x + i * 128}" y2="${y - 50}" stroke="#fff" stroke-width="3"/>`; s += mono(x + 8, y - 12, nm, 22, '#a9cbf5'); });
  s += rect(800, 860, 190, 480, 'none', 'stroke="#fff" stroke-width="4"') + mono(895, 1100, 'СЛУЖ.', 24, '#a9cbf5', 'middle');
  [['СКЛАД А', 184, 920], ['СКЛАД В', 568, 1090], ['СКЛАД Г', 312, 1260]].forEach(([n, x, y]) => s += mono(x, y, n, 20, '#fff', 'middle'));
  const lk = seg(t, S(16), E(16));
  const lx = lerp(180, 900, lk), ly = 1000 + Math.sin(lk * 9) * 160;
  s += `<circle cx="${f(lx)}" cy="${f(ly)}" r="110" fill="rgba(255,255,255,.08)" stroke="#e9edf5" stroke-width="10"/><path d="M${f(lx + 78)} ${f(ly + 78)} l70 70" stroke="#e9edf5" stroke-width="20" stroke-linecap="round"/>`;
  const nk = seg(t, Wt(16, 'НЕТ'), Wt(16, 'НЕТ') + .3);
  if (nk > 0) s += `<g opacity="${f(nk)}">${rect(300, 1420, 480, 80, '#e0322f', `rx="12" stroke="${ST}" stroke-width="5"`)}${txt(540, 1474, 'СКЛАД Б — НЕТ', 40, '#fff')}</g>`;
  return cam(s, 1.02, 540, 1120);
}, .3);
DRONE.push([0, .3], [S(1), .5], [Wt(1, 'САМИ'), .8], [S(2), .5], [S(4), .75], [S(6), .45], [S(9), .5], [S(12), .3], [S(12) + .3, 0], [S(13) + 1.2, 0], [S(14), .55], [S(17), .5]);

// 9. День 40: схема «руки» → мел в канцтоварах
add(S(17) - .25, S(18) - .25, t => {
  const tc = P(17, 3) - .1;
  if (t < tc) {
    let s = blueprint(t, 'СХЕМА №15 · ЧТО ЕЩЁ МОЁ');
    const fig = `<g transform="translate(540 1440) scale(620)" stroke-width="${(5 / 620).toFixed(4)}" fill="none">
      <circle cx="0" cy="-.9" r=".07" stroke="#9aa3b6"/><path d="M-.12 -.8 L.12 -.8 L.1 -.47 L-.1 -.47Z" stroke="#9aa3b6" fill="rgba(154,163,182,.2)"/>
      <path d="M-.085 -.46 L-.08 -.03 M.085 -.46 L.08 -.03" stroke="#9aa3b6" stroke-width="${(14 / 620).toFixed(4)}"/>
      <path d="M.12 -.78 L.2 -.6 L.2 -.5" stroke="#9aa3b6" stroke-width="${(14 / 620).toFixed(4)}"/>
      <path d="M-.12 -.78 L-.2 -.6 L-.2 -.5" stroke="#ff9a4a" stroke-width="${(18 / 620).toFixed(4)}"/></g>`;
    s += `<g opacity="${f(seg(t, S(17), S(17) + .5))}">${fig}</g>`;
    s += mono(800, 1070, 'НЕ МОИ', 30, '#9aa3b6') + `<path d="M790 1060 L670 1100" stroke="#9aa3b6" stroke-width="3"/>` + mono(820, 1300, 'НЕ МОИ', 30, '#9aa3b6') + `<path d="M810 1290 L600 1340" stroke="#9aa3b6" stroke-width="3"/>`;
    const mk = seg(t, Wt(17, 'ЛЕВАЯ'), Wt(17, 'ЛЕВАЯ') + .4);
    if (mk > 0) s += `<g opacity="${f(mk)}">${mono(130, 1060, 'МОЯ', 40, '#ff9a4a')}<path d="M220 1050 L400 1080" stroke="#ff9a4a" stroke-width="4"/></g>`;
    const ck = seg(t, P(17, 2), P(17, 2) + .5);
    if (ck > 0) s += `<g opacity="${f(ck)}">${chalkArrow(370, 1160, .7, -20)}${mono(140, 1200, '→ СЛЕДЫ', 28, '#fff')}</g>`;
    return cam(s, 1.0, 540, 1100);
  }
  let s = room(1320) + rect(-400, 520, 1880, 30, '#1b2131') + txt(540, 600, 'КАНЦТОВАРЫ', 40, '#7e889c', 'letter-spacing="6"');
  s += rect(330, 900, 420, 260, '#e9edf5', `rx="10" stroke="${ST}" stroke-width="6"`) + txt(540, 980, 'МЕЛ', 60, '#0d1018');
  for (let i = 0; i < 8; i++) s += rect(360 + i * 46, 1030, 30, 100, ['#f4f2ec', '#ffd6e0', '#cfe8cf', '#a9c7e8'][i % 4], `rx="6" stroke="${ST}" stroke-width="3"`);
  return cam(s, lerp(1.0, 1.2, seg(t, tc, S(18))), 540, 1020);
}, .3);

// 10. Ночь: левая рука на ходу черкает стрелки
add(S(18) - .25, S(19) - .25, t => {
  const step = t * 1.6;
  let s = storefronts(t, step * .5);
  // колонны со стрелками
  for (let i = 0; i < 3; i++) {
    const q = ((i * .7 + step * .25) % 2) / 2, z = Math.pow(q, 1.6);
    const x = lerp(470, -300, z), w = lerp(20, 300, z), h = lerp(60, 1600, z), yb = lerp(1000, 1800, z);
    s += rect(x - w, yb - h, w, h, '#1a1d24', `stroke="#2a2f3a" stroke-width="4"`);
    if (z > .3) s += chalkArrow(x - w / 2, yb - h * .55, lerp(.3, 1.6, z), 0, 1, 1);
  }
  s += beam(820, 1900, 600 + Math.sin(t) * 250, 900, 230, .8);
  // левая рука с мелом
  const draw = Math.sin(t * 5) * 40;
  s += `<g transform="translate(${f(260 + draw)} ${f(1500 - Math.abs(draw))}) rotate(-30)"><rect x="-400" y="-50" width="400" height="110" fill="#1d2433" stroke="${ST}" stroke-width="6"/><ellipse cx="40" cy="0" rx="80" ry="58" fill="#e3c3a3" stroke="${ST}" stroke-width="6"/><rect x="90" y="-14" width="90" height="28" rx="8" fill="#f4f2ec" stroke="${ST}" stroke-width="4"/></g>`;
  const bob = Math.abs(Math.sin(step * Math.PI)) * 14;
  return cam(s, 1.0, 540, 960 + bob, Math.sin(step * Math.PI) * .8);
}, .3);

// 11. День 41: по стрелкам при свете → дверь «СКЛАД Б» → «НЕ ОТКРЫВАЙ»
add(S(19) - .25, S(22) - .25, t => {
  const tDoor = P(20, 2) - .2;
  let s = rect(-400, -400, 4200, 2800, '#2b2e36') + rect(-400, 1330, 4200, 900, '#20232a');
  s += `<ellipse cx="1800" cy="500" rx="2400" ry="300" fill="url(#warmBlob)" opacity=".18"/>`;
  const stops = [[200, 'ФУДКОРТ'], [1000, 'ЭСКАЛАТОР'], [1800, 'ОДЕЖДА']];
  stops.forEach(([x, n]) => s += rect(x - 220, 560, 440, 70, '#1b2131', `stroke="#3a4560" stroke-width="5"`) + txt(x, 610, n, 36, '#7e889c', 'letter-spacing="4"'));
  for (let i = 0; i < 9; i++) { const x = 120 + i * 300; s += rect(x - 50, 650, 100, 680, '#33363f', `stroke="#22252c" stroke-width="4"`) + chalkArrow(x, 980, .9, i === 3 ? 30 : 0, i / 4); }
  // глухая стена → дверь
  const dx = 2700;
  const dk = seg(t, tDoor, tDoor + .1);
  s += rect(dx - 300, 520, 600, 810, '#3a3d46', `stroke="#22252c" stroke-width="6"`);
  if (dk > 0) {
    s += rect(dx - 170, 600, 340, 730, '#6c7586', `stroke="${ST}" stroke-width="7"`) + rect(dx - 120, 660, 240, 80, '#e9edf5', `rx="6" stroke="${ST}" stroke-width="4"`) + txt(dx, 715, 'СКЛАД Б', 44, '#0d1018');
    s += rect(dx + 100, 940, 40, 70, '#2a3142', `rx="6"`);
    const wk = seg(t, Wt(21, 'НЕ') - .3, Wt(21, 'ОТКРЫВАЙ') + .4);
    if (wk > 0) s += `<g transform="rotate(-6 ${dx} 1000)">${`<text x="${dx}" y="1060" text-anchor="middle" font-family="Inter" font-style="italic" font-weight="900" font-size="70" fill="#f4f2ec" opacity=".92">${typeText('НЕ ОТКРЫВАЙ', wk)}</text>`}</g>`;
  }
  // камера: от стрелки к стрелке
  const k = seg(t, S(19), tDoor);
  const cx = t < tDoor ? lerp(120, dx - 200, eio(k)) : dx;
  const zk = eio(seg(t, P(21, 1), Wt(21, 'ОТКРЫВАЙ')));
  return cam(s, lerp(1.0, 1.0, k) + .8 * zk, cx, lerp(980, 1020, zk), t > Wt(21, 'ОТКРЫВАЙ') && t < Wt(21, 'ОТКРЫВАЙ') + .2 ? Math.sin(t * 70) : 0);
}, .3);

// 12. Журнал: «Манекенов — тринадцать», страниц — восемь
add(S(22) - .25, S(23) - .2, t => {
  const old = [['Манекенов — двенадцать.', -1, -1, '#1d2f6b', 690], ['Охранник — ушёл.', -1, -1, '#1d2f6b', 752], ['Охранник вернулся.', -1, -1, '#c0392b', 814]];
  let s = journalPage(t, old);
  s += inkLine(150, 914, 'Манекенов — тринадцать.', 40, '#c0392b', seg(t, P(22, 1) - .1, PE(22, 1) + .1));
  return cam(s, 1.25, 520, 820);
}, .3);
DRONE.push([S(18), .7], [S(19), .5], [P(20, 2) - .3, .7], [P(21, 2) - .1, .9], [P(21, 2) + .6, 0], [S(22), .4], [S(23) + .5, .45]);

// 13. Экран выбора
add(S(23) - .2, DUR + 1, t => {
  let s = rect(-400, -400, 1880, 2800, '#2b2e36') + rect(370, 600, 340, 730, '#6c7586', `stroke="${ST}" stroke-width="7"`) + rect(420, 660, 240, 80, '#e9edf5', `rx="6"`) + txt(540, 715, 'СКЛАД Б', 44, '#0d1018');
  s = `<g opacity=".3">${s}</g>` + rect(-10, -10, 1100, 1940, '#000', 'opacity=".3"');
  s += choiceCard(t, 285, 900, '1', 'ОТКРЫТЬ|ДВЕРЬ', ICON_KEY, Wt(23, 'ОТКРЫТЬ'), '#ffd23f');
  s += choiceCard(t, 795, 900, '2', 'ПОСЛУШАТЬСЯ|СЕБЯ', ICON_CHALK, Wt(23, 'ПОСЛУШАТЬСЯ'), '#ffd23f');
  const ok = seg(t, Wt(23, 'ПОСЛУШАТЬСЯ'), Wt(23, 'ПОСЛУШАТЬСЯ') + .3);
  if (ok > 0) s += `<g opacity="${f(ok)}"><circle cx="540" cy="900" r="52" fill="#0d1018" stroke="#9aa6bd" stroke-width="5"/>${txt(540, 914, 'ИЛИ', 34, '#e9edf5')}</g>`;
  const pk = popScale(t, P(23, 2));
  const pul = 1 + .03 * Math.sin(t * 6);
  if (pk > 0) s += `<g transform="translate(540 1250) scale(${(pk * pul).toFixed(3)})">${rect(-440, -48, 880, 96, '#e0322f', `rx="16" stroke="${ST}" stroke-width="5"`)}${txt(0, 16, 'ПИШИ 1 ИЛИ 2 — РЕШАЕТ БОЛЬШИНСТВО', 40, '#fff')}</g>`;
  if (pk > 0) s += mono(540, 1660, 'ЧАСТЬ 8 — ДЕНЬ 42', 34, '#9aa6bd', 'middle', `opacity="${f(seg(t, P(23, 2) + .4, P(23, 2) + .9))}"`);
  return s;
}, .3);

// ---------- HUD ----------
const DAYS = [[P(3, 0), 36], [S(6), 37], [S(9), 38], [S(17), 40], [S(19), 41]];
DAYS.slice(1).forEach(([t]) => sfx(t, 'page', .9));
function dayAt(t) { let d = null, t0 = 0; for (const [tt, n] of DAYS) if (t >= tt) { d = n; t0 = tt; } return [d, t0]; }
function keyf(t, kf) {
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) return lerp(kf[i - 1][1], kf[i][1], eio(seg(t, kf[i - 1][0], kf[i][0])));
  return kf[kf.length - 1][1];
}
const NIGHT = [[P(3, 0), S(6) - .2], [S(18) - .2, S(19) - .2]];
const FOOD = [[0, 58], [S(9), 52], [S(19), 44]];
const SLEEP = [[0, 40], [S(4), 40], [S(6), 15], [S(9), 25], [S(18), 25], [S(19), 12]];
const WATER = [[0, 62], [S(9), 56], [S(19), 48]];
const tPage = P(22, 1) + .4;
const DROPS = [tPage];
const PLATES = [
  [P(7, 0), 'p', 'НЕ ПОМНЮ ОБХОД', S(9) - .3],
  [S(8), 's', 'ДИКТОФОН', S(9) - .3],
  [S(17), 'p', 'ГДЕ СКЛАД Б?', S(19) - .3],
  [P(17, 3), 's', 'МЕЛОМ НА ХОДУ', S(19) - .3],
];
PLATES.forEach(([t]) => sfx(t, 'stamp', .8));
DROPS.forEach(t => sfx(t, 'alarm', .5));

const elDay = document.getElementById('day'), elHud = document.getElementById('hud'), elPl = document.getElementById('plates');
const elB = [0, 1, 2, 3].map(i => document.getElementById('b' + i)), elV = [0, 1, 2, 3].map(i => document.getElementById('v' + i));
const elMC = document.getElementById('mcount'), elZ = document.getElementById('zone');
function renderHUD(t) {
  const [d, t0] = dayAt(t);
  let on = d !== null ? clamp((t - DAYS[0][0]) / .3) : 0;
  HUDOFF.forEach(([a, b]) => { if (t > a && t < b) on = 0; });
  elHud.style.opacity = on;
  if (d !== null) {
    const fk = seg(t, t0, t0 + .35); const sy = fk < .5 ? 1 - fk * 2 : (fk - .5) * 2;
    const idx = DAYS.findIndex(x => x[1] === d); const shown = fk < .5 && idx > 0 ? DAYS[idx - 1][1] : d;
    elDay.innerHTML = `ДЕНЬ ${shown} <small>/ 365</small>`;
    elDay.style.transform = `scaleY(${Math.max(.02, sy).toFixed(3)})`;
  }
  const night = NIGHT.some(([a, b]) => t >= a && t < b);
  elZ.style.visibility = night ? 'visible' : 'hidden';
  elZ.textContent = 'РЕЖИМ: ОБХОД'; elZ.style.background = '#e0322f'; elZ.style.transform = 'none';
  elZ.style.opacity = Math.sin(t * 8) > -.3 ? 1 : .35;
  const vals = [keyf(t, FOOD), 100, keyf(t, SLEEP), keyf(t, WATER)];
  vals.forEach((v, i) => {
    elB[i].style.width = v.toFixed(1) + '%';
    let col = v < 20 ? '#ff4040' : v < 45 ? '#ffd23f' : (i === 3 ? '#6cc0ff' : '#e9edf5');
    if (i === 1) col = '#3ddc84';
    elB[i].style.background = col;
    elV[i].textContent = i === 1 ? 'ОТ СЕТИ' : Math.round(v) + '%';
    if (i === 1) elV[i].style.color = '#3ddc84';
  });
  const n = t >= tPage ? 13 : 12, pg = t >= tPage ? 8 : 9;
  const dk = t >= tPage && t < tPage + 1.2 ? 1 - (t - tPage) / 1.2 : 0;
  elMC.innerHTML = `МАНЕКЕНЫ: <b style="color:${n === 13 ? '#ff4040' : '#3ddc84'}">${n}</b> · 📖 СТРАНИЦЫ: <b style="color:${dk > 0 ? '#ff4040' : '#fff'}">${pg}</b>` + (dk > 0 ? ` <b style="color:#ff4040;opacity:${f(dk)}">−1</b>` : '');
  let h = '';
  PLATES.forEach(([tp, ty, tx, tEnd]) => {
    if (t < tp || t > tEnd) return;
    const k = seg(t, tp, tp + .14); const sc = lerp(1.6, 1, eout(k)); const o = k * (1 - seg(t, tEnd - .25, tEnd));
    const sh = t - tp < .25 ? Math.sin((t - tp) * 80) * 4 * (1 - (t - tp) / .25) : 0;
    h += `<div class="plate ${ty}" style="transform:translateX(${sh.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${ty === 'p' ? -2 : 2}deg);opacity:${o.toFixed(2)}"><span>${ty === 'p' ? 'ПРОБЛЕМА:' : 'РЕШЕНИЕ:'}</span>${tx}</div>`;
  });
  elPl.innerHTML = on > 0 ? h : '';
  let rf = 0; DROPS.forEach(td => { const q = t - td; if (q > 0 && q < .7) rf = Math.max(rf, (1 - q / .7) * (Math.sin(q * 30) * .3 + .7)); });
  document.getElementById('redflash').style.opacity = rf.toFixed(2);
}

const elTitle = document.getElementById('title');
function renderOverlays(t) {
  const a = S(2) - .1, b = P(3, 0) - .15;
  elTitle.style.opacity = (seg(t, a, a + .5) * (1 - seg(t, b - .4, b))).toFixed(2);
  elTitle.style.transform = `scale(${lerp(1.08, 1, eout(seg(t, a, a + 1.5))).toFixed(3)})`;
  let black = 0;
  if (t < .35) black = 1 - t / .35;
  black = Math.max(black, seg(t, E(1) + .2, E(1) + .5) * (1 - seg(t, S(2) - .1, S(2) + .3)));
  if (t > DUR - .6) black = Math.max(black, seg(t, DUR - .6, DUR));
  document.getElementById('flash').style.opacity = black.toFixed(2);
}

// ---------- звуки ----------
(function () {
  sfx(Wt(0, 'НАДЕТЬ'), 'stamp', 1.1);
  sfx(S(1) + .2, 'sand', .4, { d: 1.2 });
  for (let i = 0; i < 4; i++) sfx(P(1, 1) + i * .4, 'tick', .4);
  sfx(Wt(1, 'САМИ'), 'keys', 1);
  sfx(S(2) - .1, 'boom', 1);
  sfx(S(3) + .3, 'keys', .3);
  for (let i = 0; i < 20; i++) sfx(S(4) + i * .625, 'step', .5, { pan: i % 2 ? .3 : -.3 });
  for (let i = 0; i < 6; i++) sfx(S(4) + .3 + i * 1.3, 'keys', .25);
  sfx(S(4), 'breath', .45, { d: E(5) - S(4) });
  sfx(Wt(5, 'МОЯ'), 'clack', .5);
  sfx(S(6), 'hum', .4, { d: 3 });
  [P(7, 0) + .3, P(7, 0) + .7, P(7, 1) + .1].forEach(tf => { sfx(tf, 'static', .5, { d: .15 }); sfx(tf, 'keys', .3); });
  sfx(S(8), 'pencil', .55, { d: 3 }); sfx(Wt(8, 'ДИКТОФОН'), 'click', .6); sfx(Wt(8, 'ДИКТОФОН') + .1, 'pop', .4);
  for (let i = 0; i < 6; i++) sfx(P(9, 2) + i * .5, 'step', .3);
  sfx(P(9, 3), 'keys', .3); sfx(P(9, 4), 'scrape', .4);
  sfx(S(11), 'static', .25, { d: E(11) - S(11) });
  sfx(S(13), 'static', .2, { d: 1 }); sfx(S(15), 'static', .25, { d: E(15) - S(15) });
  sfx(S(16) + .3, 'pencil', .35, { d: 2.5 });
  sfx(S(17), 'pencil', .55, { d: 3 });
  for (let i = 0; i < 14; i++) sfx(S(18) + i * .625, 'step', .45);
  for (let i = 0; i < 8; i++) sfx(S(18) + .4 + i * 1, 'scrape', .5);
  for (let i = 0; i < 14; i++) sfx(S(19) + i * .55, 'step', .35);
  sfx(P(20, 2) - .2, 'tone', .7, { d: 4 });
  sfx(Wt(21, 'ОТКРЫВАЙ'), 'boom', 1.1); sfx(P(21, 2) - .3, 'scrape', .6);
  sfx(P(22, 1), 'pencil', .5, { d: 1.5 });
  for (let i = 0; i < 14; i++) sfx(S(23) + .4 + i * .5, 'tick', .45);
  sfx(Wt(23, 'ОТКРЫТЬ'), 'pop', .6); sfx(Wt(23, 'ПОСЛУШАТЬСЯ'), 'pop', .6); sfx(P(23, 2), 'stamp', .9);
  DRONE.sort((a, b) => a[0] - b[0]).forEach(([t, v]) => sfx(t, 'drone_kf', v));
  sfx(DUR - 2.5, 'drone_kf', .4); sfx(DUR, 'drone_kf', 0);
})();

// обложка: дверь «СКЛАД Б», мелом «НЕ ОТКРЫВАЙ», левая рука с мелом
window.COVER = function () {
  let s = rect(-400, -400, 1880, 2800, '#2b2e36') + rect(-400, 1500, 1880, 900, '#20232a');
  s += rect(290, 520, 500, 980, '#6c7586', `stroke="${ST}" stroke-width="8"`) + rect(360, 600, 360, 100, '#e9edf5', `rx="8" stroke="${ST}" stroke-width="5"`) + txt(540, 672, 'СКЛАД Б', 60, '#0d1018');
  s += `<text x="540" y="1060" text-anchor="middle" font-family="Inter" font-style="italic" font-weight="900" font-size="80" fill="#f4f2ec" transform="rotate(-6 540 1040)">НЕ ОТКРЫВАЙ</text>`;
  s += `<g transform="translate(200 1240) rotate(-30)"><rect x="-500" y="-50" width="500" height="110" fill="#1d2433" stroke="${ST}" stroke-width="6"/><ellipse cx="40" cy="0" rx="80" ry="58" fill="#e3c3a3" stroke="${ST}" stroke-width="6"/><rect x="90" y="-14" width="90" height="28" rx="8" fill="#f4f2ec" stroke="${ST}" stroke-width="4"/></g>`;
  s += `<rect x="-400" y="-400" width="1880" height="2800" fill="url(#vig)"/>`;
  return s;
};
