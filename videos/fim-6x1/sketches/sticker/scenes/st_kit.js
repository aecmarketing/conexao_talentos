// ═══════════════════════ st_kit.js · format "sticker" · DIE-CUT STICKER kit (window.ST) ═══════════════════════
// Everything is a sticker: flat vector art cut out with a thick white border and a soft shadow, slapped, peeled on, bounced and
// peeled off a saturated background. Even the captions are word stickers. Pure functions of t. Draw on K in SCREEN space from
// back(); captions from top() with ST.captions(K, t). reel.json: "captions": false, "presenter": false, "chrome": false.
//
// ── FONTS ── Anton (big words), Nunito 900 (labels, captions). ST.font(size, w, fam)
//
// ── BACKGROUND ──
//    ST.bg(K, t, o)                   saturated colour + a quiet pattern drifting. o: { col, col2, pattern: 'dots'|'grid'|'stripes'|
//                                     'stars'|'checker'|null, drift: 1 }
//    ST.pal / ST.bgs                  palette and 6 ready background colours (pink, teal, yellow, violet, orange, lime)
//
// ── STICKERS ──
//    ST.sticker(K, key, art, x, y, o) a die-cut sticker. art(c) draws the artwork centred on 0,0 inside o.size [w, h] (default
//                                     [300, 300]); it is rendered once (cached by key) with a white border o.border (16) and a thin
//                                     grey edge. o: { t, t0 (enters), mode: 'slap'|'peel'|'drop'|'pop'|'none', from: 'tl'|'tr'|'bl'|'br'
//                                     (peel corner), out: t1, outMode: 'peel'|'fly'|'pop', s: scale, rot (deg), idle: 1 (wobble),
//                                     curl: 0..1 (a lifted corner), shine: true, shadow: 1 }
//                                     returns 0..1 (how stuck it is) — 0 = not on screen
//    ST.word(K, str, x, y, o)         a text sticker (Anton by default): o: { t, t0, size: 120, col, col2 (inner outline), fam, w,
//                                     mode, rot, out, ... same as sticker } — a two-tone word cut out with the white border
//    ST.label(K, str, x, y, o)        a rounded label sticker with text (o: { size: 54, bg, col, ... })
//    ST.art.<name>(c, s, o)           ready artwork to pass to ST.sticker (draw at scale s): star heart bolt fire thumb smile wow sad
//                                     cool check cross question bang arrow bubble bill coin clock phone bulb rocket crown eye
//                                     battery cup pizza cloud sun rainbow gift trophy lock search calendar chart sparkle moon plant
//                                     o: { col, col2 } recolours most of them
//    ST.cache(key, w, h, fn)          your own cached canvas (for very complex art)
//
// ── MOTION + MARKS ──
//    ST.bounce(t, t0, amp)            0-based offset for a sticker that hops on a word (use on y)
//    ST.wiggle(t, t0)                 small rotation (deg) shake for a word
//    ST.burst(K, x, y, dt, o)         little sparkle lines popping around a sticker (o: { col, n, r })
//    ST.dots(K, x0, y0, x1, y1, t, o) dotted path that draws itself (o: { t0, dur, col })
//
// ── TRANSITION ──
//    ST.peelAway(K, t, t0, drawOld, o) the whole old frame peels away like a giant sticker from a corner (0.55 s) and shows what you
//                                     drew underneath. drawOld(ctx) draws the old scene frozen (cached). Call it LAST in back().
//                                     o: { dur, from: 'br' }
//    ST.snap(key, fn)                 cached 1080x1920 canvas of fn(ctx)
//
// ── CAPTIONS ── ST.captions(K, t) in every scene's top(): each spoken word lands as its own small white-bordered word sticker in
//    a centred block at the top (slap + random tilt), the key word bigger on an accent sticker. Phrases split on punctuation,
//    pauses, 5 words and scene cuts. ST.capStyle = { y: 150, size: 64, maxW: 900, em: '#ffd23f', ink } · ST.capEm / ST.capNoEm /
//    ST.capBreak = { wordIdx: true } · ST.capHide(t)
//
// Seeded randomness only (ST.rng); nothing reads the clock.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const ST = window.ST = {};
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, u) => a + (b - a) * u;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  ST.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const spr = (dt, f = 2.4, z = 0.38) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const ring = (dt, f = 3, k = 6) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const eo = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  ST.spr = spr; ST.ring = ring; ST.nz = nz; ST.hs = hs;
  const pal = ST.pal = { ink: '#1f1a2e', white: '#ffffff', red: '#ff3b5c', pink: '#ff6fae', orange: '#ff8a1f', yellow: '#ffd23f', lime: '#a6e22e', green: '#1fbf75', teal: '#14c4c4', blue: '#3a7bff', violet: '#7b4dff', brown: '#a8643a', skin: '#ffc89a', grey: '#cfcbe0' };
  ST.bgs = { pink: '#ff6fae', teal: '#18b9c4', yellow: '#ffc928', violet: '#6a4cff', orange: '#ff7a2f', lime: '#8fd63a' };
  ST.font = (size, weight = 900, fam = 'Nunito') => `${weight} ${size}px ${fam}, Fallback, sans-serif`;
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__st) {
      const wrapped = function (k, src) {
        if (k === '__stfonts') return Promise.all(['900 100px Nunito', '800 100px Nunito', '100px Anton'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__st = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__stfonts')) ASSETS.push(['__stfonts', '']);
  } catch (e) { console.warn('st_kit fonts: ' + e.message); }

  const ell = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), r, 0, TAU); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); };
  const ink = (c, fill, lw = 7, col = pal.ink) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; if (k < 1) { r *= k; g *= k; b *= k; } else { r += (255 - r) * (k - 1); g += (255 - g) * (k - 1); b += (255 - b) * (k - 1); } return `rgb(${r | 0},${g | 0},${b | 0})`; };
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const txt = (c, s, x, y, size, o = {}) => { c.font = ST.font(size, o.w || 900, o.fam); c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.sc || pal.ink; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = o.col || pal.ink; c.fillText(s, x, y); };
  ST.ell = ell; ST.rr = rr; ST.ink = ink; ST.shade = shade; ST.poly = poly; ST.text = txt;

  // ═════════════ BACKGROUND ═════════════
  ST.bg = (c, t, o = {}) => {
    const col = o.col || ST.bgs.pink, c2 = o.col2 || shade(col, 1.12), pat = o.pattern === undefined ? 'dots' : o.pattern, dr = (o.drift === undefined ? 1 : o.drift) * t * 18;
    c.save(); c.fillStyle = col; c.fillRect(-100, -100, 1280, 2120);
    const g = c.createRadialGradient(540, 820, 100, 540, 900, 1300); g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0.12)'); c.fillStyle = g; c.fillRect(-100, -100, 1280, 2120);
    c.fillStyle = c2; c.strokeStyle = c2;
    if (pat === 'dots') { for (let y = -60; y < 2000; y += 70) for (let x = -60 + ((y / 70) % 2) * 35; x < 1140; x += 70) { ell(c, x + dr % 70, y + dr % 70, 7, 7); c.fill(); } }
    else if (pat === 'grid') { c.lineWidth = 3; for (let x = -80; x < 1160; x += 80) { c.beginPath(); c.moveTo(x + dr % 80, -100); c.lineTo(x + dr % 80, 2020); c.stroke(); } for (let y = -80; y < 2000; y += 80) { c.beginPath(); c.moveTo(-100, y + dr % 80); c.lineTo(1180, y + dr % 80); c.stroke(); } }
    else if (pat === 'stripes') { c.save(); c.translate(540, 960); c.rotate(-30 * D); for (let x = -1600; x < 1600; x += 90) c.fillRect(x + dr % 90, -1600, 40, 3200); c.restore(); }
    else if (pat === 'stars') { for (let y = -40, k = 0; y < 2000; y += 110, k++) for (let x = -40 + (k % 2) * 55; x < 1140; x += 110) { c.save(); c.translate(x, y + dr % 110); c.rotate(t * 0.3 + x); ST.starPath(c, 0, 0, 14, 0.45); c.fill(); c.restore(); } }
    else if (pat === 'checker') { for (let y = -120, k = 0; y < 2000; y += 120, k++) for (let x = -120 + (k % 2) * 120; x < 1200; x += 240) c.fillRect(x + dr % 240, y, 120, 120); }
    c.restore();
  };
  ST.starPath = (c, x, y, r, k = 0.45, n = 5) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i / (n * 2) * TAU, rr2 = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); };

  // ═════════════ STICKER CACHE (die-cut) ═════════════
  const CACHE = {};
  ST.cache = (key, w, h, fn) => { if (!CACHE[key]) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h); const x = cv.getContext('2d'); fn(x); CACHE[key] = cv; } return CACHE[key]; };
  function cut(key, art, size, border) {
    const k = 'cut|' + key + '|' + border;
    if (CACHE[k]) return CACHE[k];
    const [w, h] = size, pad = border + 24, W = Math.ceil(w + pad * 2), H = Math.ceil(h + pad * 2);
    const A = document.createElement('canvas'); A.width = W; A.height = H; const a = A.getContext('2d'); a.translate(W / 2, H / 2); art(a);
    // white silhouette = artwork dilated by `border`
    const S = document.createElement('canvas'); S.width = W; S.height = H; const s = S.getContext('2d');
    const N = 36; for (let i = 0; i < N; i++) { const an = i / N * TAU; s.drawImage(A, Math.cos(an) * border, Math.sin(an) * border); } for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; s.drawImage(A, Math.cos(an) * border * 0.5, Math.sin(an) * border * 0.5); }
    s.drawImage(A, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#ffffff'; s.fillRect(0, 0, W, H);
    // edge: a thin grey line around the white
    const E = document.createElement('canvas'); E.width = W; E.height = H; const e = E.getContext('2d');
    for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; e.drawImage(S, Math.cos(an) * 2.5, Math.sin(an) * 2.5); } e.globalCompositeOperation = 'source-in'; e.fillStyle = 'rgba(31,26,46,0.22)'; e.fillRect(0, 0, W, H);
    e.globalCompositeOperation = 'source-over'; e.drawImage(S, 0, 0);
    // inner soft shade on the white rim (bottom-right)
    e.save(); e.globalCompositeOperation = 'source-atop'; const g = e.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(160,150,190,0.25)'); e.fillStyle = g; e.fillRect(0, 0, W, H); e.restore();
    e.drawImage(A, 0, 0);
    // back side (for peel flaps): the silhouette in a pale grey with a sheen
    const B = document.createElement('canvas'); B.width = W; B.height = H; const b = B.getContext('2d'); b.drawImage(S, 0, 0); b.globalCompositeOperation = 'source-in';
    const gb = b.createLinearGradient(0, 0, W, H); gb.addColorStop(0, '#f4f2fa'); gb.addColorStop(0.5, '#dcd8e8'); gb.addColorStop(1, '#f7f6fb'); b.fillStyle = gb; b.fillRect(0, 0, W, H);
    // shadow source = silhouette tinted dark
    const SH = document.createElement('canvas'); SH.width = W; SH.height = H; const sh = SH.getContext('2d'); sh.drawImage(S, 0, 0); sh.globalCompositeOperation = 'source-in'; sh.fillStyle = 'rgba(31,26,46,1)'; sh.fillRect(0, 0, W, H);
    return (CACHE[k] = { img: E, back: B, sil: SH, W, H });
  }
  const CORNER = { tl: [-1, -1], tr: [1, -1], bl: [-1, 1], br: [1, 1] };
  let SCR = null; const scratch = (w, h) => { if (!SCR || SCR.width < w || SCR.height < h) { SCR = document.createElement('canvas'); SCR.width = Math.max(w, SCR ? SCR.width : 0); SCR.height = Math.max(h, SCR ? SCR.height : 0); } return SCR; };
  // draws a cut sticker (centred at 0,0) with `a` applied fraction peeled from corner `from` (1 = flat)
  function drawPeel(c, C, a, from, shadowK) {
    const W = C.W, H = C.H, [fx, fy] = CORNER[from] || CORNER.br;
    if (a >= 0.999) { c.drawImage(C.img, -W / 2, -H / 2); return; }
    // direction from the far corner (stuck first) to the peeled corner
    let dx = fx * W, dy = fy * H; const L = Math.hypot(dx, dy); dx /= L; dy /= L;
    const start = -L / 2, s = start + L * a; // fold position along d, measured from the centre
    const big = 4000;
    const half = (sign) => { const px = dx * s, py = dy * s, nx = -dy, ny = dx; c.beginPath(); c.moveTo(px + nx * big, py + ny * big); c.lineTo(px - nx * big, py - ny * big); c.lineTo(px - nx * big + sign * dx * big, py - ny * big + sign * dy * big); c.lineTo(px + nx * big + sign * dx * big, py + ny * big + sign * dy * big); c.closePath(); };
    c.save(); half(-1); c.clip(); c.drawImage(C.img, -W / 2, -H / 2); c.restore();
    // the flap: the not-yet-stuck part, mirrored over the fold line, showing its back
    const k2 = s; c.save();
    c.transform(1 - 2 * dx * dx, -2 * dx * dy, -2 * dx * dy, 1 - 2 * dy * dy, 2 * k2 * dx, 2 * k2 * dy);
    half(1); c.clip();
    // the back, with a fold shade, composed off-screen so the shade stays on the flap
    const tmp = scratch(W, H), x = tmp.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.drawImage(C.back, 0, 0);
    x.globalCompositeOperation = 'source-atop'; const gx = dx * s + W / 2, gy = dy * s + H / 2, gr = x.createLinearGradient(gx, gy, gx + dx * 160, gy + dy * 160); gr.addColorStop(0, 'rgba(120,110,150,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    c.save(); c.shadowColor = `rgba(31,26,46,${0.35 * shadowK})`; c.shadowBlur = 24; c.shadowOffsetX = -dx * 10; c.shadowOffsetY = -dy * 10 + 8; c.drawImage(tmp, 0, 0, W, H, -W / 2, -H / 2, W, H); c.restore();
    c.restore();
  }
  ST.sticker = (c, key, art, x, y, o = {}) => {
    const t = o.t || 0, t0 = o.t0 === undefined ? -1 : o.t0, lt = t - t0; if (lt < 0) return 0;
    const C = cut(key, art, o.size || [300, 300], o.border === undefined ? 16 : o.border);
    const mode = o.mode || 'slap', s0 = o.s || 1;
    let sc = 1, rot = (o.rot || 0) * D, a = 1, alpha = 1, lift = 0, oy = 0, ox = 0;
    if (mode === 'slap') { const u = cl(lt / 0.12); sc = lt < 0.12 ? lp(1.7, 0.94, eio(u)) : 1 - ring(lt - 0.12, 4, 8) * 0.07; rot += (1 - eo(u)) * 14 * D; lift = (1 - eo(u)) * 30; alpha = cl(lt / 0.05); }
    else if (mode === 'peel') { a = eio(cl(lt / 0.42)); }
    else if (mode === 'drop') { const p = spr(lt, 2.6, 0.42); oy = -(1 - p) * 700; rot += (1 - cl(p)) * 30 * D; lift = (1 - cl(p)) * 40; }
    else if (mode === 'pop') { sc = cl(spr(lt, 3.2, 0.42), 0, 1.3); }
    // idle life
    const idle = o.idle === undefined ? 1 : o.idle;
    rot += idle * Math.sin(t * 1.7 + x * 0.013) * 1.6 * D; oy += idle * Math.sin(t * 2.1 + y * 0.01) * 4;
    if (o.out !== undefined && t > o.out) { const u = cl((t - o.out) / 0.4), om = o.outMode || 'peel';
      if (om === 'peel') a = Math.min(a, 1 - eio(u)); else if (om === 'fly') { oy -= eio(u) * 1600; rot += eio(u) * 40 * D; lift = eio(u) * 50; } else { sc *= 1 - eio(u); }
      if (u >= 1) return 0; }
    if (a <= 0.001) return 0;
    c.save(); c.translate(x + ox, y + oy); c.rotate(rot); c.scale(s0 * sc, s0 * sc); c.globalAlpha *= alpha;
    // shadow
    const shK = o.shadow === undefined ? 1 : o.shadow;
    if (shK > 0 && a > 0.98) { c.save(); c.globalAlpha *= 0.32 * shK; c.filter = `blur(${8 + lift * 0.5}px)`; c.drawImage(C.sil, -C.W / 2 + 6 + lift * 0.6, -C.H / 2 + 12 + lift); c.restore(); }
    else if (shK > 0) { c.save(); c.globalAlpha *= 0.25 * shK; c.filter = 'blur(8px)'; const [fx, fy] = CORNER[o.from || 'br']; c.beginPath(); /* shadow only under the stuck part */ c.restore(); }
    drawPeel(c, C, a, o.from || 'br', shK);
    // curl: a small lifted corner
    if (o.curl && a > 0.99) { const cr = 60 * o.curl, [fx, fy] = CORNER[o.curlFrom || 'tr'];
      c.save(); c.translate(fx * (C.W / 2 - 40), fy * (C.H / 2 - 40)); c.beginPath(); c.moveTo(-fx * cr, 0); c.quadraticCurveTo(0, 0, 0, -fy * cr); c.lineTo(-fx * cr * 0.2, -fy * cr * 0.2); c.closePath(); c.fillStyle = '#e9e6f2'; c.fill(); c.restore(); }
    // shine sweep
    if (o.shine !== false && a > 0.99) { const ph = ((t + hs(x) * 3) % 3.2) / 0.7; if (ph < 1) {
      const tmp = scratch(C.W, C.H), x2 = tmp.getContext('2d'); x2.setTransform(1, 0, 0, 1, 0, 0); x2.globalCompositeOperation = 'source-over'; x2.clearRect(0, 0, tmp.width, tmp.height); x2.drawImage(C.sil, 0, 0);
      x2.globalCompositeOperation = 'source-in'; x2.translate(C.W / 2, C.H / 2); x2.rotate(-0.4); const sx = lp(-C.W, C.W, ph); x2.fillStyle = 'rgba(255,255,255,0.4)'; x2.fillRect(sx - 40, -C.H * 2, 80, C.H * 4);
      c.drawImage(tmp, 0, 0, C.W, C.H, -C.W / 2, -C.H / 2, C.W, C.H); } }
    c.restore();
    return a;
  };
  ST.word = (c, str, x, y, o = {}) => {
    const size = o.size || 120, fam = o.fam || 'Anton', w = o.w || (fam === 'Anton' ? 400 : 900), col = o.col || pal.yellow, col2 = o.col2 || pal.ink;
    const MC = ST._mc || (ST._mc = document.createElement('canvas').getContext('2d')); MC.font = ST.font(size, w, fam);
    const tw = MC.measureText(str).width, th = size * 1.15;
    const key = `w|${str}|${size}|${fam}|${col}|${col2}|${o.rotIn || 0}`;
    return ST.sticker(c, key, x2 => { x2.font = ST.font(size, w, fam); x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.lineJoin = 'round';
      x2.lineWidth = size * 0.16; x2.strokeStyle = col2; x2.strokeText(str, 0, size * 0.04); x2.fillStyle = col; x2.fillText(str, 0, size * 0.04);
      if (o.shadowText !== false) { x2.save(); x2.globalCompositeOperation = 'source-atop'; x2.fillStyle = 'rgba(255,255,255,0.25)'; x2.fillRect(-tw, -th / 2, tw * 2, th * 0.32); x2.restore(); }
    }, x, y, Object.assign({}, o, { size: [tw + size * 0.2, th], border: o.border || Math.max(10, size * 0.12) }));
  };
  ST.label = (c, str, x, y, o = {}) => {
    const size = o.size || 54, MC = ST._mc || (ST._mc = document.createElement('canvas').getContext('2d')); MC.font = ST.font(size, 900);
    const tw = MC.measureText(str).width, w = tw + size * 1.0, h = size * 1.5, bg = o.bg || pal.white, col = o.col || pal.ink;
    return ST.sticker(c, `l|${str}|${size}|${bg}|${col}`, x2 => { rr(x2, -w / 2, -h / 2, w, h, h / 2); ink(x2, bg, 6); txt(x2, str, 0, size * 0.04, size, { col }); }, x, y, Object.assign({}, o, { size: [w + 10, h + 10], border: o.border || 12 }));
  };

  // ═════════════ ART ═════════════
  const A = ST.art = {};
  const L = 8; // outline width
  A.star = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); ST.starPath(c, 0, 0, 130, 0.46); ink(c, o.col || pal.yellow, L); ST.starPath(c, -14, -16, 70, 0.46); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill(); c.restore(); };
  A.heart = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(0, 110); c.bezierCurveTo(-170, 10, -120, -130, 0, -60); c.bezierCurveTo(120, -130, 170, 10, 0, 110); c.closePath(); ink(c, o.col || pal.red, L); ell(c, -60, -40, 22, 14, -0.6); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fill(); c.restore(); };
  A.bolt = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); poly(c, [[30, -140], [-80, 20], [-10, 20], [-40, 140], [80, -30], [10, -30]]); ink(c, o.col || pal.yellow, L); c.restore(); };
  A.fire = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(0, 130); c.bezierCurveTo(-110, 130, -120, 20, -60, -40); c.quadraticCurveTo(-50, 10, -20, 10); c.quadraticCurveTo(-40, -90, 20, -140); c.quadraticCurveTo(10, -70, 60, -40); c.bezierCurveTo(130, 10, 110, 130, 0, 130); c.closePath(); ink(c, o.col || pal.orange, L);
    c.beginPath(); c.moveTo(0, 120); c.bezierCurveTo(-50, 120, -60, 60, -20, 20); c.quadraticCurveTo(-10, 50, 10, 40); c.quadraticCurveTo(60, 70, 0, 120); ink(c, pal.yellow, 0); c.restore(); };
  A.thumb = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); rr(c, -40, -20, 130, 140, 30); ink(c, o.col || pal.skin, L); c.beginPath(); c.moveTo(-40, -10); c.quadraticCurveTo(-60, -130, 0, -140); c.quadraticCurveTo(30, -130, 20, -20); ink(c, o.col || pal.skin, L); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(40, 15 + i * 34); c.lineTo(90, 15 + i * 34); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke(); } rr(c, -110, -10, 70, 140, 14); ink(c, o.col2 || pal.blue, L); c.restore(); };
  const face = (c, s, col, fn) => { c.save(); c.scale(s, s); ell(c, 0, 0, 130, 130); ink(c, col || pal.yellow, L); ell(c, -50, -50, 40, 24, -0.5); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fill(); fn(); c.restore(); };
  A.smile = (c, s = 1, o = {}) => face(c, s, o.col, () => { for (const sx of [-1, 1]) { ell(c, sx * 42, -24, 14, 22); c.fillStyle = pal.ink; c.fill(); } c.beginPath(); c.arc(0, 10, 66, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 12; c.strokeStyle = pal.ink; c.lineCap = 'round'; c.stroke(); for (const sx of [-1, 1]) { ell(c, sx * 80, 34, 20, 12); c.fillStyle = 'rgba(255,90,120,0.5)'; c.fill(); } });
  A.wow = (c, s = 1, o = {}) => face(c, s, o.col, () => { for (const sx of [-1, 1]) { ell(c, sx * 44, -26, 22, 28); ink(c, '#fff', 6); ell(c, sx * 44, -22, 11, 14); c.fillStyle = pal.ink; c.fill(); c.beginPath(); c.moveTo(sx * 20, -78); c.quadraticCurveTo(sx * 44, -96, sx * 70, -80); c.lineWidth = 9; c.strokeStyle = pal.ink; c.stroke(); } ell(c, 0, 56, 26, 34); ink(c, '#7a1f33', 7); });
  A.sad = (c, s = 1, o = {}) => face(c, s, o.col || '#8fc3ff', () => { for (const sx of [-1, 1]) { ell(c, sx * 42, -20, 13, 18); c.fillStyle = pal.ink; c.fill(); c.beginPath(); c.moveTo(sx * 20, -64); c.lineTo(sx * 70, -52 + 0 * sx); c.lineWidth = 8; c.strokeStyle = pal.ink; c.stroke(); } c.beginPath(); c.arc(0, 80, 50, 1.15 * Math.PI, 1.85 * Math.PI); c.lineWidth = 11; c.strokeStyle = pal.ink; c.stroke(); c.beginPath(); c.moveTo(60, 0); c.quadraticCurveTo(80, 40, 60, 50); c.quadraticCurveTo(40, 40, 60, 0); ink(c, '#bfe6ff', 5); });
  A.cool = (c, s = 1, o = {}) => face(c, s, o.col, () => { c.beginPath(); c.moveTo(-110, -40); c.lineTo(110, -40); c.lineTo(100, -30); c.quadraticCurveTo(70, 20, 20, -20); c.lineTo(-20, -20); c.quadraticCurveTo(-70, 20, -100, -30); c.closePath(); ink(c, pal.ink, 6); c.beginPath(); c.moveTo(-40, 50); c.quadraticCurveTo(10, 80, 50, 40); c.lineWidth = 11; c.strokeStyle = pal.ink; c.lineCap = 'round'; c.stroke(); });
  A.check = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); ell(c, 0, 0, 130, 130); ink(c, o.col || pal.green, L); c.beginPath(); c.moveTo(-64, 0); c.lineTo(-18, 48); c.lineTo(70, -50); c.lineWidth = 34; c.strokeStyle = pal.white; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.restore(); };
  A.cross = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); ell(c, 0, 0, 130, 130); ink(c, o.col || pal.red, L); c.beginPath(); c.moveTo(-55, -55); c.lineTo(55, 55); c.moveTo(55, -55); c.lineTo(-55, 55); c.lineWidth = 34; c.strokeStyle = pal.white; c.lineCap = 'round'; c.stroke(); c.restore(); };
  A.question = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); txt(c, '?', 0, 10, 300, { fam: 'Anton', w: 400, col: o.col || pal.violet, stroke: 16 }); c.restore(); };
  A.bang = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); txt(c, '!', 0, 10, 300, { fam: 'Anton', w: 400, col: o.col || pal.red, stroke: 16 }); c.restore(); };
  A.arrow = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); poly(c, [[-130, -40], [20, -40], [20, -100], [140, 0], [20, 100], [20, 40], [-130, 40]]); ink(c, o.col || pal.blue, L); c.restore(); };
  A.bubble = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.roundRect(-150, -100, 300, 180, 50); c.moveTo(-60, 78); c.lineTo(-90, 130); c.lineTo(-10, 78); ink(c, o.col || pal.white, L); for (let i = -1; i <= 1; i++) { ell(c, i * 60, -10, 16, 16); c.fillStyle = pal.ink; c.fill(); } c.restore(); };
  A.bill = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.rotate(-0.1); rr(c, -150, -80, 300, 160, 18); ink(c, o.col || '#7fd99a', L); rr(c, -120, -54, 240, 108, 50); c.lineWidth = 5; c.strokeStyle = 'rgba(31,26,46,0.5)'; c.stroke(); ell(c, 0, 0, 38, 38); ink(c, '#b9f0c8', 5); txt(c, '$', 0, 4, 54, { col: pal.ink }); c.restore(); };
  A.coin = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); ell(c, 0, 0, 120, 120); ink(c, o.col || pal.yellow, L); ell(c, 0, 0, 86, 86); c.lineWidth = 6; c.strokeStyle = shade(o.col || pal.yellow, 0.75); c.stroke(); txt(c, o.sym || '$', 0, 6, 110, { fam: 'Anton', w: 400, col: shade(o.col || pal.yellow, 0.6) }); c.restore(); };
  A.clock = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); ell(c, 0, 0, 130, 130); ink(c, o.col || pal.white, L); ell(c, 0, 0, 104, 104); c.lineWidth = 6; c.strokeStyle = o.col2 || pal.red; c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -70); c.moveTo(0, 0); c.lineTo(50, 20); c.lineWidth = 12; c.strokeStyle = pal.ink; c.lineCap = 'round'; c.stroke(); c.restore(); };
  A.phone = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); rr(c, -80, -140, 160, 280, 28); ink(c, pal.ink, L); rr(c, -66, -118, 132, 232, 14); c.fillStyle = o.col || '#7fd3ff'; c.fill(); ell(c, 0, 126, 8, 8); c.fillStyle = '#555'; c.fill(); c.restore(); };
  A.bulb = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); ell(c, 0, -30, 100, 100); ink(c, o.col || pal.yellow, L); rr(c, -44, 60, 88, 66, 14); ink(c, pal.grey, L); c.beginPath(); c.moveTo(-26, -20); c.lineTo(-12, 40); c.moveTo(26, -20); c.lineTo(12, 40); c.lineWidth = 6; c.strokeStyle = 'rgba(31,26,46,0.5)'; c.stroke(); c.restore(); };
  A.rocket = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.rotate(0.6); c.beginPath(); c.moveTo(0, -150); c.bezierCurveTo(70, -100, 70, 40, 50, 90); c.lineTo(-50, 90); c.bezierCurveTo(-70, 40, -70, -100, 0, -150); c.closePath(); ink(c, o.col || pal.white, L); ell(c, 0, -40, 28, 28); ink(c, '#7fd3ff', 6); for (const sx of [-1, 1]) { poly(c, [[sx * 50, 30], [sx * 100, 110], [sx * 40, 90]]); ink(c, o.col2 || pal.red, L); } poly(c, [[-30, 96], [30, 96], [0, 160]]); ink(c, pal.orange, 6); c.restore(); };
  A.crown = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); poly(c, [[-130, 80], [-140, -80], [-60, 0], [0, -110], [60, 0], [140, -80], [130, 80]]); ink(c, o.col || pal.yellow, L); for (const x of [-70, 0, 70]) { ell(c, x, 40, 16, 16); ink(c, pal.red, 5); } c.restore(); };
  A.eye = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(-150, 0); c.quadraticCurveTo(0, -130, 150, 0); c.quadraticCurveTo(0, 130, -150, 0); ink(c, pal.white, L); ell(c, 0, 0, 56, 56); ink(c, o.col || pal.teal, 6); ell(c, 0, 0, 26, 26); c.fillStyle = pal.ink; c.fill(); ell(c, 14, -14, 9, 9); c.fillStyle = '#fff'; c.fill(); c.restore(); };
  A.battery = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); const v = o.v === undefined ? 0.8 : o.v; rr(c, -130, -70, 240, 140, 24); ink(c, pal.white, L); rr(c, 112, -30, 26, 60, 8); ink(c, pal.white, 6); rr(c, -112, -52, 204 * v, 104, 12); c.fillStyle = v < 0.25 ? pal.red : pal.green; c.fill(); c.restore(); };
  A.cup = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(-90, -60); c.lineTo(90, -60); c.lineTo(70, 110); c.lineTo(-70, 110); c.closePath(); ink(c, o.col || pal.white, L); c.beginPath(); c.arc(100, 10, 40, -1.3, 1.3); c.lineWidth = 18; c.strokeStyle = pal.ink; c.stroke(); rr(c, -100, -80, 200, 30, 12); ink(c, o.col2 || pal.brown, L); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-40 + i * 40, -110); c.quadraticCurveTo(-20 + i * 40, -140, -40 + i * 40, -170); c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke(); } c.restore(); };
  A.pizza = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); poly(c, [[-120, -110], [120, -110], [0, 140]]); ink(c, '#ffd36b', L); rr(c, -130, -130, 260, 40, 20); ink(c, '#e09a4a', L); for (const [x, y] of [[-40, -50], [40, -40], [0, 30]]) { ell(c, x, y, 22, 22); ink(c, pal.red, 5); } c.restore(); };
  A.cloud = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.arc(-60, 20, 60, Math.PI * 0.5, Math.PI * 1.5); c.arc(0, -30, 80, Math.PI * 1.1, Math.PI * 1.95); c.arc(80, 10, 60, Math.PI * 1.4, Math.PI * 0.5); c.closePath(); ink(c, o.col || pal.white, L); c.restore(); };
  A.sun = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); for (let i = 0; i < 10; i++) { c.save(); c.rotate(i / 10 * TAU); poly(c, [[-22, -100], [22, -100], [0, -150]]); ink(c, o.col || pal.yellow, 6); c.restore(); } ell(c, 0, 0, 92, 92); ink(c, o.col || pal.yellow, L); c.restore(); };
  A.rainbow = (c, s = 1) => { c.save(); c.scale(s, s); const cols = [pal.red, pal.orange, pal.yellow, pal.green, pal.blue]; cols.forEach((col, i) => { c.beginPath(); c.arc(0, 60, 150 - i * 24, Math.PI, 0); c.lineWidth = 26; c.strokeStyle = pal.ink; c.stroke(); c.lineWidth = 18; c.strokeStyle = col; c.stroke(); }); c.restore(); };
  A.gift = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); rr(c, -110, -30, 220, 140, 10); ink(c, o.col || pal.violet, L); rr(c, -126, -70, 252, 50, 10); ink(c, o.col || pal.violet, L); rr(c, -20, -70, 40, 180, 4); ink(c, pal.yellow, 6); for (const sx of [-1, 1]) { ell(c, sx * 40, -96, 44, 26, sx * 0.4); ink(c, pal.yellow, 6); } c.restore(); };
  A.trophy = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(-90, -120); c.lineTo(90, -120); c.quadraticCurveTo(90, 10, 0, 20); c.quadraticCurveTo(-90, 10, -90, -120); c.closePath(); ink(c, o.col || pal.yellow, L); for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 96, -70, 34, sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, sx < 0 ? Math.PI * 1.5 : Math.PI * 0.5); c.lineWidth = 14; c.strokeStyle = pal.ink; c.stroke(); } rr(c, -18, 20, 36, 60, 6); ink(c, o.col || pal.yellow, 6); rr(c, -70, 80, 140, 40, 10); ink(c, pal.brown, L); c.restore(); };
  A.lock = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.arc(0, -40, 60, Math.PI, 0); c.lineWidth = 30; c.strokeStyle = pal.ink; c.stroke(); c.lineWidth = 16; c.strokeStyle = pal.grey; c.stroke(); rr(c, -100, -40, 200, 160, 24); ink(c, o.col || pal.yellow, L); ell(c, 0, 30, 16, 16); c.fillStyle = pal.ink; c.fill(); c.restore(); };
  A.search = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(50, 50); c.lineTo(130, 130); c.lineWidth = 44; c.strokeStyle = pal.ink; c.lineCap = 'round'; c.stroke(); c.lineWidth = 28; c.strokeStyle = o.col2 || pal.brown; c.stroke(); ell(c, -20, -20, 90, 90); ink(c, o.col || '#bfefff', L); c.restore(); };
  A.calendar = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); rr(c, -120, -110, 240, 230, 22); ink(c, pal.white, L); rr(c, -120, -110, 240, 66, 22); ink(c, o.col || pal.red, L); txt(c, o.n || '7', 0, 50, 110, { fam: 'Anton', w: 400 }); c.restore(); };
  A.chart = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); rr(c, -140, -110, 280, 220, 20); ink(c, pal.white, L); [0.35, 0.55, 0.8].forEach((v, i) => { rr(c, -100 + i * 75, 80 - 170 * v, 50, 170 * v, 6); ink(c, [pal.teal, pal.violet, o.col || pal.green][i], 6); }); c.restore(); };
  A.sparkle = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); poly(c, [[0, -140], [26, -26], [140, 0], [26, 26], [0, 140], [-26, 26], [-140, 0], [-26, -26]]); ink(c, o.col || pal.yellow, L); c.restore(); };
  A.moon = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); c.beginPath(); c.arc(0, 0, 120, 0.5, TAU - 0.5); c.arc(70, -10, 90, -1.0, 1.0, true); c.closePath(); ink(c, o.col || '#fff3a8', L); c.restore(); };
  A.plant = (c, s = 1, o = {}) => { c.save(); c.scale(s, s); poly(c, [[-70, 20], [70, 20], [50, 130], [-50, 130]]); ink(c, o.col2 || pal.orange, L); for (let i = 0; i < 5; i++) { c.save(); c.translate(0, 20); c.rotate((i - 2) * 0.5); ell(c, 0, -80, 30, 76); ink(c, o.col || pal.green, 6); c.restore(); } c.restore(); };

  // ═════════════ MOTION + MARKS ═════════════
  ST.bounce = (t, t0, amp = 40) => t < t0 ? 0 : -Math.abs(Math.sin((t - t0) * 9)) * amp * Math.exp(-(t - t0) * 4);
  ST.wiggle = (t, t0) => t < t0 ? 0 : ring(t - t0, 6, 6) * 10;
  ST.burst = (c, x, y, dt, o = {}) => { if (dt < 0 || dt > 0.5) return; const u = dt / 0.5, n = o.n || 8, r = o.r || 150; c.save(); c.lineCap = 'round'; c.strokeStyle = o.col || pal.white; c.lineWidth = 12 * (1 - u); for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3; c.beginPath(); c.moveTo(x + Math.cos(a) * r * (0.8 + u * 0.6), y + Math.sin(a) * r * (0.8 + u * 0.6)); c.lineTo(x + Math.cos(a) * r * (1.0 + u * 0.8), y + Math.sin(a) * r * (1.0 + u * 0.8)); c.stroke(); } c.restore(); };
  ST.dots = (c, x0, y0, x1, y1, t, o = {}) => { const u = eo((t - (o.t0 || 0)) / (o.dur || 0.4)); if (u <= 0) return; const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 34); c.save(); c.fillStyle = o.col || pal.white; for (let i = 0; i <= n * u; i++) { const k = i / n; ell(c, lp(x0, x1, k), lp(y0, y1, k) - Math.sin(k * Math.PI) * (o.arc || 0), 8, 8); c.fill(); } c.restore(); };

  // ═════════════ TRANSITION ═════════════
  const SNAPS = {};
  ST.snap = (key, fn) => { if (!SNAPS[key]) { const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const x = cv.getContext('2d'); fn(x); SNAPS[key] = cv; } return SNAPS[key]; };
  ST.peelAway = (c, t, t0, drawOld, o = {}) => {
    const dur = o.dur || 0.55, u = (t - t0) / dur; if (u >= 1) return false;
    const img = ST.snap(o.key || ('peel' + t0.toFixed(3)), drawOld);
    const C = { img, back: ST.snap('peelback', x => { const g = x.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, '#f4f2fa'); g.addColorStop(0.5, '#d9d5e6'); g.addColorStop(1, '#f6f5fb'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920); }), W: 1080, H: 1920 };
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(540, 960);
    if (u <= 0) { c.drawImage(img, -540, -960); c.restore(); return true; }
    drawPeel(c, C, 1 - eio(u), o.from || 'br', 1);
    c.restore(); return true;
  };

  // ═════════════ CAPTIONS: word stickers ═════════════
  ST.capEm = ST.capEm || {}; ST.capNoEm = ST.capNoEm || {}; ST.capBreak = ST.capBreak || {};
  const CAPS = ST.capStyle = { y: 150, size: 62, maxW: 900, lead: 0.26, maxWords: 5, em: pal.yellow, ink: pal.ink, emScale: 1.25 };
  const MC = document.createElement('canvas').getContext('2d');
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$-]/gu, '');
  const capW = w => String(w).replace(/[—–]+$/, '').replace(/[,.;:]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w, (typeof REEL !== 'undefined' && REEL.language) || 'pt') : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []).concat(ST.cuts || []).sort((a, b) => a - b);
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const groups = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || ST.capBreak[i] || cur.length >= CAPS.maxWords) { groups.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) groups.push(cur);
    for (let k = 1; k < groups.length; k++) if (groups[k].length === 1 && groups[k - 1].length > 3 && seg(groups[k][0]) === seg(groups[k - 1][0]) && !/[.,!?;:…—]["'”’)]*$/.test(ws[groups[k - 1][groups[k - 1].length - 1]].w)) groups[k].unshift(groups[k - 1].pop());
    const out = groups.map((ix, n) => {
      const i0 = ix[0], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => ST.capEm[i]);
      if (!em.length && !ST.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      return { n, ix, i0, i1: ix[ix.length - 1], seg: sg, show: Math.max(segStart, ws[i0].s - CAPS.lead), em };
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.0) p.end = last + 1.2; });
    // layout: word stickers in up to 2 centred rows
    out.forEach(p => {
      let fs = CAPS.size; const gap = 18;
      const W_ = (i, f) => { const em = p.em.includes(i), sz = em ? f * CAPS.emScale : f; MC.font = em ? ST.font(sz, 400, 'Anton') : ST.font(sz, 900); return MC.measureText(capW(ws[i].w).toUpperCase()).width + sz * 0.7 + gap; };
      let rows;
      const fit = f => { const wd = p.ix.map(i => W_(i, f)), tot = wd.reduce((a, b) => a + b, 0);
        if (tot <= CAPS.maxW) return [[p.ix.slice()], tot];
        let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0), b = wd.slice(k).reduce((x, y) => x + y, 0); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } }
        return [[p.ix.slice(0, bk), p.ix.slice(bk)], bw]; };
      let [r0, mw] = fit(fs); if (mw > CAPS.maxW) { fs = Math.floor(fs * CAPS.maxW / mw); [r0] = fit(fs); }
      rows = r0; p.fs = fs;
      p.pos = {}; rows.forEach((R, ri) => { const wd = R.map(i => W_(i, fs)), tot = wd.reduce((a, b) => a + b, 0); let x = 540 - tot / 2; R.forEach((i, k) => { p.pos[i] = [x + wd[k] / 2, CAPS.y + ri * fs * 1.75 + fs * 0.7]; x += wd[k]; }); });
    });
    return out;
  }
  ST.phrases = () => (PH || (PH = buildPhrases()));
  ST.capHide = ST.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  ST.captions = (c, t) => {
    if (ST.capHide(t)) return;
    const ph = ST.phrases(), ws = WORDS, p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    for (const i of p.ix) {
      const ta = Math.max(p.show, ws[i].s - CAPS.lead); if (t < ta) continue;
      const em = p.em.includes(i), [x, y] = p.pos[i], R = hs(i * 3.7), rot = (R - 0.5) * (em ? 10 : 7);
      const out = p.end - 0.12;
      if (em) ST.word(c, capW(ws[i].w).toUpperCase(), x, y, { t, t0: ta <= 0.001 ? -1 : ta, size: Math.round(p.fs * CAPS.emScale), col: CAPS.em, col2: CAPS.ink, rot, mode: ta <= 0.001 ? 'none' : 'slap', out, outMode: 'pop', shine: false, idle: 0.6, border: 10 });
      else ST.label(c, capW(ws[i].w).toUpperCase(), x, y, { t, t0: ta <= 0.001 ? -1 : ta, size: p.fs * 0.86, rot, mode: ta <= 0.001 ? 'none' : 'slap', out, outMode: 'pop', shine: false, idle: 0.6, border: 8, shadow: 0.8 });
    }
    c.restore();
  };
})();
