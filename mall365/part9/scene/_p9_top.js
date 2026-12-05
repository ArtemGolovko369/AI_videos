// ---------- сцены части 4 ----------
const ICON_HAND = `<g transform="translate(0 20)" fill="#e3c3a3" stroke="${ST}" stroke-width="6" stroke-linejoin="round"><path d="M-60 90 L-60 -10 Q-60 -30 -44 -30 Q-28 -30 -28 -10 L-28 -70 Q-28 -92 -10 -92 Q8 -92 8 -70 L8 -80 Q8 -100 26 -100 Q44 -100 44 -80 L44 -60 Q44 -80 62 -80 Q80 -80 80 -60 L80 40 Q80 90 30 100 L-30 100 Q-60 96 -60 90Z"/></g>`;
const ICON_DOOR = `<g transform="translate(0 20)"><rect x="-70" y="-100" width="140" height="200" rx="6" fill="#5d6677" stroke="#e9edf5" stroke-width="7"/><circle cx="40" cy="6" r="9" fill="#e9edf5"/><rect x="-100" y="96" width="200" height="10" fill="#e9edf5"/></g>`;
function headlamp(x, y, tx, ty, w, op = 1) { return beam(x, y, tx, ty, w, op); }
function darkness(op) { return `<rect x="-400" y="-400" width="2800" height="2800" fill="#000" opacity="${f(op)}"/>`; }
function breakerPanel(t, leverK, smoke = 0) { // щиток с рубильником, leverK: 0 вверх, 1 вниз
  let s = rect(-400, -400, 1880, 2800, '#1d1c1a');
  s += rect(230, 520, 620, 900, '#6c7586', `rx="18" stroke="${ST}" stroke-width="8"`) + rect(260, 550, 560, 840, '#596274', 'rx="10"');
  for (let i = 0; i < 6; i++) s += rect(300 + (i % 3) * 170, 600 + Math.floor(i / 3) * 140, 130, 100, '#2a3142', `rx="8" stroke="${ST}" stroke-width="4"`) + rect(345 + (i % 3) * 170, 625 + Math.floor(i / 3) * 140, 40, 50, '#e9edf5', 'rx="4"');
  // рубильник
  s += rect(440, 930, 200, 330, '#2a3142', `rx="14" stroke="${ST}" stroke-width="6"`);
  const ang = lerp(-35, 35, leverK);
  s += `<g transform="rotate(${f(ang)} 540 1095)"><rect x="525" y="930" width="30" height="170" fill="#c0c6d2" stroke="${ST}" stroke-width="5"/><rect x="490" y="900" width="100" height="44" rx="12" fill="#e0322f" stroke="${ST}" stroke-width="5"/></g>`;
  s += txt(540, 1300, leverK > .5 ? 'OFF' : 'ON', 40, leverK > .5 ? '#ff4040' : '#3ddc84');
  if (smoke > 0) for (let i = 0; i < 6; i++) { const d = ((t * .6 + i / 6) % 1); s += `<circle cx="${f(380 + i * 18 + Math.sin(t * 2 + i) * 30)}" cy="${f(620 - d * 380)}" r="${f(30 + d * 60)}" fill="#9aa3b6" opacity="${f(smoke * .35 * (1 - d))}"/>`; }
  return s;
}
function notebook(t, lines, stampTxt, tStamp) { // листок блокнота с правилом
  let s = rect(-400, -400, 1880, 2800, '#0d1018');
  s += `<g transform="rotate(-3 540 1000)">` + rect(150, 640, 780, 700, '#f3efe3', `rx="10" stroke="${ST}" stroke-width="6"`);
  for (let i = 0; i < 12; i++) s += `<line x1="170" y1="${720 + i * 52}" x2="910" y2="${720 + i * 52}" stroke="#9fb8d8" stroke-width="2"/>`;
  s += `<line x1="240" y1="640" x2="240" y2="1340" stroke="#e08a8a" stroke-width="3"/>`;
  for (let i = 0; i < 7; i++) s += `<circle cx="${210 + i * 110}" cy="640" r="14" fill="#0d1018"/>`;
  lines.forEach(([txt0, t0, t1, y, size, col]) => s += `<text x="270" y="${y}" font-family="Inter" font-style="italic" font-weight="900" font-size="${size}" fill="${col || '#1d2f6b'}">${typeText(txt0, seg(t, t0, t1))}</text>`);
  s += '</g>';
  const k = seg(t, tStamp, tStamp + .12);
  if (k > 0) s += `<g transform="translate(700 1250) rotate(-10) scale(${f(lerp(1.5, 1, k))})" opacity="${f(k * .92)}"><rect x="-230" y="-60" width="460" height="120" rx="14" fill="none" stroke="#e0322f" stroke-width="10"/>${txt(0, 18, stampTxt, 54, '#e0322f')}</g>`;
  return s;
}
function lightFloors(t, kOn, order = 'down') { // атриум, этажи гаснут/загораются
  let s = mallFloors(1);
  const fl = [560, 930, 1300];
  fl.forEach((fy, i) => {
    const idx = order === 'down' ? i : 2 - i; // какой этаж в очереди
    const on = clamp(kOn * 3 - idx);
    s += rect(-400, fy - 380, 1880, 380, '#000', `opacity="${f(.85 * (1 - on))}"`);
    if (on > 0) s += `<ellipse cx="540" cy="${fy - 150}" rx="600" ry="150" fill="url(#warmBlob)" opacity="${f(.35 * on)}"/>`;
  });
  return s;
}

function packOn(x, base, h, op = 1) { // рюкзак надет на манекена (анфас): мешок за спиной, лямки спереди
  const y = v => f(base - h * v);
  return {
    back: `<path d="M${f(x - h * .16)} ${y(.8)} Q${f(x - h * .2)} ${y(.5)} ${f(x - h * .15)} ${y(.42)} L${f(x + h * .15)} ${y(.42)} Q${f(x + h * .2)} ${y(.5)} ${f(x + h * .16)} ${y(.8)} Q${f(x)} ${y(.86)} ${f(x - h * .16)} ${y(.8)}Z" fill="#ff7a1a" stroke="${ST}" stroke-width="4" opacity="${f(op)}"/>`,
    front: `<path d="M${f(x - h * .075)} ${y(.82)} L${f(x - h * .06)} ${y(.5)} M${f(x + h * .075)} ${y(.82)} L${f(x + h * .06)} ${y(.5)}" stroke="#ff7a1a" stroke-width="${f(h * .022)}" stroke-linecap="round" opacity="${f(op)}"/>`,
  };
}


// бейдж охраны с фото героя
function badge(cx, cy, sc = 1, year = '2018') {
  return `<g transform="translate(${cx} ${cy}) scale(${sc})">
    <rect x="-300" y="-190" width="600" height="380" rx="28" fill="#f4f2ec" stroke="${ST}" stroke-width="8"/>
    <rect x="-300" y="-190" width="600" height="86" rx="28" fill="#1d2f6b"/><rect x="-300" y="-130" width="600" height="26" fill="#1d2f6b"/>
    ${txt(0, -130, 'СЛУЖБА ОХРАНЫ', 44, '#fff')}
    <rect x="-260" y="-80" width="200" height="240" rx="10" fill="#cfd6e4" stroke="${ST}" stroke-width="5"/>
    <clipPath id="photoClip"><rect x="-260" y="-80" width="200" height="240" rx="10"/></clipPath>
    <g clip-path="url(#photoClip)">${hero(-160, 378, 420, 'front')}</g>
    <rect x="-30" y="-50" width="300" height="20" rx="6" fill="#9aa6bd"/><rect x="-30" y="-10" width="220" height="20" rx="6" fill="#9aa6bd"/>
    ${mono(-30, 70, 'ДЕЖУРНЫЙ: ' + INITIALS, 30, '#0d1018')}
    ${mono(-30, 120, 'ВЫДАН: ' + year, 30, '#e0322f')}
    <rect x="-40" y="-200" width="80" height="30" rx="10" fill="#c0c6d2" stroke="${ST}" stroke-width="5"/></g>`;
}

function journalSpread(t, left, right, o = {}) {
  let s = rect(-400, -400, 1880, 2800, '#1a1712') + `<ellipse cx="540" cy="1000" rx="620" ry="460" fill="url(#warmBlob)" opacity=".3"/>`;
  s += rect(80, 600, 920, 760, '#4a3a28', `rx="14" stroke="${ST}" stroke-width="6"`) + rect(110, 620, 430, 720, '#efe8d6', `stroke="${ST}" stroke-width="4"`) + rect(540, 620, 430, 720, '#f3eddc', `stroke="${ST}" stroke-width="4"`);
  return s + left + right;
}
function inkLine(x, y, s, size = 34, col = '#1d2f6b', k = 1) {
  return `<text x="${x}" y="${y}" font-family="Inter" font-style="italic" font-weight="900" font-size="${size}" fill="${col}">${typeText(s, k)}</text>`;
}


function journalPage(t, lines, o = {}) { // одна страница журнала крупно, lines: [[text, t0, t1, col]]
  let s = rect(-400, -400, 1880, 2800, '#1a1712') + `<ellipse cx="540" cy="1000" rx="620" ry="520" fill="url(#warmBlob)" opacity=".3"/>`;
  s += rect(110, 560, 860, 860, '#efe8d6', `rx="8" stroke="${ST}" stroke-width="6"`);
  for (let i = 0; i < 12; i++) s += `<line x1="140" y1="${660 + i * 62}" x2="940" y2="${660 + i * 62}" stroke="#c9bfa5" stroke-width="2"/>`;
  s += mono(150, 620, o.head || 'ЖУРНАЛ ОБХОДА', 24, '#7a6a4a');
  lines.forEach(([tx, t0, t1, col, y]) => s += inkLine(150, y, tx, 34, col || '#1d2f6b', t1 < 0 ? 1 : seg(t, t0, t1)));
  return s;
}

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

function penHand(x, y, op = 1) {
  return `<g transform="translate(${f(x)} ${f(y)})" opacity="${f(op)}"><g transform="rotate(-35)"><rect x="-10" y="-160" width="20" height="160" rx="6" fill="#3d7be0" stroke="${ST}" stroke-width="4"/><path d="M-10 0 L0 24 L10 0Z" fill="#f3efe3" stroke="${ST}" stroke-width="4"/></g><ellipse cx="60" cy="-60" rx="70" ry="50" fill="#e3c3a3" stroke="${ST}" stroke-width="5"/><rect x="100" y="-90" width="300" height="70" fill="#2c3e63" stroke="${ST}" stroke-width="5"/></g>`;
}
function writing(t, x0, y, text, t0, t1, size = 40) { // ручка движется за текстом
  const k = seg(t, t0, t1), n = Math.round(text.length * k);
  const w = n * size * .52;
  return inkLine(x0, y, text, size, '#1d2f6b', k) + (k > 0 && k < 1 ? penHand(x0 + w, y - 4) : '');
}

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
const ICON_BOOK = `<g transform="translate(0 20)"><rect x="-90" y="-100" width="180" height="200" rx="10" fill="#4a3a28" stroke="${ST}" stroke-width="6"/><rect x="-70" y="-80" width="140" height="160" fill="#efe8d6" stroke="${ST}" stroke-width="4"/><path d="M-50 -40 h100 M-50 -10 h90 M-50 20 h70" stroke="#1d2f6b" stroke-width="7"/><path d="M-50 50 h60" stroke="#3ddc84" stroke-width="8"/></g>`;
const ICON_HANGER = `<g transform="translate(0 10)"><path d="M0 -70 q0 -30 22 -30 q22 0 22 22 q0 14 -22 26 L-110 40 L110 40 Z" fill="none" stroke="#e9edf5" stroke-width="10" stroke-linejoin="round"/><rect x="-40" y="60" width="80" height="50" rx="6" fill="#d9c79a" stroke="${ST}" stroke-width="5"/><path d="M0 40 L0 60" stroke="#e9edf5" stroke-width="4"/></g>`;
