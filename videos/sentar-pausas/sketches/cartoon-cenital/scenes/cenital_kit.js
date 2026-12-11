// ═══════════════════════ cenital_kit.js · format "cartoon-cenital" · TOP-DOWN FLAT CARTOON kit (window.CN) ═══════════════════════
// A flat cartoon world seen from straight above: a home cut open like a floor plan (bedroom, bathroom, kitchen), people lying in
// bed or in the bath, walking from above, heat spots where something presses, and a MAGNIFIER LENS that opens a cross-section of the
// skin (or the inside of anything) right over the spot. One big white word in the middle of the frame as it is spoken.
// Everything is a pure function of t. Nothing here knows the reel's topic.
//
// ── HOW A SCENE USES IT ── draw the whole frame from back(), in WORLD coordinates through the stage camera:
//    SC.x = { noHeadline: () => true, back: (T, K, t) => CN.stage(K, t, { cam: CN.cam(t, keys) }, (K, t) => { ...world... }) };
//    reel.json: "presenter": false, "captions": false, "chrome": false. The stage draws the captions itself.
//    World = a big top-down plane in px (1080 × 1920 at zoom 1). cam: { x, y (world point at the centre of the frame), z (zoom), r (rad) }.
//    stage o: { cam, bg: '#hex' (outside the world), shake: [[t0, amp], ...], captions: true, grain: 1, vignette: 1,
//               iris: [tCut, ...] (circle closes on the old shot and opens on the new one around each time), irisAt: [x, y] (screen) }
//    CN.cam(t, keys)  keys [[t, x, y, z, r?], ...] → smooth camera (inOutCubic between keys, slow drift after the last one).
//    CN.drift(t, amp) small handheld drift {x, y} to add to a camera.
//
// ── FLOORS AND WALLS (rects in world px) ──
//    CN.floor(K, kind, x, y, w, h, o)  kind: 'wood' | 'tiles' | 'checker' | 'azulejo' | 'carpet' | 'grass' | 'concrete'
//                                      o: { col, col2, size (tile/plank px), seed }
//    CN.wall(K, x0, y0, x1, y1, o)     a cut-away wall seen from above (thick dark band with a lit top). o: { th: 46, col }
//    CN.room(K, x, y, w, h, o)         floor + four walls in one call. o: { floor: 'wood', col, col2, wall, th, door: 'b'|'t'|'l'|'r'|null, doorAt: 0.5 }
//    CN.rug(K, x, y, w, h, o)          o: { col, col2, round: false }
//    CN.lightPatch(K, x, y, w, h, o)   warm window light lying on the floor (o: { a: 0.22, skew: 120, col }).
//
// ── FURNITURE (top view; x, y = top-left unless said; s = scale) ──
//    CN.bed(K, x, y, w, h, o)          headboard, mattress, pillow, turned-down sheet, quilted blanket. o: { blanket, frame, rails: false,
//                                      who: <sleeper state> (lies in it, face up), cover: 0..1 how far the blanket reaches (default 1),
//                                      body: true (the shape of the body under the blanket), t }  returns anchors { head, chest, hips, knees, heels: [[x,y],[x,y]], elbows }
//    CN.tub(K, x, y, w, h, o)          bathtub, water that ripples. o: { t, who, water: 0..1, col (water), bubbles: true }  returns anchors like bed
//    CN.nightstand(K, x, y, s, o)      o: { t, clock: true, lamp: true, ring: t0 (the clock rings and shakes from t0), lampOn: 1 }
//    CN.clock(K, x, y, r, t, o)        alarm clock face, hands follow o.time (hours, default 7 + t/60) · o.ring t0 → shakes
//    CN.lamp(K, x, y, r, o)            round shade from above + light pool. o: { on: 0..1, col }
//    CN.sink(K, x, y, s, o) · CN.toilet(K, x, y, s, o) · CN.table(K, x, y, w, h, o) · CN.chair(K, x, y, s, rot, o)
//    CN.plant(K, x, y, r, t, o)        pot + leaves radiating, swaying. o: { col, pot, flowers: false }
//    CN.phone(K, x, y, s, o)           a phone lying on a surface. o: { t, on: 0..1, buzz: t0 (vibrates), rot }
//    CN.mug(K, x, y, r, t, o)          cup from above with a steam swirl. o: { col, steam: true }
//    CN.book(K, x, y, s, rot, o) · CN.door(K, x, y, w, open 0..1, o) · CN.towel(K, x, y, w, h, o) · CN.slippers(K, x, y, s, rot)
//
// ── PEOPLE ──
//    CN.sleeper(K, x, y, s, st)        head + shoulders of someone lying face up (head centre at x, y; ~150 px wide at s = 1).
//                                      st: { t, mood: 'sleep'|'calm'|'awake'|'worried'|'pain'|'smile'|'shock', hair: 'short'|'curly'|'bun'|'long'|'bald'|'spiky',
//                                      hairCol, skin, top (shirt colour), sweat: 0..1, blush, turn: -1..1 (head turns to a side), breathe: true }
//    CN.walker(K, x, y, s, st)         someone seen from above, walking. st: { t, dir (deg, 0 = facing up the screen), walk: phase (rad) or
//                                      null (standing), hair, hairCol, skin, top, bottom, arms: 'swing'|'up'|'front'|'cross', carry: fn(K) }
//    CN.arm(K, x0, y0, x1, y1, o)      a sleeved arm with a glove reaching in from off-frame to x1, y1. o: { sleeve, glove, w: 46, press: 0..1 }
//    CN.SKINS, CN.HAIRS: palettes.  CN.person(K, x, y, s, st) = CN.walker.
//
// ── SIGNALS ──
//    CN.spot(K, x, y, r, k, t)         heat / pressure spot: rings red → orange → yellow-green, pulsing. k 0..1 grows it in (pass CN.pop).
//    CN.pushArrow(K, x, y, s, t, o)    big red arrow pushing down (bobbing). o: { col, rot (deg) }
//    CN.zzz(K, x, y, t, o) · CN.drops(K, x, y, t, o) (sweat drops) · CN.ripple(K, x, y, dt, o) · CN.burst(K, x, y, dt, o)
//    CN.chip(K, x, y, big, small, o)   dark HUD pill with a big yellow number and a small label (screen or world). o: { k: 0..1 pop, col }
//    CN.tag(K, str, x, y, o)           small white label pill with an outline (o: { k, col, size: 40 })
//    CN.word(K, str, x, y, size, k)    big white outlined word (the caption look) placed anywhere.
//
// ── MAGNIFIER ──
//    CN.lens(K, x, y, r, t, o, fn)     a magnifying lens popping open over the frame, showing fn(K, r, t) clipped in a circle (local
//                                      coords centred at 0, 0). o: { t0 (opens), t1 (closes), target: [x, y] (draws a pointer to it), rim, sway: 1 }
//    CN.skin(K, r, t, o)               cross-section of skin from the outside in: surface specks, epidermis, fat cells, a band of
//                                      tissue with blood cells flowing, and what is under it (o.under: mattress blue). o: { press 0..1 (the
//                                      layers dip and the flow stops and darkens), crack: 0..1 (a lightning-shaped tear), flow: 1, under }
//    CN.layers(K, r, t, list, o)       your own stack: list [{ h (px), col, kind: 'flat'|'dots'|'cells'|'fibers'|'flow'|'grains', col2, wave (px, its top edge), freq, phase (rad: animate it to make the edge travel) }],
//                                      o.press dips them (o.dip px), o.flow speed of 'flow' layers, o.crack.
//    CN.vessel(K, r, t, o)             a tube in section with particles flowing (blood, water, air). o: { col, wall, flow, clog: 0..1, dir }
//
// ── SIDE VIEW (for the "how it presses" shot) ──
//    CN.sideBed(K, x, y, w, o)         a bed seen from the side: frame, mattress, sheet, someone lying on it (profile). o: { t, skin, top,
//                                      sink: 0..1 (how far the body sinks), xray: 0..1 (bones show), hair, hairCol }  returns { hip, heel, shoulder, head } points.
//
// ── TIME ── CN.pop(t, t0, f, z) spring 0→1 · CN.ease(p) · CN.P(t, t0, dur) · CN.win(t, t0, t1, fi, fo) · CN.ring(t, t0) wobble ·
//    CN.lerp, CN.clamp, CN.hash(n), CN.noise(x), CN.rng(seed)
//
// ── CAPTIONS ── automatic (stage o.captions !== false): ONE big white word at a time, centred at screen y 1300 (CN.capStyle.y),
//    popping in as it is spoken, dark outline + soft shadow; key words a bit bigger. Overrides: CN.capStyle = { y, size, em, col, line },
//    CN.capEm = { wordIdx: true } (bigger), CN.capSwap = { wordIdx: 'text' } ('' hides it), CN.capHide = t => bool, CN.capY = t => y.
//
// ── PALETTE ── CN.C = { ink, wood, woodD, teal, tealD, navy, cream, red, coral, mustard, mint, sky, white, glove, sleeve }
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const CN = window.CN = {};
  const SW = 1080, SH = 1920, TWO = Math.PI * 2, DEG = Math.PI / 180;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const spr = (dt, f = 2.4, z = 0.42) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const ease = p => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex2 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, k) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(lp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
  const lt = (c, k) => mix(c, '#ffffff', k), dk = (c, k) => mix(c, '#1a1322', k);
  const rgba = (h, a) => { const [r, g, b] = hex2(h); return `rgba(${r},${g},${b},${a})`; };
  Object.assign(CN, { clamp, lerp: lp, hash: hs, noise: nz, rng: prng, mix, rgba, ease, lt, dk });
  CN.pop = (t, t0, f = 2.6, z = 0.42) => t < t0 ? 0 : spr(t - t0, f, z);
  CN.P = (t, t0, dur) => clamp((t - t0) / Math.max(1e-6, dur));
  CN.win = (t, t0, t1, fi = 0.2, fo = 0.2) => Math.min(clamp((t - t0) / fi), t1 == null ? 1 : clamp((t1 - t) / fo));
  CN.ring = (t, t0, f = 4, k = 6) => t < t0 ? 0 : Math.exp(-k * (t - t0)) * Math.sin(TWO * f * (t - t0));

  const C = CN.C = { ink: '#2a2131', wood: '#9a5f3c', woodD: '#6e3f27', teal: '#2f8f86', tealD: '#21665f', navy: '#26324f', cream: '#f2e7cf',
    red: '#d83a35', coral: '#ef7d63', mustard: '#e3b23c', mint: '#a8d5c2', sky: '#7fb6d9', white: '#fbf7ef', glove: '#4f8fe0', sleeve: '#eef1f3',
    plum: '#7a4a78', blue: '#3c63b8', green: '#4f9a4a', pink: '#f0a3a8' };
  const INK = C.ink;
  CN.SKINS = { light: '#f3c9a6', fair: '#f6d7bd', tan: '#d9a274', brown: '#b4774c', deep: '#7e4e31', olive: '#cfa679' };
  CN.HAIRS = { black: '#2a2023', brown: '#5a3824', chestnut: '#7a4526', blonde: '#e1b866', grey: '#c9c4c4', white: '#ece8e4', red: '#b2502d' };
  const skinCol = s => CN.SKINS[s] || s || CN.SKINS.tan;
  const hairCol = s => CN.HAIRS[s] || s || CN.HAIRS.brown;

  // ── fonts ──
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__cn) {
      const wrapped = function (k, src) {
        if (k === '__cnfonts') return Promise.all(['900 100px Nunito', '800 100px Nunito', '700 100px Nunito', '800 100px Figtree', '700 40px "JetBrains Mono"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__cn = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__cnfonts')) ASSETS.push(['__cnfonts', '']);
  } catch (e) { console.warn('cenital_kit fonts: ' + e.message); }
  const FONT = '"Nunito", "Fallback", sans-serif';

  // ═════════════ drawing helpers ═════════════
  function rr(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TWO); }
  // fill the current path with a soft top-left light, then outline it
  function shade(c, col, x0, y0, x1, y1, o = {}) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, lt(col, o.hi ?? 0.12)); g.addColorStop(0.55, col); g.addColorStop(1, dk(col, o.lo ?? 0.16));
    c.fillStyle = g; c.fill();
    if (o.line !== false) { c.lineWidth = o.lw ?? 5; c.strokeStyle = o.ink || INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  }
  const stroke = (c, lw = 5, col = INK) => { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  const fill = (c, col) => { c.fillStyle = col; c.fill(); };
  // drop shadow under furniture (top light: shadow slightly down-right)
  function shadowRR(c, x, y, w, h, r, a = 0.22, d = 14) { c.save(); c.fillStyle = `rgba(30,15,25,${a})`; rr(c, x + d * 0.6, y + d, w, h, r); c.filter = 'blur(6px)'; c.fill(); c.restore(); }
  function shadowEll(c, x, y, rx, ry, a = 0.22, d = 10) { c.save(); c.fillStyle = `rgba(30,15,25,${a})`; c.filter = 'blur(5px)'; ell(c, x + d * 0.6, y + d, rx, ry); c.fill(); c.restore(); }
  CN.rr = rr; CN.ell = ell; CN.shade = shade; CN.stroke = stroke; CN.shadowRR = shadowRR; CN.shadowEll = shadowEll;

  // ═════════════ textures (built once, deterministic) ═════════════
  let GRAIN = null;
  function grain() {
    if (GRAIN) return GRAIN;
    GRAIN = mk(540, 960); const g = GRAIN.getContext('2d'), im = g.createImageData(540, 960), R = prng(77);
    for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (R() - 0.5) * 70; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); return GRAIN;
  }

  // ═════════════ camera ═════════════
  CN.cam = (t, keys) => {
    if (!keys || !keys.length) return { x: 540, y: 960, z: 1, r: 0 };
    const k = keys.map(q => ({ t: q[0], x: q[1], y: q[2], z: q[3] ?? 1, r: q[4] ?? 0 }));
    if (t <= k[0].t) return { x: k[0].x, y: k[0].y, z: k[0].z, r: k[0].r };
    for (let i = 0; i < k.length - 1; i++) {
      const a = k[i], b = k[i + 1];
      if (t <= b.t) { const u = ease((t - a.t) / Math.max(1e-6, b.t - a.t)); return { x: lp(a.x, b.x, u), y: lp(a.y, b.y, u), z: a.z * Math.pow(b.z / a.z, u), r: lp(a.r, b.r, u) }; }
    }
    const L = k[k.length - 1], dt = t - L.t;
    return { x: L.x, y: L.y, z: L.z * (1 + 0.012 * dt), r: L.r };    // slow push after the last key: never frozen
  };
  CN.drift = (t, a = 8) => ({ x: nz(t * 0.35 + 3.1) * a, y: nz(t * 0.29 + 7.7) * a });

  // ═════════════ stage ═════════════
  CN.stage = (K, t, o = {}, fn) => {
    const cam = Object.assign({ x: 540, y: 960, z: 1, r: 0 }, o.cam || {});
    let sx = 0, sy = 0;
    for (const [t0, amp] of (o.shake || [])) { if (t >= t0 && t < t0 + 0.6) { const d = t - t0, e = Math.exp(-7 * d) * (amp ?? 1); sx += nz(t * 40 + t0) * 22 * e; sy += nz(t * 37 + t0 * 3) * 22 * e; } }
    K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over'; K.filter = 'none';
    K.fillStyle = o.bg || '#2b2030'; K.fillRect(0, 0, SW, SH);
    K.save();
    K.translate(SW / 2 + sx, SH / 2 + sy); K.rotate(cam.r || 0); K.scale(cam.z, cam.z); K.translate(-cam.x, -cam.y);
    if (fn) { try { fn(K, t, cam); } catch (e) { console.error('cenital scene error @' + t.toFixed(2) + ': ' + e.message + '\n' + e.stack); } }
    K.restore();
    K.setTransform(1, 0, 0, 1, 0, 0); K.globalAlpha = 1; K.filter = 'none'; K.globalCompositeOperation = 'source-over';
    if (o.post) { try { o.post(K, t); } catch (e) { console.error('cenital post: ' + e.message); } }
    // print-like grain + soft vignette
    const gr = o.grain ?? 1;
    if (gr > 0) { K.globalCompositeOperation = 'overlay'; K.globalAlpha = 0.16 * gr; K.drawImage(grain(), 0, 0, SW, SH); K.globalAlpha = 1; K.globalCompositeOperation = 'source-over'; }
    const vg = o.vignette ?? 1;
    if (vg > 0) { const g = K.createRadialGradient(540, 900, 520, 540, 960, 1250); g.addColorStop(0, 'rgba(20,10,20,0)'); g.addColorStop(1, `rgba(20,10,20,${0.38 * vg})`); K.fillStyle = g; K.fillRect(0, 0, SW, SH); }
    // iris transitions
    for (const tc of (o.iris || [])) irisAt(K, t, tc, o.irisAt);
    if (o.captions !== false) { try { CN.captions(K, t); } catch (e) { console.error('cenital captions: ' + e.message); } }
    K.restore();
  };
  function irisAt(K, t, tc, at) {
    const d = t - tc; if (d < -0.28 || d > 0.32) return;
    const [ix, iy] = at || [540, 900], R = 1250;
    const k = d < 0 ? ease(-d / 0.28) : ease(d / 0.32);          // 1 = open, 0 = closed
    const r = R * k;
    K.save(); K.fillStyle = '#1b1320'; K.beginPath(); K.rect(0, 0, SW, SH); K.arc(ix, iy, Math.max(0, r), 0, TWO, true); K.fill('evenodd');
    if (r > 2) { K.beginPath(); K.arc(ix, iy, r, 0, TWO); K.lineWidth = 16; K.strokeStyle = C.red; K.stroke(); K.lineWidth = 5; K.strokeStyle = '#fff3e6'; K.beginPath(); K.arc(ix, iy, r - 12, 0, TWO); K.stroke(); }
    K.restore();
  }
  CN.iris = irisAt;

  // ═════════════ floors and walls ═════════════
  CN.floor = (K, kind, x, y, w, h, o = {}) => {
    K.save(); K.beginPath(); K.rect(x, y, w, h); K.clip();
    const R = prng(o.seed ?? 11);
    if (kind === 'wood') {
      const col = o.col || '#a8693f', ph = o.size || 86;
      K.fillStyle = col; K.fillRect(x, y, w, h);
      for (let j = 0, yy = y; yy < y + h; j++, yy += ph) {
        let xx = x - (j % 3) * 170 - 60;
        while (xx < x + w) {
          const pw = 300 + R() * 260, v = (R() - 0.5) * 0.14;
          K.fillStyle = v > 0 ? lt(col, v) : dk(col, -v); K.fillRect(xx, yy, pw, ph);
          K.strokeStyle = rgba(dk(col, 0.25), 0.35); K.lineWidth = 2;
          for (let g = 0; g < 3; g++) { const gy = yy + ph * (0.25 + g * 0.25) + (R() - 0.5) * 8; K.beginPath(); K.moveTo(xx + 20, gy); K.bezierCurveTo(xx + pw * 0.3, gy + (R() - 0.5) * 10, xx + pw * 0.7, gy + (R() - 0.5) * 10, xx + pw - 20, gy); K.stroke(); }
          K.fillStyle = rgba(dk(col, 0.45), 0.9); K.fillRect(xx, yy, 3, ph);
          xx += pw;
        }
        K.fillStyle = rgba(dk(col, 0.45), 0.9); K.fillRect(x, yy, w, 3);
      }
    } else if (kind === 'tiles' || kind === 'checker') {
      const s = o.size || 120, c1 = o.col || '#d9e4e0', c2 = o.col2 || (kind === 'checker' ? '#33505e' : lt(c1, 0.25));
      for (let yy = y, j = 0; yy < y + h; yy += s, j++) for (let xx = x, i = 0; xx < x + w; xx += s, i++) {
        const base = kind === 'checker' ? ((i + j) % 2 ? c2 : c1) : c1, v = (hs(i * 7.1 + j * 3.3 + (o.seed || 0)) - 0.5) * 0.08;
        const g = K.createLinearGradient(xx, yy, xx + s, yy + s); g.addColorStop(0, lt(base, 0.08 + v)); g.addColorStop(1, dk(base, 0.06 - v));
        K.fillStyle = g; K.fillRect(xx, yy, s, s);
      }
      K.strokeStyle = o.grout || rgba(dk(c1, 0.4), 0.55); K.lineWidth = 4;
      for (let xx = x; xx <= x + w; xx += s) { K.beginPath(); K.moveTo(xx, y); K.lineTo(xx, y + h); K.stroke(); }
      for (let yy = y; yy <= y + h; yy += s) { K.beginPath(); K.moveTo(x, yy); K.lineTo(x + w, yy); K.stroke(); }
    } else if (kind === 'azulejo') {
      const s = o.size || 110, c1 = o.col || '#f4efe4', c2 = o.col2 || '#2f5fa8';
      K.fillStyle = c1; K.fillRect(x, y, w, h);
      for (let yy = y; yy < y + h; yy += s) for (let xx = x; xx < x + w; xx += s) {
        const cx = xx + s / 2, cy = yy + s / 2;
        K.fillStyle = c2; K.beginPath(); K.moveTo(cx, yy + s * 0.14); K.lineTo(xx + s * 0.86, cy); K.lineTo(cx, yy + s * 0.86); K.lineTo(xx + s * 0.14, cy); K.closePath(); K.fill();
        K.fillStyle = c1; ell(K, cx, cy, s * 0.15, s * 0.15); K.fill();
        K.fillStyle = o.col3 || '#e0a93b'; ell(K, cx, cy, s * 0.07, s * 0.07); K.fill();
        for (const [qx, qy] of [[xx, yy], [xx + s, yy], [xx, yy + s], [xx + s, yy + s]]) { K.fillStyle = c2; K.beginPath(); K.arc(qx, qy, s * 0.13, 0, TWO); K.fill(); }
      }
      K.strokeStyle = rgba('#7a7266', 0.5); K.lineWidth = 3;
      for (let xx = x; xx <= x + w; xx += s) { K.beginPath(); K.moveTo(xx, y); K.lineTo(xx, y + h); K.stroke(); }
      for (let yy = y; yy <= y + h; yy += s) { K.beginPath(); K.moveTo(x, yy); K.lineTo(x + w, yy); K.stroke(); }
    } else if (kind === 'carpet') {
      const col = o.col || '#5b6aa0'; K.fillStyle = col; K.fillRect(x, y, w, h);
      for (let i = 0; i < w * h / 900; i++) { K.fillStyle = rgba(R() > 0.5 ? '#ffffff' : '#000000', 0.05); K.fillRect(x + R() * w, y + R() * h, 3, 3); }
    } else if (kind === 'grass') {
      const col = o.col || '#6fa85a'; K.fillStyle = col; K.fillRect(x, y, w, h);
      K.strokeStyle = rgba(dk(col, 0.3), 0.5); K.lineWidth = 3;
      for (let i = 0; i < w * h / 2200; i++) { const gx = x + R() * w, gy = y + R() * h; K.beginPath(); K.moveTo(gx, gy); K.lineTo(gx + 4, gy - 12); K.moveTo(gx + 6, gy); K.lineTo(gx + 12, gy - 9); K.stroke(); }
    } else {
      const col = o.col || '#b9b3a8'; K.fillStyle = col; K.fillRect(x, y, w, h);
      for (let i = 0; i < w * h / 1400; i++) { K.fillStyle = rgba(R() > 0.5 ? '#ffffff' : '#000000', 0.06); ell(K, x + R() * w, y + R() * h, 2 + R() * 4, 2 + R() * 3); K.fill(); }
    }
    K.restore();
  };
  CN.wall = (K, x0, y0, x1, y1, o = {}) => {
    const th = o.th ?? 46, col = o.col || '#5a3a46';
    const x = Math.min(x0, x1) - (x0 === x1 ? th / 2 : 0), y = Math.min(y0, y1) - (y0 === y1 ? th / 2 : 0);
    const w = x0 === x1 ? th : Math.abs(x1 - x0), h = y0 === y1 ? th : Math.abs(y1 - y0);
    shadowRR(K, x, y, w, h, 4, 0.3, 12);
    rr(K, x, y, w, h, 4); shade(K, col, x, y, x + w, y + h, { lw: 4 });
    K.fillStyle = rgba('#ffffff', 0.08); K.fillRect(x + 6, y + 6, Math.max(0, w - 12), Math.max(0, h * 0.35 - 4));
  };
  CN.room = (K, x, y, w, h, o = {}) => {
    CN.floor(K, o.floor || 'wood', x, y, w, h, o);
    // soft contact shadow along the walls
    K.save(); K.beginPath(); K.rect(x, y, w, h); K.clip(); K.lineWidth = 60; K.strokeStyle = 'rgba(30,15,25,0.18)'; K.filter = 'blur(18px)'; K.strokeRect(x, y, w, h); K.restore();
    const th = o.th ?? 46, d = o.door, da = o.doorAt ?? 0.5, dw = 190;
    const seg = (ax, ay, bx, by) => CN.wall(K, ax, ay, bx, by, { th, col: o.wall });
    const side = (s, ax, ay, bx, by) => {
      if (d !== s) return seg(ax, ay, bx, by);
      if (ay === by) { const mx = lp(ax, bx, da); seg(ax, ay, mx - dw / 2, ay); seg(mx + dw / 2, ay, bx, by); }
      else { const my = lp(ay, by, da); seg(ax, ay, ax, my - dw / 2); seg(ax, my + dw / 2, bx, by); }
    };
    side('t', x - th / 2, y, x + w + th / 2, y); side('b', x - th / 2, y + h, x + w + th / 2, y + h);
    side('l', x, y, x, y + h); side('r', x + w, y, x + w, y + h);
  };
  CN.rug = (K, x, y, w, h, o = {}) => {
    const c1 = o.col || '#b8433c', c2 = o.col2 || '#e7b04a';
    shadowRR(K, x, y, w, h, o.round ? h / 2 : 10, 0.15, 6);
    if (o.round) { ell(K, x + w / 2, y + h / 2, w / 2, h / 2); shade(K, c1, x, y, x + w, y + h, { lw: 4 });
      K.strokeStyle = c2; K.lineWidth = 10; ell(K, x + w / 2, y + h / 2, w / 2 - 26, h / 2 - 26); K.stroke();
      K.lineWidth = 4; ell(K, x + w / 2, y + h / 2, w / 2 - 46, h / 2 - 46); K.stroke(); return; }
    rr(K, x, y, w, h, 10); shade(K, c1, x, y, x + w, y + h, { lw: 4 });
    K.strokeStyle = c2; K.lineWidth = 10; K.strokeRect(x + 28, y + 28, w - 56, h - 56); K.lineWidth = 4; K.strokeRect(x + 48, y + 48, w - 96, h - 96);
    K.fillStyle = c2; for (let i = 0; i < 6; i++) { const cx = x + w / 2, cy = y + 80 + i * (h - 160) / 5; K.beginPath(); K.moveTo(cx, cy - 18); K.lineTo(cx + 18, cy); K.lineTo(cx, cy + 18); K.lineTo(cx - 18, cy); K.closePath(); K.fill(); }
    K.strokeStyle = rgba(c2, 0.8); K.lineWidth = 3; for (let i = 0; i < w; i += 14) { K.beginPath(); K.moveTo(x + i, y); K.lineTo(x + i, y - 14); K.moveTo(x + i, y + h); K.lineTo(x + i, y + h + 14); K.stroke(); }
  };
  CN.lightPatch = (K, x, y, w, h, o = {}) => {
    const sk = o.skew ?? 120, a = o.a ?? 0.22;
    K.save(); K.globalCompositeOperation = 'soft-light'; K.fillStyle = rgba(o.col || '#fff4cf', 1); K.globalAlpha = a * 2.2;
    K.beginPath(); K.moveTo(x, y); K.lineTo(x + w, y); K.lineTo(x + w + sk, y + h); K.lineTo(x + sk, y + h); K.closePath(); K.filter = 'blur(10px)'; K.fill(); K.restore();
  };

  // ═════════════ people ═════════════
  // union of round blobs with one outline (curly hair, clouds, foam)
  function puffs(K, blobs, col, s = 1, lw = 4.5) {
    K.save(); K.strokeStyle = INK; K.lineWidth = lw * 2;
    for (const [x, y, rx, ry] of blobs) { ell(K, x, y, rx, ry); K.stroke(); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, rx, ry] of blobs) { x0 = Math.min(x0, x - rx); y0 = Math.min(y0, y - ry); x1 = Math.max(x1, x + rx); y1 = Math.max(y1, y + ry); }
    const g = K.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, lt(col, 0.14)); g.addColorStop(0.55, col); g.addColorStop(1, dk(col, 0.16)); K.fillStyle = g;
    for (const [x, y, rx, ry] of blobs) { ell(K, x, y, rx, ry); K.fill(); }
    K.restore();
  }
  CN.puffs = puffs;
  function hairBack(K, st, s) {
    const hc = hairCol(st.hairCol), h = st.hair || 'short';
    if (h === 'bald') return;
    K.save();
    if (h === 'curly' || h === 'bun') {
      const n = h === 'curly' ? 13 : 9, R = h === 'curly' ? 80 : 74, pr = h === 'curly' ? 27 : 24;
      const blobs = [[0, -8 * s, 74 * s, 70 * s]];
      for (let i = 0; i < n; i++) { const a = Math.PI * 0.92 + (i / (n - 1)) * Math.PI * 1.16; blobs.push([Math.cos(a) * R * s, Math.sin(a) * R * s * 0.95 - 2 * s, pr * s, pr * s]); }
      if (h === 'bun') blobs.push([0, -92 * s, 40 * s, 32 * s]);
      puffs(K, blobs, hc, s);
      if (h === 'curly') { K.strokeStyle = rgba(dk(hc, 0.35), 0.6); K.lineWidth = 3; for (let i = 1; i < blobs.length; i++) { const [bx, by, br] = blobs[i]; K.beginPath(); K.arc(bx - br * 0.1, by - br * 0.05, br * 0.5, 2.4, 4.6); K.stroke(); } }
    } else if (h === 'long') {
      K.beginPath(); K.moveTo(-82 * s, 70 * s); K.bezierCurveTo(-100 * s, -40 * s, -70 * s, -98 * s, 0, -98 * s); K.bezierCurveTo(70 * s, -98 * s, 100 * s, -40 * s, 82 * s, 70 * s); K.quadraticCurveTo(0, 96 * s, -82 * s, 70 * s); K.closePath();
      shade(K, hc, -90 * s, -100 * s, 90 * s, 90 * s, { lw: 4.5 });
    } else {
      ell(K, 0, -10 * s, 72 * s, 74 * s); shade(K, hc, -72 * s, -84 * s, 72 * s, 60 * s, { lw: 4.5 });
      if (h === 'spiky') { K.beginPath(); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + i * 0.13); K.moveTo(Math.cos(a - 0.12) * 66 * s, Math.sin(a - 0.12) * 66 * s - 10 * s); K.lineTo(Math.cos(a) * 92 * s, Math.sin(a) * 92 * s - 10 * s); K.lineTo(Math.cos(a + 0.12) * 66 * s, Math.sin(a + 0.12) * 66 * s - 10 * s); } fill(K, hc); stroke(K, 4); }
    }
    K.restore();
  }
  function hairFront(K, st, s) {
    const hc = hairCol(st.hairCol), h = st.hair || 'short';
    if (h === 'bald') { K.fillStyle = rgba('#ffffff', 0.35); ell(K, -18 * s, -40 * s, 18 * s, 10 * s, -0.4); K.fill(); return; }
    K.beginPath();
    if (h === 'curly' || h === 'bun') { const b = []; for (let i = 0; i < 6; i++) b.push([-48 * s + i * 19 * s, -46 * s + (i % 2) * 5 * s, 15 * s, 15 * s]); puffs(K, b, hc, s); return; }
    if (h === 'long') { K.moveTo(-60 * s, 10 * s); K.quadraticCurveTo(-64 * s, -60 * s, 0, -64 * s); K.quadraticCurveTo(50 * s, -62 * s, 60 * s, 4 * s); K.quadraticCurveTo(30 * s, -40 * s, 2 * s, -30 * s); K.quadraticCurveTo(-30 * s, -42 * s, -60 * s, 10 * s); }
    else { K.moveTo(-62 * s, -6 * s); K.quadraticCurveTo(-62 * s, -66 * s, 0, -68 * s); K.quadraticCurveTo(58 * s, -66 * s, 62 * s, -10 * s); K.quadraticCurveTo(40 * s, -38 * s, 10 * s, -34 * s); K.quadraticCurveTo(-8 * s, -26 * s, -22 * s, -38 * s); K.quadraticCurveTo(-46 * s, -30 * s, -62 * s, -6 * s); }
    K.closePath(); shade(K, hc, -60 * s, -70 * s, 60 * s, 0, { lw: 4 });
  }
  function face(K, st, s) {
    const t = st.t || 0, m = st.mood || 'sleep', sk = skinCol(st.skin);
    // head
    ell(K, 0, 0, 60 * s, 66 * s); shade(K, sk, -60 * s, -66 * s, 60 * s, 66 * s, { lw: 4.5 });
    // ears
    for (const sx of [-1, 1]) { ell(K, sx * 60 * s, 6 * s, 10 * s, 15 * s); shade(K, sk, sx * 50 * s, -8 * s, sx * 70 * s, 20 * s, { lw: 4 }); }
    hairFront(K, st, s);
    const ey = 6 * s, ex = 22 * s;
    const blink = st.blink ?? (hs(Math.floor(t * 2.3) + 5) > 0.82 && (t * 2.3 % 1) < 0.14 ? 1 : 0);
    const brow = (y, tilt) => { for (const sx of [-1, 1]) { K.beginPath(); K.moveTo(sx * (ex - 13 * s), y - sx * tilt * s); K.lineTo(sx * (ex + 13 * s), y + sx * tilt * s); stroke(K, 4.5 * Math.max(0.6, s)); } };
    K.lineWidth = 4.5 * Math.max(0.6, s);
    if (m === 'sleep' || m === 'calm' || blink) {
      for (const sx of [-1, 1]) { K.beginPath(); K.arc(sx * ex, ey - 2 * s, 11 * s, 0.15 * Math.PI, 0.85 * Math.PI); stroke(K, 4.2 * Math.max(0.6, s)); }
    } else {
      const big = m === 'shock' ? 1.35 : 1, look = st.look || [0, 0];
      for (const sx of [-1, 1]) { K.fillStyle = '#ffffff'; ell(K, sx * ex, ey, 12 * s * big, 13 * s * big); K.fill(); stroke(K, 3.5 * Math.max(0.6, s));
        K.fillStyle = INK; ell(K, sx * ex + look[0] * 4 * s, ey + look[1] * 4 * s, 6.5 * s, 7 * s); K.fill(); K.fillStyle = '#fff'; ell(K, sx * ex + look[0] * 4 * s + 2.5 * s, ey + look[1] * 4 * s - 2.5 * s, 2 * s, 2 * s); K.fill(); }
    }
    if (m === 'worried' || m === 'pain') brow(ey - 22 * s, -5);
    if (m === 'shock') brow(ey - 28 * s, 3);
    // nose
    K.beginPath(); K.moveTo(0, ey + 6 * s); K.quadraticCurveTo(-7 * s, ey + 22 * s, 3 * s, ey + 24 * s); stroke(K, 3.4 * Math.max(0.6, s), dk(sk, 0.5));
    // blush
    K.fillStyle = rgba('#e46f6f', 0.28 + (st.blush || 0) * 0.3); ell(K, -36 * s, ey + 22 * s, 11 * s, 7 * s); K.fill(); ell(K, 36 * s, ey + 22 * s, 11 * s, 7 * s); K.fill();
    // mouth
    const my = ey + 40 * s; K.beginPath();
    if (m === 'smile' || m === 'awake') { K.arc(0, my - 8 * s, 14 * s, 0.2 * Math.PI, 0.8 * Math.PI); stroke(K, 4 * Math.max(0.6, s)); }
    else if (m === 'shock') { ell(K, 0, my, 9 * s, 12 * s); fill(K, '#6a2b33'); stroke(K, 4 * Math.max(0.6, s)); }
    else if (m === 'pain') { K.moveTo(-14 * s, my + 2 * s); K.lineTo(-7 * s, my - 4 * s); K.lineTo(0, my + 2 * s); K.lineTo(7 * s, my - 4 * s); K.lineTo(14 * s, my + 2 * s); stroke(K, 4 * Math.max(0.6, s)); }
    else if (m === 'worried') { K.arc(0, my + 8 * s, 12 * s, 1.2 * Math.PI, 1.8 * Math.PI); stroke(K, 4 * Math.max(0.6, s)); }
    else { K.moveTo(-9 * s, my); K.quadraticCurveTo(0, my + 3 * s, 9 * s, my); stroke(K, 3.8 * Math.max(0.6, s)); }
    if (st.sweat) { const a = clamp(st.sweat); K.globalAlpha = a; CN.drops(K, 58 * s, -30 * s, t, { s: s * 0.8 }); K.globalAlpha = 1; }
  }
  CN.sleeper = (K, x, y, s = 1, st = {}) => {
    const t = st.t || 0, br = st.breathe === false ? 0 : Math.sin(t * 1.6) * 0.012;
    K.save(); K.translate(x, y);
    // shoulders + shirt (below the head, partly under the blanket)
    const top = st.top || C.coral;
    K.save(); K.scale(1 + br, 1 + br);
    K.beginPath(); K.moveTo(-118 * s, 150 * s); K.quadraticCurveTo(-120 * s, 74 * s, -40 * s, 66 * s); K.lineTo(40 * s, 66 * s); K.quadraticCurveTo(120 * s, 74 * s, 118 * s, 150 * s); K.closePath();
    shade(K, top, -120 * s, 60 * s, 120 * s, 150 * s, { lw: 4.5 });
    K.beginPath(); K.moveTo(-26 * s, 66 * s); K.quadraticCurveTo(0, 92 * s, 26 * s, 66 * s); stroke(K, 4, dk(top, 0.4));
    K.restore();
    K.save(); K.rotate((st.turn || 0) * 0.35);
    hairBack(K, st, s); face(K, st, s);
    K.restore(); K.restore();
  };
  CN.walker = (K, x, y, s = 1, st = {}) => {
    const t = st.t || 0, ph = st.walk, walking = ph != null, sw = walking ? Math.sin(ph) : 0;
    const sk = skinCol(st.skin), top = st.top || C.teal, bot = st.bottom || C.navy;
    K.save(); K.translate(x, y); K.rotate((st.dir || 0) * DEG);
    shadowEll(K, 0, 6 * s, 76 * s, 52 * s, 0.25, 12 * s);
    // feet
    for (const sd of [-1, 1]) { const fy = -sd * sw * 46 * s; ell(K, sd * 30 * s, fy - 4 * s, 17 * s, 30 * s); shade(K, st.shoe || '#3b3034', sd * 30 * s - 17 * s, fy - 34 * s, sd * 30 * s + 17 * s, fy + 26 * s, { lw: 4 }); }
    // arms
    const arm = (sd) => {
      let ay = sd * sw * 40 * s, ax = sd * 78 * s, ang = 0;
      if (st.arms === 'up') { ay = -60 * s; ang = 0; } else if (st.arms === 'front') { ay = -54 * s; ax = sd * 46 * s; }
      else if (st.arms === 'cross') { ay = -26 * s; ax = sd * 18 * s; }
      K.beginPath(); K.moveTo(sd * 62 * s, 0); K.lineTo(ax, ay); stroke(K, 30 * s + 9, INK); K.beginPath(); K.moveTo(sd * 62 * s, 0); K.lineTo(ax, ay); stroke(K, 30 * s, top);
      ell(K, ax, ay + (st.arms === 'swing' || !st.arms ? Math.sign(ay || 1) * 4 * s : -6 * s), 15 * s, 15 * s); shade(K, sk, ax - 15 * s, ay - 15 * s, ax + 15 * s, ay + 15 * s, { lw: 4 });
    };
    arm(-1); arm(1);
    // body (shoulders)
    ell(K, 0, 0, 74 * s, 40 * s); shade(K, top, -74 * s, -40 * s, 74 * s, 40 * s, { lw: 4.5 });
    if (st.carry) { K.save(); K.translate(0, -70 * s); st.carry(K); K.restore(); }
    // head from above: mostly hair, a nose tip toward dir
    K.beginPath(); K.moveTo(-8 * s, -42 * s); K.quadraticCurveTo(0, -60 * s, 8 * s, -42 * s); fill(K, sk); stroke(K, 3.5);
    const hc = hairCol(st.hairCol), h = st.hair || 'short';
    ell(K, 0, -4 * s, 40 * s, 42 * s); shade(K, h === 'bald' ? sk : hc, -40 * s, -46 * s, 40 * s, 38 * s, { lw: 4.5 });
    if (h === 'bun') { ell(K, 0, 26 * s, 20 * s, 18 * s); shade(K, hc, -20 * s, 8 * s, 20 * s, 44 * s, { lw: 4 }); }
    if (h === 'curly') { K.strokeStyle = rgba(dk(hc, 0.4), 0.8); K.lineWidth = 3; for (let i = 0; i < 7; i++) { K.beginPath(); K.arc(nz(i * 3.3) * 22 * s, nz(i * 5.1) * 24 * s, 8 * s, i, i + 3); K.stroke(); } }
    if (h !== 'bald' && h !== 'curly') { K.strokeStyle = rgba(lt(hc, 0.4), 0.55); K.lineWidth = 3; K.beginPath(); K.moveTo(-14 * s, -30 * s); K.quadraticCurveTo(-4 * s, 0, -12 * s, 26 * s); K.stroke(); }
    K.restore();
  };
  CN.person = CN.walker;
  CN.arm = (K, x0, y0, x1, y1, o = {}) => {
    const w = o.w ?? 46, a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0), pr = o.press || 0;
    K.save(); K.translate(x0, y0); K.rotate(a);
    const L = len - 46;
    K.beginPath(); K.moveTo(0, -w / 2); K.lineTo(L * 0.62, -w / 2 + 2); K.lineTo(L * 0.62, w / 2 - 2); K.lineTo(0, w / 2); shade(K, o.sleeve || C.sleeve, 0, -w / 2, 0, w / 2, { lw: 4.5 });
    K.beginPath(); K.moveTo(L * 0.62, -w / 2 + 6); K.lineTo(L, -w / 2 + 8); K.lineTo(L, w / 2 - 8); K.lineTo(L * 0.62, w / 2 - 6); shade(K, o.skin ? skinCol(o.skin) : (o.glove || C.glove), 0, -w / 2, 0, w / 2, { lw: 4.5 });
    rr(K, L * 0.6 - 6, -w / 2 - 2, 22, w + 4, 8); shade(K, lt(o.sleeve || C.sleeve, 0.2), 0, -w / 2, 0, w / 2, { lw: 4 });
    const g = o.skin ? skinCol(o.skin) : (o.glove || C.glove);
    K.save(); K.translate(L, 0); K.scale(1 - pr * 0.08, 1 + pr * 0.1);
    ell(K, 16, 0, 30, 26); shade(K, g, -10, -26, 40, 26, { lw: 4.5 });
    for (let i = 0; i < 4; i++) { const fy = -18 + i * 12; rr(K, 30, fy - 5, 30 - Math.abs(i - 1.5) * 4, 11, 5.5); shade(K, g, 30, fy - 5, 60, fy + 6, { lw: 3.5 }); }
    K.beginPath(); ell(K, 14, -26, 14, 8, -0.5); shade(K, g, 0, -34, 28, -18, { lw: 3.5 });
    K.restore(); K.restore();
  };

  // body shape under a blanket: head centre at (hx, hy), length L (to the heels), returns anchors
  function bodyAnchors(hx, hy, L, s, ph = 0) {
    return { head: [hx, hy], chest: [hx, hy + L * 0.24], hips: [hx, hy + L * 0.5], knees: [hx + ph * 6, hy + L * 0.72], elbows: [[hx - 108 * s, hy + L * 0.36], [hx + 108 * s, hy + L * 0.36]],
      heels: [[hx - 40 * s, hy + L * 0.95], [hx + 40 * s, hy + L * 0.95]], shoulders: [[hx - 92 * s, hy + L * 0.16], [hx + 92 * s, hy + L * 0.16]] };
  }
  function bodyShape(K, hx, hy, L, s, col) {
    const y = v => hy + L * v;
    K.beginPath();
    K.moveTo(hx - 120 * s, y(0.17));
    K.bezierCurveTo(hx - 128 * s, y(0.3), hx - 104 * s, y(0.42), hx - 100 * s, y(0.52));
    K.bezierCurveTo(hx - 92 * s, y(0.66), hx - 72 * s, y(0.8), hx - 66 * s, y(0.93));
    K.quadraticCurveTo(hx - 64 * s, y(1.0), hx - 30 * s, y(0.99)); K.quadraticCurveTo(hx - 8 * s, y(0.86), hx, y(0.62));
    K.quadraticCurveTo(hx + 8 * s, y(0.86), hx + 30 * s, y(0.99)); K.quadraticCurveTo(hx + 64 * s, y(1.0), hx + 66 * s, y(0.93));
    K.bezierCurveTo(hx + 72 * s, y(0.8), hx + 92 * s, y(0.66), hx + 100 * s, y(0.52));
    K.bezierCurveTo(hx + 104 * s, y(0.42), hx + 128 * s, y(0.3), hx + 120 * s, y(0.17));
    K.closePath();
    const g = K.createLinearGradient(hx - 130 * s, 0, hx + 130 * s, 0); g.addColorStop(0, lt(col, 0.1)); g.addColorStop(0.5, lt(col, 0.05)); g.addColorStop(1, dk(col, 0.18));
    K.fillStyle = g; K.fill(); stroke(K, 3.5, rgba(dk(col, 0.45), 0.8));
    K.beginPath(); K.moveTo(hx, y(0.62)); K.lineTo(hx, y(0.86)); stroke(K, 3, rgba(dk(col, 0.4), 0.6));
  }

  // ═════════════ furniture ═════════════
  CN.bed = (K, x, y, w, h, o = {}) => {
    const t = o.t || 0, fr = o.frame || C.wood, bl = o.blanket || C.teal, s = o.s ?? w / 420;
    shadowRR(K, x, y, w, h, 18, 0.3, 18);
    // frame + headboard
    rr(K, x, y, w, h, 16); shade(K, fr, x, y, x + w, y + h, { lw: 5 });
    rr(K, x - 14, y - 10, w + 28, 70, 14); shade(K, dk(fr, 0.15), x, y - 10, x + w, y + 60, { lw: 5 });
    K.fillStyle = rgba('#ffffff', 0.12); rr(K, x - 4, y - 2, w + 8, 14, 7); K.fill();
    // mattress
    const mx = x + 16, my = y + 60, mw = w - 32, mh = h - 76;
    rr(K, mx, my, mw, mh, 14); shade(K, C.cream, mx, my, mx + mw, my + mh, { lw: 4 });
    // pillow
    const px = x + w * 0.17, py = my + 18, pw = w * 0.66, ph = 150 * s;
    shadowRR(K, px, py, pw, ph, 30, 0.18, 8);
    rr(K, px, py, pw, ph, 32 * s); shade(K, '#fbf6ea', px, py, px + pw, py + ph, { lw: 4.5 });
    K.beginPath(); K.moveTo(px + 30 * s, py + ph * 0.3); K.quadraticCurveTo(px + pw * 0.3, py + ph * 0.22, px + pw * 0.45, py + ph * 0.36); stroke(K, 3, rgba('#a69b86', 0.7));
    const hx = x + w / 2, hy = py + ph * 0.52 + 6 * s, L = (y + h - 40 - hy) * 1.0;
    const A = bodyAnchors(hx, hy, L, s);
    if (o.who) CN.sleeper(K, hx, hy, s, Object.assign({ t }, o.who));
    // blanket
    const cover = o.cover ?? 1, by = lp(y + h, my + 236 * s, cover);
    if (cover > 0.01) {
      const bh = y + h - 14 - by;
      rr(K, mx - 6, by, mw + 12, bh, 12); shade(K, bl, mx, by, mx + mw, by + bh, { lw: 4.5 });
      // quilting
      K.save(); rr(K, mx - 6, by, mw + 12, bh, 12); K.clip(); K.strokeStyle = rgba(dk(bl, 0.35), 0.45); K.lineWidth = 2.5; K.setLineDash([10, 9]);
      for (let i = -12; i < 12; i++) { K.beginPath(); K.moveTo(mx + i * 120, by); K.lineTo(mx + i * 120 + bh, by + bh); K.stroke(); K.beginPath(); K.moveTo(mx + i * 120 + bh, by); K.lineTo(mx + i * 120, by + bh); K.stroke(); }
      K.setLineDash([]);
      if (o.who && o.body !== false) bodyShape(K, hx, hy, L, s, bl);
      K.restore();
      // turned-down sheet band
      rr(K, mx - 8, by - 6, mw + 16, 46 * s, 10); shade(K, '#f7f1e3', mx, by, mx + mw, by + 40, { lw: 4.5 });
      K.beginPath(); K.moveTo(mx + 8, by + 30 * s); K.lineTo(mx + mw - 8, by + 30 * s); stroke(K, 2.5, rgba('#bdb19a', 0.8));
    }
    if (o.rails) for (const sd of [-1, 1]) {
      const rx = sd < 0 ? x - 30 : x + w + 30; rr(K, rx - 9, y + 130, 18, h * 0.55, 9); shade(K, '#cfd6db', rx - 9, y + 130, rx + 9, y + 130 + h * 0.55, { lw: 4 });
      for (let i = 0; i < 5; i++) { rr(K, rx - 14, y + 150 + i * h * 0.12, 28, 12, 6); shade(K, '#e8edf0', rx - 14, 0, rx + 14, 0, { lw: 3 }); }
    }
    return A;
  };
  CN.tub = (K, x, y, w, h, o = {}) => {
    const t = o.t || 0, s = o.s ?? w / 420, wc = o.col || '#3d6fc4';
    shadowRR(K, x, y, w, h, 60, 0.3, 16);
    rr(K, x, y, w, h, 70 * s); shade(K, '#f4f6f6', x, y, x + w, y + h, { lw: 5 });
    const ix = x + 34 * s, iy = y + 34 * s, iw = w - 68 * s, ih = h - 68 * s;
    rr(K, ix, iy, iw, ih, 60 * s); shade(K, '#dfe7ea', ix, iy, ix + iw, iy + ih, { lw: 4, hi: 0, lo: 0.1 });
    // tap
    rr(K, x + w / 2 - 34 * s, y + h - 30 * s, 68 * s, 26 * s, 10); shade(K, '#c7ccd0', 0, y + h - 30 * s, 0, y + h, { lw: 3.5 });
    const hx = x + w / 2, hy = iy + 90 * s, L = (iy + ih - 30 * s - hy);
    const A = bodyAnchors(hx, hy, L, s);
    if (o.who) CN.sleeper(K, hx, hy, s, Object.assign({ t }, o.who));
    const wl = o.water ?? 1;
    if (wl > 0) {
      const wy = iy + lp(ih, 168 * s, wl);
      K.save(); rr(K, ix, iy, iw, ih, 60 * s); K.clip();
      const g = K.createLinearGradient(ix, wy, ix + iw, iy + ih); g.addColorStop(0, rgba(lt(wc, 0.15), 0.92)); g.addColorStop(1, rgba(dk(wc, 0.1), 0.95));
      K.fillStyle = g; K.beginPath(); K.moveTo(ix, wy + Math.sin(t * 2) * 4); for (let xx = 0; xx <= iw; xx += 20) K.lineTo(ix + xx, wy + Math.sin(t * 2.2 + xx * 0.03) * 5); K.lineTo(ix + iw, iy + ih); K.lineTo(ix, iy + ih); K.closePath(); K.fill();
      K.beginPath(); for (let xx = 0; xx <= iw; xx += 20) K[xx ? 'lineTo' : 'moveTo'](ix + xx, wy + Math.sin(t * 2.2 + xx * 0.03) * 5); stroke(K, 4, rgba('#ffffff', 0.75));
      if (o.who && o.body !== false) { K.globalAlpha = 0.55; bodyShape(K, hx, hy, L, s, dk(wc, 0.05)); K.globalAlpha = 1; }
      // ripples
      K.strokeStyle = rgba('#ffffff', 0.45); K.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const ph = (t * 0.5 + i / 6) % 1, rx = ix + iw * (0.2 + 0.6 * hs(i + 3)), ry = wy + 60 + (ih - (wy - iy) - 120) * hs(i + 9); K.globalAlpha = 0.6 * (1 - ph); ell(K, rx, ry, 20 + ph * 50, (20 + ph * 50) * 0.45); K.stroke(); }
      K.globalAlpha = 1;
      if (o.bubbles !== false) for (let i = 0; i < 14; i++) { const bx = ix + iw * hs(i * 2.7), byy = wy + 10 + (hs(i * 5.3) * 40) + Math.sin(t * 2 + i) * 3; K.fillStyle = rgba('#ffffff', 0.85); ell(K, bx, byy, 7 + hs(i) * 9, 7 + hs(i) * 9); K.fill(); stroke(K, 2, rgba('#9fb6c9', 0.8)); }
      K.restore();
    }
    return A;
  };
  CN.clock = (K, x, y, r, t, o = {}) => {
    const rg = o.ring != null && t >= o.ring ? Math.sin(t * 60) * 0.12 * (1 - clamp((t - o.ring) / 3) * 0.5) : 0;
    K.save(); K.translate(x, y); K.rotate(rg);
    shadowEll(K, 0, 0, r, r, 0.25, 8);
    for (const sd of [-1, 1]) { ell(K, sd * r * 0.62, -r * 0.86, r * 0.32, r * 0.24); shade(K, '#d6b24a', 0, -r * 1.1, 0, -r * 0.6, { lw: 4 }); }
    ell(K, 0, 0, r, r); shade(K, o.col || C.red, -r, -r, r, r, { lw: 4.5 });
    ell(K, 0, 0, r * 0.8, r * 0.8); shade(K, '#fbf6ea', -r, -r, r, r, { lw: 3.5 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TWO; K.beginPath(); K.moveTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); K.lineTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74); stroke(K, i % 3 ? 2 : 4); }
    const hr = o.time ?? (7 + t / 60 * (o.speed ?? 60)), ha = (hr % 12) / 12 * TWO - Math.PI / 2, ma = (hr % 1) * TWO - Math.PI / 2;
    K.beginPath(); K.moveTo(0, 0); K.lineTo(Math.cos(ha) * r * 0.42, Math.sin(ha) * r * 0.42); stroke(K, 5);
    K.beginPath(); K.moveTo(0, 0); K.lineTo(Math.cos(ma) * r * 0.6, Math.sin(ma) * r * 0.6); stroke(K, 3.5);
    K.fillStyle = INK; ell(K, 0, 0, 4, 4); K.fill();
    K.restore();
    if (rg) { K.strokeStyle = INK; K.lineWidth = 4; for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { K.beginPath(); K.arc(x, y, r * (1.25 + i * 0.25), sd < 0 ? Math.PI * 1.1 : -Math.PI * 0.35, sd < 0 ? Math.PI * 1.35 : -Math.PI * 0.1); K.stroke(); } }
  };
  CN.lamp = (K, x, y, r, o = {}) => {
    const on = o.on ?? 1;
    if (on > 0) { K.save(); K.globalCompositeOperation = 'soft-light'; const g = K.createRadialGradient(x, y, r * 0.5, x, y, r * 4.2); g.addColorStop(0, rgba('#fff1c2', 0.95 * on)); g.addColorStop(1, rgba('#fff1c2', 0)); K.fillStyle = g; K.fillRect(x - r * 4.2, y - r * 4.2, r * 8.4, r * 8.4); K.restore();
      K.save(); K.globalCompositeOperation = 'lighter'; const g2 = K.createRadialGradient(x, y, r * 0.3, x, y, r * 2.2); g2.addColorStop(0, rgba('#ffcf7a', 0.35 * on)); g2.addColorStop(1, rgba('#ffcf7a', 0)); K.fillStyle = g2; K.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4); K.restore(); }
    shadowEll(K, x, y, r, r, 0.25, 8);
    ell(K, x, y, r, r); shade(K, o.col || '#f0d9a6', x - r, y - r, x + r, y + r, { lw: 4.5 });
    ell(K, x, y, r * 0.42, r * 0.42); shade(K, on > 0.5 ? '#fff6d8' : '#cdbb94', x - r * 0.4, y - r * 0.4, x + r * 0.4, y + r * 0.4, { lw: 3.5 });
  };
  CN.nightstand = (K, x, y, s = 1, o = {}) => {
    const t = o.t || 0, w = 190 * s, h = 170 * s;
    shadowRR(K, x, y, w, h, 12, 0.3, 14);
    rr(K, x, y, w, h, 12 * s); shade(K, o.col || '#8a5034', x, y, x + w, y + h, { lw: 4.5 });
    K.strokeStyle = rgba('#000', 0.15); K.lineWidth = 2; for (let i = 1; i < 4; i++) { K.beginPath(); K.moveTo(x + 10, y + i * h / 4); K.lineTo(x + w - 10, y + i * h / 4 + 4); K.stroke(); }
    if (o.lamp !== false) CN.lamp(K, x + w * 0.32, y + h * 0.38, 44 * s, { on: o.lampOn ?? 1 });
    if (o.clock !== false) CN.clock(K, x + w * 0.7, y + h * 0.66, 34 * s, t, { ring: o.ring, time: o.time });
  };
  CN.sink = (K, x, y, s = 1, o = {}) => {
    const t = o.t || 0, w = 240 * s, h = 170 * s;
    shadowRR(K, x, y, w, h, 20, 0.25, 12);
    rr(K, x, y, w, h, 22 * s); shade(K, '#f3f5f5', x, y, x + w, y + h, { lw: 4.5 });
    ell(K, x + w / 2, y + h * 0.58, w * 0.36, h * 0.3); shade(K, '#d5dfe3', x, y, x + w, y + h, { lw: 4, hi: 0, lo: 0.12 });
    K.fillStyle = INK; ell(K, x + w / 2, y + h * 0.62, 7 * s, 7 * s); K.fill();
    rr(K, x + w / 2 - 12 * s, y + 8 * s, 24 * s, 50 * s, 10); shade(K, '#c3c9cd', 0, y, 0, y + 50, { lw: 3.5 });
    if (o.drip) { const ph = (t * 1.6) % 1; K.fillStyle = rgba('#7fb6e9', 1 - ph); ell(K, x + w / 2, y + 62 * s + ph * 40 * s, 6 * s, 8 * s); K.fill(); }
  };
  CN.toilet = (K, x, y, s = 1, o = {}) => {
    const w = 170 * s;
    shadowRR(K, x, y, w, 270 * s, 40, 0.25, 12);
    rr(K, x, y, w, 80 * s, 14); shade(K, '#f3f5f5', x, y, x + w, y + 80 * s, { lw: 4.5 });
    ell(K, x + w / 2, y + 170 * s, w * 0.44, 100 * s); shade(K, '#f3f5f5', x, y + 70 * s, x + w, y + 270 * s, { lw: 4.5 });
    ell(K, x + w / 2, y + 176 * s, w * 0.3, 70 * s); shade(K, '#cfdde2', x, y + 100 * s, x + w, y + 250 * s, { lw: 3.5, hi: 0 });
  };
  CN.table = (K, x, y, w, h, o = {}) => { shadowRR(K, x, y, w, h, 16, 0.3, 16); rr(K, x, y, w, h, 16); shade(K, o.col || '#b07a4b', x, y, x + w, y + h, { lw: 5 });
    K.strokeStyle = rgba('#000', 0.12); K.lineWidth = 2; for (let i = 1; i < 5; i++) { K.beginPath(); K.moveTo(x + 14, y + i * h / 5); K.lineTo(x + w - 14, y + i * h / 5 + 3); K.stroke(); } };
  CN.chair = (K, x, y, s = 1, rot = 0, o = {}) => { K.save(); K.translate(x, y); K.rotate(rot * DEG); shadowRR(K, -60 * s, -60 * s, 120 * s, 120 * s, 18, 0.25, 10);
    rr(K, -60 * s, -60 * s, 120 * s, 120 * s, 18 * s); shade(K, o.col || '#7d4a2f', -60 * s, -60 * s, 60 * s, 60 * s, { lw: 4.5 });
    rr(K, -64 * s, 44 * s, 128 * s, 26 * s, 10); shade(K, dk(o.col || '#7d4a2f', 0.15), 0, 44 * s, 0, 70 * s, { lw: 4 }); K.restore(); };
  CN.plant = (K, x, y, r, t, o = {}) => {
    shadowEll(K, x, y, r * 1.2, r * 1.2, 0.25, 12);
    ell(K, x, y, r * 0.62, r * 0.62); shade(K, o.pot || '#c4673e', x - r, y - r, x + r, y + r, { lw: 4.5 });
    ell(K, x, y, r * 0.48, r * 0.48); fill(K, '#5a3a2a');
    const col = o.col || C.green, n = 9;
    for (let i = 0; i < n; i++) { const a = i / n * TWO + nz(t * 0.6 + i) * 0.08, L = r * (1.05 + 0.2 * hs(i + 2));
      K.save(); K.translate(x, y); K.rotate(a); K.beginPath(); K.moveTo(0, 0); K.quadraticCurveTo(L * 0.5, -L * 0.28, L, 0); K.quadraticCurveTo(L * 0.5, L * 0.28, 0, 0);
      shade(K, i % 2 ? col : lt(col, 0.12), 0, -L * 0.3, L, L * 0.3, { lw: 4 }); K.beginPath(); K.moveTo(8, 0); K.lineTo(L * 0.85, 0); stroke(K, 2.5, rgba(dk(col, 0.4), 0.7)); K.restore(); }
    if (o.flowers) for (let i = 0; i < 4; i++) { const a = i / 4 * TWO + 0.4, fx = x + Math.cos(a) * r * 0.55, fy = y + Math.sin(a) * r * 0.55;
      for (let p = 0; p < 5; p++) { const b = p / 5 * TWO; ell(K, fx + Math.cos(b) * 11, fy + Math.sin(b) * 11, 9, 9); shade(K, '#d84343', fx - 18, fy - 18, fx + 18, fy + 18, { lw: 3 }); }
      ell(K, fx, fy, 7, 7); fill(K, '#f2c84b'); stroke(K, 2.5); }
  };
  CN.phone = (K, x, y, s = 1, o = {}) => {
    const t = o.t || 0, bz = o.buzz != null && t >= o.buzz && t < o.buzz + 1.4 ? Math.sin(t * 90) * 4 : 0, on = o.on ?? 1;
    K.save(); K.translate(x + bz, y); K.rotate((o.rot || 0) * DEG);
    shadowRR(K, -55 * s, -100 * s, 110 * s, 200 * s, 18, 0.3, 10);
    rr(K, -55 * s, -100 * s, 110 * s, 200 * s, 18 * s); shade(K, '#2c2a33', -55 * s, -100 * s, 55 * s, 100 * s, { lw: 4.5 });
    rr(K, -46 * s, -90 * s, 92 * s, 180 * s, 12 * s); K.fillStyle = on > 0 ? mix('#16141c', '#8fc7f2', on) : '#16141c'; K.fill();
    if (on > 0.3) { K.globalAlpha = on; for (let i = 0; i < 4; i++) { rr(K, -36 * s, -66 * s + i * 34 * s, 72 * s, 24 * s, 7); fill(K, i === 0 ? '#ffffff' : rgba('#ffffff', 0.55)); } K.globalAlpha = 1; }
    K.restore();
    if (bz) { K.strokeStyle = INK; K.lineWidth = 4; for (const sd of [-1, 1]) { K.beginPath(); K.moveTo(x + sd * 72 * s, y - 30 * s); K.lineTo(x + sd * 84 * s, y); K.lineTo(x + sd * 72 * s, y + 30 * s); K.stroke(); } }
  };
  CN.mug = (K, x, y, r, t, o = {}) => {
    shadowEll(K, x, y, r, r, 0.25, 8);
    rr(K, x + r * 0.7, y - r * 0.22, r * 0.6, r * 0.44, r * 0.2); shade(K, o.col || '#e9e2d0', x, y, x + r, y + r, { lw: 4 });
    ell(K, x, y, r, r); shade(K, o.col || '#e9e2d0', x - r, y - r, x + r, y + r, { lw: 4.5 });
    ell(K, x, y, r * 0.78, r * 0.78); shade(K, '#6b3e26', x - r, y - r, x + r, y + r, { lw: 3, hi: 0.2 });
    if (o.steam !== false) { K.strokeStyle = rgba('#ffffff', 0.7); K.lineWidth = 6; K.lineCap = 'round'; for (let i = 0; i < 2; i++) { K.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20, a = u * 5 + t * 2 + i * 3; K[k ? 'lineTo' : 'moveTo'](x - 10 + i * 20 + Math.sin(a) * 12, y - u * r * 2.2); } K.globalAlpha = 0.6; K.stroke(); } K.globalAlpha = 1; }
  };
  CN.book = (K, x, y, s = 1, rot = 0, o = {}) => { K.save(); K.translate(x, y); K.rotate(rot * DEG); shadowRR(K, -70 * s, -95 * s, 140 * s, 190 * s, 8, 0.25, 8);
    rr(K, -70 * s, -95 * s, 140 * s, 190 * s, 8); shade(K, o.col || C.plum, -70 * s, -95 * s, 70 * s, 95 * s, { lw: 4.5 }); rr(K, -48 * s, -60 * s, 96 * s, 30 * s, 5); fill(K, rgba('#ffffff', 0.75)); K.restore(); };
  CN.door = (K, x, y, w, open = 1, o = {}) => {
    const a = -open * 88 * DEG;
    K.save(); K.setLineDash([12, 10]); K.beginPath(); K.arc(x, y, w, -88 * DEG, 0); stroke(K, 3, rgba(INK, 0.45)); K.setLineDash([]);
    K.translate(x, y); K.rotate(a); rr(K, 0, -12, w, 24, 6); shade(K, o.col || '#b98454', 0, -12, w, 12, { lw: 4.5 }); K.restore();
  };
  CN.towel = (K, x, y, w, h, o = {}) => { shadowRR(K, x, y, w, h, 10, 0.2, 8); rr(K, x, y, w, h, 10); shade(K, o.col || '#e88f7a', x, y, x + w, y + h, { lw: 4 });
    K.fillStyle = rgba('#ffffff', 0.6); K.fillRect(x + 6, y + h * 0.12, w - 12, 10); K.fillRect(x + 6, y + h * 0.82, w - 12, 10); };
  CN.slippers = (K, x, y, s = 1, rot = 0) => { K.save(); K.translate(x, y); K.rotate(rot * DEG); for (const sd of [-1, 1]) { ell(K, sd * 34 * s, 0, 26 * s, 50 * s); shade(K, '#7a8ec9', sd * 34 * s - 26 * s, -50 * s, sd * 34 * s + 26 * s, 50 * s, { lw: 4 }); ell(K, sd * 34 * s, -18 * s, 22 * s, 20 * s); fill(K, '#f4efe6'); stroke(K, 3); } K.restore(); };

  // ═════════════ signals ═════════════
  CN.spot = (K, x, y, r, k = 1, t = 0) => {
    if (k <= 0.001) return;
    const pul = 1 + Math.sin(t * 5 + x * 0.01) * 0.06, R = r * k * pul;
    K.save();
    const g = K.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, '#7a0f1c'); g.addColorStop(0.18, '#b3141f'); g.addColorStop(0.34, '#e8332a'); g.addColorStop(0.55, rgba('#f58a2a', 0.92)); g.addColorStop(0.78, rgba('#e9d24a', 0.55)); g.addColorStop(1, rgba('#b9d65a', 0));
    K.fillStyle = g; ell(K, x, y, R, R); K.fill();
    K.strokeStyle = rgba('#f7c94a', 0.5); K.lineWidth = 3; ell(K, x, y, R * 0.62, R * 0.62); K.stroke();
    K.restore();
  };
  CN.pushArrow = (K, x, y, s = 1, t = 0, o = {}) => {
    const b = Math.abs(Math.sin(t * 5)) * 16 * s;
    K.save(); K.translate(x, y + b); K.rotate((o.rot || 0) * DEG);
    K.beginPath(); K.moveTo(-22 * s, -110 * s); K.lineTo(22 * s, -110 * s); K.lineTo(22 * s, -20 * s); K.lineTo(52 * s, -20 * s); K.lineTo(0, 40 * s); K.lineTo(-52 * s, -20 * s); K.lineTo(-22 * s, -20 * s); K.closePath();
    shade(K, o.col || C.red, -52 * s, -110 * s, 52 * s, 40 * s, { lw: 5 }); K.restore();
  };
  CN.zzz = (K, x, y, t, o = {}) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.45 + i / 3) % 1; K.globalAlpha = Math.sin(ph * Math.PI);
    CN.word(K, 'z', x + ph * 70 + Math.sin(ph * 6) * 10, y - ph * 120, (o.size || 46) * (0.6 + ph * 0.6), 1); } K.globalAlpha = 1; };
  CN.drops = (K, x, y, t, o = {}) => { const s = o.s ?? 1, a0 = K.globalAlpha; for (let i = 0; i < 2; i++) { const ph = (t * 0.8 + i * 0.5) % 1, dx = x + i * 18 * s, dy = y + ph * 34 * s;
    K.globalAlpha = a0 * (1 - ph * 0.6); K.beginPath(); K.moveTo(dx, dy - 16 * s); K.quadraticCurveTo(dx + 11 * s, dy, dx, dy + 6 * s); K.quadraticCurveTo(dx - 11 * s, dy, dx, dy - 16 * s); fill(K, '#8fd0f5'); stroke(K, 3); } K.globalAlpha = a0; };
  CN.ripple = (K, x, y, dt, o = {}) => { if (dt < 0 || dt > 0.9) return; const p = dt / 0.9; K.strokeStyle = rgba(o.col || '#ffffff', (1 - p) * 0.9); K.lineWidth = 6 * (1 - p) + 1; ell(K, x, y, (o.r || 120) * (0.3 + p), (o.r || 120) * (0.3 + p)); K.stroke(); };
  CN.burst = (K, x, y, dt, o = {}) => { if (dt < 0 || dt > 0.5) return; const p = dt / 0.5, n = o.n || 10, r0 = (o.r || 70) * (0.6 + p * 0.8), r1 = r0 + 40 * (1 - p);
    K.strokeStyle = o.col || INK; K.lineWidth = 6 * (1 - p) + 1; K.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = i / n * TWO + 0.2; K.beginPath(); K.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); K.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); K.stroke(); } };
  CN.chip = (K, x, y, big, small, o = {}) => {
    const k = o.k ?? 1; if (k <= 0.001) return;
    K.save(); K.translate(x, y); K.scale(k, k);
    K.font = `900 68px ${FONT}`; const bw = K.measureText(big).width; K.font = `800 34px ${FONT}`; const sw = small ? K.measureText(small).width + 14 : 0;
    const w = bw + sw + 56, h = 92;
    rr(K, -w / 2 + 4, -h / 2 + 8, w, h, 22); fill(K, 'rgba(0,0,0,0.35)');
    rr(K, -w / 2, -h / 2, w, h, 22); fill(K, o.bg || '#1f1a26'); stroke(K, 4, o.edge || '#3a3145');
    K.textBaseline = 'middle'; K.textAlign = 'left'; K.font = `900 68px ${FONT}`; K.fillStyle = o.col || '#ffd23f'; K.fillText(big, -w / 2 + 28, 4);
    if (small) { K.font = `800 34px ${FONT}`; K.fillStyle = '#ffffff'; K.fillText(small, -w / 2 + 28 + bw + 14, 8); }
    K.restore();
  };
  CN.tag = (K, str, x, y, o = {}) => {
    const k = o.k ?? 1; if (k <= 0.001) return; const sz = o.size || 40;
    K.save(); K.translate(x, y); K.scale(k, k); K.font = `900 ${sz}px ${FONT}`; const w = K.measureText(str).width + sz * 1.1, h = sz * 1.6;
    rr(K, -w / 2, -h / 2, w, h, h / 2); fill(K, o.col || '#fffaf0'); stroke(K, 4.5);
    K.fillStyle = o.ink || INK; K.textAlign = 'center'; K.textBaseline = 'middle'; K.fillText(str, 0, sz * 0.06); K.restore();
  };
  CN.word = (K, str, x, y, size = 96, k = 1) => {
    if (k <= 0.001 || !str) return;
    K.save(); K.translate(x, y); K.scale(k, k);
    K.font = `900 ${size}px ${FONT}`; K.textAlign = 'center'; K.textBaseline = 'middle'; K.lineJoin = 'round';
    K.fillStyle = 'rgba(20,10,25,0.45)'; K.fillText(str, size * 0.04, size * 0.09);
    K.strokeStyle = '#211a28'; K.lineWidth = size * 0.17; K.strokeText(str, 0, 0);
    K.fillStyle = '#ffffff'; K.fillText(str, 0, 0);
    K.restore();
  };

  // ═════════════ magnifier ═════════════
  CN.lens = (K, x, y, r, t, o = {}, fn) => {
    const t0 = o.t0 ?? -1, t1 = o.t1, kin = CN.pop(t, t0, 2.2, 0.5), kout = t1 == null ? 1 : 1 - ease(CN.P(t, t1, 0.25));
    const k = Math.max(0, kin) * kout; if (k <= 0.002) return;
    const sw = (o.sway ?? 1) * 6, lx = x + nz(t * 0.4 + 1) * sw, ly = y + nz(t * 0.37 + 4) * sw;
    // pointer to the target
    if (o.target) {
      const [tx, ty] = o.target, a = clamp((t - t0 - 0.1) / 0.3) * kout;
      if (a > 0) { K.save(); K.globalAlpha = a;
        const ang = Math.atan2(ty - ly, tx - lx), d = Math.hypot(tx - lx, ty - ly);
        if (d > r * k) { const px = Math.cos(ang + Math.PI / 2), py = Math.sin(ang + Math.PI / 2), ex = lx + Math.cos(ang) * r * k * 0.98, ey = ly + Math.sin(ang) * r * k * 0.98;
          K.beginPath(); K.moveTo(ex + px * r * k * 0.18, ey + py * r * k * 0.18); K.lineTo(tx, ty); K.lineTo(ex - px * r * k * 0.18, ey - py * r * k * 0.18); K.closePath(); K.fillStyle = rgba('#ffffff', 0.18); K.fill();
          K.strokeStyle = rgba('#ffffff', 0.7); K.lineWidth = 3; K.stroke(); }
        K.strokeStyle = o.rim || C.red; K.lineWidth = 5; ell(K, tx, ty, 18, 18); K.stroke(); K.fillStyle = '#fff'; ell(K, tx, ty, 5, 5); K.fill();
        K.restore(); }
    }
    K.save(); K.translate(lx, ly); K.scale(k, k);
    K.save(); K.fillStyle = 'rgba(20,10,25,0.4)'; K.filter = 'blur(14px)'; ell(K, 12, 22, r + 10, r + 10); K.fill(); K.restore();
    K.save(); ell(K, 0, 0, r, r); K.clip(); K.fillStyle = '#f5ecd9'; K.fillRect(-r, -r, r * 2, r * 2);
    if (fn) { try { fn(K, r, t); } catch (e) { console.error('lens: ' + e.message); } }
    // glass shine
    const g = K.createLinearGradient(-r, -r, r, r); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.12)'); K.fillStyle = g; K.fillRect(-r, -r, r * 2, r * 2);
    K.restore();
    ell(K, 0, 0, r + 9, r + 9); K.lineWidth = 18; K.strokeStyle = o.rim || C.red; K.stroke();
    ell(K, 0, 0, r + 18, r + 18); stroke(K, 4.5); ell(K, 0, 0, r, r); stroke(K, 4.5);
    K.strokeStyle = rgba('#ffffff', 0.55); K.lineWidth = 5; K.beginPath(); K.arc(0, 0, r + 9, -2.6, -1.9); K.stroke();
    K.restore();
  };
  // layered cross-section: list from top to bottom inside the lens
  CN.layers = (K, r, t, list, o = {}) => {
    const press = o.press || 0, W2 = r * 1.05;
    const dip = xx => press * (o.dip ?? 70) * Math.exp(-(xx * xx) / (2 * Math.pow(r * 0.42, 2)));
    let y0 = -r - 2, tot = list.reduce((a, b) => a + (b.h || 0), 0), scale = (2 * r + 4) / Math.max(1, tot);
    if (o.fit === false) scale = 1;
    const edge = (yy, xx, k) => yy + dip(xx) * k;
    const kOf = i => 1 - i / list.length * 0.6;
    for (let i = 0; i < list.length; i++) {
      const L = list[i], h = (L.h || 0) * scale, y1 = y0 + h, k0 = kOf(i), k1 = kOf(i + 1);
      const top = [], bot = [];
      for (let xx = -W2; xx <= W2; xx += 12) { const wob = Math.sin(xx * (L.freq ?? 0.03) + i * 2 + (L.phase || 0)) * (L.wave ?? 3); top.push([xx, edge(y0, xx, k0) + (i ? wob : 0)]); const N = list[i + 1]; bot.push([xx, edge(y1, xx, k1) + (N ? Math.sin(xx * (N.freq ?? 0.03) + (i + 1) * 2 + (N.phase || 0)) * (N.wave ?? 3) : 0)]); }
      K.save(); K.beginPath(); top.forEach((p, j) => K[j ? 'lineTo' : 'moveTo'](p[0], p[1])); for (let j = bot.length - 1; j >= 0; j--) K.lineTo(bot[j][0], bot[j][1]); K.closePath();
      const col = L.col || '#e6c46a'; const g = K.createLinearGradient(0, y0, 0, y1 + 40); g.addColorStop(0, lt(col, 0.1)); g.addColorStop(1, dk(col, 0.1)); K.fillStyle = g; K.fill();
      K.clip();
      const R = prng(31 + i * 17), cy = (xx, u) => lp(edge(y0, xx, k0), edge(y1, xx, k1), u);
      if (L.kind === 'dots') { for (let n = 0; n < 40; n++) { const xx = (R() * 2 - 1) * W2, u = R(); K.fillStyle = rgba(dk(col, 0.25), 0.55); ell(K, xx, cy(xx, u), 4 + R() * 9, 3 + R() * 6, R() * 3); K.fill(); } }
      else if (L.kind === 'cells') { const cs = L.size || 26; for (let yy = 0; yy < 1; yy += cs * 1.5 / Math.max(10, h)) for (let xx = -W2; xx < W2; xx += cs * 1.7) { const ox = xx + (R() - 0.5) * 10 + (Math.round(yy * 10) % 2) * cs * 0.8, rr2 = cs * (0.65 + R() * 0.35);
          ell(K, ox, cy(ox, yy + 0.18), rr2, rr2 * 0.82); K.fillStyle = lt(col, 0.18); K.fill(); K.strokeStyle = rgba(dk(col, 0.3), 0.8); K.lineWidth = 2.5; K.stroke(); } }
      else if (L.kind === 'fibers') { K.strokeStyle = rgba(L.col2 || dk(col, 0.25), 0.7); K.lineWidth = 3; for (let u = 0.15; u < 1; u += 0.2) { K.beginPath(); for (let xx = -W2; xx <= W2; xx += 12) K[xx === -W2 ? 'moveTo' : 'lineTo'](xx, cy(xx, u) + Math.sin(xx * 0.05 + u * 9) * 2); K.stroke(); } }
      else if (L.kind === 'flow') {
        const fl = (o.flow ?? 1) * (1 - press * 0.92), cc = mix(L.col2 || '#c1121f', '#4d1a2a', press * 0.9);
        K.strokeStyle = rgba(dk(col, 0.25), 0.6); K.lineWidth = 2.5; for (const u of [0.2, 0.8]) { K.beginPath(); for (let xx = -W2; xx <= W2; xx += 12) K[xx === -W2 ? 'moveTo' : 'lineTo'](xx, cy(xx, u)); K.stroke(); }
        for (let n = 0; n < 26; n++) { const base = R() * 2 * W2, u = 0.3 + R() * 0.4, xx = ((base + t * 120 * fl * (L.dir ?? 1)) % (2 * W2) + 2 * W2) % (2 * W2) - W2;
          ell(K, xx, cy(xx, u), 8, 5.5, 0.2); K.fillStyle = cc; K.fill(); K.strokeStyle = rgba(dk(cc, 0.4), 0.9); K.lineWidth = 2; K.stroke(); K.fillStyle = rgba('#ffffff', 0.25); ell(K, xx - 2, cy(xx, u) - 1.5, 3, 1.5); K.fill(); }
      } else if (L.kind === 'grains') { for (let n = 0; n < 60; n++) { const xx = (R() * 2 - 1) * W2, u = R(); K.fillStyle = rgba(R() > 0.5 ? dk(col, 0.3) : lt(col, 0.3), 0.7); ell(K, xx, cy(xx, u), 3 + R() * 4, 3 + R() * 4); K.fill(); } }
      K.restore();
      // boundary line
      K.beginPath(); top.forEach((p, j) => K[j ? 'lineTo' : 'moveTo'](p[0], p[1])); stroke(K, i ? 3 : 0.01, rgba(INK, 0.55));
      y0 = y1;
    }
    if (o.crack) { const c = clamp(o.crack), cyy = (o.crackY ?? 0.32) * r; K.save(); K.beginPath(); const pts = [[-10, -40], [12, -14], [-8, 4], [14, 30], [-4, 50]]; pts.forEach(([px, py], j) => { const q = [px * 1.4, cyy + py * c]; K[j ? 'lineTo' : 'moveTo'](q[0], q[1]); }); stroke(K, 8, INK); K.beginPath(); pts.forEach(([px, py], j) => { const q = [px * 1.4, cyy + py * c]; K[j ? 'lineTo' : 'moveTo'](q[0], q[1]); }); stroke(K, 3.5, '#ffd9cc'); K.restore(); }
  };
  CN.skin = (K, r, t, o = {}) => CN.layers(K, r, t, [
    { h: 80, col: o.air || '#efe2c4', kind: 'dots', wave: 0 },
    { h: 22, col: '#f6dcc0', kind: 'flat' },
    { h: 70, col: '#e9c75a', kind: 'cells', size: 20 },
    { h: 18, col: '#e7a0a3', kind: 'fibers' },
    { h: 38, col: '#e8a3a6', kind: 'flow', col2: '#c1121f' },
    { h: 20, col: '#d98d93', kind: 'fibers' },
    { h: 14, col: '#f2d3b3', kind: 'flat' },
    { h: 90, col: o.under || '#6f8fc4', kind: 'flat', wave: 0 },
  ], o);
  CN.vessel = (K, r, t, o = {}) => {
    const col = o.col || '#c1121f', wall = o.wall || '#e8a3a6', fl = (o.flow ?? 1) * (1 - (o.clog || 0) * 0.95), hh = r * 0.42;
    K.fillStyle = o.bg || '#f2d3b3'; K.fillRect(-r, -r, 2 * r, 2 * r);
    rr(K, -r * 1.2, -hh - 22, r * 2.4, hh * 2 + 44, 30); shade(K, wall, 0, -hh, 0, hh, { lw: 4 });
    rr(K, -r * 1.2, -hh, r * 2.4, hh * 2, 20); shade(K, dk(o.liquid || '#f3c1b8', 0.02), 0, -hh, 0, hh, { lw: 3.5 });
    if (o.clog) { K.fillStyle = '#e8d27a'; K.beginPath(); K.moveTo(-r * 0.4, -hh); K.quadraticCurveTo(0, -hh + hh * 1.6 * o.clog, r * 0.4, -hh); K.closePath(); K.fill(); stroke(K, 3.5); }
    for (let n = 0; n < 22; n++) { const base = hs(n * 3.1) * 2.4 * r, yy = (hs(n * 7.7) * 2 - 1) * hh * 0.7, xx = ((base + t * 160 * fl * (o.dir ?? 1)) % (2.4 * r) + 2.4 * r) % (2.4 * r) - 1.2 * r;
      ell(K, xx, yy, 13, 9, 0.3); shade(K, col, xx - 13, yy - 9, xx + 13, yy + 9, { lw: 2.5 }); }
  };

  // ═════════════ side view ═════════════
  CN.sideBed = (K, x, y, w, o = {}) => {
    const t = o.t || 0, sk = skinCol(o.skin), top = o.top || C.coral, sink = o.sink ?? 0.4, xr = o.xray || 0;
    const my = y, mh = 170;
    // frame
    rr(K, x - 20, my + mh - 10, w + 40, 70, 10); shade(K, o.frame || C.wood, x, my + mh, x, my + mh + 60, { lw: 5 });
    // mattress (with a dip under hip and shoulders)
    const hipX = x + w * 0.52, shX = x + w * 0.25, heelX = x + w * 0.9, headX = x + w * 0.1;
    const dipAt = xx => sink * (26 * Math.exp(-Math.pow((xx - hipX) / 70, 2)) + 16 * Math.exp(-Math.pow((xx - shX) / 60, 2)) + 10 * Math.exp(-Math.pow((xx - heelX) / 30, 2)));
    K.beginPath(); K.moveTo(x, my + mh); K.lineTo(x, my + 14); for (let xx = x; xx <= x + w; xx += 8) K.lineTo(xx, my + dipAt(xx)); K.lineTo(x + w, my + 14); K.lineTo(x + w, my + mh); K.closePath();
    shade(K, o.mattress || '#6f8fc4', x, my, x, my + mh, { lw: 5 });
    K.strokeStyle = rgba('#ffffff', 0.18); K.lineWidth = 3; for (let i = 1; i < 6; i++) { K.beginPath(); K.moveTo(x + i * w / 6, my + 30); K.lineTo(x + i * w / 6, my + mh - 10); K.stroke(); }
    // sheet line
    K.beginPath(); for (let xx = x; xx <= x + w; xx += 8) K[xx === x ? 'moveTo' : 'lineTo'](xx, my + dipAt(xx) - 2); stroke(K, 14, '#f4ecdc'); K.beginPath(); for (let xx = x; xx <= x + w; xx += 8) K[xx === x ? 'moveTo' : 'lineTo'](xx, my + dipAt(xx) - 2); stroke(K, 3.5);
    // pillow
    ell(K, headX + 10, my - 30, 110, 40); shade(K, '#fbf6ea', headX - 100, my - 70, headX + 120, my + 10, { lw: 4.5 });
    // body in profile, lying on its back
    const base = xx => my + dipAt(xx) - 6, bp = (xx, up) => [xx, base(xx) - up];
    const P = [bp(shX - 70, 30), bp(shX - 40, 92), bp(shX + 60, 104), bp(hipX - 40, 96), bp(hipX + 30, 100), bp(hipX + 90, 70), bp(x + w * 0.74, 62), bp(heelX - 30, 50), bp(heelX + 10, 74), bp(heelX + 30, 64), bp(heelX + 26, 4), bp(hipX + 30, 0), bp(shX, 0)];
    K.beginPath(); K.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; K.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } K.closePath();
    shade(K, o.bottom || '#e9e3d6', x, my - 120, x, my, { lw: 4.5 });
    // shirt over the torso
    K.save(); K.clip(); K.fillStyle = top; K.fillRect(shX - 90, my - 140, hipX - shX + 100, 160); K.fillStyle = rgba('#000', 0.1); K.fillRect(shX - 90, my - 30, hipX - shX + 100, 40); K.restore();
    K.beginPath(); K.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; K.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } K.closePath(); stroke(K, 4.5);
    // feet
    ell(K, heelX + 24, base(heelX) - 60, 16, 36, -0.2); shade(K, sk, heelX, base(heelX) - 100, heelX + 40, base(heelX) - 20, { lw: 4 });
    // head in profile
    const hx = headX + 50, hy = base(hx) - 66;
    ell(K, hx, hy, 58, 54); shade(K, sk, hx - 58, hy - 54, hx + 58, hy + 54, { lw: 4.5 });
    K.beginPath(); K.moveTo(hx + 10, hy - 54); K.quadraticCurveTo(hx - 60, hy - 64, hx - 58, hy + 14); K.quadraticCurveTo(hx - 30, hy - 10, hx + 18, hy - 36); K.closePath(); shade(K, hairCol(o.hairCol), hx - 60, hy - 60, hx + 20, hy, { lw: 4 });
    K.beginPath(); K.moveTo(hx + 54, hy - 6); K.lineTo(hx + 72, hy + 4); K.lineTo(hx + 54, hy + 12); fill(K, sk); stroke(K, 4);
    K.beginPath(); K.arc(hx + 30, hy - 8, 9, 0.1 * Math.PI, 0.9 * Math.PI); stroke(K, 4);
    // x-ray bones
    if (xr > 0) { K.save(); K.globalAlpha = xr; K.strokeStyle = '#fff8ea'; K.lineWidth = 9; K.lineCap = 'round';
      K.beginPath(); K.moveTo(shX - 40, base(shX) - 40); K.lineTo(heelX - 10, base(heelX) - 36); K.stroke();
      for (let i = 0; i < 7; i++) { const rx = shX - 20 + i * 22; K.beginPath(); K.arc(rx, base(rx) - 40, 40, -Math.PI * 0.95, -Math.PI * 0.15); K.stroke(); }
      ell(K, hipX + 10, base(hipX) - 34, 34, 24); K.stroke(); K.restore(); }
    return { head: [hx, hy], shoulder: [shX, base(shX)], hip: [hipX, base(hipX)], heel: [heelX + 18, base(heelX)], dip: dipAt };
  };

  // ═════════════ captions ═════════════
  CN.capStyle = {}; CN.capEm = {}; CN.capSwap = {}; CN.capHide = null; CN.capY = null;
  const isNum = s => /\d/.test(s);
  function capWord(i) {
    if (CN.capSwap && CN.capSwap[i] != null) return CN.capSwap[i];
    return String(WORDS[i].w).replace(/^[«"“(¿¡]+|[»"”),;:]+$/g, '').replace(/[.]+$/, '');
  }
  function isEm(i) {
    if (CN.capEm && CN.capEm[i]) return true;
    const w = (typeof cleanWord === 'function' ? cleanWord(i) : WORDS[i].w).toLowerCase();
    if (isNum(w)) return true;
    if (typeof isStopWord === 'function' && isStopWord(w)) return false;
    return w.length >= 7;
  }
  CN.captions = (K, t) => {
    if (typeof WORDS === 'undefined' || !WORDS.length) return;
    if (CN.capHide && CN.capHide(t)) return;
    const S = Object.assign({ y: 1300, size: 96, em: 1.22, lead: 0.04 }, CN.capStyle);
    let i = -1; for (let k = 0; k < WORDS.length; k++) { if (WORDS[k].s - S.lead <= t) i = k; else break; }
    if (i < 0) return;
    const w = WORDS[i], nx = WORDS[i + 1], end = nx ? Math.min(nx.s - S.lead, w.e + 0.6) : w.e + 0.5;
    if (t > end) return;
    const str = capWord(i); if (!str) return;
    const dt = t - (w.s - S.lead), k = 0.82 + 0.18 * spr(dt, 3.2, 0.45), em = isEm(i) ? S.em : 1;
    let size = S.size * em; K.font = `900 ${size}px ${FONT}`; const tw = K.measureText(str).width; if (tw > 920) size *= 920 / tw;
    const y = CN.capY ? CN.capY(t) : S.y;
    K.save(); K.globalAlpha = clamp(dt / 0.05); CN.word(K, str, 540, y - (1 - clamp(dt / 0.12)) * 12, size, k); K.restore();
  };
})();
