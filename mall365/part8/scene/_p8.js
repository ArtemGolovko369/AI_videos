// ================= ЧАСТЬ 8 · «Семьдесят одна форма» =================
const ICON_KEY = `<g transform="translate(0 20) rotate(-30)"><circle cx="-60" cy="0" r="46" fill="none" stroke="#ffd23f" stroke-width="16"/><path d="M-14 0 H110 M70 0 V36 M96 0 V28" stroke="#ffd23f" stroke-width="16" stroke-linecap="round"/></g>`;
const ICON_CHALK = `<g transform="translate(0 20)"><rect x="-90" y="-20" width="180" height="40" rx="10" fill="#f4f2ec" stroke="${ST}" stroke-width="6" transform="rotate(-25)"/><path d="M-110 90 Q-40 40 20 70 T110 50" fill="none" stroke="#f4f2ec" stroke-width="10" stroke-linecap="round"/></g>`;
const ICON_BOOK = `<g transform="translate(0 20)"><rect x="-90" y="-100" width="180" height="200" rx="10" fill="#4a3a28" stroke="${ST}" stroke-width="6"/><rect x="-70" y="-80" width="140" height="160" fill="#efe8d6" stroke="${ST}" stroke-width="4"/><path d="M-50 -40 h100 M-50 -10 h90 M-50 20 h70" stroke="#1d2f6b" stroke-width="7"/><path d="M-50 50 h60" stroke="#3ddc84" stroke-width="8"/></g>`;
const ICON_HANGER = `<g transform="translate(0 10)"><path d="M0 -70 q0 -30 22 -30 q22 0 22 22 q0 14 -22 26 L-110 40 L110 40 Z" fill="none" stroke="#e9edf5" stroke-width="10" stroke-linejoin="round"/><rect x="-40" y="60" width="80" height="50" rx="6" fill="#d9c79a" stroke="${ST}" stroke-width="5"/><path d="M0 40 L0 60" stroke="#e9edf5" stroke-width="4"/></g>`;
function uniform(x, y, sc = 1, o = {}) {
  let s = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(sc)})" stroke="${ST}" stroke-width="6" stroke-linejoin="round">`;
  s += `<path d="M0 -30 q0 -30 22 -30 q22 0 22 22" fill="none" stroke="#9aa3b6" stroke-width="8"/><path d="M-150 40 L0 -10 L150 40" fill="none" stroke="#9aa3b6" stroke-width="10"/>`;
  if (o.empty) { if (o.tag) s += `<g transform="rotate(${f(o.tag)} 0 40)"><path d="M0 40 L0 90" stroke="#9aa3b6" stroke-width="4"/><rect x="-70" y="90" width="140" height="80" rx="8" fill="#d9c79a" stroke-width="5"/><text x="0" y="122" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="20" fill="#7a2a1a" stroke="none">СЕГОДНЯ</text><text x="0" y="152" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#0d1018" stroke="none">ДЕНЬ 42</text></g>`; return s + '</g>'; }
  s += `<path d="M-150 40 Q-170 60 -175 120 L-185 420 L-130 420 L-120 160 L-110 520 L110 520 L120 160 L130 420 L185 420 L175 120 Q170 60 150 40 L40 20 L0 70 L-40 20Z" fill="#1d2433"/>`;
  s += `<path d="M-40 20 L0 70 L40 20 L20 10 L0 40 L-20 10Z" fill="#cfd6e4"/>`;
  for (let i = 0; i < 5; i++) s += `<circle cx="14" cy="${110 + i * 80}" r="9" fill="#c0c6d2" stroke-width="3"/>`;
  s += `<rect x="-160" y="70" width="44" height="26" rx="6" fill="#ffd23f" stroke-width="3"/><rect x="116" y="70" width="44" height="26" rx="6" fill="#ffd23f" stroke-width="3"/>`;
  if (o.badge) s += `<rect x="-120" y="150" width="90" height="60" rx="6" fill="#f4f2ec" stroke-width="3"/><rect x="-120" y="150" width="90" height="16" fill="#1d2f6b" stroke="none"/><rect x="-112" y="172" width="26" height="32" fill="#cfd6e4" stroke="none"/>`;
  return s + '</g>';
}
// ряд форм в перспективе (проход склада)
function uniformAisle(t, o = {}) {
  let s = rect(-400, -400, 1880, 2800, '#08090c');
  s += `<path d="M-400 1900 L470 960 L610 960 L1480 1900Z" fill="#101217"/>`;
  const N = o.n || 16;
  for (let i = N - 1; i >= 0; i--) {
    const z = Math.pow(i / (N - 1), .55), sc = lerp(.95, .05, z);
    const sway = Math.sin(t * 1.3 + i * .7) * 2;
    const yl = lerp(560, 930, z);
    if (o.emptyLast && i === N - 1) continue;
    s += `<g transform="rotate(${f(sway)} ${f(lerp(120, 470, z))} ${f(yl)})">${uniform(lerp(120, 470, z), yl, sc, { badge: true })}</g>`;
    s += `<g transform="rotate(${f(-sway)} ${f(lerp(960, 610, z))} ${f(yl)})">${uniform(lerp(960, 610, z), yl, sc, { badge: true })}</g>`;
  }
  s += `<path d="M-400 540 L470 920 L610 920 L1480 540" fill="none" stroke="#5a6273" stroke-width="8"/>`;
  return s;
}

// 0. Итог голосования части 7
add(0, S(1) - .15, t => {
  let s = rect(-400, -400, 1880, 2800, '#0b0d12');
  const tb = Wt(0, 'ОТКРЫТЬ');
  const dk = seg(t, .3, tb - .1), win = eout(seg(t, tb - .2, tb + .3));
  s += choiceCard(t, lerp(795, 900, win), 900, '2', 'ПОСЛУШАТЬСЯ|СЕБЯ', ICON_CHALK, -1, '#56627c', dk, 1 - .25 * win);
  s += choiceCard(t, lerp(285, 470, win), lerp(900, 860, win), '1', 'ОТКРЫТЬ|ДВЕРЬ', ICON_KEY, -1, '#ffd23f', 0, 1 + .25 * win);
  const sk = seg(t, tb, tb + .14);
  if (sk > 0) s += `<g transform="translate(540 1290) rotate(-4) scale(${f(lerp(1.6, 1, eout(sk)))})" opacity="${f(sk)}">${rect(-390, -56, 780, 112, '#e0322f', `rx="14" stroke="${ST}" stroke-width="6"`)}${txt(0, 18, 'ВЫ ВЫБРАЛИ: ОТКРЫТЬ', 54, '#fff')}</g>`;
  return cam(s, 1, 540, 960, sk > 0 && sk < 1 ? Math.sin(t * 60) * .8 : 0);
}, .2);
HUDOFF.push([0, P(3, 0) - .1]);

// 1. Дверь «СКЛАД Б» открывается → бесконечный ряд форм → бейдж
add(S(1) - .15, S(2) - .25, t => {
  const tIn = P(1, 1) - .2;
  if (t < tIn) {
    let s = rect(-400, -400, 1880, 2800, '#2b2e36') + rect(-400, 1330, 1880, 900, '#20232a');
    const k = eio(seg(t, S(1), tIn));
    s += rect(370, 600, 340, 730, '#000', '');
    s += `<g transform="translate(370 0) scale(${f(lerp(1, .15, k))} 1) translate(-370 0)">${rect(370, 600, 340, 730, '#6c7586', `stroke="${ST}" stroke-width="7"`)}${rect(420, 660, 240, 80, '#e9edf5', 'rx="6"')}${txt(540, 715, 'СКЛАД Б', 44, '#0d1018')}</g>`;
    return cam(s, lerp(1.0, 1.3, k), 540, 980);
  }
  let s = uniformAisle(t) + darkness(.25);
  s += beam(540, 2000, lerp(300, 540, seg(t, tIn, tIn + 2)), 800, 260, .95) + dust(t, 40, 3, 200, 500, 700, 900, '#fff', .4, 2.5);
  const zk = eio(seg(t, P(1, 2) - .2, E(1)));
  return cam(s, lerp(1.0, 3.2, zk), lerp(540, 120 - 120 * .95 + 75 * .95, zk), lerp(960, 560 + 180 * .95, zk));
}, .25);

// 2. Заставка
add(S(2) - .25, P(3, 0) - .05, t => {
  let s = mallFloors(.8) + exitSign(860, 640, .8) + dust(t, 60, 9, 0, 0, 1080, 1920, '#cfe0ff', .45, 2.6) + darkness(.45);
  return cam(s, lerp(1.12, 1.04, eout(seg(t, S(2), S(2) + 5))), 540, 960);
}, .4);

// 3. Связка: 13 ключей, 13-й без бирки → поворот в замке
add(P(3, 0) - .05, S(5) - .2, t => {
  const tl = P(4, 2) - .1;
  if (t >= tl) {
    let s = rect(-400, -400, 1880, 2800, '#2b2e36') + rect(240, 500, 600, 1000, '#6c7586', `stroke="${ST}" stroke-width="8"`);
    s += `<circle cx="540" cy="1000" r="90" fill="#c0c6d2" stroke="${ST}" stroke-width="7"/><rect x="528" y="950" width="24" height="70" rx="6" fill="#0d1018"/>`;
    const r = eout(seg(t, tl + .4, tl + .9)) * 90;
    s += `<g transform="rotate(${f(r)} 540 1000)"><rect x="530" y="930" width="20" height="300" rx="6" fill="#c9a94a" stroke="${ST}" stroke-width="4"/><circle cx="540" cy="1260" r="60" fill="none" stroke="#c9a94a" stroke-width="18"/></g>`;
    return cam(s, 1.3, 540, 1050, r > 85 && r < 90 ? 1.5 : 0);
  }
  let s = blueprint(t, 'СХЕМА №16 · СВЯЗКА');
  const fk = seg(t, Wt(3, 'ТРИНАДЦАТЬ') - .2, Wt(3, 'ТРИНАДЦАТЬ') + .6);
  const cx = 540, cy = 760;
  s += `<circle cx="${cx}" cy="${cy}" r="50" fill="none" stroke="#fff" stroke-width="8"/>`;
  for (let i = 0; i < 13; i++) {
    const k = seg(fk, i / 15, i / 15 + .2); if (k <= 0) continue;
    const a = lerp(-70, 70, i / 12);
    const tagged = i < 12;
    const hi = !tagged && t > Wt(4, 'ТРИНАДЦАТЫЙ') - .1;
    s += `<g transform="translate(${cx} ${cy}) rotate(${f(a)})" opacity="${f(k)}"><path d="M0 50 V420 M0 380 h30 M0 340 h22" stroke="${hi ? '#ff4040' : '#fff'}" stroke-width="10" stroke-linecap="round"/>${tagged ? `<g transform="translate(0 230)">${rect(-26, -20, 52, 40, '#d9c79a', `rx="6" stroke="${ST}" stroke-width="3"`)}${mono(0, 9, String(i + 1), 24, '#0d1018', 'middle')}</g>` : ''}${hi ? `<circle cx="0" cy="240" r="70" fill="none" stroke="#ff4040" stroke-width="6" stroke-dasharray="12 8"/>` : ''}</g>`;
  }
  if (t > P(4, 0)) s += mono(540, 1300, typeText('12 ПОДПИСАНЫ · 13-Й — НЕТ', seg(t, P(4, 0), P(4, 1) + .5)), 30, '#ffd23f', 'middle');
  return cam(s, 1.0, 540, 1000);
}, .3);

// 4. Внутри склада Б: луч вдоль вешалок, счёт 0 → 71
add(S(5) - .2, S(7) - .25, t => {
  let s = uniformAisle(t) + darkness(.45);
  const bx = 540 + Math.sin(t * .9) * 260;
  s += beam(560, 2000, bx, 820, 220, .95) + dust(t, 50, 7, 100, 400, 900, 1000, '#fff', .45, 2.6);
  const step = t * 1.2;
  return cam(s, 1.05, 540 + Math.sin(step * Math.PI) * 6, 960 + Math.abs(Math.sin(step * Math.PI)) * 10);
}, .3);

// 5. День 42: бейджи на полу змейкой (вид сверху)
add(S(7) - .25, S(8) - .1, t => {
  let s = rect(-400, -400, 1880, 2800, '#1a1c22');
  for (let i = 0; i < 9; i++) s += `<line x1="-400" y1="${500 + i * 160}" x2="1480" y2="${500 + i * 160}" stroke="#22252c" stroke-width="4"/>`;
  const n = Math.floor(seg(t, P(7, 1), E(7)) * 30);
  for (let i = 0; i < 30; i++) {
    if (i > n) break;
    const row = Math.floor(i / 6), col = row % 2 ? 5 - i % 6 : i % 6;
    s += `<g transform="translate(${150 + col * 155} ${620 + row * 170}) rotate(${f(Math.sin(i * 2.3) * 6)})">${badge(0, 0, .22, String(2018 + Math.floor(i / 9)))}</g>`;
  }
  return cam(s, lerp(1.0, 1.06, seg(t, S(7), S(8))), 540, 980);
}, .3);

// 6. Три бейджа рядом: одно лицо, разные даты
add(S(8) - .1, S(9) - .25, t => {
  let s = rect(-400, -400, 1880, 2800, '#1a1c22');
  const XS = [215, 540, 865];
  [['2018', 0], ['2022', 1], ['2026', 2]].forEach(([y, i]) => { const k = popScale(t, S(8) + i * .25); if (k > 0) s += `<g transform="translate(${XS[i]} 1000) scale(${f(k)}) rotate(${(i - 1) * 3})">${badge(0, 0, .5, y)}</g>`; });
  const mk = seg(t, P(8, 2), P(8, 2) + .3);
  if (mk > 0) s += `<g opacity="${f(mk)}">${XS.map(x => `<circle cx="${x - .5 * 160}" cy="${1000 + .5 * 40}" r="${.5 * 125}" fill="none" stroke="#ffd23f" stroke-width="5" stroke-dasharray="10 7"/>`).join('')}</g>`;
  return cam(s, lerp(1.0, 1.05, seg(t, S(8), S(9))), 540, 960);
}, .3);

// 7. Схема-таймлайн: 71 засечка через 41 день
add(S(9) - .25, S(10) - .25, t => {
  let s = blueprint(t, 'СХЕМА №17 · ПЕТЛЯ');
  const y = 1080, x0 = 110, x1 = 970;
  const lk = seg(t, S(9), P(9, 1));
  s += pline(x0, y, x1, y, lk, '#fff', 6);
  s += mono(x0, y + 70, '2018', 26, '#a9cbf5') + mono(x1, y + 70, 'СЕЙЧАС', 26, '#a9cbf5', 'end') + mono(540, y - 160, '8 ЛЕТ', 34, '#fff', 'middle', `opacity="${f(lk)}"`);
  const tk = seg(t, P(9, 1), P(9, 3));
  for (let i = 0; i < 71; i++) { if (i / 71 > tk) break; const x = lerp(x0, x1, i / 70); s += `<line x1="${f(x)}" y1="${y - 26}" x2="${f(x)}" y2="${y + 26}" stroke="${i === 70 ? '#ff4040' : '#fff'}" stroke-width="${i === 70 ? 8 : 3}"/>`; }
  const dk = seg(t, P(9, 2), P(9, 2) + .4);
  if (dk > 0) { s += `<g opacity="${f(dk)}"><path d="M${f(lerp(x0, x1, 30 / 70))} ${y - 50} q${f((x1 - x0) / 140)} -40 ${f((x1 - x0) / 70)} 0" fill="none" stroke="#ff4040" stroke-width="4"/></g>`; s += mono(lerp(x0, x1, 30.5 / 70), y - 110, '41 ДЕНЬ', 30, '#ff4040', 'middle', `opacity="${f(dk)}"`); }
  const nk = seg(t, Wt(9, 'НОВЫЙ') - .3, Wt(9, 'НОВЫЙ') + .2);
  if (nk > 0) s += `<g opacity="${f(nk * (.6 + .4 * Math.sin(t * 8)))}">${rect(x1 - 190, y + 110, 200, 56, '#e0322f', 'rx="10"')}${mono(x1 - 90, y + 148, 'СЕГОДНЯ', 26, '#fff', 'middle')}</g>`;
  s += mono(540, 1380, typeText('71 × 41 ДЕНЬ ≈ 8 ЛЕТ', seg(t, P(9, 3), E(9))), 34, '#ffd23f', 'middle');
  return cam(s, 1.0, 540, 1100);
}, .3);

// 8. Листки из карманов: схемы прошлых серий его рукой
function sheet(i, k = 1) {
  const ink = '#1d2f6b';
  let s = rect(-260, -320, 520, 640, '#f3efe3', `rx="8" stroke="${ST}" stroke-width="5"`);
  for (let j = 0; j < 10; j++) s += `<line x1="-240" y1="${-250 + j * 56}" x2="240" y2="${-250 + j * 56}" stroke="#9fb8d8" stroke-width="2"/>`;
  const sc = [
    `<ellipse cx="0" cy="-60" rx="170" ry="80" fill="none" stroke="${ink}" stroke-width="8" stroke-dasharray="6 6"/><text x="0" y="-50" text-anchor="middle" font-family="Inter" font-style="italic" font-weight="900" font-size="34" fill="${ink}">присыпка</text>`,
    [0, 1, 2, 3].map(a => [0, 1, 2].map(b => `<rect x="${-150 + a * 76}" y="${-170 + b * 70}" width="64" height="54" fill="none" stroke="${ink}" stroke-width="5"/>`).join('')).join('') + `<text x="0" y="90" text-anchor="middle" font-family="Inter" font-style="italic" font-weight="900" font-size="34" fill="${ink}">16 камер</text>`,
    `<circle cx="-80" cy="-80" r="50" fill="none" stroke="${ink}" stroke-width="7"/><text x="0" y="-70" font-family="Inter" font-weight="900" font-size="50" fill="${ink}">+</text><path d="M60 -130 L150 -130 L160 -30 L50 -30Z" fill="rgba(61,220,132,.3)" stroke="${ink}" stroke-width="6"/><text x="0" y="40" text-anchor="middle" font-family="Inter" font-style="italic" font-weight="900" font-size="34" fill="${ink}">табличка</text>`,
  ][i % 3];
  s += sc + `<text x="-230" y="270" font-family="Inter" font-style="italic" font-weight="900" font-size="38" fill="#c0392b">День 41.</text>`;
  return s;
}
add(S(10) - .25, S(12) - .2, t => {
  let s = rect(-400, -400, 1880, 2800, '#14161b');
  if (t < P(10, 1)) {
    s += uniform(540, 560, 1.3, { badge: true });
    const k = eout(seg(t, S(10) + .4, P(10, 1)));
    s += `<g transform="translate(${f(lerp(460, 540, k))} ${f(lerp(900, 1000, k))}) rotate(${f(lerp(-10, 0, k))}) scale(${f(lerp(.2, .9, k))})">${sheet(0)}</g>`;
    return cam(s, 1.0, 540, 980);
  }
  const idx = Math.floor((t - P(10, 1)) / .5);
  s += `<g transform="translate(540 1000) rotate(${(idx % 3 - 1) * 3}) scale(.95)">${sheet(idx)}</g>`;
  const sk = seg(t, P(11, 3), P(11, 3) + .3);
  if (sk > 0) s += txt(540, 620, 'ТО ЖЕ, ЧТО И Я', 50, '#ffd23f', `opacity="${f(sk)}" stroke="${ST}" stroke-width="8" paint-order="stroke"`);
  return cam(s, 1.0, 540, 980, Math.sin(idx) * .5);
}, .3);

// 9. Веер листков, лупа на «День 41» → «0 ИЗ 71»
add(S(12) - .2, S(14) - .25, t => {
  let s = rect(-400, -400, 1880, 2800, '#14161b');
  const n = 9;
  for (let i = 0; i < n; i++) { const k = seg(t, S(12) + i * .08, S(12) + i * .08 + .3); if (k <= 0) continue; s += `<g transform="translate(540 1500) rotate(${f(lerp(-40, 40, i / (n - 1)) * eout(k))}) translate(0 -500) scale(.55)" opacity="${f(k)}">${sheet(i)}</g>`; }
  const lk = seg(t, P(12, 1) - .3, P(12, 1));
  const ang = lerp(-40, 40, (Math.sin(t * 1.5) + 1) / 2) * Math.PI / 180;
  const lx = 540 + Math.sin(ang) * 500 - 70, ly = 1500 - Math.cos(ang) * 500 + 140;
  if (lk > 0) s += `<circle cx="${f(lx)}" cy="${f(ly)}" r="110" fill="rgba(255,64,64,.12)" stroke="#e9edf5" stroke-width="10" opacity="${f(lk)}"/>`;
  const pk = seg(t, S(13), S(13) + .3);
  if (pk > 0) s += `<g transform="translate(540 680)" opacity="${f(pk * (.65 + .35 * Math.sin(t * 7)))}">${rect(-380, -50, 760, 100, '#e0322f', `rx="14" stroke="${ST}" stroke-width="5"`)}${txt(0, 16, 'ДАЛЬШЕ 41-ГО ДНЯ: 0 ИЗ 71', 44, '#fff')}</g>`;
  return cam(s, 1.0, 540, 1040);
}, .3);
DRONE.push([0, .3], [S(1), .6], [S(2), .5], [S(3), .55], [S(5), .7], [Wt(6, 'СЕМЬДЕСЯТ'), .9], [Wt(6, 'СЕМЬДЕСЯТ') + .5, .4], [S(7), .5], [Wt(9, 'НОВЫЙ') - .2, .8], [S(10), .5], [S(13), .8], [Wt(13, 'ВТОРОЙ') + .3, 0], [S(14) - .2, 0], [S(14) + .5, .5]);

// 10. Вечер 42: проезд вдоль ряда → пустая вешалка с биркой
add(S(14) - .25, S(15) - .2, t => {
  const tE = P(14, 1);
  if (t < tE + .3) {
    let s = uniformAisle(t * 3) + darkness(.4) + beam(540, 2000, 540, 900, 200, .9);
    const k = seg(t, S(14), tE + .3);
    return cam(s, lerp(1.0, 2.6, eio(k)), 540, lerp(960, 920, k), Math.sin(t * 30) * .4);
  }
  let s = rect(-400, -400, 1880, 2800, '#08090c') + rect(-400, 1500, 1880, 900, '#101217');
  s += `<path d="M-400 520 L1480 520" stroke="#5a6273" stroke-width="10"/>`;
  s += uniform(160, 560, .9, { badge: true }) + uniform(920, 560, .9, { badge: true });
  const sway = Math.sin(t * 2.2) * 8;
  s += uniform(540, 560, 1.1, { empty: true, tag: sway });
  s += beam(540, 2000, 540, 760, 200, .9);
  const dk = seg(t, P(14, 3), P(14, 3) + .3);
  if (dk > 0) s += `<rect x="${540 - 85}" y="${560 + 1.1 * 85}" width="170" height="${1.1 * 90}" fill="none" stroke="#ff4040" stroke-width="6" rx="10" opacity="${f(dk)}" transform="rotate(${f(sway)} 540 ${560 + 1.1 * 40})"/>`;
  return cam(s, lerp(1.0, 1.4, seg(t, tE + .3, E(14))), 540, lerp(900, 760, seg(t, tE + .3, E(14))));
}, .3);

// 11. Журнал: толщина чистых страниц
add(S(15) - .2, S(16) - .25, t => {
  let s = rect(-400, -400, 1880, 2800, '#1a1712') + `<ellipse cx="540" cy="1000" rx="620" ry="420" fill="url(#warmBlob)" opacity=".3"/>`;
  s += `<path d="M180 1100 L900 1100 L960 1180 L240 1180Z" fill="#4a3a28" stroke="${ST}" stroke-width="5"/>`;
  for (let i = 0; i < 30; i++) s += `<line x1="${200 + i * .5}" y1="${1080 - i * 6}" x2="${880 + i * 1.5}" y2="${1080 - i * 6}" stroke="${i < 22 ? '#d9cfb5' : '#f4f0e2'}" stroke-width="5"/>`;
  s += `<path d="M180 900 L900 900 L960 980 L240 980Z" fill="#5a4630" stroke="${ST}" stroke-width="5"/>`;
  const k = seg(t, Wt(15, 'ВОСЕМЬ') - .2, Wt(15, 'ВОСЕМЬ') + .3);
  if (k > 0) s += `<g opacity="${f(k)}"><path d="M980 1068 L1020 1068 L1020 940 L980 940" fill="none" stroke="#ffd23f" stroke-width="6"/>${mono(1000, 900, '8', 60, '#ffd23f', 'middle')}</g>`;
  return cam(s, lerp(1.1, 1.0, seg(t, S(15), S(16))), 560, 1000);
}, .3);

// 12. Экран выбора (с «Осталось... если доживу»)
add(S(16) - .25, DUR + 1, t => {
  let s = rect(-400, -400, 1880, 2800, '#08090c') + uniform(540, 560, 1.1, { empty: true, tag: Math.sin(t * 2.2) * 8 });
  s = `<g opacity="${f(lerp(1, .3, seg(t, S(17) - .5, S(17))))}">${s}</g>` + rect(-10, -10, 1100, 1940, '#000', `opacity="${f(.3 * seg(t, S(17) - .5, S(17)))}"`);
  s += choiceCard(t, 285, 900, '1', 'НАПИСАТЬ|«ДОЖИЛ»', ICON_BOOK, Wt(17, 'НАПИСАТЬ'), '#ffd23f');
  s += choiceCard(t, 795, 900, '2', 'ПОВЕСИТЬ|ФОРМУ', ICON_HANGER, Wt(17, 'ПОВЕСИТЬ'), '#ffd23f');
  const ok = seg(t, Wt(17, 'ПОВЕСИТЬ'), Wt(17, 'ПОВЕСИТЬ') + .3);
  if (ok > 0) s += `<g opacity="${f(ok)}"><circle cx="540" cy="900" r="52" fill="#0d1018" stroke="#9aa6bd" stroke-width="5"/>${txt(540, 914, 'ИЛИ', 34, '#e9edf5')}</g>`;
  const pk = popScale(t, P(17, 2));
  const pul = 1 + .03 * Math.sin(t * 6);
  if (pk > 0) s += `<g transform="translate(540 1250) scale(${(pk * pul).toFixed(3)})">${rect(-440, -48, 880, 96, '#e0322f', `rx="16" stroke="${ST}" stroke-width="5"`)}${txt(0, 16, 'ПИШИ 1 ИЛИ 2 — РЕШАЕТ БОЛЬШИНСТВО', 40, '#fff')}</g>`;
  if (pk > 0) s += mono(540, 1660, 'ЧАСТЬ 9 — НОЧЬ 42', 34, '#9aa6bd', 'middle', `opacity="${f(seg(t, P(17, 2) + .4, P(17, 2) + .9))}"`);
  return s;
}, .3);

// ---------- HUD ----------
const DAYS = [[P(3, 0), 41], [S(7), 42]];
DAYS.slice(1).forEach(([t]) => sfx(t, 'page', .9));
function dayAt(t) { let d = null, t0 = 0; for (const [tt, n] of DAYS) if (t >= tt) { d = n; t0 = tt; } return [d, t0]; }
function keyf(t, kf) {
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) return lerp(kf[i - 1][1], kf[i][1], eio(seg(t, kf[i - 1][0], kf[i][0])));
  return kf[kf.length - 1][1];
}
const FOOD = [[0, 44], [S(7), 40]], SLEEP = [[0, 12], [S(7), 30], [S(14), 22]], WATER = [[0, 48], [S(7), 44]];
const tCount0 = P(6, 0), tCount1 = Wt(6, 'СЕМЬДЕСЯТ');
const tClock = S(15);
const PLATES = [
  [Wt(3, 'ЗАПЕРТА'), 'p', 'ДВЕРЬ ЗАПЕРТА', S(5) - .3],
  [P(4, 1), 's', '13-Й КЛЮЧ', S(5) - .3],
  [S(7) + .5, 'p', 'ЧТО ЭТО?', S(10) - .3],
  [P(7, 1), 's', 'РАЗЛОЖИТЬ ПО ДАТАМ', S(10) - .3],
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
  // обратный отсчёт до 02:00 (вместо бейджа зоны)
  if (t >= tClock) {
    const rem = Math.max(0, 3 * 3600 - 1 - Math.floor((t - tClock) * 1));
    const hh = Math.floor(rem / 3600), mm = Math.floor(rem % 3600 / 60), ss = rem % 60;
    elZ.style.visibility = 'visible'; elZ.style.background = '#e0322f'; elZ.style.transform = 'none';
    elZ.style.fontFamily = 'JetBrains Mono';
    elZ.textContent = `ДО 02:00 — ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    elZ.style.opacity = 1;
  } else elZ.style.visibility = 'hidden';
  const vals = [keyf(t, FOOD), 100, keyf(t, SLEEP), keyf(t, WATER)];
  vals.forEach((v, i) => {
    elB[i].style.width = v.toFixed(1) + '%';
    let col = v < 20 ? '#ff4040' : v < 45 ? '#ffd23f' : (i === 3 ? '#6cc0ff' : '#e9edf5');
    if (i === 1) col = '#3ddc84';
    elB[i].style.background = col;
    elV[i].textContent = i === 1 ? 'ОТ СЕТИ' : Math.round(v) + '%';
    if (i === 1) elV[i].style.color = '#3ddc84';
  });
  let line = `МАНЕКЕНЫ: <b>13</b> · 📖 СТРАНИЦЫ: <b>8</b>`;
  if (t >= tCount0) {
    const n = Math.round(71 * Math.pow(seg(t, tCount0, tCount1), .7));
    const done = t >= tCount1;
    line += ` · ФОРМЫ: <b style="color:${done ? '#ff4040' : '#ffd23f'}">${n}</b>`;
  }
  elMC.innerHTML = line;
  let h = '';
  PLATES.forEach(([tp, ty, tx, tEnd]) => {
    if (t < tp || t > tEnd) return;
    const k = seg(t, tp, tp + .14); const sc = lerp(1.6, 1, eout(k)); const o = k * (1 - seg(t, tEnd - .25, tEnd));
    const sh = t - tp < .25 ? Math.sin((t - tp) * 80) * 4 * (1 - (t - tp) / .25) : 0;
    h += `<div class="plate ${ty}" style="transform:translateX(${sh.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${ty === 'p' ? -2 : 2}deg);opacity:${o.toFixed(2)}"><span>${ty === 'p' ? 'ПРОБЛЕМА:' : 'РЕШЕНИЕ:'}</span>${tx}</div>`;
  });
  elPl.innerHTML = on > 0 ? h : '';
  document.getElementById('redflash').style.opacity = (t > tCount1 && t < tCount1 + .6 ? (1 - (t - tCount1) / .6) * .8 : 0).toFixed(2);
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
  sfx(Wt(0, 'ОТКРЫТЬ'), 'stamp', 1.1);
  sfx(S(1) + .1, 'grate', .6); sfx(P(1, 1), 'bells', .25); sfx(P(1, 2), 'tone', .6, { d: 2.5 });
  sfx(S(2) - .1, 'boom', 1);
  sfx(P(3, 0), 'keys', .6); sfx(Wt(3, 'ТРИНАДЦАТЬ') - .2, 'pencil', .55, { d: 2.5 });
  sfx(Wt(4, 'ТРИНАДЦАТЫЙ'), 'alarm', .4);
  sfx(P(4, 2) + .4, 'click', 1); sfx(P(4, 2) + .45, 'clack', .8);
  for (let i = 0; i < 10; i++) sfx(S(5) + i * .55, 'step', .4);
  sfx(S(5) + .3, 'sand', .3, { d: 3 });
  const n0 = P(6, 0), n1 = Wt(6, 'СЕМЬДЕСЯТ');
  for (let i = 0; i < 24; i++) sfx(lerp(n0, n1, Math.pow(i / 23, 1.4)), 'tick', .45);
  sfx(n1, 'boom', 1.1);
  for (let i = 0; i < 12; i++) sfx(P(7, 1) + i * .28, 'clack', .4);
  sfx(S(9), 'pencil', .55, { d: 4 }); sfx(Wt(9, 'НОВЫЙ'), 'tone', .9, { d: 2.5 });
  sfx(S(10) + .3, 'sand', .4, { d: .8 });
  for (let i = 0; i < 14; i++) sfx(P(10, 1) + i * .5, 'page', .35);
  sfx(S(12), 'whoosh', .4);
  sfx(Wt(13, 'ВТОРОЙ'), 'boom', .8);
  sfx(S(14), 'whoosh', .6); sfx(P(14, 1) + .3, 'scrape', .3);
  for (let i = 0; i < 18; i++) sfx(S(15) + i * 1, 'tick', .4);
  sfx(Wt(15, 'ВОСЕМЬ'), 'page', .4);
  for (let i = 0; i < 14; i++) sfx(S(17) + .4 + i * .5, 'tick', .45);
  sfx(Wt(17, 'НАПИСАТЬ'), 'pop', .6); sfx(Wt(17, 'ПОВЕСИТЬ'), 'pop', .6); sfx(P(17, 2), 'stamp', .9);
  DRONE.sort((a, b) => a[0] - b[0]).forEach(([t, v]) => sfx(t, 'drone_kf', v));
  sfx(DUR - 2.5, 'drone_kf', .4); sfx(DUR, 'drone_kf', 0);
})();

// обложка: ряд форм в луче, в конце пустая вешалка
window.COVER = function () {
  let s = uniformAisle(0, { emptyLast: true }) + darkness(.25);
  s += uniform(540, 900, .14, { empty: true, tag: 4 });
  s += beam(540, 2000, 540, 900, 240, .95) + dust(1, 40, 3, 200, 500, 700, 900, '#fff', .4, 2.5);
  return cam(s, 1.25, 540, 1000);
};
