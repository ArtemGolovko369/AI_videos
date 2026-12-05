/* «365 дней в торговом центре — Часть 1». Детерминированный рендер кадра: window.renderAt(t). */
(function () {
const TL = window.TL;
const L = TL.lines;
const DUR = TL.duration;

// ---------- утилиты ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const eout = k => 1 - Math.pow(1 - k, 3);
const back = k => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f = n => (+n).toFixed(1);
const S = (i) => L[i].t0;
const E = (i) => L[i].t1;
const P = (i, p) => L[i].phrases[p].t0;
const PE = (i, p) => L[i].phrases[p].t1;
function Wt(i, word) { // время слова по тексту (первое вхождение)
  for (const ph of L[i].phrases) for (const w of ph.words) if (w.w.replace(/[^А-ЯЁA-Z0-9-]/g, '') === word) return w.t0;
  throw new Error('no word ' + word + ' in ' + i);
}
const ST = '#0b0d12';     // контур
const SW = 5;             // базовая толщина контура

// ---------- звуковые события (для sfx.py) ----------
const SFX = [];
const sfx = (t, type, g = 1, extra = {}) => SFX.push(Object.assign({ t: +t.toFixed(3), type, g }, extra));

// ---------- примитивы ----------
function cam(inner, s, cx, cy, rot = 0) {
  return `<g transform="translate(540 960) rotate(${f(rot)}) scale(${s.toFixed(4)}) translate(${f(-cx)} ${f(-cy)})">${inner}</g>`;
}
function rect(x, y, w, h, fill, extra = '') { return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`; }
function txt(x, y, s, size, fill, extra = '') {
  return `<text x="${f(x)}" y="${f(y)}" font-family="Inter" font-weight="900" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;
}
function mono(x, y, s, size, fill = '#fff', anchor = 'start', extra = '') {
  return `<text x="${f(x)}" y="${f(y)}" font-family="JetBrains Mono" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="${anchor}" ${extra}>${s}</text>`;
}
// частичная линия (дорисовка)
function pline(x1, y1, x2, y2, k, stroke = '#fff', w = 4, dash = '') {
  if (k <= 0) return '';
  const x = lerp(x1, x2, k), y = lerp(y1, y2, k);
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x)}" y2="${f(y)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}
function parrow(x1, y1, x2, y2, k, stroke = '#fff', w = 5) {
  if (k <= 0) return '';
  const x = lerp(x1, x2, k), y = lerp(y1, y2, k);
  let s = pline(x1, y1, x2, y2, k, stroke, w, '14 12');
  if (k > .97) {
    const a = Math.atan2(y2 - y1, x2 - x1), l = 28;
    s += `<path d="M${f(x)} ${f(y)} L${f(x - l * Math.cos(a - .45))} ${f(y - l * Math.sin(a - .45))} M${f(x)} ${f(y)} L${f(x - l * Math.cos(a + .45))} ${f(y - l * Math.sin(a + .45))}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  }
  return s;
}
// дорисовка окружности пунктиром
function pcircle(cx, cy, r, k, stroke = '#ffd23f', w = 5) {
  if (k <= 0) return '';
  const C = 2 * Math.PI * r;
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-dasharray="${f(C * k)} ${f(C)}" transform="rotate(-90 ${f(cx)} ${f(cy)})"/>`;
}
function typeText(s, k) { const n = Math.round(s.length * clamp(k)); return s.slice(0, n); }
function popScale(t, t0, d = .28) { const k = seg(t, t0, t0 + d); return k <= 0 ? 0 : back(k); }

// пыль/частицы
function dust(t, n, seed, x0, y0, w, h, col = '#fff', op = .5, size = 3) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const bx = r() * w, by = r() * h, sp = 6 + r() * 14, ph = r() * 6.28, sz = size * (.5 + r());
    const x = x0 + (bx + Math.sin(t * .3 + ph) * 30 + t * sp * .4) % w;
    const y = y0 + ((by - t * sp) % h + h) % h;
    const o = op * (.4 + .6 * Math.abs(Math.sin(t * .7 + ph)));
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(sz)}" fill="${col}" opacity="${o.toFixed(2)}"/>`;
  }
  return s;
}
// туман
function fog(t, x, y, w, h, seed = 3, n = 9, op = .55) {
  const r = rng(seed); let s = `<g opacity="${op}">`;
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w, cy = y + r() * h, rx = 160 + r() * 260, ry = 90 + r() * 140, sp = 8 + r() * 14;
    const xx = x + ((cx - x + t * sp) % (w + 400)) - 200;
    s += `<ellipse cx="${f(xx)}" cy="${f(cy + Math.sin(t * .4 + i) * 12)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#fogBlob)"/>`;
  }
  return s + '</g>';
}
let gid = 0;
// луч фонаря: из (sx,sy) в (tx,ty), полуширина w у цели
function beam(sx, sy, tx, ty, w, op = 1) {
  const id = 'bm' + (gid++);
  const a = Math.atan2(ty - sy, tx - sx), nx = -Math.sin(a), ny = Math.cos(a);
  const len = Math.hypot(tx - sx, ty - sy) * 1.15;
  const ex = sx + (tx - sx) * 1.15, ey = sy + (ty - sy) * 1.15;
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(sx)}" cy="${f(sy)}" r="${f(len)}">
     <stop offset="0" stop-color="#fffbe6" stop-opacity="${(.55 * op).toFixed(2)}"/><stop offset=".8" stop-color="#fffbe6" stop-opacity="${(.22 * op).toFixed(2)}"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></radialGradient>
   <path d="M${f(sx + nx * 8)} ${f(sy + ny * 8)} L${f(ex + nx * w * 1.15)} ${f(ey + ny * w * 1.15)} L${f(ex - nx * w * 1.15)} ${f(ey - ny * w * 1.15)} L${f(sx - nx * 8)} ${f(sy - ny * 8)}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>
   <ellipse cx="${f(tx)}" cy="${f(ty)}" rx="${f(w * 1.1)}" ry="${f(w * .55)}" fill="url(#spot)" opacity="${(.9 * op).toFixed(2)}" style="mix-blend-mode:screen"/>`;
}

// ---------- персонажи ----------
// манекен анфас. x,y = центр основания, h = рост в px. opts: coat, mask(герой), bag, mud, dim
function mannequin(x, y, h, o = {}) {
  const sw = (o.sw || SW) / h;
  const skin = o.skin || '#ecebe7', shade = '#c9c6c0';
  const coat = o.coat === false ? null : (o.coatCol || '#59627a');
  let s = `<g transform="translate(${f(x)} ${f(y)}) scale(${h.toFixed(2)})" stroke="${ST}" stroke-width="${sw.toFixed(4)}" stroke-linejoin="round">`;
  // подставка
  s += `<ellipse cx="0" cy="0" rx=".1" ry=".018" fill="#3a3f4b"/><rect x="-.008" y="-.09" width=".016" height=".09" fill="#8b909c"/>`;
  // ноги
  s += `<path d="M-.088 -.5 L-.072 -.09 L-.028 -.09 L-.004 -.43 L.004 -.43 L.028 -.09 L.072 -.09 L.088 -.5Z" fill="${skin}"/>`;
  if (o.mud) s += `<path d="M-.074 -.13 L-.028 -.13 L-.028 -.09 L-.072 -.09Z M.028 -.13 L.074 -.13 L.072 -.09 L.028 -.09Z" fill="#6b4a2b" stroke="none"/>`;
  // руки
  s += `<path d="M-.1 -.81 Q-.145 -.7 -.14 -.55 L-.115 -.55 Q-.118 -.68 -.085 -.76Z" fill="${skin}"/>`;
  s += `<path d="M.1 -.81 Q.145 -.7 .14 -.55 L.115 -.55 Q.118 -.68 .085 -.76Z" fill="${skin}"/>`;
  // торс
  s += `<path d="M-.105 -.82 Q0 -.845 .105 -.82 L.086 -.62 Q.07 -.56 .09 -.5 L-.09 -.5 Q-.07 -.56 -.086 -.62Z" fill="${skin}"/>`;
  s += `<path d="M.03 -.82 Q.08 -.83 .105 -.82 L.086 -.62 Q.07 -.56 .09 -.5 L.05 -.5Z" fill="${shade}" stroke="none" opacity=".6"/>`;
  if (coat) { // пальто-худи
    s += `<path d="M-.112 -.825 Q0 -.85 .112 -.825 L.12 -.56 L.1 -.33 L-.1 -.33 L-.12 -.56Z" fill="${coat}"/>`;
    s += `<path d="M-.108 -.82 Q-.15 -.7 -.148 -.57 L-.112 -.57 Q-.112 -.68 -.09 -.74Z" fill="${coat}"/>`;
    s += `<path d="M.108 -.82 Q.15 -.7 .148 -.57 L.112 -.57 Q.112 -.68 .09 -.74Z" fill="${coat}"/>`;
    s += `<path d="M0 -.83 L0 -.34" stroke-width="${(sw * .6).toFixed(4)}" fill="none" opacity=".6"/>`;
  }
  // шея и голова
  s += `<rect x="-.017" y="-.86" width=".034" height=".045" fill="${skin}"/>`;
  s += `<ellipse cx="0" cy="-.915" rx=".052" ry=".066" fill="${o.mask ? '#f7f6f2' : skin}"/>`;
  if (o.mask) s += `<ellipse cx="-.02" cy="-.92" rx=".011" ry=".006" fill="#1a1d24" stroke="none"/><ellipse cx=".02" cy="-.92" rx=".011" ry=".006" fill="#1a1d24" stroke="none"/>`;
  if (o.headTurn) s += `<ellipse cx="${(o.headTurn * .03).toFixed(3)}" cy="-.915" rx=".012" ry=".05" fill="#000" opacity=".12" stroke="none"/>`;
  s += '</g>';
  if (o.bag) s += backpack(x + h * .14, y, h * .2);
  if (o.dim) s = `<g opacity="${o.dim}">${s}</g>`;
  return s;
}
function backpack(x, y, h) { // рюкзак стоит на полу, x,y = низ-центр
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${h.toFixed(2)})" stroke="${ST}" stroke-width="${(4 / h).toFixed(4)}" stroke-linejoin="round">
   <path d="M-.3 -.05 Q-.34 -.9 0 -.95 Q.34 -.9 .3 -.05 Q0 .02 -.3 -.05Z" fill="#ff7a1a"/>
   <path d="M-.2 -.42 L.2 -.42 L.18 -.12 L-.18 -.12Z" fill="#e3600a"/>
   <path d="M-.12 -.95 Q0 -1.12 .12 -.95" fill="none"/></g>`;
}
// герой. view: 'front' | 'back'; pose: 'stand' | 'hands' (ладони на стекле) | 'read'
function hero(x, y, h, view = 'front', pose = 'stand', k = 0) {
  const sw = SW / h;
  const hood = '#2c3e63', jeans = '#1f2a40', skin = '#e3c3a3';
  let s = `<g transform="translate(${f(x)} ${f(y)}) scale(${h.toFixed(2)})" stroke="${ST}" stroke-width="${sw.toFixed(4)}" stroke-linejoin="round" stroke-linecap="round">`;
  s += `<ellipse cx="0" cy="-.005" rx=".14" ry=".02" fill="#000" opacity=".35" stroke="none"/>`;
  s += `<path d="M-.085 -.46 L-.08 -.03 L-.02 -.03 L-.005 -.38 L.005 -.38 L.02 -.03 L.08 -.03 L.085 -.46Z" fill="${jeans}"/>`;
  s += `<path d="M-.095 -.035 L-.012 -.035 L-.012 0 L-.105 0Z M.012 -.035 L.095 -.035 L.105 0 L.012 0Z" fill="#e8e8e8"/>`;
  // руки
  if (pose === 'hands') {
    const kk = Math.sin(k * Math.PI) * .02; // стук
    s += `<path d="M-.11 -.76 L-.19 -.84 L-.2 -1.0" fill="none" stroke="${hood}" stroke-width="${(.05).toFixed(3)}"/>`;
    s += `<path d="M.11 -.76 L.19 -.84 L.2 -1.0" fill="none" stroke="${hood}" stroke-width="${(.05).toFixed(3)}"/>`;
    s += `<path d="M-.11 -.76 L-.19 -.84 L-.2 -1.0" fill="none" stroke="${ST}" stroke-width="${(.05 + sw * 2).toFixed(3)}" opacity="0"/>`;
    s += `<circle cx="-.2" cy="${(-1.03 - kk).toFixed(3)}" r=".034" fill="${skin}"/><circle cx=".2" cy="${(-1.03 + kk).toFixed(3)}" r=".034" fill="${skin}"/>`;
  } else if (pose === 'read') {
    s += `<path d="M-.11 -.78 Q-.16 -.62 -.06 -.58" fill="none" stroke="${hood}" stroke-width=".045"/>`;
    s += `<path d="M.11 -.78 Q.16 -.62 .06 -.58" fill="none" stroke="${hood}" stroke-width=".045"/>`;
  } else {
    s += `<path d="M-.115 -.78 Q-.16 -.62 -.15 -.48 L-.115 -.48 Q-.12 -.62 -.09 -.7Z" fill="${hood}"/>`;
    s += `<path d="M.115 -.78 Q.16 -.62 .15 -.48 L.115 -.48 Q.12 -.62 .09 -.7Z" fill="${hood}"/>`;
    s += `<circle cx="-.133" cy="-.465" r=".025" fill="${skin}"/><circle cx=".133" cy="-.465" r=".025" fill="${skin}"/>`;
  }
  // торс
  s += `<path d="M-.12 -.8 Q0 -.83 .12 -.8 L.11 -.47 Q0 -.45 -.11 -.47Z" fill="${hood}"/>`;
  if (view === 'front') {
    s += `<path d="M-.06 -.6 L.06 -.6 L.07 -.5 L-.07 -.5Z" fill="none" opacity=".5"/>`;
    s += `<path d="M-.08 -.8 L-.07 -.55 M.08 -.8 L.07 -.55" stroke="#ff7a1a" stroke-width=".02"/>`;
  }
  // голова
  s += `<rect x="-.02" y="-.85" width=".04" height=".04" fill="${skin}"/>`;
  s += `<circle cx="0" cy="-.9" r=".07" fill="${view === 'back' ? '#2a1d14' : skin}"/>`;
  if (view === 'front') {
    s += `<path d="M-.07 -.91 Q-.07 -.98 0 -.975 Q.07 -.98 .07 -.91 Q.04 -.94 0 -.935 Q-.04 -.94 -.07 -.91Z" fill="#2a1d14" stroke="none"/>`;
    s += `<circle cx="-.024" cy="-.895" r=".006" fill="#222" stroke="none"/><circle cx=".024" cy="-.895" r=".006" fill="#222" stroke="none"/>`;
  }
  if (pose === 'read') s += `<path d="M-.09 -.62 L0 -.6 L.09 -.62 L.09 -.52 L0 -.5 L-.09 -.52Z" fill="#c94f3c"/><path d="M0 -.6 L0 -.5" fill="none"/>`;
  if (view === 'back') { // рюкзак на спине
    s += `<path d="M-.1 -.78 Q-.11 -.47 -.095 -.44 Q0 -.42 .095 -.44 Q.11 -.47 .1 -.78 Q0 -.81 -.1 -.78Z" fill="#ff7a1a"/>`;
    s += `<path d="M-.065 -.6 L.065 -.6 L.06 -.48 L-.06 -.48Z" fill="#e3600a"/>`;
  }
  return s + '</g>';
}

// ---------- окружение ----------
function exitSign(x, y, sc = 1, on = 1) {
  return `<g transform="translate(${x} ${y}) scale(${sc})">
   <ellipse cx="0" cy="0" rx="150" ry="70" fill="url(#greenBlob)" opacity="${(.8 * on).toFixed(2)}"/>
   <rect x="-78" y="-26" width="156" height="52" rx="6" fill="${on > .5 ? '#2fd27a' : '#14402a'}" stroke="${ST}" stroke-width="4"/>
   <text x="0" y="12" text-anchor="middle" font-family="Inter" font-weight="900" font-size="32" fill="#06180e">ВЫХОД</text></g>`;
}
function room(floorY = 1250) { // стена + пол
  return rect(-400, -400, 1880, floorY + 400, 'url(#wallG)') + rect(-400, floorY, 1880, 1400, 'url(#floorG)') +
    `<line x1="-400" y1="${floorY}" x2="1480" y2="${floorY}" stroke="#2a3142" stroke-width="4"/>`;
}
function rackRail(y, x1, x2) {
  return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#7b8394" stroke-width="6"/>`;
}
function shelves(x, y, w, h, seed, lit = 1) { // книжные полки
  const r = rng(seed); const cols = ['#7a3b34', '#3c5a7a', '#6b6b3a', '#4d3d66', '#8a6a3a', '#2f5f55', '#9b4d3a', '#56607a'];
  let s = rect(x, y, w, h, '#2b2018', `stroke="${ST}" stroke-width="5"`);
  const rows = 5, rh = h / rows;
  for (let j = 0; j < rows; j++) {
    let bx = x + 10; const by = y + (j + 1) * rh - 8;
    while (bx < x + w - 20) {
      const bw = 14 + r() * 18, bh = rh * (.55 + r() * .35);
      if (bx + bw > x + w - 10) break;
      s += rect(bx, by - bh, bw, bh, cols[(r() * cols.length) | 0], `stroke="${ST}" stroke-width="2" opacity="${lit}"`);
      bx += bw + 2;
    }
    s += rect(x, by, w, 10, '#3a2c20');
  }
  return s;
}
function mallFloors(op = 1) { // атриум: три этажа в разрезе
  let s = rect(-400, -400, 1880, 2800, '#0c0f16');
  s += `<path d="M90 300 Q540 120 990 300" fill="none" stroke="#2b3550" stroke-width="6"/>`;
  for (let i = 0; i < 9; i++) s += `<line x1="${120 + i * 105}" y1="${270 - Math.sin(i / 8 * Math.PI) * 140}" x2="${120 + i * 105}" y2="330" stroke="#1f2840" stroke-width="3"/>`;
  const floors = [560, 930, 1300];
  floors.forEach((fy, k) => {
    // витрины
    for (let i = 0; i < 4; i++) {
      const x = 60 + i * 250;
      s += rect(x, fy - 250, 210, 230, '#121722', `stroke="#2a3348" stroke-width="4"`);
      s += rect(x + 20, fy - 236, 170, 26, k === 2 && i === 1 ? '#2e2a1c' : '#1b2131');
      s += rect(x + 14, fy - 196, 182, 170, '#0e121b');
    }
    s += rect(-400, fy, 1880, 26, '#2a3142', `stroke="${ST}" stroke-width="4"`);
    s += rect(-400, fy - 60, 1880, 60, 'rgba(120,160,210,.07)');
    s += `<line x1="-400" y1="${fy - 60}" x2="1480" y2="${fy - 60}" stroke="#56627c" stroke-width="5"/>`;
    for (let i = -4; i < 16; i++) s += `<line x1="${i * 90}" y1="${fy - 60}" x2="${i * 90}" y2="${fy}" stroke="#3a4560" stroke-width="3"/>`;
  });
  // эскалаторы
  s += `<path d="M300 1300 L640 930" stroke="#3b4660" stroke-width="40"/><path d="M300 1300 L640 930" stroke="#596a8c" stroke-width="6"/>`;
  s += `<path d="M440 930 L780 560" stroke="#3b4660" stroke-width="40"/><path d="M440 930 L780 560" stroke="#596a8c" stroke-width="6"/>`;
  s += rect(-400, 1326, 1880, 1000, '#0a0c12');
  return `<g opacity="${op}">${s}</g>`;
}
function glassDoors(t, closeK, frost = 0) { // фасад со стеклянными дверями, туман и парковка за ними
  let s = rect(-400, -400, 1880, 2800, '#0d1018');
  // за стеклом: туман и парковка
  let out = rect(150, 520, 780, 900, '#9aa6b4');
  out += rect(150, 1080, 780, 340, '#7f8a98');
  for (let i = 0; i < 6; i++) out += `<line x1="${200 + i * 140}" y1="1100" x2="${150 + i * 170}" y2="1420" stroke="#e8edf2" stroke-width="6" opacity=".55"/>`;
  out += `<line x1="760" y1="1080" x2="760" y2="760" stroke="#56606d" stroke-width="10"/><path d="M760 760 L820 760" stroke="#56606d" stroke-width="10"/>`;
  out += fog(t, 150, 520, 780, 900, 7, 12, .95) + fog(t * 1.3, 150, 700, 780, 700, 11, 8, .8);
  s += `<clipPath id="gclip"><rect x="150" y="520" width="780" height="900"/></clipPath><g clip-path="url(#gclip)">${out}</g>`;
  // створки
  const gap = lerp(170, 0, closeK);
  const pane = (x, w) => rect(x, 520, w, 900, 'rgba(180,210,240,.14)', `stroke="#c7cfdb" stroke-width="10"`) +
    `<line x1="${x + 40}" y1="560" x2="${x + w * .55}" y2="900" stroke="#fff" stroke-width="6" opacity=".18"/>` +
    rect(x + w / 2 - 70, 960, 140, 18, '#c7cfdb', 'rx="9"');
  s += pane(150 - gap, 390) + pane(540 + gap, 390);
  s += rect(110, 480, 860, 40, '#2a3142', `stroke="${ST}" stroke-width="5"`) + rect(110, 1420, 860, 40, '#2a3142', `stroke="${ST}" stroke-width="5"`);
  s += rect(80, 480, 40, 980, '#2a3142') + rect(960, 480, 40, 980, '#2a3142');
  s += rect(-400, 1460, 1880, 900, 'url(#floorG)');
  s += exitSign(540, 410, 1.1);
  return s;
}

const scenes = [];
const add = (t0, t1, draw, fade = .35) => scenes.push({ t0, t1, draw, fade });
function blueprint(t, title) {
  let s = rect(-400, -400, 1880, 2800, '#123a6b') + rect(-400, -400, 1880, 2800, 'url(#bpgrid)') + rect(-400, -400, 1880, 2800, 'url(#bpgrid2)');
  s += rect(60, 1150, 960, 4, '#5b92d6', 'opacity=".0"');
  if (title) s += mono(80, 740, title, 30, '#a9cbf5') + `<line x1="80" y1="755" x2="1000" y2="755" stroke="#a9cbf5" stroke-width="2"/>`;
  return s;
}

// ================= ЧАСТЬ 4 · «Мой почерк» =================
function row(t, n, gap, x0, y, h, opts = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    if (opts.skip === i) { s += `<ellipse cx="${x0 + i * gap}" cy="${y}" rx="${h * .1}" ry="${h * .018}" fill="#3a3f4b" stroke="${ST}" stroke-width="3"/>`; continue; }
    s += mannequin(x0 + i * gap, y, h, { dim: opts.dim, sw: opts.sw });
  }
  return s;
}
const HUDOFF = [];
const DRONE = [];
const INITIALS = 'М.Р.'; // инициалы на рюкзаке и в подписи дежурного (подсказка на часть 4)
function choiceCard(t, cx, cy, n, label, icon, tt, col, dimK = 0, big = 1) {
  const k = popScale(t, tt, .3); if (k <= 0) return '';
  const glow = .5 + .5 * Math.sin(t * 5 + (+n));
  const lines = label.split('|');
  let lab = lines.length === 1 ? txt(0, 215, lines[0], 56, '#fff') : txt(0, 190, lines[0], 44, '#fff') + txt(0, 238, lines[1], 44, '#fff');
  return `<g transform="translate(${cx} ${cy}) scale(${(k * big).toFixed(3)})" opacity="${f(1 - .75 * dimK)}">
    <rect x="-200" y="-260" width="400" height="520" rx="34" fill="#141925" stroke="${col}" stroke-width="${f(8 + 4 * glow)}"/>
    <circle cx="0" cy="-160" r="62" fill="${col}"/>${txt(0, -136, n, 76, '#0d1018')}${icon}${lab}</g>`;
}
const ICON_ESC = `<g transform="translate(0 20)" stroke="#e9edf5" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-120 90 L-60 90 L60 -30 L120 -30"/><path d="M-120 40 L-80 40 L40 -80 L120 -80"/><path d="M-60 90 L-60 40 M-20 50 L-20 0 M20 10 L20 -40 M60 -30 L60 -80"/></g>`;
const ICON_MASK = `<g transform="translate(0 20)"><ellipse cx="0" cy="0" rx="78" ry="98" fill="#f7f6f2" stroke="${ST}" stroke-width="6"/><ellipse cx="-28" cy="-12" rx="16" ry="9" fill="#1a1d24"/><ellipse cx="28" cy="-12" rx="16" ry="9" fill="#1a1d24"/></g>`;
const ICON_SWITCH = `<g transform="translate(0 10)"><rect x="-70" y="-90" width="140" height="180" rx="16" fill="#2a3142" stroke="#e9edf5" stroke-width="7"/><rect x="-22" y="-60" width="44" height="120" rx="10" fill="#0d1018" stroke="#e9edf5" stroke-width="5"/><rect x="-34" y="10" width="68" height="40" rx="8" fill="#e0322f" stroke="#e9edf5" stroke-width="5"/>${'<text x="0" y="-100" text-anchor="middle" font-family="Inter" font-weight="900" font-size="28" fill="#e9edf5">OFF</text>'}</g>`;
const ICON_EYE = `<g transform="translate(0 20)"><path d="M-120 0 Q0 -110 120 0 Q0 110 -120 0Z" fill="#f7f6f2" stroke="${ST}" stroke-width="6"/><circle cx="0" cy="0" r="44" fill="#3d7be0" stroke="${ST}" stroke-width="5"/><circle cx="0" cy="0" r="20" fill="#0d1018"/><circle cx="12" cy="-12" r="8" fill="#fff"/></g>`;
function heroPack(x, y, h, view, pose, k) { // герой + инициалы на кармане рюкзака
  let s = hero(x, y, h, view, pose, k);
  if (view === 'back') s += `<text x="${f(x)}" y="${f(y - h * .5)}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${f(h * .04)}" fill="#3a1a05">${INITIALS}</text>`;
  return s;
}

// ---------- мини-сцены для мониторов ----------
function miniScene(i, x, y, w, h, t, o = {}) {
  const cx = x + w / 2, cy = y + h / 2;
  let s = rect(x, y, w, h, '#0c1622');
  const L = '#7fa3c7';
  switch (i) {
    case 0: for (let k = 0; k < 9; k++) s += rect(x + 12 + k * 21, y + 30, 16, h - 50, ['#3c5a7a', '#5a4a3a', '#4a5a4a'][k % 3]); break; // книжный
    case 1: s += rect(x + 30, y + 15, w - 60, h - 25, '#9aa6b4') + `<line x1="${cx}" y1="${y + 15}" x2="${cx}" y2="${y + h - 10}" stroke="#c7cfdb" stroke-width="4"/>`; break; // двери
    case 2: s += `<path d="M${x + 20} ${y + h - 15} L${x + w - 30} ${y + 20}" stroke="${L}" stroke-width="16"/>`; break; // эскалатор
    case 3: { const n = o.n13 ?? 13; for (let k = 0; k < 13; k++) { if (k === (o.gap ?? -1)) continue; s += `<circle cx="${x + 14 + k * 14.5}" cy="${y + h - 60}" r="5" fill="#ecebe7"/><rect x="${x + 10 + k * 14.5}" y="${y + h - 54}" width="8" height="34" fill="#9aa3b6"/>`; } break; }
    case 4: s += rect(x + 20, y + 20, 50, 100, '#ffcf8a') + rect(x + 100, y + 90, 80, 8, '#5a6273'); if (o.hero) s += `<circle cx="${f(x + 90 + Math.sin(t * 2) * 50)}" cy="${y + 80}" r="7" fill="#ff7a1a"/><rect x="${f(x + 85 + Math.sin(t * 2) * 50)}" y="${y + 88}" width="10" height="22" fill="#2c3e63"/>`; break; // фудкорт
    case 5: for (let k = 0; k < 9; k++) s += `<line x1="${x + 10}" y1="${y + 15 + k * 15}" x2="${x + w - 10}" y2="${y + 15 + k * 15}" stroke="${L}" stroke-width="4"/>`; break; // электроника
    case 6: s += `<path d="M${cx - 12} ${cy - 36}h24v24h24v24h-24v24h-24v-24h-24v-24h24z" fill="#3ddc84" opacity=".8"/>`; break; // аптека
    case 7: for (let k = 0; k < 3; k++) s += `<line x1="${x}" y1="${y + 40 + k * 40}" x2="${x + w}" y2="${y + 40 + k * 40}" stroke="${L}" stroke-width="5"/>`; break; // атриум
    case 8: s += rect(x, y + h * .55, w, h * .45, '#56606d') + `<ellipse cx="${cx}" cy="${cy}" rx="${w * .5}" ry="${h * .35}" fill="#dfe6ee" opacity=".45"/>`; break; // парковка
    case 9: for (let k = 0; k < 4; k++) s += rect(x + 20 + k * 45, y + h - 60 - (k % 2) * 30, 38, 40, '#6b5a3a', `stroke="${ST}" stroke-width="2"`); break; // склад
    case 10: s += `<circle cx="${cx}" cy="${cy}" r="30" fill="#e8742a"/>`; break; // спорт
    case 11: s += `<circle cx="${cx}" cy="${y + 26}" r="12" fill="#ffd23f"/><path d="M${x + 30} ${y + h} L${cx - 20} ${y + 40} L${cx + 20} ${y + 40} L${x + w - 30} ${y + h}" fill="none" stroke="${L}" stroke-width="4"/>`; break; // коридор
    case 12: for (let k = 0; k < 2; k++) s += `<circle cx="${cx - 30 + k * 60}" cy="${y + 40}" r="10" fill="#ecebe7"/><rect x="${cx - 44 + k * 60}" y="${y + 52}" width="28" height="70" fill="#59627a"/>`; break; // одежда
    case 13: s += rect(x + 20, y + 20, w - 40, 60, '#1b2131') + `<line x1="${x + 20}" y1="${y + 110}" x2="${x + w - 20}" y2="${y + 110}" stroke="${L}" stroke-width="10" stroke-dasharray="14 8"/>`; break; // кино
    case 14: s += `<rect x="${cx - 30}" y="${cy - 10}" width="60" height="40" fill="#e0322f"/><circle cx="${cx - 18}" cy="${cy + 36}" r="10" fill="#222"/><circle cx="${cx + 18}" cy="${cy + 36}" r="10" fill="#222"/>`; break; // игрушки
    case 15: s += rect(x + 30, y + 20, w - 60, 40, '#2a5a8a') + `<circle cx="${cx}" cy="${y + 100}" r="12" fill="#2a1d14"/><rect x="${cx - 14}" y="${y + 110}" width="28" height="30" fill="#ff7a1a"/>`; break; // охрана
  }
  // скан-линии и подпись
  for (let k = 0; k < h; k += 6) s += `<line x1="${x}" y1="${y + k}" x2="${x + w}" y2="${y + k}" stroke="#000" stroke-width="2" opacity=".18"/>`;
  s += `<text x="${x + 8}" y="${y + 18}" font-family="JetBrains Mono" font-weight="700" font-size="13" fill="#cfe0ff" opacity=".8">CAM ${String(i + 1).padStart(2, '0')}</text>`;
  return s;
}
const MG = { x: 90, y: 560, w: 210, h: 150, g: 20 };
function monPos(i) { return [MG.x + (i % 4) * (MG.w + MG.g), MG.y + Math.floor(i / 4) * (MG.h + MG.g)]; }
function monitors(t, o = {}) {
  let s = rect(-400, -400, 1880, 2800, '#080b12');
  s += rect(60, 530, 960, 750, '#151a24', `rx="16" stroke="#2a3142" stroke-width="6"`);
  for (let i = 0; i < 16; i++) {
    const [x, y] = monPos(i);
    const on = o.on ? o.on(i) : 1;
    s += rect(x - 6, y - 6, MG.w + 12, MG.h + 12, '#0b0d12', 'rx="8"');
    if (on > 0) s += `<g opacity="${f(on)}">${miniScene(i, x, y, MG.w, MG.h, t, o)}</g>`;
    if (o.hi === i) s += rect(x - 8, y - 8, MG.w + 16, MG.h + 16, 'none', `rx="10" stroke="${o.hiCol || '#ffd23f'}" stroke-width="7"`);
  }
  // синий свет экранов
  s += `<ellipse cx="540" cy="1350" rx="600" ry="200" fill="#3d7be0" opacity=".12"/>`;
  s += rect(40, 1290, 1000, 40, '#2a3142', `stroke="${ST}" stroke-width="5"`);
  return s;
}


function cctv(t, figK, figX, figS) {
  // вид сверху-сзади: герой у мониторов, ч/б
  let s = rect(60, 520, 960, 760, '#2a2a2a');
  s += rect(60, 520, 960, 240, '#1a1a1a');
  for (let i = 0; i < 8; i++) s += rect(110 + i * 110, 560, 96, 70, '#5a5a5a', `stroke="#111" stroke-width="3"`) + rect(110 + i * 110, 650, 96, 70, '#4e4e4e', `stroke="#111" stroke-width="3"`);
  s += rect(80, 760, 920, 50, '#3a3a3a');
  s += `<path d="M60 1280 L60 810 L1020 810 L1020 1280" fill="none" stroke="#111" stroke-width="4"/>`;
  s += hero(540, 1100, 360, 'back');
  if (figK > 0) s += `<g opacity="${f(figK)}">${mannequin(figX, 1240, figS, { coat: false })}</g>`;
  return s;
}
function cctvFrame(t, inner, glitch = 0) {
  const id = 'gs' + gid++;
  let s = `<filter id="${id}"><feColorMatrix type="saturate" values="0"/></filter><g filter="url(#${id})">${inner}</g>`;
  for (let k = 0; k < 760; k += 5) s += `<line x1="60" y1="${520 + k}" x2="1020" y2="${520 + k}" stroke="#000" stroke-width="2" opacity=".22"/>`;
  if (glitch > 0) { const r = rng(Math.floor(t * 30)); for (let i = 0; i < 8; i++) { const y = 520 + r() * 760; s += rect(60 + (r() - .5) * 80, y, 960, 6 + r() * 30, '#fff', `opacity="${f(.25 * glitch)}"`); } }
  const sec = Math.floor(t) % 60;
  s += mono(90, 570, 'CAM 16 · ОХРАНА', 28, '#fff') + mono(990, 1250, `02:13:${String(sec).padStart(2, '0')}`, 30, '#fff', 'end');
  s += `<circle cx="960" cy="560" r="10" fill="#ff4040" opacity="${Math.sin(t * 6) > 0 ? 1 : .2}"/>`;
  s += rect(40, 500, 1000, 800, 'none', `rx="14" stroke="#2a3142" stroke-width="22"`);
  return s;
}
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
// ---------- субтитры ----------
const CHUNKS = [];
L.forEach(l => l.phrases.forEach(ph => {
  let cur = [];
  const flush = () => { if (cur.length) { CHUNKS.push(cur); cur = []; } };
  ph.words.forEach(w => {
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
    if (cur.length >= 4 || (cur.length >= 2 && len + w.w.length > 20)) flush();
    cur.push(w);
  });
  flush();
}));
// не оставлять «висячее» короткое слово отдельным блоком
for (let i = 0; i < CHUNKS.length; i++) CHUNKS[i].t0 = CHUNKS[i][0].t0, CHUNKS[i].t1 = CHUNKS[i][CHUNKS[i].length - 1].t1;
const elSub = document.getElementById('subs');
function renderSubs(t) {
  let c = null;
  for (let i = 0; i < CHUNKS.length; i++) {
    const ch = CHUNKS[i], next = CHUNKS[i + 1];
    const end = Math.min(ch.t1 + .45, next ? next.t0 - .02 : 1e9);
    if (t >= ch.t0 - .03 && t < end) { c = ch; break; }
  }
  if (!c || (t > S(2) - .2 && t < P(3, 0) - .1)) { elSub.innerHTML = ''; return; } // на названии субтитров нет
  let h = '<div class="ln">';
  c.forEach(w => {
    const k = seg(t, w.t0 - .03, w.t0 + .09);
    const sc = k <= 0 ? .8 : lerp(.8, 1, eout(k));
    h += `<span class="w ${w.c || ''}" style="opacity:${k.toFixed(2)};transform:scale(${sc.toFixed(3)})">${w.w}</span> `;
  });
  elSub.innerHTML = h + '</div>';
}

// ---------- кадр ----------
const scA = document.getElementById('scA'), scB = document.getElementById('scB');
window.renderAt = function (t) {
  gid = 0;
  const act = scenes.filter(s => t >= s.t0 - s.fade && t < s.t1 + .0001);
  // текущая — последняя начавшаяся; предыдущая гаснет
  let html = '';
  act.sort((a, b) => a.t0 - b.t0);
  act.forEach((s, i) => {
    const o = i === 0 ? 1 : clamp((t - (s.t0 - s.fade)) / s.fade);
    html += `<g opacity="${o.toFixed(3)}">${s.draw(t)}</g>`;
  });
  scA.innerHTML = html; scB.innerHTML = '';
  document.getElementById('turb').setAttribute('seed', String(Math.floor(t * 30) % 17 + 1));
  renderHUD(t); renderSubs(t); renderOverlays(t);
};
window.SFX = SFX.sort((a, b) => a.t - b.t);
window.DUR = DUR;
})();
