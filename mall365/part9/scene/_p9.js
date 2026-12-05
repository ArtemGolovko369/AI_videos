// ================= ЧАСТЬ 9 · «День сорок третий» =================
function chair(x, y, sc = 1) { return `<g transform="translate(${x} ${y}) scale(${sc})" stroke="${ST}" stroke-width="7" stroke-linejoin="round">${rect(-160, -40, 320, 50, '#3a4560')}${rect(-150, -380, 300, 340, '#2a3142', 'rx="30"')}<path d="M-140 10 L-160 300 M140 10 L160 300" fill="none"/></g>`; }
function securityRoom(t, o = {}) {
  let s = `<g opacity="${o.monOp ?? .55}">${monitors(t, o.mon || {})}</g>`;
  if (o.hook !== false) s += hook(900, 720) + (o.keys !== false ? keyring(880, 800, .9) : '');
  return s;
}
function trembleHand(x, y, amp, t) {
  const dx = Math.sin(t * 47) * amp, dy = Math.cos(t * 39) * amp;
  return `<g transform="translate(${f(x + dx)} ${f(y + dy)})"><ellipse rx="90" ry="64" fill="#e3c3a3" stroke="${ST}" stroke-width="6"/><path d="M60 -40 l70 -30 M70 -10 l80 -10 M68 20 l74 10" stroke="#e3c3a3" stroke-width="26" stroke-linecap="round"/><path d="M60 -40 l70 -30 M70 -10 l80 -10 M68 20 l74 10" stroke="${ST}" stroke-width="2" opacity=".0"/><rect x="-460" y="-40" width="400" height="80" fill="#1d2433" stroke="${ST}" stroke-width="6"/></g>`;
}

// 0. Итог голосования части 8
add(0, S(1) - .15, t => {
  let s = rect(-400, -400, 1880, 2800, '#0b0d12');
  const tb = Wt(0, 'НАПИСАТЬ');
  const dk = seg(t, .3, tb - .1), win = eout(seg(t, tb - .2, tb + .3));
  s += choiceCard(t, lerp(795, 900, win), 900, '2', 'ПОВЕСИТЬ|ФОРМУ', ICON_HANGER, -1, '#56627c', dk, 1 - .25 * win);
  s += choiceCard(t, lerp(285, 470, win), lerp(900, 860, win), '1', 'НАПИСАТЬ|«ДОЖИЛ»', ICON_BOOK, -1, '#ffd23f', 0, 1 + .25 * win);
  const sk = seg(t, tb, tb + .14);
  if (sk > 0) s += `<g transform="translate(540 1290) rotate(-4) scale(${f(lerp(1.6, 1, eout(sk)))})" opacity="${f(sk)}">${rect(-400, -56, 800, 112, '#e0322f', `rx="14" stroke="${ST}" stroke-width="6"`)}${txt(0, 18, 'ВЫ ВЫБРАЛИ: НАПИСАТЬ', 54, '#fff')}</g>`;
  return cam(s, 1, 540, 960, sk > 0 && sk < 1 ? Math.sin(t * 60) * .8 : 0);
}, .2);
HUDOFF.push([0, P(3, 0) - .1]);

// 1. Ручка выводит «Я дожил до утра» → откинулся в кресле, 22:58
add(S(1) - .15, S(2) - .25, t => {
  const tb = P(1, 2) - .1;
  if (t < tb) {
    const old = [['Охранник вернулся.', -1, -1, '#c0392b', 690], ['Манекенов — тринадцать.', -1, -1, '#c0392b', 752]];
    let s = journalPage(t, old);
    s += writing(t, 150, 852, 'Я дожил до утра.', P(1, 1) - .1, PE(1, 1) + .2, 44);
    return cam(s, 1.3, 500, 820);
  }
  let s = securityRoom(t) + chair(540, 1300, 1.0);
  s += `<g transform="rotate(-6 540 1400)">${heroU(540, 1520, 620, 'front')}</g>`;
  s += rect(400, 470, 280, 100, '#07090d', `rx="14" stroke="#3a4560" stroke-width="5"`) + mono(540, 542, '22:58', 66, '#ffd23f', 'middle');
  return cam(s, lerp(1.08, 1.0, seg(t, tb, S(2))), 560, 1000);
}, .25);

// 2. Заставка
add(S(2) - .25, P(3, 0) - .05, t => {
  let s = mallFloors(.8) + exitSign(860, 640, .8) + dust(t, 60, 9, 0, 0, 1080, 1920, '#cfe0ff', .45, 2.6) + darkness(.45);
  return cam(s, lerp(1.12, 1.04, eout(seg(t, S(2), S(2) + 5))), 540, 960);
}, .4);

// 3. Ночь 42: 01:55 → дрожь → 02:00 рука к крючку и замирает → 02:00…06:00
add(P(3, 0) - .05, S(6) - .25, t => {
  let s = rect(-400, -400, 1880, 2800, '#0c0f16') + `<ellipse cx="540" cy="900" rx="600" ry="500" fill="#3d7be0" opacity=".1"/>`;
  s += hook(620, 900) + keyring(600, 990, 1.3);
  const tTrem = Wt(3, 'ЗАДРОЖАЛИ') - .3, tReach = P(4, 0), tStop = P(4, 2) - .2;
  let clock = '01:55';
  if (t >= tReach) clock = '02:00';
  if (t >= S(5)) { const k = Math.pow(seg(t, S(5), E(5) + .3), 1.5); const m = Math.floor(lerp(120, 360, k)); clock = `0${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }
  s += rect(560, 740, 280, 100, '#07090d', `rx="14" stroke="#3a4560" stroke-width="5"`) + mono(700, 812, clock, 66, clock >= '05:59' ? '#3ddc84' : '#ff5a4a', 'middle');
  const amp = t > tTrem ? (t < tReach ? 8 : (t < tStop ? 3 : 2)) : 0;
  const rk = eout(seg(t, tReach, tReach + .3));
  const hx = lerp(260, 470, rk), hy = lerp(1350, 1040, rk);
  s += trembleHand(hx, hy, amp, t);
  if (t > tStop) s += `<g opacity="${f(seg(t, tStop, tStop + .3))}"><path d="M540 1000 L580 1000" stroke="#3ddc84" stroke-width="4" stroke-dasharray="4 4"/>${mono(560, 960, '1 СМ', 28, '#3ddc84', 'middle')}</g>`;
  const zk = t < tReach ? eio(seg(t, S(3), tReach)) : 1;
  return cam(s, lerp(1.0, 1.35, zk), lerp(540, 520, zk), lerp(960, 1000, zk));
}, .3);

// 4. День 43: пишу «День 43» → сплит: 71 листок «День 41» vs мой «День 43»
add(S(6) - .25, S(8) - .25, t => {
  const tw = P(6, 4) - .1;
  let s = rect(-400, -400, 1880, 2800, '#262a33') + `<ellipse cx="540" cy="800" rx="800" ry="500" fill="#dfe6ee" opacity=".08"/>`;
  if (t < S(7) - .1) {
    s += `<g transform="translate(540 1000)">${rect(-260, -320, 520, 640, '#f3efe3', `rx="8" stroke="${ST}" stroke-width="5"`)}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(j => `<line x1="-240" y1="${-250 + j * 56}" x2="240" y2="${-250 + j * 56}" stroke="#9fb8d8" stroke-width="2"/>`).join('')}</g>`;
    s += `<g transform="translate(0 0)">${writing(t, 320, 1000, 'День 43.', tw, tw + 1.2, 64).replace(/#1d2f6b/g, '#1f8a4c')}</g>`;
    return cam(s, lerp(1.0, 1.15, seg(t, S(6), E(6))), 540, 1000);
  }
  for (let i = 0; i < 9; i++) s += `<g transform="translate(330 1500) rotate(${f(lerp(-35, 35, i / 8))}) translate(0 -480) scale(.4)" opacity=".75">${sheet(i)}</g>`;
  s += mono(330, 600, '71 × «ДЕНЬ 41»', 30, '#ff8080', 'middle');
  s += `<g transform="translate(830 1040) rotate(4) scale(.42)">${rect(-260, -320, 520, 640, '#f3efe3', `rx="8" stroke="#3ddc84" stroke-width="10"`)}<text x="-200" y="20" font-family="Inter" font-style="italic" font-weight="900" font-size="110" fill="#1f8a4c">День 43.</text></g>`;
  s += mono(830, 820, 'Я', 40, '#3ddc84', 'middle');
  s += `<line x1="600" y1="700" x2="600" y2="1400" stroke="#56627c" stroke-width="4" stroke-dasharray="10 8"/>`;
  return cam(s, 1.0, 560, 1020);
}, .3);

// 5. Схема: календарь до 365, 7 страниц = 7 ночей
add(S(8) - .25, S(10) - .2, t => {
  let s = blueprint(t, 'СХЕМА №18 · СТРАНИЦЫ VS НОЧИ');
  const cols = 23, cw = 38;
  const fk = seg(t, P(8, 3) - .2, P(8, 3) + .6);
  for (let i = 0; i < 322; i++) {
    const x = 110 + (i % cols) * cw, y = 820 + Math.floor(i / cols) * cw;
    const filled = i < 7 && fk > i / 7;
    s += rect(x, y, cw - 6, cw - 6, filled ? '#3ddc84' : 'rgba(169,203,245,.2)', `rx="4" stroke="${filled ? '#0b0d12' : 'none'}" stroke-width="2"`);
  }
  s += mono(110, 800, 'ДЕНЬ 43', 22, '#a9cbf5') + mono(970, 1400, 'ДЕНЬ 365', 22, '#a9cbf5', 'end');
  if (fk > 0) s += mono(110, 1450, typeText('■ 1 СТРАНИЦА = 1 НОЧЬ', fk), 28, '#3ddc84');
  const rk = seg(t, P(8, 5), P(8, 5) + .5);
  if (rk > 0) s += mono(970, 1450, '315 НОЧЕЙ БЕЗ ЗАЩИТЫ', 26, '#ff8080', 'end', `opacity="${f(rk)}"`);
  const qk = seg(t, S(9), S(9) + .6);
  if (qk > 0) s += `<g opacity="${f(qk)}">${parrow(160, 1530, 900, 1530, qk, '#ffd23f')}${mono(540, 1590, 'ОДНА СТРОЧКА — МНОГО НОЧЕЙ?', 30, '#ffd23f', 'middle')}</g>`;
  return cam(s, 1.0, 540, 1180);
}, .3);

// 6. Пишу «Каждую ночь автомат на фудкорте горит»
add(S(10) - .2, S(11) - .25, t => {
  const old = [['Я дожил до утра.', -1, -1, '#1d2f6b', 690]];
  let s = journalPage(t, old);
  s += writing(t, 150, 790, 'Каждую ночь автомат', P(10, 1) - .1, P(10, 1) + 1.3, 38);
  s += writing(t, 150, 852, 'на фудкорте горит.', P(10, 1) + 1.3, PE(10, 1) + .1, 38);
  const ck = seg(t, P(10, 2), P(10, 2) + .3);
  if (ck > 0) s += `<ellipse cx="225" cy="778" rx="100" ry="34" fill="none" stroke="#ffd23f" stroke-width="5" opacity="${f(ck)}"/>`;
  return cam(s, 1.25, 500, 820);
}, .3);

// 7. Три утра подряд: автомат горит, даты 44 → 45 → 46
add(S(11) - .25, S(12) - .25, t => {
  const ph = t < (Wt(11, 'ПЯТЫЙ') - .4) ? 0 : t < (Wt(11, 'ШЕСТОЙ') - .4) ? 1 : 2;
  const tp = [S(11), (Wt(11, 'ПЯТЫЙ') - .4), (Wt(11, 'ШЕСТОЙ') - .4)][ph];
  let s = rect(-400, -400, 1880, 2800, '#05070b');
  s += `<g transform="translate(90 600) scale(4.3)">${miniScene(4, 0, 0, MG.w, MG.h, t)}</g>`;
  s += `<ellipse cx="290" cy="900" rx="${f(220 + 30 * Math.sin(t * 6))}" ry="260" fill="url(#warmBlob)"/>`;
  s += rect(90, 600, 903, 645, 'none', 'stroke="#2a3142" stroke-width="14"') + mono(130, 650, 'CAM 05 · ФУДКОРТ · 06:00', 26, '#cfe0ff');
  s += rect(760, 1140, 200, 70, '#07090d', `rx="10" stroke="#3a4560" stroke-width="4"`) + mono(860, 1188, `ДЕНЬ ${44 + ph}`, 32, '#3ddc84', 'middle');
  if (t - tp < .1) s += rect(-10, -10, 1100, 1940, '#fff', 'opacity=".15"');
  return cam(s, 1.0, 540, 960);
}, .2);

// 8. Схема: «каждую» = навсегда + правило № 5
add(S(12) - .25, S(13) - .25, t => {
  let s = blueprint(t, 'СХЕМА №19 · СЛОВО');
  s += inkLine(150, 980, 'Каждую ночь автомат на фудкорте горит.', 38, '#e9edf5', 1);
  const ck = seg(t, S(12), S(12) + .5);
  s += `<ellipse cx="225" cy="968" rx="100" ry="36" fill="none" stroke="#ffd23f" stroke-width="6" stroke-dasharray="${f(500 * ck)} 600"/>`;
  const ak = seg(t, P(12, 2) - .3, P(12, 2) + .3);
  s += parrow(225, 1010, 225, 1150, ak, '#3ddc84') + mono(260, 1200, typeText('1 СТРАНИЦА = НАВСЕГДА', ak), 32, '#3ddc84');
  const sk = seg(t, PE(12, 2), PE(12, 2) + .12);
  if (sk > 0) s += `<g transform="translate(540 1400) rotate(-6) scale(${f(lerp(1.5, 1, sk))})" opacity="${f(sk)}">${rect(-420, -60, 840, 120, 'none', 'rx="14" stroke="#ff8080" stroke-width="10"')}${txt(0, 18, 'ПРАВИЛО № 5: «КАЖДУЮ» — ВСЕГДА', 42, '#ff8080')}</g>`;
  return cam(s, 1.0, 540, 1150);
}, .3);

// 9. Ночь 46: ручка над пустой строкой
add(S(13) - .25, S(14) - .2, t => {
  const old = [['Я дожил до утра.', -1, -1, '#1d2f6b', 690], ['Каждую ночь автомат на фудкорте горит.', -1, -1, '#1d2f6b', 752]];
  let s = journalPage(t, old) + darkness(.25);
  s += `<line x1="150" y1="866" x2="700" y2="866" stroke="#c0392b" stroke-width="3" stroke-dasharray="10 8" opacity="${f(.5 + .5 * Math.sin(t * 4))}"/>`;
  s += penHand(420 + Math.sin(t * 1.5) * 30, 850 + Math.sin(t * 2.3) * 6);
  return cam(s, lerp(1.1, 1.3, seg(t, S(13), S(14))), 500, 840);
}, .3);

// 10. Камера № 16: по коридору идёт он, в форме и с фонарём
function corridorCCTV(t, k, faceZoom = 0) {
  let s = rect(60, 520, 960, 760, '#2a2a2a');
  s += `<path d="M60 1280 L420 760 L660 760 L1020 1280Z" fill="#3a3a3a"/>` + rect(420, 640, 240, 120, '#1a1a1a');
  for (let i = 0; i < 4; i++) s += `<line x1="${60 + i * 30}" y1="${1280 - i * 130}" x2="${1020 - i * 30}" y2="${1280 - i * 130}" stroke="#333" stroke-width="3"/>`;
  const z = k, sc = lerp(160, 560, z), y = lerp(780, 1380, z);
  s += beam(540, y - sc * .6, 540, y + 60, 140 * (.4 + z), .6);
  s += heroU(540, y, sc, 'front');
  s += `<g transform="translate(${f(540 + sc * .2)} ${f(y - sc * .55)}) rotate(70)"><rect x="-10" y="-40" width="20" height="60" rx="5" fill="#2a3142"/></g>`;
  return s;
}
add(S(14) - .2, S(16) - .25, t => {
  let s = rect(-400, -400, 1880, 2800, '#05070b');
  const k = seg(t, S(14), E(15));
  s += cctvFrame(t, corridorCCTV(t, k * .8), Math.sin(t * 13) > .97 ? 1 : 0).replace('CAM 16 · ОХРАНА', 'CAM 16 · КОРИДОР');
  const fz = eio(seg(t, Wt(14, 'ЛИЦО') - .6, Wt(14, 'ЛИЦО'))) * (1 - eio(seg(t, S(15), S(15) + .5)));
  const z = k * .8, sc = lerp(160, 560, z), y = lerp(780, 1380, z);
  return cam(s, 1 + 2.2 * fz, lerp(540, 540, fz), lerp(900, y - sc * .9, fz));
}, .25);

// 11. Дверь изнутри: три удара
add(S(16) - .25, S(17) - .2, t => {
  const knocks = [P(16, 1), P(16, 1) + .45, P(16, 1) + .9];
  let shake = 0; knocks.forEach(q => { const d = t - q; if (d > 0 && d < .2) shake = 1 - d / .2; });
  let s = rect(-400, -400, 1880, 2800, '#11151d') + `<ellipse cx="540" cy="900" rx="700" ry="500" fill="#3d7be0" opacity=".12"/>`;
  s += `<g transform="translate(${f(Math.sin(t * 90) * 6 * shake)} 0)">${rect(300, 480, 480, 1000, '#4a5262', `stroke="${ST}" stroke-width="8"`)}${rect(700, 940, 40, 80, '#c0c6d2', `rx="6"`)}</g>`;
  s += rect(300, 1474, 480, 12, '#fffbe6', `opacity="${f(.5 + .3 * Math.sin(t * 3))}"`);
  return cam(s, 1.05 + .02 * shake, 540, 980);
}, .25);
DRONE.push([0, .3], [S(1), .45], [S(2), .5], [S(3), .6], [P(4, 0), .9], [P(4, 2) - .2, 0], [P(4, 2) + 1, 0], [S(5), .5], [S(6), .2], [S(8), .5], [S(13), .6], [S(14), .75], [S(16), .9], [P(16, 1) - .1, 0], [S(17), 0], [S(17) + .6, .45]);

// 12. Экран выбора
add(S(17) - .2, DUR + 1, t => {
  let s = rect(-400, -400, 1880, 2800, '#11151d') + rect(300, 480, 480, 1000, '#4a5262', `stroke="${ST}" stroke-width="8"`);
  s = `<g opacity=".3">${s}</g>` + rect(-10, -10, 1100, 1940, '#000', 'opacity=".3"');
  s += choiceCard(t, 285, 900, '1', 'ОТКРЫТЬ|ЕМУ', ICON_DOOR, Wt(17, 'ОТКРЫТЬ'), '#ffd23f');
  s += choiceCard(t, 795, 900, '2', 'НАПИСАТЬ|«ЗАПЕРТА»', ICON_BOOK, Wt(17, 'НАПИСАТЬ'), '#ffd23f');
  const ok = seg(t, Wt(17, 'НАПИСАТЬ'), Wt(17, 'НАПИСАТЬ') + .3);
  if (ok > 0) s += `<g opacity="${f(ok)}"><circle cx="540" cy="900" r="52" fill="#0d1018" stroke="#9aa6bd" stroke-width="5"/>${txt(540, 914, 'ИЛИ', 34, '#e9edf5')}</g>`;
  const pk = popScale(t, P(17, 4));
  const pul = 1 + .03 * Math.sin(t * 6);
  if (pk > 0) s += `<g transform="translate(540 1250) scale(${(pk * pul).toFixed(3)})">${rect(-440, -48, 880, 96, '#e0322f', `rx="16" stroke="${ST}" stroke-width="5"`)}${txt(0, 16, 'ПИШИ 1 ИЛИ 2 — РЕШАЕТ БОЛЬШИНСТВО', 40, '#fff')}</g>`;
  if (pk > 0) s += mono(540, 1660, 'ЧАСТЬ 10 — НОЧЬ 46', 34, '#9aa6bd', 'middle', `opacity="${f(seg(t, P(17, 4) + .4, P(17, 4) + .9))}"`);
  return s;
}, .3);

// ---------- HUD ----------
const DAYS = [[P(3, 0), 42], [S(6), 43], [S(11), 44], [(Wt(11, 'ПЯТЫЙ') - .4), 45], [(Wt(11, 'ШЕСТОЙ') - .4), 46]];
DAYS.slice(1).forEach(([t]) => sfx(t, 'page', .7));
function dayAt(t) { let d = null, t0 = 0; for (const [tt, n] of DAYS) if (t >= tt) { d = n; t0 = tt; } return [d, t0]; }
function keyf(t, kf) {
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) return lerp(kf[i - 1][1], kf[i][1], eio(seg(t, kf[i - 1][0], kf[i][0])));
  return kf[kf.length - 1][1];
}
const FOOD = [[0, 40], [S(11), 38], [(Wt(11, 'ШЕСТОЙ') - .4), 60]], SLEEP = [[0, 22], [S(6), 20], [S(11), 45], [S(13), 50]], WATER = [[0, 44], [S(11), 42], [(Wt(11, 'ШЕСТОЙ') - .4), 62]];
const PAGES = [[0, 8], [Wt(1, 'УТРА'), 7], [PE(10, 1), 6]];
const AFTER = [[P(6, 4), 1], [S(11), 2], [(Wt(11, 'ПЯТЫЙ') - .4), 3], [(Wt(11, 'ШЕСТОЙ') - .4), 4]];
const tForms = P(14, 2);
const NIGHT = [P(3, 0), E(5) + .3];
const PLATES = [
  [S(8), 'p', '7 СТРАНИЦ / 300 НОЧЕЙ', S(11) - .3],
  [S(12), 's', 'СЛОВО «КАЖДУЮ»', S(13) - .3],
];
PLATES.forEach(([t]) => sfx(t, 'stamp', .8));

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
  const night = t >= NIGHT[0] && t < NIGHT[1];
  const fade = 1 - seg(t, NIGHT[1] - .8, NIGHT[1]);
  elZ.style.visibility = night ? 'visible' : 'hidden';
  elZ.textContent = 'РЕЖИМ: ОБХОД'; elZ.style.background = '#e0322f'; elZ.style.transform = 'none';
  elZ.style.opacity = f((Math.sin(t * 8) > -.3 ? 1 : .35) * fade * (t > P(4, 2) ? .5 : 1));
  const vals = [keyf(t, FOOD), 100, keyf(t, SLEEP), keyf(t, WATER)];
  vals.forEach((v, i) => {
    elB[i].style.width = v.toFixed(1) + '%';
    let col = v < 20 ? '#ff4040' : v < 45 ? '#ffd23f' : (i === 3 ? '#6cc0ff' : '#e9edf5');
    if (i === 1) col = '#3ddc84';
    elB[i].style.background = col;
    elV[i].textContent = i === 1 ? 'ОТ СЕТИ' : Math.round(v) + '%';
    if (i === 1) elV[i].style.color = '#3ddc84';
  });
  let pg = 8, tp = -9; PAGES.forEach(([a, b]) => { if (t >= a) { pg = b; tp = a; } });
  const dk = tp > 0 && t - tp < 1.2 ? 1 - (t - tp) / 1.2 : 0;
  let after = 0, ta = -9; AFTER.forEach(([a, b]) => { if (t >= a) { after = b; ta = a; } });
  const ak = ta > 0 && t - ta < .5 ? lerp(1.4, 1, eout((t - ta) / .5)) : 1;
  let line = `МАНЕКЕНЫ: <b>13</b> · 📖 <b style="color:${dk > 0 ? '#ff4040' : '#fff'}">${pg}</b>` + (dk > 0 ? ` <b style="color:#ff4040;opacity:${f(dk)}">−1</b>` : '');
  if (after > 0) line += ` · <b style="color:#3ddc84;display:inline-block;transform:scale(${f(ak)})">ДНЕЙ ПОСЛЕ 41-ГО: ${after}</b>`;
  if (t >= tForms) line += ` · <b style="color:#ff4040;opacity:${Math.sin(t * 9) > 0 ? 1 : .35}">ФОРМЫ: 70</b>`;
  elMC.innerHTML = line;
  let h = '';
  PLATES.forEach(([tp2, ty, tx, tEnd]) => {
    if (t < tp2 || t > tEnd) return;
    const k = seg(t, tp2, tp2 + .14); const sc = lerp(1.6, 1, eout(k)); const o = k * (1 - seg(t, tEnd - .25, tEnd));
    const sh = t - tp2 < .25 ? Math.sin((t - tp2) * 80) * 4 * (1 - (t - tp2) / .25) : 0;
    h += `<div class="plate ${ty}" style="transform:translateX(${sh.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${ty === 'p' ? -2 : 2}deg);opacity:${o.toFixed(2)}"><span>${ty === 'p' ? 'ПРОБЛЕМА:' : 'РЕШЕНИЕ:'}</span>${tx}</div>`;
  });
  elPl.innerHTML = on > 0 ? h : '';
  document.getElementById('redflash').style.opacity = (t > tForms && t < tForms + .6 ? (1 - (t - tForms) / .6) * .7 : 0).toFixed(2);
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
  sfx(Wt(0, 'НАПИСАТЬ'), 'stamp', 1.1);
  sfx(P(1, 1) - .1, 'pencil', .55, { d: PE(1, 1) - P(1, 1) + .3 });
  for (let i = 0; i < 4; i++) sfx(P(1, 2) + i * .5, 'tick', .4);
  sfx(S(2) - .1, 'boom', 1);
  for (let i = 0; i < 6; i++) sfx(S(3) + i * .5, 'tick', .35);
  for (let i = 0; i < 6; i++) sfx(Wt(3, 'ЗАДРОЖАЛИ') - .2 + i * .55, 'heart', .7);
  sfx(P(4, 0), 'keys', .5); sfx(P(4, 0) + .2, 'whoosh', .5);
  for (let i = 0; i < 16; i++) sfx(S(5) + Math.pow(i / 16, .7) * (E(5) - S(5) + .3), 'tick', .4);
  sfx(S(6) + .1, 'chime', .7);
  sfx(P(6, 4) - .1, 'pencil', .5, { d: 1.2 });
  sfx(S(8), 'pencil', .55, { d: 3 });
  sfx(P(10, 1) - .1, 'pencil', .55, { d: PE(10, 1) - P(10, 1) + .2 });
  [S(11), (Wt(11, 'ПЯТЫЙ') - .4), (Wt(11, 'ШЕСТОЙ') - .4)].forEach(tt => { sfx(tt, 'hum', .5, { d: 1.2 }); sfx(tt, 'click', .4); });
  sfx(PE(12, 2), 'stamp', 1.1);
  sfx(S(13), 'hum', .3, { d: 3 });
  for (let i = 0; i < 12; i++) sfx(S(14) + .3 + i * .8, 'step', .3 + i * .05, { pan: -.4 + i * .06 });
  sfx(S(14) + .3, 'static', .25, { d: 1 });
  sfx(P(14, 3), 'tone', .7, { d: 2.5 });
  [0, .45, .9].forEach(q => sfx(P(16, 1) + q, 'knock', 1));
  [0, .45, .9].forEach(q => sfx(P(17, 4) + .8 + q, 'knock', .6));
  for (let i = 0; i < 14; i++) sfx(S(17) + .4 + i * .5, 'tick', .45);
  sfx(Wt(17, 'ОТКРЫТЬ'), 'pop', .6); sfx(Wt(17, 'НАПИСАТЬ'), 'pop', .6); sfx(P(17, 4), 'stamp', .9);
  DRONE.sort((a, b) => a[0] - b[0]).forEach(([t, v]) => sfx(t, 'drone_kf', v));
  sfx(DUR - 2.5, 'drone_kf', .4); sfx(DUR, 'drone_kf', 0);
})();

// обложка: кадр камеры № 16 — фигура в форме с фонарём у двери
window.COVER = function () {
  let s = rect(-400, -400, 1880, 2800, '#05070b');
  s += cctvFrame(3, corridorCCTV(3, .62), 0).replace('CAM 16 · ОХРАНА', 'CAM 16 · КОРИДОР');
  return cam(s, 1.25, 540, 1000);
};
