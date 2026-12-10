// ═══════════════════════════ desk_kit.js · format "escritorio-90" · 90s COMPUTER DESKTOP kit (window.DK) ═══════════════════════════
// The story is told by a 90s desktop: grey bevelled windows with navy title bars, pixel icons, a mouse cursor that moves and clicks,
// folders, a notepad that types, alert boxes that pop up, progress bars that crawl, a task switcher, a chart window, a taskbar with a
// clock, on a teal screen inside a beige monitor. Everything is a pure function of t. No real operating system's logos, names or sounds.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in SCREEN space (1080 × 1920):
//    SC.x = { noHeadline: () => true, back: (T, K, t) => DK.stage(K, t, { icons: true }, (K, t) => { ...windows... }) };
//    DK.stage paints the desktop (wallpaper, desktop icons, taskbar, the monitor bezel under y 1590), runs your fn, then the
//    cursor, the captions and the transitions. reel.json: "presenter": false, "captions": false, "chrome": false.
//    stage o: { wall: 'teal'|'navy'|'clouds'|'plum'|'olive', icons: true | [{icon, label}] (desktop icons, left column),
//               iconSel: index (selected icon), tasks: [{label, icon, active}] (taskbar buttons), clock: '09:41' (minutes tick
//               with t, or a function t => 'HH:MM'), cursor: { x, y, kind: 'arrow'|'hand'|'wait'|'text', down: bool }
//               (or DK.mouse(t, path) output), dim: 0..1 (the grey checkerboard shutdown veil), black: 0..1, crt: true,
//               shake: px, captions: true, top: (K, t) => {} drawn over everything }
//
// ── WINDOWS AND CONTROLS (screen px; x, y = top-left) ──
//    DK.win(K, x, y, w, h, o, fn)   a bevelled window. o: { title, icon, active: true, menu: ['Arquivo', ...], status: 'text',
//                                   open: 0..1 (zooms out of o.from [x, y] with the retro outline), white: true (content background),
//                                   min: 0..1 (shrinks into the taskbar), shake } · fn(K, cx, cy, cw, ch) draws the content (clipped)
//    DK.dialog(K, x, y, w, o)       alert box. o: { kind: 'warn'|'error'|'info'|'question', title, text, buttons: ['OK'], focus: 0,
//                                   press: index, open } → height
//    DK.button(K, x, y, w, h, label, o)  bevelled push button. o: { down, focus, size }
//    DK.progress(K, x, y, w, p, o)  segmented progress bar (blue blocks). o: { h: 44, col }
//    DK.copy(K, x, y, w, t, t0, dur, o)  "copying files" dialog: papers fly between two folders, bar fills. o: { title, from, to, label }
//    DK.notepad(K, x, y, w, h, text, chars, t, o)  a text editor window typing `text` (chars = how many shown). o: { title, size, active }
//    DK.folder(K, x, y, w, h, items, t, o)  a folder window with an icon grid. items [{icon, label}]. o: { title, sel, reveal: 0..1 }
//    DK.switcher(K, items, sel, o)  the task switcher box in the middle (icons in a row, the selected one framed). o: { y, open }
//    DK.chart(K, x, y, w, h, vals, p, o)  bevelled bar chart (inside a window). o: { labels, cols, max, fmt }
//    DK.pie(K, x, y, r, parts, p, o) pie chart, parts [{v, col, label}] · DK.cascade(K, n, x, y, t, t0, o) error boxes stacking
//    DK.crash(K, t, o)              full blue error screen with white monospace text. o: { title, lines }
//
// ── ICONS AND CURSOR ──
//    DK.icon(K, name, x, y, s, o)   pixel icon (32 × 32 px art, ×s; s 3 = 96 px), centre x, top y. o: { label, sel, labelCol }
//         names: DK.icons (folder folderOpen doc text image computer trash trashFull disk cd globe mail music video chart warn error
//         info question lock hourglass gear calc chat user box app clock note brain heart money)
//    DK.cursor(K, x, y, kind, t)    the mouse pointer (arrow, hand, wait (spinning hourglass), text)
//    DK.mouse(t, path) → { x, y, down } · path: [[t, x, y], ...] (eased moves) plus clicks: [[t, x, y, 'click'], ...] (down 0.12 s)
//
// ── TEXT ── DK.text(K, str, x, y, size, col, o) UI lettering (Inter). o: { align, weight, chars, sel (navy highlight) } → width
//    DK.wrap(str, size, width, o) → lines · DK.type(str, t, t0, cps)
//
// ── TIME ── DK.pop(t, t0) spring · DK.prog(t, t0, dur) · DK.count(t, t0, dur, a, b) · DK.fmt(1250) '1.250' · DK.blink(t, hz)
//    DK.trans(t, cuts, kind) → stage options: 'dim' (grey veil) | 'black' (screen off and on) | 'wipe' (windows fall away)
//
// ── CAPTIONS ── automatic (stage o.captions !== false): a pale-yellow tooltip at the top (screen y 200-420) where the words appear one
//    by one in black; the key word of each phrase is "selected" (white on navy). Phrases never cross a scene cut. Overrides: DK.capEm,
//    DK.capNoEm, DK.capBreak, DK.capHide = t => bool, DK.capStyle = { size, y, maxW }. DK.phrases() · DK.capBottom(t).
//
// ── PALETTE ── DK.C = { face, light, shadow, dark, navy, blue, teal, white, black, yellow, red, green, tip }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const X = window.DK = {};
  // ═════════════ shared helpers (pure functions; X is this kit's namespace) ═════════════
  const SCW = 1080, SCH = 1920, TWO = Math.PI * 2, DEG = Math.PI / 180;
  const cl01 = x => Math.min(1, Math.max(0, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const spr = (dt, f = 2.4, z = 0.36) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex2 = h => { let s = h.slice(1); if (s.length === 3) s = s.split('').map(c => c + c).join(''); const n = parseInt(s, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mixHex = (a, b, k) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(lp(v, B[i], cl01(k))).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  const oc = u => 1 - Math.pow(1 - cl01(u), 3), ioc = u => { u = cl01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const ob = u => { u = cl01(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
  X.mix = mixHex; X.rgba = rgba; X.hash = hs; X.noise = nz; X.rng = prng; X.ease = { oc, ioc, ob };
  X.pop = (t, t0, f = 2.6, z = 0.42) => t < t0 ? 0 : spr(t - t0, f, z);
  X.prog = (t, t0, dur) => cl01((t - t0) / Math.max(1e-3, dur));
  X.count = (t, t0, dur, a, b) => lp(a, b, oc((t - t0) / Math.max(1e-3, dur)));
  X.fmt = (v, dec = 0, o = {}) => { const s = Math.abs(v).toFixed(dec); let [i, d] = s.split('.'); const en = (o.lang || X.lang) === 'en'; i = i.replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.'); return (v < 0 ? '-' : '') + i + (d ? (en ? '.' : ',') + d : ''); };
  X.slide = (t, a, b, o = {}) => { const d = o.d ?? 1100, ia = o.inDur ?? 0.3, oa = o.outDur ?? 0.22, dir = o.dir ?? 1; let x = 0; if (a > 0.01 && t < a + ia) { const u = cl01((t - a) / ia); x += dir * d * Math.pow(1 - u, 3); } if (b != null && t > b - oa) { const u = cl01((t - (b - oa)) / oa); x -= dir * d * u * u * u; } return x; };
  try { X.lang = (typeof REEL !== 'undefined' && REEL && REEL.language) || 'pt'; } catch (e) { X.lang = 'pt'; }

  // ═════════════ geometry ═════════════
  function ell(cx, cy, rx, ry, n = 72, a0 = 0, a1 = TWO) { const p = []; const full = Math.abs(a1 - a0) >= TWO - 1e-6; const m = full ? n : n + 1; for (let i = 0; i < m; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } p.closed = full; return p; }
  function arc(cx, cy, r, a0, a1, n) { return ell(cx, cy, r, r, n || Math.max(8, Math.ceil(Math.abs(a1 - a0) * r / 8)), a0 * DEG, a1 * DEG); }
  function rrect(x, y, w, h, r, n = 8) { r = Math.max(0.5, Math.min(r, w / 2, h / 2)); const p = []; const cs = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]; for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * DEG; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } p.closed = true; return p; }
  function path(cmds, closed = false) {
    const p = []; let cx = 0, cy = 0; const step = 5;
    for (const c of cmds) {
      const k = c[0];
      if (k === 'M') { cx = c[1]; cy = c[2]; p.push([cx, cy]); }
      else if (k === 'L') { p.push([c[1], c[2]]); cx = c[1]; cy = c[2]; }
      else if (k === 'Q') { const [, x1, y1, x, y] = c; const d = Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x - x1, y - y1); const n = Math.max(3, Math.ceil(d / step)); for (let i = 1; i <= n; i++) { const s = i / n, u = 1 - s; p.push([u * u * cx + 2 * u * s * x1 + s * s * x, u * u * cy + 2 * u * s * y1 + s * s * y]); } cx = x; cy = y; }
      else if (k === 'C') { const [, x1, y1, x2, y2, x, y] = c; const d = Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x - x2, y - y2); const n = Math.max(3, Math.ceil(d / step)); for (let i = 1; i <= n; i++) { const s = i / n, u = 1 - s; p.push([u * u * u * cx + 3 * u * u * s * x1 + 3 * u * s * s * x2 + s * s * s * x, u * u * u * cy + 3 * u * u * s * y1 + 3 * u * s * s * y2 + s * s * s * y]); } cx = x; cy = y; }
    }
    p.closed = closed; return p;
  }
  const poly = (pts, closed) => { const p = pts.map(q => [q[0], q[1]]); p.closed = !!closed; return p; };
  function plen(p) { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (p.closed && p.length > 1) s += Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]); return s; }
  function trace(c, p) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); if (p.closed) c.closePath(); }
  function pointAt(p, u) { const tot = plen(p); let want = tot * cl01(u), acc = 0; const n = p.closed ? p.length : p.length - 1; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % p.length]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + d >= want) { const k = d ? (want - acc) / d : 0; return [lp(a[0], b[0], k), lp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; } acc += d; } const q = p[p.length - 1]; return [q[0], q[1], 0]; }
  X.geo = { ell, arc, rrect, path, poly, plen, pointAt, trace };

  // ═════════════ line icons (200 × 200 box centred on 0,0; [pts, colourIndex]) ═════════════
  const ICON = X.ICON = {};
  const I = (p, c = 0) => [p, c];
  ICON.heart = () => [I(path([['M', 0, 70], ['C', -40, 40, -95, 5, -88, -35], ['C', -82, -75, -25, -82, 0, -38], ['C', 25, -82, 82, -75, 88, -35], ['C', 95, 5, 40, 40, 0, 70]], true))];
  ICON.star = () => { const p = []; for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * DEG, r = i % 2 ? 40 : 92; p.push([Math.cos(a) * r, Math.sin(a) * r + 6]); } return [I(poly(p, true))]; };
  ICON.bolt = () => [I(poly([[14, -92], [-48, 8], [-6, 8], [-20, 92], [48, -14], [6, -14], [24, -92]], true))];
  ICON.dollar = () => [I(path([['M', 52, -46], ['C', 40, -72, -50, -76, -50, -32], ['C', -50, 8, 52, -6, 52, 34], ['C', 52, 80, -42, 76, -56, 46]])), I(poly([[0, -92], [0, 92]]), 1)];
  ICON.coin = () => [I(ell(0, 0, 86, 86)), I(ell(0, 0, 64, 64), 1), I(path([['M', 22, -26], ['C', 14, -42, -30, -42, -30, -18], ['C', -30, 4, 28, -4, 28, 18], ['C', 28, 44, -24, 42, -32, 24]])), I(poly([[0, -48], [0, 48]]))];
  ICON.diamond = () => [I(poly([[-80, -30], [-46, -70], [46, -70], [80, -30], [0, 76]], true)), I(poly([[-80, -30], [80, -30]]), 1), I(poly([[-26, -70], [0, -30], [26, -70]]), 1), I(poly([[0, -30], [0, 76]]), 1)];
  ICON.crown = () => [I(poly([[-84, 50], [-90, -48], [-42, 0], [0, -70], [42, 0], [90, -48], [84, 50]], true)), I(poly([[-84, 74], [84, 74]]), 1)];
  ICON.trophy = () => [I(path([['M', -54, -78], ['L', 54, -78], ['L', 50, -10], ['Q', 40, 34, 0, 36], ['Q', -40, 34, -50, -10], ['L', -54, -78]], true)), I(path([['M', -54, -62], ['Q', -96, -60, -86, -24], ['Q', -78, 0, -48, 0]]), 1), I(path([['M', 54, -62], ['Q', 96, -60, 86, -24], ['Q', 78, 0, 48, 0]]), 1), I(poly([[0, 36], [0, 62]])), I(poly([[-44, 84], [44, 84], [36, 62], [-36, 62]], true))];
  ICON.fire = t => { const f = Math.sin((t || 0) * 9) * 6, g = Math.sin((t || 0) * 7 + 1) * 5; return [I(path([['M', 0, 88], ['C', -64, 88, -80, 30, -56, -10], ['C', -46, 18, -30, 24, -26, 14], ['C', -36, -30, -10, -70, 6 + f, -94], ['C', 4, -54, 38, -46, 52, -18], ['C', 76, 30, 60, 88, 0, 88]], true)), I(path([['M', 0, 86], ['C', -30, 86, -36, 50, -18, 30], ['C', -10, 44, 0, 44, 4, 30 + g], ['C', 14, 44, 32, 56, 22, 74], ['C', 16, 84, 8, 86, 0, 86]], true), 1)]; };
  ICON.rocket = t => { const fl = 18 + Math.abs(Math.sin((t || 0) * 14)) * 22; return [I(path([['M', 0, -96], ['C', 40, -66, 44, -10, 30, 40], ['L', -30, 40], ['C', -44, -10, -40, -66, 0, -96]], true)), I(ell(0, -26, 16, 16), 1), I(poly([[-30, 10], [-62, 52], [-28, 40]])), I(poly([[30, 10], [62, 52], [28, 40]])), I(poly([[-16, 48], [0, 48 + fl], [16, 48]]), 1)]; };
  ICON.phone = () => [I(rrect(-50, -92, 100, 184, 20)), I(poly([[-16, -76], [16, -76]]), 1), I(ell(0, 72, 7, 7), 1)];
  ICON.laptop = () => [I(rrect(-74, -70, 148, 100, 10)), I(poly([[-100, 46], [100, 46], [86, 66], [-86, 66]], true), 1)];
  ICON.chip = () => { const out = [I(rrect(-56, -56, 112, 112, 12)), I(rrect(-26, -26, 52, 52, 6), 1)]; for (let i = -1; i <= 1; i++) { const k = i * 30; out.push(I(poly([[k, -56], [k, -84]])), I(poly([[k, 56], [k, 84]])), I(poly([[-56, k], [-84, k]])), I(poly([[56, k], [84, k]]))); } return out; };
  ICON.bulb = () => [I(path([['M', -26, 40], ['C', -26, 10, -64, -6, -64, -42], ['C', -64, -80, -32, -96, 0, -96], ['C', 32, -96, 64, -80, 64, -42], ['C', 64, -6, 26, 10, 26, 40]])), I(poly([[-26, 40], [26, 40]]), 1), I(poly([[-22, 60], [22, 60]]), 1), I(poly([[-14, 80], [14, 80]]), 1), I(path([['M', -14, 20], ['L', -14, -20], ['Q', -14, -34, 0, -34], ['Q', 14, -34, 14, -20], ['L', 14, 20]]), 1)];
  ICON.eye = t => { const bl = (t != null && (t % 3.1) > 2.95) ? 0.15 : 1; return [I(path([['M', -96, 0], ['Q', 0, -76 * bl, 96, 0], ['Q', 0, 76 * bl, -96, 0]], true)), I(ell(0, 0, 30 * bl + 4, 30 * bl + 4), 1)]; };
  ICON.lock = () => [I(rrect(-64, -14, 128, 104, 14)), I(path([['M', -40, -14], ['L', -40, -46], ['C', -40, -100, 40, -100, 40, -46], ['L', 40, -14]]), 1), I(poly([[0, 22], [0, 56]]))];
  ICON.chat = () => [I(path([['M', -70, -70], ['L', 70, -70], ['Q', 92, -70, 92, -48], ['L', 92, 12], ['Q', 92, 34, 70, 34], ['L', -10, 34], ['L', -50, 76], ['L', -44, 34], ['L', -70, 34], ['Q', -92, 34, -92, 12], ['L', -92, -48], ['Q', -92, -70, -70, -70]], true)), I(ell(-40, -18, 6, 6), 1), I(ell(0, -18, 6, 6), 1), I(ell(40, -18, 6, 6), 1)];
  ICON.music = () => [I(poly([[-30, 56], [-30, -78], [62, -96], [62, 36]])), I(poly([[-30, -46], [62, -64]]), 1), I(ell(-52, 58, 24, 18)), I(ell(40, 38, 24, 18))];
  ICON.coffee = t => { const s = Math.sin((t || 0) * 4) * 8; return [I(path([['M', -70, -26], ['L', 50, -26], ['L', 42, 54], ['Q', 40, 76, 18, 76], ['L', -42, 76], ['Q', -64, 76, -66, 54], ['L', -70, -26]], true)), I(path([['M', 48, -6], ['Q', 90, -8, 84, 22], ['Q', 78, 46, 44, 40]]), 1), I(path([['M', -34, -46], ['Q', -44 + s, -66, -30, -82], ['Q', -18, -98, -26 - s, -112]]), 1), I(path([['M', 8, -46], ['Q', -2 - s, -66, 12, -82], ['Q', 24, -98, 16 + s, -112]]), 1)]; };
  ICON.clock = t => { const tt = t || 0; const a = tt * 2.2 - Math.PI / 2, b = tt * 0.25 - Math.PI / 2 + 1; return [I(ell(0, 0, 88, 88)), I(poly([[0, 0], [Math.cos(a) * 64, Math.sin(a) * 64]]), 1), I(poly([[0, 0], [Math.cos(b) * 42, Math.sin(b) * 42]]), 1)]; };
  ICON.globe = t => { const ph = (t || 0) * 0.9, out = [I(ell(0, 0, 88, 88))]; for (let k = 0; k < 3; k++) { const a = ph + k * Math.PI / 3; const rx = Math.abs(Math.cos(a)) * 88; if (rx > 4) out.push(I(ell(0, 0, rx, 88, 48), 1)); } out.push(I(poly([[-88, 0], [88, 0]]), 1)); return out; };
  ICON.chart = () => [I(poly([[-90, -86], [-90, 80], [92, 80]])), I(poly([[-66, 46], [-24, 4], [12, 26], [76, -54]]), 1), I(poly([[44, -56], [78, -58], [76, -24]]), 1)];
  ICON.check = () => [I(poly([[-74, 4], [-24, 54], [78, -58]]))];
  ICON.cross = () => [I(poly([[-66, -66], [66, 66]])), I(poly([[66, -66], [-66, 66]]))];
  ICON.question = () => [I(path([['M', -52, -44], ['C', -52, -96, 56, -100, 56, -40], ['C', 56, -4, 2, -2, 2, 34]])), I(ell(2, 76, 8, 8), 1)];
  ICON.house = () => [I(poly([[-92, -4], [0, -90], [92, -4]])), I(poly([[-66, -24], [-66, 84], [66, 84], [66, -24]])), I(poly([[-18, 84], [-18, 30], [18, 30], [18, 84]]), 1)];
  ICON.cloud = () => [I(path([['M', -60, 50], ['C', -100, 50, -100, -6, -62, -10], ['C', -60, -60, 10, -76, 30, -30], ['C', 70, -50, 100, -10, 84, 20], ['C', 104, 30, 94, 52, 70, 50], ['L', -60, 50]], true))];
  ICON.moon = () => [I(path([['M', 20, -88], ['C', -60, -80, -84, 30, -10, 76], ['C', 30, 98, 76, 70, 88, 30], ['C', 20, 60, -40, 0, 20, -88]], true)), I(ell(56, -50, 6, 6), 1)];
  ICON.sun = t => { const out = [I(ell(0, 0, 44, 44))], a0 = (t || 0) * 0.6; for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4; out.push(I(poly([[Math.cos(a) * 64, Math.sin(a) * 64], [Math.cos(a) * 92, Math.sin(a) * 92]]), 1)); } return out; };
  ICON.brain = () => [I(path([['M', 0, -78], ['C', -30, -96, -70, -80, -72, -48], ['C', -100, -40, -100, 0, -80, 12], ['C', -96, 40, -70, 76, -38, 70], ['C', -24, 92, 0, 86, 0, 70]])), I(path([['M', 0, -78], ['C', 30, -96, 70, -80, 72, -48], ['C', 100, -40, 100, 0, 80, 12], ['C', 96, 40, 70, 76, 38, 70], ['C', 24, 92, 0, 86, 0, 70]])), I(poly([[0, -78], [0, 70]]), 1), I(path([['M', -40, -40], ['Q', -20, -20, -44, 0], ['Q', -64, 20, -36, 36]]), 1), I(path([['M', 40, -40], ['Q', 20, -20, 44, 0], ['Q', 64, 20, 36, 36]]), 1)];
  ICON.water = t => { const s = Math.sin((t || 0) * 3) * 4; return [I(path([['M', 0, -92], ['C', 30, -46, 66, -10, 66, 26], ['C', 66, 64, 36, 88, 0, 88], ['C', -36, 88, -66, 64, -66, 26], ['C', -66, -10, -30, -46, 0, -92]], true)), I(path([['M', -34, 30 + s], ['Q', -32, 58, -6, 64]]), 1)]; };
  ICON.bed = () => [I(poly([[-96, -40], [-96, 70]])), I(poly([[96, 10], [96, 70]])), I(poly([[-96, 40], [96, 40]])), I(rrect(-84, -10, 60, 34, 12), 1), I(path([['M', -18, 26], ['L', -18, -4], ['Q', -18, -14, -6, -14], ['L', 84, -14], ['Q', 96, -14, 96, 0], ['L', 96, 26]]))];
  ICON.zzz = t => { const o = Math.sin((t || 0) * 2) * 6; return [I(poly([[-60, -10 + o], [-20, -10 + o], [-60, 30 + o], [-20, 30 + o]])), I(poly([[0, -50 - o], [30, -50 - o], [0, -20 - o], [30, -20 - o]]), 1), I(poly([[46, -86 + o], [66, -86 + o], [46, -66 + o], [66, -66 + o]]))]; };
  ICON.timer = t => { const a = (t || 0) * 3 - Math.PI / 2; return [I(ell(0, 12, 80, 80)), I(poly([[-18, -86], [18, -86]]), 1), I(poly([[0, -86], [0, -68]]), 1), I(poly([[0, 12], [Math.cos(a) * 56, 12 + Math.sin(a) * 56]]), 1)]; };
  X.icons = Object.keys(ICON);

  // ═════════════ fonts: wait for this kit's faces before the first frame ═════════════
  function preloadFonts(key, list) {
    try {
      const _li = window.loadImg;
      if (typeof _li === 'function') {
        const wrapped = function (k, src) { if (k === key) return Promise.all(list.map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); };
        window.loadImg = wrapped;
      }
      if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === key)) ASSETS.push([key, '']);
    } catch (e) { console.warn('kit fonts: ' + e.message); }
  }

  // ═════════════ caption phrases: clauses split on punctuation/pauses/cuts, ≤ 4 words, one key word each ═════════════
  X.capEm = X.capEm || {}; X.capNoEm = X.capNoEm || {}; X.capBreak = X.capBreak || {};
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$€£-]/gu, '');
  const cleanCap = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w) : false; } catch (e) { return false; } };
  function buildPhrases(maxWords, lead, layout) {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' && SCENES) ? SCENES.slice(1).map(s => s.start).filter(v => v > 0).sort((a, b) => a - b) : [];
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const clauses = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || X.capBreak[i]) { clauses.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) clauses.push(cur);
    const chunks = [];
    for (const c of clauses) { const n = c.length; if (n <= maxWords) { chunks.push(c); continue; } const k = Math.ceil(n / maxWords), sz = Math.ceil(n / k); for (let s = 0; s < n; s += sz) chunks.push(c.slice(s, s + sz)); }
    const out = [];
    chunks.forEach((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      const show = Math.max(segStart, ws[i0].s - lead);
      let em = ix.filter(i => X.capEm[i]);
      if (!em.length && !X.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      out.push({ n, i0, i1, ix, show, em, seg: sg, words: ix.map(i => cleanCap(ws[i].w)) });
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.2) p.end = last + 1.2; });
    if (layout) out.forEach(layout);
    return out;
  }
  // split a phrase into ≤ 2 balanced lines given word widths (returns arrays of positions into p.ix)
  function balance(wd, sp, maxW) {
    const tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
    if (tot <= maxW || wd.length < 2) return { lines: [wd.map((_, k) => k)], w: tot };
    let bk = 1, bw = 1e9;
    for (let k = 1; k < wd.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } }
    return { lines: [wd.slice(0, bk).map((_, k) => k), wd.slice(bk).map((_, k) => k + bk)], w: bw };
  }

  // ═════════════ 90s desktop ═════════════
  const C = X.C = { face: '#c0c0c0', light: '#ffffff', light2: '#dfdfdf', shadow: '#808080', dark: '#0a0a0a', navy: '#000080', blue: '#1084d0', teal: '#008080', white: '#ffffff', black: '#000000', yellow: '#ffff00', red: '#e00000', green: '#008000', tip: '#ffffe1' };
  preloadFonts('__dkfonts', ['600 100px Inter', '700 100px Inter', '800 100px Inter', '500 100px "IBM Plex Mono"', '600 100px "IBM Plex Mono"', '100px VT323']);
  const U = 3;                                  // one retro UI pixel = 3 screen px
  const SX = 24, SY = 24, SWd = 1032, SHt = 1566; // the glass inside the monitor
  const uiFont = (s, w = 700) => `${w} ${s}px Inter, "Fallback", sans-serif`;
  const monoFont = (s, w = 500) => `${w} ${s}px "IBM Plex Mono", "Fallback", monospace`;
  const MC_ = mk(8, 8).getContext('2d');

  // ── pixel art baking (shapes on a tiny canvas, alpha snapped, 1 px outline) ──
  const BK = new Map();
  function bake(key, w, h, fn, o = {}) {
    let cv = BK.get(key); if (cv) return cv;
    cv = mk(w, h); const g = cv.getContext('2d'); fn(g, w, h);
    const id = g.getImageData(0, 0, w, h), d = id.data;
    for (let i = 0; i < d.length; i += 4) d[i + 3] = d[i + 3] > 110 ? 255 : 0;
    if (o.outline !== false) { const ol = hex2(o.outline || '#000000'), src = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) src[i] = d[i * 4 + 3] ? 1 : 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (src[i]) continue; if ((x > 0 && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y > 0 && src[i - w]) || (y < h - 1 && src[i + w])) { d[i * 4] = ol[0]; d[i * 4 + 1] = ol[1]; d[i * 4 + 2] = ol[2]; d[i * 4 + 3] = 255; } } }
    g.putImageData(id, 0, 0); BK.set(key, cv); return cv;
  }
  function asc(key, rows, pal) { let cv = BK.get(key); if (cv) return cv; const w = Math.max(...rows.map(r => r.length)), h = rows.length; cv = mk(w, h); const g = cv.getContext('2d'); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (ch === '.') continue; g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }); BK.set(key, cv); return cv; }
  const px = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const disc = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TWO); g.fill(); };
  const pg = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill(); };

  const ICONS = {
    folder: g => { px(g, 2, 6, 12, 5, '#d8a830'); px(g, 2, 9, 28, 19, '#f8d860'); px(g, 2, 9, 28, 3, '#fff0a0'); px(g, 2, 25, 28, 3, '#d8a830'); },
    folderOpen: g => { px(g, 2, 6, 12, 5, '#d8a830'); px(g, 2, 9, 26, 19, '#d8a830'); px(g, 6, 11, 18, 10, '#ffffff'); pg(g, [[6, 14], [31, 14], [27, 28], [2, 28]], '#f8d860'); px(g, 6, 14, 24, 2, '#fff0a0'); },
    doc: g => { pg(g, [[6, 2], [20, 2], [26, 8], [26, 30], [6, 30]], '#ffffff'); pg(g, [[20, 2], [26, 8], [20, 8]], '#c0c0c0'); for (let i = 0; i < 6; i++) px(g, 9, 12 + i * 3, i % 3 === 2 ? 9 : 14, 1, '#808080'); },
    text: g => { pg(g, [[6, 2], [26, 2], [26, 30], [6, 30]], '#ffffff'); px(g, 6, 2, 20, 4, '#0050c0'); for (let i = 0; i < 6; i++) px(g, 9, 10 + i * 3, i % 2 ? 11 : 14, 1, '#000080'); },
    image: g => { px(g, 3, 5, 26, 22, '#ffffff'); px(g, 5, 7, 22, 18, '#70b8f0'); pg(g, [[5, 25], [13, 15], [19, 21], [22, 18], [27, 25]], '#40a040'); disc(g, 22, 11, 3, '#ffe040'); },
    computer: g => { px(g, 3, 2, 26, 19, '#d8d0bc'); px(g, 6, 5, 20, 13, '#000080'); px(g, 8, 7, 10, 2, '#40a0ff'); px(g, 12, 21, 8, 3, '#b8b09c'); px(g, 2, 24, 28, 6, '#d8d0bc'); for (let i = 0; i < 6; i++) px(g, 4 + i * 4, 26, 3, 2, '#808080'); },
    trash: g => { px(g, 7, 9, 18, 21, '#a0a0a0'); px(g, 5, 6, 22, 3, '#c0c0c0'); px(g, 13, 3, 6, 3, '#c0c0c0'); for (let i = 0; i < 4; i++) px(g, 10 + i * 4, 12, 1, 15, '#606060'); },
    trashFull: g => { ICONS.trash(g); pg(g, [[8, 7], [14, 1], [20, 6]], '#ffffff'); pg(g, [[16, 6], [24, 2], [26, 7]], '#f8f0a0'); },
    disk: g => { px(g, 3, 3, 26, 26, '#202060'); px(g, 9, 3, 13, 9, '#c0c0c0'); px(g, 17, 4, 3, 7, '#404040'); px(g, 7, 16, 18, 13, '#ffffff'); px(g, 9, 19, 14, 1, '#808080'); px(g, 9, 22, 10, 1, '#808080'); },
    cd: g => { disc(g, 16, 16, 14, '#d8d8e8'); disc(g, 16, 16, 12, '#a8c8f0'); pg(g, [[16, 16], [28, 6], [30, 14]], '#f0a8d8'); pg(g, [[16, 16], [4, 26], [2, 18]], '#a8f0c0'); disc(g, 16, 16, 4, '#ffffff'); disc(g, 16, 16, 2, '#606060'); },
    globe: g => { disc(g, 16, 16, 14, '#3070e0'); pg(g, [[8, 8], [14, 6], [16, 12], [11, 18], [7, 14]], '#40b040'); pg(g, [[18, 16], [25, 13], [27, 20], [21, 26], [18, 22]], '#40b040'); px(g, 2, 15, 28, 1, '#80b0ff'); px(g, 15, 2, 1, 28, '#80b0ff'); },
    mail: g => { px(g, 2, 7, 28, 19, '#ffffff'); pg(g, [[2, 7], [30, 7], [16, 18]], '#e8e8e8'); px(g, 2, 7, 28, 1, '#c0c0c0'); disc(g, 16, 17, 3, '#e02020'); },
    music: g => { disc(g, 16, 16, 14, '#ffe060'); px(g, 12, 8, 2, 14, '#000000'); px(g, 20, 6, 2, 14, '#000000'); px(g, 12, 6, 10, 3, '#000000'); disc(g, 11, 22, 3, '#000000'); disc(g, 19, 20, 3, '#000000'); },
    video: g => { px(g, 2, 6, 28, 20, '#303030'); for (let i = 0; i < 6; i++) { px(g, 4 + i * 4.5, 7, 2, 2, '#ffffff'); px(g, 4 + i * 4.5, 23, 2, 2, '#ffffff'); } px(g, 6, 11, 20, 10, '#70b8f0'); pg(g, [[13, 12], [20, 16], [13, 20]], '#ffffff'); },
    chart: g => { px(g, 2, 3, 28, 26, '#ffffff'); px(g, 6, 18, 4, 8, '#000080'); px(g, 12, 12, 4, 14, '#e00000'); px(g, 18, 15, 4, 11, '#008080'); px(g, 24, 8, 4, 18, '#e0b000'); px(g, 4, 26, 25, 1, '#000000'); },
    warn: g => { pg(g, [[16, 2], [30, 28], [2, 28]], '#ffd800'); px(g, 15, 10, 3, 10, '#000000'); px(g, 15, 22, 3, 3, '#000000'); },
    error: g => { disc(g, 16, 16, 14, '#e00000'); g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(10, 10); g.lineTo(22, 22); g.moveTo(22, 10); g.lineTo(10, 22); g.stroke(); },
    info: g => { disc(g, 16, 16, 14, '#1060e0'); px(g, 14, 7, 4, 4, '#ffffff'); px(g, 14, 13, 4, 12, '#ffffff'); px(g, 12, 23, 8, 2, '#ffffff'); },
    question: g => { disc(g, 16, 16, 14, '#1060e0'); g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.beginPath(); g.arc(16, 12, 5, Math.PI, Math.PI * 2.4); g.lineTo(16, 19); g.stroke(); px(g, 14, 22, 4, 4, '#ffffff'); },
    lock: g => { g.strokeStyle = '#a0a0a0'; g.lineWidth = 4; g.beginPath(); g.arc(16, 13, 7, Math.PI, 0); g.lineTo(23, 16); g.moveTo(9, 13); g.lineTo(9, 16); g.stroke(); px(g, 6, 15, 20, 14, '#ffc820'); px(g, 15, 19, 3, 6, '#604000'); },
    hourglass: g => { px(g, 6, 2, 20, 3, '#806040'); px(g, 6, 27, 20, 3, '#806040'); pg(g, [[8, 5], [24, 5], [17, 16], [24, 27], [8, 27], [15, 16]], '#e8f0ff'); pg(g, [[10, 7], [22, 7], [16, 14]], '#e8c060'); pg(g, [[16, 20], [22, 26], [10, 26]], '#e8c060'); },
    gear: g => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; px(g, 14 + Math.cos(a) * 11, 14 + Math.sin(a) * 11, 5, 5, '#909090'); } disc(g, 16, 16, 10, '#a0a0a0'); disc(g, 16, 16, 4, '#ffffff'); },
    calc: g => { px(g, 6, 2, 20, 28, '#c0c0c0'); px(g, 8, 4, 16, 6, '#a0c8a0'); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) px(g, 8 + c * 6, 12 + r * 4.5, 4, 3, r === 3 && c === 2 ? '#e04040' : '#606060'); },
    chat: g => { pg(g, [[2, 4], [22, 4], [22, 17], [9, 17], [5, 22], [6, 17], [2, 17]], '#ffffff'); pg(g, [[12, 12], [30, 12], [30, 25], [26, 25], [27, 30], [21, 25], [12, 25]], '#ffe060'); },
    user: g => { disc(g, 16, 10, 7, '#f0c098'); pg(g, [[4, 30], [6, 20], [16, 17], [26, 20], [28, 30]], '#2060c0'); px(g, 9, 3, 14, 4, '#603010'); },
    box: g => { pg(g, [[4, 10], [16, 4], [28, 10], [28, 26], [16, 30], [4, 26]], '#c89050'); pg(g, [[4, 10], [16, 16], [16, 30], [4, 26]], '#a87030'); px(g, 15, 16, 2, 14, '#806020'); pg(g, [[10, 7], [22, 13], [22, 17], [10, 11]], '#e0e0e0'); },
    app: g => { px(g, 2, 4, 28, 24, '#c0c0c0'); px(g, 2, 4, 28, 6, '#000080'); px(g, 24, 5, 4, 4, '#c0c0c0'); px(g, 5, 13, 22, 12, '#ffffff'); },
    clock: g => { disc(g, 16, 16, 14, '#ffffff'); px(g, 15, 6, 2, 11, '#000000'); px(g, 15, 15, 9, 2, '#000000'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; px(g, 15.5 + Math.cos(a) * 11, 15.5 + Math.sin(a) * 11, 1.5, 1.5, '#000000'); } },
    note: g => { px(g, 4, 4, 24, 24, '#fff070'); pg(g, [[20, 28], [28, 20], [28, 28]], '#d8c040'); for (let i = 0; i < 4; i++) px(g, 7, 9 + i * 4, 15, 1, '#a09030'); },
    brain: g => { disc(g, 11, 14, 8, '#f0a0b8'); disc(g, 21, 14, 8, '#f0a0b8'); disc(g, 16, 10, 8, '#f8b8c8'); disc(g, 16, 19, 7, '#f0a0b8'); px(g, 15, 5, 2, 20, '#c06080'); px(g, 8, 14, 5, 1, '#c06080'); px(g, 20, 12, 5, 1, '#c06080'); },
    heart: g => { disc(g, 10, 11, 7, '#e02040'); disc(g, 22, 11, 7, '#e02040'); pg(g, [[3.5, 13], [28.5, 13], [16, 28]], '#e02040'); px(g, 7, 7, 3, 3, '#ff90a0'); },
    money: g => { px(g, 2, 8, 28, 16, '#60b060'); px(g, 4, 10, 24, 12, '#80d080'); disc(g, 16, 16, 5, '#60b060'); px(g, 15, 12, 2, 8, '#ffffff'); },
  };
  X.icons = Object.keys(ICONS);
  const iconCv = name => ICONS[name] ? bake('i' + name, 32, 32, ICONS[name]) : null;
  X.icon = (K, name, x, y, s = 3, o = {}) => {
    const cv = iconCv(name); if (!cv) { console.warn('desk icon? ' + name); return; }
    K.save(); K.imageSmoothingEnabled = false; K.globalAlpha *= (o.alpha ?? 1); const w = 32 * s;
    K.drawImage(cv, Math.round(x - w / 2), Math.round(y), w, w);
    if (o.sel) { K.globalCompositeOperation = 'source-atop'; K.globalAlpha *= 0.45; K.fillStyle = C.navy; K.fillRect(x - w / 2, y, w, w); }
    K.restore();
    if (o.label) { const sz = o.size || Math.round(10 * s), tw = X.measure(o.label, sz, 600) + 16, ly = y + w + sz * 0.5 + 6; if (o.sel) { K.fillStyle = C.navy; K.fillRect(x - tw / 2, ly - sz * 0.62, tw, sz * 1.24); } X.text(K, o.label, x, ly, sz, o.sel ? C.white : (o.labelCol || C.white), { align: 'center', weight: 600, shadow: !o.sel && (o.labelCol || C.white) === C.white }); }
  };
  const ARROW = ['k...........', 'kk..........', 'kwk.........', 'kwwk........', 'kwwwk.......', 'kwwwwk......', 'kwwwwwk.....', 'kwwwwwwk....', 'kwwwwwwwk...', 'kwwwwwwwwk..', 'kwwwwwwwwwk.', 'kwwwwwwkkkkk', 'kwwwkwwk....', 'kwwkkwwk....', 'kwk..kwwk...', 'kk...kwwk...', 'k.....kwwk..', '......kwwk..', '.......kk...'];
  const HANDC = ['....kk.......', '...kwwk......', '...kwwk......', '...kwwk......', '...kwwkkk....', '...kwwkwwkk..', '.kkkwwkwwkwk.', 'kwwkwwwwwkwwk', 'kwwkwwwwwwwwk', '.kwwwwwwwwwwk', '..kwwwwwwwwwk', '..kwwwwwwwwk.', '...kwwwwwwwk.', '...kwwwwwwk..', '....kwwwwwk..', '....kkkkkkk..'];
  const IBEAM = ['kkk.kkk', '...k...', '...k...', '...k...', '...k...', '...k...', '...k...', '...k...', '...k...', '...k...', '...k...', '...k...', '...k...', 'kkk.kkk'];
  X.cursor = (K, x, y, kind = 'arrow', t = 0) => {
    K.save(); K.imageSmoothingEnabled = false;
    if (kind === 'wait') { const cv = iconCv('hourglass'); K.translate(Math.round(x + 24), Math.round(y + 30)); K.rotate(Math.floor(t * 3) % 4 === 3 ? Math.PI * ((t * 3) % 1) : 0); K.drawImage(cv, -27, -27, 54, 54); K.restore(); return; }
    const rows = kind === 'hand' ? HANDC : kind === 'text' ? IBEAM : ARROW, cv = asc('cur' + kind, rows, { k: '#000000', w: '#ffffff' });
    const ox = kind === 'hand' ? 4 : kind === 'text' ? 3 : 0;
    K.drawImage(cv, Math.round(x - ox * U), Math.round(y - (kind === 'text' ? 7 * U : 0)), cv.width * U, cv.height * U); K.restore();
  };
  X.mouse = (t, path = []) => {
    if (!path.length) return { x: 700, y: 900, down: false };
    let x = path[0][1], y = path[0][2], down = false;
    for (let i = 1; i < path.length; i++) { const [t0, x0, y0] = path[i - 1], [t1, x1, y1] = path[i]; if (t >= t1) { x = x1; y = y1; continue; } if (t > t0) { const u = ioc((t - t0) / Math.max(1e-3, t1 - t0)); x = lp(x0, x1, u); y = lp(y0, y1, u); } break; }
    for (const p of path) if (p[3] === 'click' && t >= p[0] && t < p[0] + 0.12) down = true;
    return { x, y, down };
  };

  // ── text ──
  X.measure = (str, size, weight = 700, mono) => { MC_.font = mono ? monoFont(size, weight) : uiFont(size, weight); return MC_.measureText(String(str)).width; };
  X.text = (K, str, x, y, size, col = C.black, o = {}) => {
    const s = o.chars != null ? String(str).slice(0, Math.max(0, o.chars)) : String(str), wt = o.weight || 700, full = X.measure(String(str), size, wt, o.mono);
    if (!s) return full; const al = o.align || 'left', x0 = al === 'center' ? x - full / 2 : al === 'right' ? x - full : x;
    K.save(); K.font = o.mono ? monoFont(size, wt) : uiFont(size, wt); K.textAlign = 'left'; K.textBaseline = 'middle';
    if (o.sel) { K.fillStyle = C.navy; K.fillRect(x0 - 6, y - size * 0.62, X.measure(s, size, wt, o.mono) + 12, size * 1.24); col = C.white; }
    if (o.shadow) { K.fillStyle = 'rgba(0,0,0,0.75)'; K.fillText(s, x0 + 3, y + 3); }
    K.fillStyle = col; K.fillText(s, x0, y); K.restore(); return full;
  };
  X.wrap = (str, size, width, o = {}) => { const words = String(str).split(/\s+/), lines = []; let cur = ''; for (const w of words) { const tr = cur ? cur + ' ' + w : w; if (X.measure(tr, size, o.weight || 600, o.mono) > width && cur) { lines.push(cur); cur = w; } else cur = tr; } if (cur) lines.push(cur); return lines; };
  X.type = (str, t, t0, cps = 20) => String(str).slice(0, Math.max(0, Math.floor((t - t0) * cps)));
  X.blink = (t, hz = 2) => Math.floor(t * hz * 2) % 2 === 0;

  // ── bevels ──
  function bevel(K, x, y, w, h, raised = true, deep = true) {
    const a = raised ? C.light : C.shadow, b = raised ? C.dark : C.light, a2 = raised ? C.light2 : C.dark, b2 = raised ? C.shadow : C.light2;
    K.fillStyle = a; K.fillRect(x, y, w, U); K.fillRect(x, y, U, h); K.fillStyle = b; K.fillRect(x, y + h - U, w, U); K.fillRect(x + w - U, y, U, h);
    if (deep) { K.fillStyle = a2; K.fillRect(x + U, y + U, w - 2 * U, U); K.fillRect(x + U, y + U, U, h - 2 * U); K.fillStyle = b2; K.fillRect(x + U, y + h - 2 * U, w - 2 * U, U); K.fillRect(x + w - 2 * U, y + U, U, h - 2 * U); }
  }
  X.bevel = bevel;
  X.button = (K, x, y, w, h, label, o = {}) => {
    K.fillStyle = C.face; K.fillRect(x, y, w, h); bevel(K, x, y, w, h, !o.down, true); const d = o.down ? U : 0;
    if (o.focus) { K.save(); K.strokeStyle = '#000'; K.lineWidth = 2; K.setLineDash([3, 3]); K.strokeRect(x + 4 * U, y + 4 * U, w - 8 * U, h - 8 * U); K.restore(); }
    if (o.glyph) { glyph(K, o.glyph, x + w / 2 + d, y + h / 2 + d, h * 0.42); return; }
    X.text(K, label, x + w / 2 + d, y + h / 2 + d, o.size || 32, C.black, { align: 'center', weight: 600 });
  };
  function glyph(K, g, x, y, s) { K.fillStyle = '#000'; if (g === 'x') { K.save(); K.translate(x, y); K.strokeStyle = '#000'; K.lineWidth = U * 1.3; K.beginPath(); K.moveTo(-s / 2, -s / 2); K.lineTo(s / 2, s / 2); K.moveTo(s / 2, -s / 2); K.lineTo(-s / 2, s / 2); K.stroke(); K.restore(); } else if (g === '_') K.fillRect(x - s / 2, y + s / 2 - U, s * 0.8, U * 1.3); else if (g === 'o') { K.strokeStyle = '#000'; K.lineWidth = U; K.strokeRect(x - s / 2, y - s / 2, s, s); K.fillRect(x - s / 2, y - s / 2, s, U); } }

  // ═════════════ windows ═════════════
  X.win = (K, x, y, w, h, o = {}, fn) => {
    const op = o.open == null ? 1 : cl01(o.open), mn = cl01(o.min || 0);
    if (op < 0.999 || mn > 0.001) {
      // the retro zooming outline (no content while it moves)
      const fr = o.from || [x + w / 2, y + h / 2], u = mn > 0 ? 1 - mn : oc(op), to = mn > 0 ? (o.to || [200, 1540]) : null;
      const ax = to ? to[0] : fr[0], ay = to ? to[1] : fr[1];
      K.save(); K.strokeStyle = '#7a7a7a'; K.lineWidth = U;
      for (let k = 0; k < 4; k++) { const v = cl01(u - k * 0.08); if (v <= 0) continue; const rx = lp(ax - 40, x, v), ry = lp(ay - 20, y, v), rw = lp(80, w, v), rh = lp(40, h, v); K.globalAlpha = 1 - k * 0.22; K.strokeRect(rx, ry, rw, rh); }
      K.restore(); return null;
    }
    const sh = o.shake ? Math.round(Math.sin((o.t || 0) * 70) * o.shake) : 0; x += sh;
    K.save();
    K.fillStyle = 'rgba(0,0,0,0.25)'; K.fillRect(x + 10, y + 10, w, h);
    K.fillStyle = C.face; K.fillRect(x, y, w, h); bevel(K, x, y, w, h, true, true);
    const tb = 18 * U, tx = x + 3 * U, ty = y + 3 * U, tw = w - 6 * U, act = o.active !== false;
    const g = K.createLinearGradient(tx, 0, tx + tw, 0); g.addColorStop(0, act ? C.navy : C.shadow); g.addColorStop(1, act ? C.blue : '#b5b5b5'); K.fillStyle = g; K.fillRect(tx, ty, tw, tb);
    let txx = tx + 8; if (o.icon) { X.icon(K, o.icon, tx + 8 + 21, ty + 6, 1.3); txx += 50; }
    if (o.title) { K.save(); K.beginPath(); K.rect(tx, ty, tw - 54 * 3, tb); K.clip(); X.text(K, o.title, txx, ty + tb / 2 + 1, 32, act ? C.white : '#e0e0e0', { weight: 700 }); K.restore(); }
    const bw = 16 * U, bh = 14 * U, by = ty + 2 * U; [['x', tx + tw - bw - 2 * U], ['o', tx + tw - 2 * bw - 4 * U], ['_', tx + tw - 3 * bw - 4 * U]].forEach(([gl, bx]) => X.button(K, bx, by, bw, bh, '', { glyph: gl }));
    let cy = ty + tb + 2 * U;
    if (o.menu) { let mx = tx + 16; o.menu.forEach(m => { const mw = X.text(K, m, mx, cy + 24, 30, C.black, { weight: 500 }); K.fillStyle = C.black; K.fillRect(mx, cy + 40, X.measure(m[0], 30, 500), 2); mx += mw + 40; }); cy += 52; }
    const sbh = o.status ? 54 : 0;
    const cx = tx, cw = tw, ch = y + h - 3 * U - cy - sbh - (o.status ? 2 * U : 0);
    if (o.white !== false) { K.fillStyle = C.white; K.fillRect(cx, cy, cw, ch); bevel(K, cx, cy, cw, ch, false, true); }
    if (fn) { K.save(); K.beginPath(); K.rect(cx + 2 * U, cy + 2 * U, cw - 4 * U, ch - 4 * U); K.clip(); try { fn(K, cx + 2 * U, cy + 2 * U, cw - 4 * U, ch - 4 * U); } catch (e) { console.error('desk window: ' + e.message); } K.restore(); }
    if (o.status) { const sy = cy + ch + 2 * U; bevel(K, cx, sy, cw, sbh, false, false); X.text(K, o.status, cx + 16, sy + sbh / 2, 28, C.black, { weight: 500 }); }
    K.restore();
    return { x: cx, y: cy, w: cw, h: ch };
  };
  X.dialog = (K, x, y, w, o = {}) => {
    const size = o.size || 36, lines = X.wrap(o.text || '', size, w - 220, { weight: 600 }), btns = o.buttons || ['OK'];
    const h = 18 * U + 6 * U + 50 + Math.max(110, lines.length * size * 1.3) + 40 + 66 + 30;
    X.win(K, x, y, w, h, { title: o.title || '', open: o.open, from: o.from, white: false, t: o.t, shake: o.shake }, (K, cx, cy, cw, ch) => {
      X.icon(K, ({ warn: 'warn', error: 'error', info: 'info', question: 'question' })[o.kind || 'info'] || o.kind, cx + 80, cy + 34, 3);
      lines.forEach((l, i) => X.text(K, l, cx + 160, cy + 70 + i * size * 1.3, size, C.black, { weight: 600 }));
      const bw = 200, gap = 30, tot = btns.length * bw + (btns.length - 1) * gap; let bx = cx + cw / 2 - tot / 2; const by = cy + ch - 66 - 20;
      btns.forEach((b, i) => { X.button(K, bx, by, bw, 66, b, { focus: i === (o.focus ?? 0), down: i === o.press, size: 32 }); bx += bw + gap; });
    });
    return h;
  };
  X.progress = (K, x, y, w, p, o = {}) => {
    const h = o.h || 44; K.fillStyle = C.white; K.fillRect(x, y, w, h); bevel(K, x, y, w, h, false, true);
    const bw = 8 * U, gap = 2 * U, n = Math.floor((w - 6 * U) / (bw + gap)), k = Math.floor(n * cl01(p));
    K.fillStyle = o.col || C.navy; for (let i = 0; i < k; i++) K.fillRect(x + 3 * U + i * (bw + gap), y + 3 * U, bw, h - 6 * U);
  };
  X.copy = (K, x, y, w, t, t0, dur, o = {}) => {
    const p = cl01((t - t0) / Math.max(0.1, dur)), h = 420;
    X.win(K, x, y, w, h, { title: o.title || 'Copiando...', white: false, open: o.open, from: o.from }, (K, cx, cy, cw, ch) => {
      X.icon(K, 'folder', cx + 90, cy + 30, 3); X.icon(K, 'folderOpen', cx + cw - 90, cy + 30, 3);
      for (let k = 0; k < 2; k++) { const u = ((t - t0) * 1.1 + k * 0.5) % 1; if (t < t0) break; const px_ = lp(cx + 120, cx + cw - 140, u), py_ = cy + 70 - Math.sin(Math.PI * u) * 70; X.icon(K, 'doc', px_, py_, 2); }
      X.text(K, o.label || 'arquivo.txt', cx + 30, cy + 170, 30, C.black, { weight: 500 });
      X.text(K, (o.from_ ? 'De: ' + o.from_ : '') + (o.to_ ? '   Para: ' + o.to_ : ''), cx + 30, cy + 210, 28, C.black, { weight: 500 });
      X.progress(K, cx + 30, cy + 240, cw - 60, p);
      if (o.left) X.text(K, o.left, cx + 30, cy + 320, 28, C.black, { weight: 500 });
    });
    return h;
  };
  X.notepad = (K, x, y, w, h, text, chars, t, o = {}) => X.win(K, x, y, w, h, { title: o.title || 'Sem título - Bloco de notas', icon: 'text', menu: o.menu || ['Arquivo', 'Editar', 'Ajuda'], open: o.open, from: o.from, active: o.active }, (K, cx, cy, cw, ch) => {
    const size = o.size || 38, shown = String(text).slice(0, Math.max(0, chars ?? 1e9)), lines = []; String(shown).split('\n').forEach(par => { const L = X.wrap(par, size, cw - 40, { mono: true, weight: 500 }); if (!L.length) L.push(''); lines.push(...L); });
    lines.forEach((l, i) => X.text(K, l, cx + 16, cy + 30 + i * size * 1.35, size, C.black, { mono: true, weight: 500 }));
    const last = lines[lines.length - 1] || ''; if (X.blink(t, 1.6)) { K.fillStyle = C.black; K.fillRect(cx + 18 + X.measure(last, size, 500, true), cy + 30 + (lines.length - 1) * size * 1.35 - size * 0.55, 3, size * 1.1); }
  });
  X.folder = (K, x, y, w, h, items, t, o = {}) => X.win(K, x, y, w, h, { title: o.title || 'Documentos', icon: 'folderOpen', menu: ['Arquivo', 'Editar', 'Exibir'], status: o.status ?? (items.length + ' objeto(s)'), open: o.open, from: o.from, active: o.active }, (K, cx, cy, cw, ch) => {
    const cols = Math.max(1, Math.floor(cw / 200)), cwid = cw / cols, n = Math.ceil(items.length * cl01(o.reveal ?? 1));
    for (let i = 0; i < n; i++) { const it = items[i], c = i % cols, r = Math.floor(i / cols); X.icon(K, it.icon, cx + cwid * (c + 0.5), cy + 24 + r * 190, 2.5, { label: it.label, sel: i === o.sel, labelCol: C.black, size: 26 }); }
  });
  X.switcher = (K, items, sel, o = {}) => {
    const op = o.open == null ? 1 : cl01(o.open); if (op <= 0.01) return; const n = items.length, cell = 140, w = n * cell + 80, h = 300, x = 540 - w / 2, y = (o.y ?? 860);
    K.save(); K.globalAlpha *= op; K.fillStyle = C.face; K.fillRect(x, y, w, h); bevel(K, x, y, w, h, true, true);
    items.forEach((it, i) => { const ix = x + 40 + cell * (i + 0.5); if (i === sel) { K.strokeStyle = C.navy; K.lineWidth = 6; K.strokeRect(ix - 62, y + 34, 124, 124); } X.icon(K, it.icon, ix, y + 48, 3); });
    const it = items[sel]; if (it) { K.fillStyle = C.white; K.fillRect(x + 30, y + 190, w - 60, 70); bevel(K, x + 30, y + 190, w - 60, 70, false, true); X.text(K, it.label, 540, y + 226, 36, C.black, { align: 'center', weight: 600 }); }
    K.restore();
  };
  X.chart = (K, x, y, w, h, vals, p, o = {}) => {
    const n = vals.length, mx = o.max ?? Math.max(...vals, 1e-6), cols = o.cols || [C.navy, C.red, C.teal, '#c0a000', '#800080'];
    K.strokeStyle = '#c0c0c0'; K.lineWidth = 2; for (let i = 1; i <= 4; i++) { const yy = y + h - h * i / 4; K.beginPath(); K.moveTo(x, yy); K.lineTo(x + w, yy); K.stroke(); }
    K.fillStyle = C.black; K.fillRect(x, y + h, w, 3); K.fillRect(x, y, 3, h);
    const gap = w / n, bw = gap * 0.55;
    vals.forEach((v, i) => { const u = oc(cl01(p * n - i * 0.7)), bh = h * v / mx * u, bx = x + gap * i + (gap - bw) / 2, by = y + h - bh, col = cols[i % cols.length], d = 18;
      if (bh > 0.5) { K.fillStyle = mixHex(col, '#000000', 0.35); K.beginPath(); K.moveTo(bx + bw, by); K.lineTo(bx + bw + d, by - d); K.lineTo(bx + bw + d, y + h - d); K.lineTo(bx + bw, y + h); K.fill(); K.fillStyle = mixHex(col, '#ffffff', 0.35); K.beginPath(); K.moveTo(bx, by); K.lineTo(bx + d, by - d); K.lineTo(bx + bw + d, by - d); K.lineTo(bx + bw, by); K.fill(); K.fillStyle = col; K.fillRect(bx, by, bw, bh); }
      if (u > 0.3) X.text(K, o.fmt ? o.fmt(v * u) : X.fmt(v * u), bx + bw / 2, by - d - 26, o.size || 34, C.black, { align: 'center' });
      if (o.labels) X.text(K, o.labels[i], bx + bw / 2, y + h + 34, o.size || 30, C.black, { align: 'center', weight: 600 }); });
  };
  X.pie = (K, x, y, r, parts, p, o = {}) => {
    const tot = parts.reduce((a, q) => a + q.v, 0), d = o.depth ?? 36, ry = r * 0.62; let a0 = -Math.PI / 2;
    const segs = parts.map(q => { const a = a0, b = a0 + TWO * q.v / tot * cl01(p); a0 = b; return [a, b, q]; });
    // depth
    for (const [a, b, q] of segs) { if (b <= a) continue; K.fillStyle = mixHex(q.col, '#000000', 0.4); for (let k = d; k > 0; k -= 3) { K.beginPath(); K.moveTo(x, y + k); K.ellipse(x, y + k, r, ry, 0, a, b); K.closePath(); K.fill(); } }
    for (const [a, b, q] of segs) { if (b <= a) continue; const off = q.pop ? 26 : 0, mid = (a + b) / 2, ox = Math.cos(mid) * off, oy = Math.sin(mid) * off * 0.62; K.fillStyle = q.col; K.beginPath(); K.moveTo(x + ox, y + oy); K.ellipse(x + ox, y + oy, r, ry, 0, a, b); K.closePath(); K.fill(); K.strokeStyle = '#000'; K.lineWidth = 3; K.stroke(); if (q.label && p > 0.9) X.text(K, q.label, x + ox + Math.cos(mid) * r * 0.55, y + oy + Math.sin(mid) * ry * 0.55, o.size || 44, q.labelCol || C.white, { align: 'center', weight: 800, shadow: true }); }
  };
  X.cascade = (K, n, x, y, t, t0, o = {}) => { for (let i = 0; i < n; i++) { const ti = t0 + i * (o.gap ?? 0.09); if (t < ti) break; X.dialog(K, x + i * 36, y + i * 36, o.w || 640, { kind: o.kind || 'error', title: o.title || 'Erro', text: o.text || 'Erro.', buttons: ['OK'], open: cl01((t - ti) / 0.08) }); } };
  X.crash = (K, t, o = {}) => {
    K.save(); K.fillStyle = '#0000a8'; K.fillRect(SX, SY, SWd, SHt);
    const title = ' ' + (o.title || 'SISTEMA') + ' '; K.font = monoFont(44, 600); const tw = K.measureText(title).width; K.fillStyle = '#c0c0c0'; K.fillRect(540 - tw / 2, 560, tw, 64); K.fillStyle = '#0000a8'; K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillText(title, 540, 594);
    K.fillStyle = '#ffffff'; K.textAlign = 'left'; (o.lines || ['Ocorreu um erro inesperado.', '', 'Pressione qualquer tecla', 'para continuar _']).forEach((l, i) => K.fillText(l, 110, 720 + i * 66));
    K.restore();
  };

  // ═════════════ stage ═════════════
  const WALL = { teal: ['#0a8a8a', '#007474'], navy: ['#1a2a6a', '#101a48'], plum: ['#5a2a6a', '#401a50'], olive: ['#6a7a3a', '#505e28'], clouds: ['#5a9ad8', '#3a7ac0'] };
  const DESK_ICONS = [{ icon: 'computer', label: 'Meu PC' }, { icon: 'folder', label: 'Documentos' }, { icon: 'globe', label: 'Internet' }, { icon: 'trash', label: 'Lixeira' }];
  let DIMP = null;
  X.trans = (t, cuts = [], kind = 'dim', o = {}) => { const pre = o.pre ?? 0.2, post = o.post ?? 0.2; let k = 0; for (const c of cuts) { if (t >= c - pre && t < c) k = Math.max(k, (t - (c - pre)) / pre); else if (t >= c && t < c + post) k = Math.max(k, 1 - (t - c) / post); } return kind === 'black' ? { black: k } : { dim: k }; };
  X.stage = (K, t, o = {}, fn) => {
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over';
    // monitor body
    const bz = K.createLinearGradient(0, 0, 0, SCH); bz.addColorStop(0, '#e2dac6'); bz.addColorStop(0.8, '#d4cbb4'); bz.addColorStop(1, '#bdb39a'); K.fillStyle = bz; K.fillRect(0, 0, SCW, SCH);
    K.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 14; i++) K.fillRect(120 + i * 40, 1760, 18, 90);
    K.fillStyle = '#b8ae96'; K.beginPath(); K.roundRect(860, 1740, 120, 70, 12); K.fill(); K.fillStyle = '#d8d0bc'; K.beginPath(); K.roundRect(866, 1744, 108, 58, 10); K.fill();
    K.fillStyle = '#30e050'; K.beginPath(); K.arc(820, 1775, 9, 0, TWO); K.fill(); K.fillStyle = 'rgba(48,224,80,0.3)'; K.beginPath(); K.arc(820, 1775, 20, 0, TWO); K.fill();
    K.fillStyle = '#5a5444'; K.beginPath(); K.roundRect(SX - 10, SY - 10, SWd + 20, SHt + 20, 30); K.fill();
    // the glass
    K.save(); K.beginPath(); K.roundRect(SX, SY, SWd, SHt, 22); K.clip();
    const wl = WALL[o.wall || 'teal'] || WALL.teal; const wg = K.createLinearGradient(0, SY, 0, SY + SHt); wg.addColorStop(0, wl[0]); wg.addColorStop(1, wl[1]); K.fillStyle = wg; K.fillRect(SX, SY, SWd, SHt);
    if (o.wall === 'clouds') { K.fillStyle = 'rgba(255,255,255,0.75)'; const r = prng(5); for (let i = 0; i < 9; i++) { const cx = r() * SCW, cy = r() * 1400; for (let k = 0; k < 4; k++) { K.beginPath(); K.ellipse(cx + k * 60, cy + (k % 2) * 16, 70, 40, 0, 0, TWO); K.fill(); } } }
    const sh = o.shake ? Math.round(Math.sin(t * 61) * o.shake) : 0; K.translate(sh, 0);
    // desktop icons
    if (o.icons !== false) { const list = Array.isArray(o.icons) ? o.icons : DESK_ICONS; list.forEach((it, i) => X.icon(K, it.icon, 130, 520 + i * 200, 3, { label: it.label, sel: o.iconSel === i, size: 30 })); }
    // taskbar
    const tby = SY + SHt - 76; K.fillStyle = C.face; K.fillRect(SX, tby, SWd, 76); K.fillStyle = C.light; K.fillRect(SX, tby + 3, SWd, 3);
    X.button(K, SX + 10, tby + 12, 170, 56, '', {}); X.icon(K, 'app', SX + 46, tby + 23, 1.1); X.text(K, 'Menu', SX + 76, tby + 41, 32, C.black, { weight: 800 });
    const nT = (o.tasks || []).length, tbw = nT ? Math.min(230, Math.floor((SWd - 196 - 210) / nT)) : 230;
    (o.tasks || []).forEach((tk, i) => { const bx = SX + 196 + i * tbw; X.button(K, bx, tby + 12, tbw - 10, 56, '', { down: tk.active }); if (tk.icon) X.icon(K, tk.icon, bx + 32, tby + 23, 1.1); K.save(); K.beginPath(); K.rect(bx, tby, tbw - 20, 76); K.clip(); X.text(K, tk.label, bx + 58 + (tk.active ? U : 0), tby + 41 + (tk.active ? U : 0), 28, C.black, { weight: tk.active ? 800 : 600 }); K.restore(); });
    const clk = typeof o.clock === 'function' ? o.clock(t) : (() => { const [h0, m0] = String(o.clock || '09:41').split(':').map(Number); const m = m0 + Math.floor(t / 60); return `${String(h0 + Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; })();
    K.fillStyle = C.face; K.fillRect(SX + SWd - 190, tby + 12, 176, 56); bevel(K, SX + SWd - 190, tby + 12, 176, 56, false, false); X.icon(K, 'info', SX + SWd - 160, tby + 26, 0.9); X.text(K, clk, SX + SWd - 30, tby + 41, 32, C.black, { align: 'right', weight: 600 });
    // the scene
    if (fn) { try { fn(K, t); } catch (e) { console.error('desk scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
    K.setTransform(1, 0, 0, 1, 0, 0);
    if (o.cursor) { const c = o.cursor; X.cursor(K, c.x, c.y, c.down && c.kind !== 'wait' ? (c.kind || 'arrow') : (c.kind || 'arrow'), t); if (c.down) { K.save(); K.strokeStyle = 'rgba(255,255,255,0.7)'; K.lineWidth = 4; K.beginPath(); K.arc(c.x + 4, c.y + 4, 26, 0, TWO); K.stroke(); K.restore(); } }
    if (o.captions !== false) { try { X.captions(K, t); } catch (e) { console.error('desk captions: ' + e.message); } }
    if (o.top) { try { o.top(K, t); } catch (e) { console.error('desk top: ' + e.message); } }
    const dm = cl01(o.dim || 0); if (dm > 0.01) { if (!DIMP) { const c = mk(6, 6), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 3, 3); g.fillRect(3, 3, 3, 3); DIMP = K.createPattern(c, 'repeat'); } K.globalAlpha = Math.min(1, dm * 1.3); K.fillStyle = DIMP; K.fillRect(0, 0, SCW, SCH); K.globalAlpha = 1; if (dm > 0.75) { K.fillStyle = `rgba(0,0,0,${(dm - 0.75) * 3})`; K.fillRect(0, 0, SCW, SCH); } }
    const bk = cl01(o.black || 0); if (bk > 0.01) { K.fillStyle = `rgba(0,0,0,${bk})`; K.fillRect(0, 0, SCW, SCH); }
    // glass: faint scanlines and curvature shading
    if (o.crt !== false) { K.fillStyle = 'rgba(0,0,0,0.05)'; for (let y = SY; y < SY + SHt; y += 4) K.fillRect(SX, y, SWd, 1); const vg = K.createRadialGradient(540, 800, 600, 540, 800, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.28)'); K.fillStyle = vg; K.fillRect(SX, SY, SWd, SHt); const gl = K.createLinearGradient(SX, SY, SX + 500, SY + 700); gl.addColorStop(0, 'rgba(255,255,255,0.07)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); K.fillStyle = gl; K.fillRect(SX, SY, SWd, SHt); }
    K.restore();
    K.restore();
  };

  // ═════════════ captions: a tooltip whose key word is selected ═════════════
  const CAP = X.capStyle = Object.assign({ size: 74, y: 196, maxW: 900, lead: 0.1, maxWords: 4, line: 92 }, X.capStyle || {});
  let PH = null;
  function layoutCap(p) { let fs = CAP.size; const sp = X.measure(' ', fs, 800); const wd = p.words.map(w => X.measure(w, fs, 800) + 12); const b = balance(wd, sp, CAP.maxW); if (b.w > CAP.maxW) fs = Math.floor(fs * CAP.maxW / b.w); p.fs = fs; p.lines = b.lines.map(L => L.map(k => p.ix[k])); p.lw = b.lines.map(L => L.reduce((a, k) => a + wd[k], 0) + sp * (L.length - 1)).map(v => v * fs / CAP.size); }
  X.phrases = () => (PH || (PH = buildPhrases(CAP.maxWords, CAP.lead, layoutCap)));
  X.capHide = X.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  X.capBottom = t => { const p = X.phrases().find(q => t >= q.show && t < q.end); if (!p) return 160; return CAP.y + p.lines.length * CAP.line + 50; };
  X.captions = (K, t) => {
    if (X.capHide(t)) return; const ph = X.phrases(), ws = WORDS; const p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs, sp = X.measure(' ', fs, 800), lh = CAP.line * fs / CAP.size, bw = Math.max(...p.lw) + 70, bh = p.lines.length * lh + 44, bx = 540 - bw / 2, by = CAP.y;
    const op = p.n === 0 || ph[p.n - 1].seg !== p.seg ? cl01((t - p.show) / 0.08) : 1; if (op < 0.5) return;
    K.save(); K.fillStyle = 'rgba(0,0,0,0.35)'; K.fillRect(bx + 10, by + 10, bw, bh); K.fillStyle = C.tip; K.fillRect(bx, by, bw, bh); K.strokeStyle = '#000'; K.lineWidth = 3; K.strokeRect(bx + 1.5, by + 1.5, bw - 3, bh - 3); K.restore();
    p.lines.forEach((Ln, li) => {
      const wds = Ln.map(i => X.measure(cleanCap(ws[i].w), fs, 800) + 12), tw = wds.reduce((a, b) => a + b, 0) + sp * (wds.length - 1); let x = 540 - tw / 2; const y = by + 22 + lh * (li + 0.5);
      Ln.forEach((i, k) => { const ta = Math.max(p.show, ws[i].s - CAP.lead); if (t >= ta) X.text(K, cleanCap(ws[i].w), x + 6, y, fs, C.black, { weight: 800, sel: p.em.includes(i) }); x += wds[k] + sp; });
    });
  };
})();
