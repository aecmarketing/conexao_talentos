// ═══════════════════════ info_kit.js · format "infografia-flat" · FLAT INFOGRAPHIC POSTER kit (window.IF) ═══════════════════════
// An explanatory poster that assembles itself: flat colour blocks on a modular grid, geometric icons, thick arrows,
// big percentages, pictogram rows (isotype), donuts and bars. The poster is LONG: each section builds on its words and the
// camera scrolls down to the next one, so the earlier blocks stay above. Pure functions of t. Nothing random. Draw on K.
//
// ── LOOK ── warm off-white poster (#f5f1e8) with a faint 6-column grid; five flat inks: navy #1f2a50 (text), coral #ff6a4d,
//    teal #13a38f, mustard #ffc23a, sky #6cc3e8 (+ light tints). No outlines, no gradients, no textures: crisp flat shapes
//    with soft corner radius 18 and a flat offset shadow. Type: Figtree 900 (headlines, numbers), Figtree 700 (labels).
//    Captions: navy Figtree 900 on the poster's header band, the key word on a coral block in white.
//
// ── POSTER (scene space) ──
//    IF.sheet(K, y0, y1, o)       the poster paper from y0 to y1 (call first in draw(), cover the whole scroll range);
//                                 o: { title: 'ÁGUA', issue: 'Nº 07', grid: true, foot: 'FONTE: ...' at y1 }
//    IF.scroll(t, stops)          camera y for a long poster: stops = [[t, sceneY], ...] (sceneY shown at the top of the hero
//                                 zone); eased 0.6 s between stops → use in cam: t => ({ y: IF.scroll(t, STOPS) }).
//    IF.G(col, span)              grid helper: x of column col (0..5) and width of span columns (6 cols, gutter 24, margin 90).
//
// ── BLOCKS (all take p = assembly progress, usually IF.inP(t, tWord)) ──
//    IF.inP(t, t0, dur = 0.45)    spring progress 0..~1.05 for an entrance.     IF.prog(t, t0, dur) eased 0..1.
//    IF.tile(K, x, y, w, h, col, p, o)  flat block that assembles. o: { from: 'pop'|'left'|'right'|'up'|'down'|'unfold', r: 18,
//                                 shadow: true }. Returns the 0..1 used, so content can follow.
//    IF.icon(K, name, cx, cy, s, col, o)  flat geometric icons (s = size in px). names: drop shower clock cup leaf burger person
//                                 bucket house bolt phone car heart globe cart sun check cross cow bread shirt factory
//                                 o: { p (pop in), rot, col2 (second ink) }
//    IF.isotype(K, x, y, cols, rows, n, icon, s, p, o)  pictogram grid, the first n filled in order as p goes 0..1.
//                                 o: { col, off (empty colour), gap }
//    IF.bigNum(K, value, x, y, size, p, o)  number that counts up with p. o: { suffix: '%', prefix, dec, col, align, unit (small text after) }
//    IF.donut(K, cx, cy, r, parts, p, o)  parts [{ v, col, label }] segments sweep in; o: { w: 0.36 (ring width), gap: 2 (deg), center: 'TEXT' }
//    IF.bars(K, x, y, w, items, p, o)  horizontal bars [{ v, col, label, value }] (o: { max, h: 56, gap: 26, labelSize: 34 });
//                                 p may be a function i => progress so each bar lands on its own word
//    IF.arrow(K, pts, p, o)       thick flat arrow drawn along a polyline with rounded joints. o: { w: 22, col, head: 46 }
//    IF.step(K, n, cx, cy, r, col, p)  numbered circle badge.   IF.chip(K, str, x, y, o) small label chip.
//    IF.text(K, str, x, y, size, o)  Figtree text (o: { weight, col, align, maxW (wraps), lh, p (wipe), ls, upper })
//    IF.dots(K, x0, y0, x1, y1, p, o) dotted connector.  IF.bracket(K, x, y0, y1, p, o) curly-free flat bracket.
//
// ── CAPTIONS ── IF.captions(K, t): engine phrases (PHRASES / captions.emphasize / swaps respected) in navy Figtree 900,
//    left aligned at x 90 on a paper band (screen y 170-420), the key word on a coral block in white, words dropping in
//    as they are spoken, a small "01" step tag. IF.capStyle = { y, size, maxW, band: true }, IF.capHide(t).
//    IF.pal palette · IF.say(key) kit words in the reel's language · IF.num(v, dec) number with the reel's separators.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const IF = window.IF = {};
  const D = Math.PI / 180, TWO = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const oc = x => 1 - Math.pow(1 - cl(x), 3);
  const io = x => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const spr = (dt, f = 2.2, z = 0.5) => { if (dt <= 0) return 0; const w = TWO * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };

  const pal = IF.pal = { paper: '#f5f1e8', paper2: '#ebe5d8', navy: '#1f2a50', coral: '#ff6a4d', teal: '#13a38f', mustard: '#ffc23a', sky: '#6cc3e8',
    coralL: '#ffd3c8', tealL: '#c4ebe3', mustardL: '#ffe9b3', skyL: '#d3edf8', navyL: '#d6d9e3', grid: 'rgba(31,42,80,0.035)', shadow: 'rgba(31,42,80,0.12)', white: '#ffffff' };
  const FIG = (s, w = 900) => `${w} ${s}px "Figtree", "Fallback", sans-serif`;
  IF.font = FIG;
  const WORDS_ = { pt: { source: 'FONTE', issue: 'Nº', step: 'PASSO', total: 'TOTAL' }, es: { source: 'FUENTE', issue: 'Nº', step: 'PASO', total: 'TOTAL' }, en: { source: 'SOURCE', issue: 'NO.', step: 'STEP', total: 'TOTAL' } };
  const langNow = () => { try { const l = String((typeof REEL !== 'undefined' && REEL.language) || 'pt').slice(0, 2); return WORDS_[l] ? l : 'en'; } catch (e) { return 'pt'; } };
  IF.say = k => (WORDS_[langNow()] || WORDS_.en)[k] || k;
  IF.num = (v, dec = 0) => { const s = Math.abs(v).toFixed(dec); const [a, b] = s.split('.'); const en = langNow() === 'en'; return (v < 0 ? '-' : '') + a.replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.') + (b ? (en ? '.' : ',') + b : ''); };
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__if) { const w = function (k, src) { if (k === '__iffonts') return Promise.all(['900 100px "Figtree"', '700 100px "Figtree"', '500 100px "Figtree"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); }; w.__if = true; window.loadImg = w; }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__iffonts')) ASSETS.push(['__iffonts', '']);
  } catch (e) { console.warn('info_kit fonts: ' + e.message); }

  IF.prog = (t, t0, dur = 0.5, e) => { const x = cl((t - t0) / dur); return e ? e(x) : oc(x); };
  IF.inP = (t, t0, dur = 0.45) => t < t0 ? 0 : cl(spr((t - t0) * (0.45 / dur), 2.1, 0.55), 0, 1.08);
  IF.G = (col, span = 1) => { const m = 90, g = 24, cw = (1080 - 2 * m - 5 * g) / 6; return { x: m + col * (cw + g), w: span * cw + (span - 1) * g }; };
  IF.scroll = (t, stops) => { let y = stops[0][1]; for (let i = 1; i < stops.length; i++) { const [ti, yi] = stops[i]; y = lp(y, yi, io(cl((t - ti) / 0.6))); } return -(y - 480); };

  // ═════════════ poster ═════════════
  IF.sheet = (c, y0, y1, o = {}) => {
    c.save(); c.fillStyle = pal.paper; c.fillRect(-400, y0, 1880, y1 - y0);
    if (o.grid !== false) { c.fillStyle = pal.grid; for (let k = 0; k < 6; k++) { const g = IF.G(k); c.fillRect(g.x, y0, g.w, y1 - y0); } }
    c.restore();
    if (o.title) {
      const ty = y0 + 40; c.save(); c.fillStyle = pal.navy; c.fillRect(90, ty, 900, 8); c.restore();
      IF.text(c, o.title, 90, ty + 70, 40, { align: 'left', ls: 0.12 }); IF.text(c, o.issue || (IF.say('issue') + ' 01'), 990, ty + 70, 30, { align: 'right', weight: 700, col: pal.coral });
    }
    if (o.foot) { c.save(); c.fillStyle = pal.navy; c.fillRect(90, y1 - 110, 900, 4); c.restore(); IF.text(c, o.foot, 90, y1 - 66, 24, { align: 'left', weight: 700, col: 'rgba(31,42,80,0.6)', ls: 0.06 }); }
  };
  IF.bg = (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = pal.paper; c.fillRect(0, 0, 1080, 1920); c.restore(); };

  // ═════════════ blocks ═════════════
  IF.tile = (c, x, y, w, h, col, p = 1, o = {}) => {
    if (p <= 0) return 0; const u = cl(p, 0, 1.08), from = o.from || 'pop', r = o.r ?? 18;
    c.save(); let X = x, Y = y, W = w, H = h;
    if (from === 'pop') { const s = u; X = x + w / 2 - w * s / 2; Y = y + h / 2 - h * s / 2; W = w * s; H = h * s; }
    else if (from === 'left') { c.beginPath(); c.rect(x - 4, y - 30, w + 60, h + 60); c.clip(); X = x - (1 - u) * (w + 40); }
    else if (from === 'right') { c.beginPath(); c.rect(x - 60, y - 30, w + 64, h + 60); c.clip(); X = x + (1 - u) * (w + 40); }
    else if (from === 'up') { Y = y - (1 - u) * 120; c.globalAlpha *= cl(u * 2); }
    else if (from === 'down') { Y = y + (1 - u) * 120; c.globalAlpha *= cl(u * 2); }
    else if (from === 'unfold') { H = h * cl(u, 0, 1.04); }
    if (W < 1 || H < 1) { c.restore(); return u; }
    if (o.shadow !== false) { c.fillStyle = pal.shadow; c.beginPath(); c.roundRect(X + 10, Y + 12, W, H, Math.min(r, W / 2, H / 2)); c.fill(); }
    c.fillStyle = col; c.beginPath(); c.roundRect(X, Y, W, H, Math.min(r, W / 2, H / 2)); c.fill(); c.restore();
    return u;
  };
  IF.text = (c, str, x, y, size, o = {}) => {
    str = o.upper ? String(str).toUpperCase() : String(str);
    c.save(); c.font = FIG(size, o.weight || 900); c.textAlign = o.align || 'left'; c.fillStyle = o.col || pal.navy; if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
    if (o.ls) c.letterSpacing = (o.ls * size).toFixed(1) + 'px';
    let lines = [str];
    if (o.maxW) { lines = []; let cur = ''; for (const w of str.split(' ')) { const tst = cur ? cur + ' ' + w : w; if (c.measureText(tst).width > o.maxW && cur) { lines.push(cur); cur = w; } else cur = tst; } lines.push(cur); }
    const lh = (o.lh || 1.1) * size; let wmax = 0;
    lines.forEach((L, i) => { const w = c.measureText(L).width; wmax = Math.max(wmax, w);
      if (o.p !== undefined && o.p < 1) { c.save(); const x0 = c.textAlign === 'left' ? x : c.textAlign === 'right' ? x - w : x - w / 2; c.beginPath(); c.rect(x0 - 4, y + i * lh - size, (w + 8) * cl(o.p * lines.length - i), size * 1.4); c.clip(); c.fillText(L, x, y + i * lh); c.restore(); }
      else c.fillText(L, x, y + i * lh); });
    c.restore(); return { w: wmax, h: lines.length * lh, lines: lines.length };
  };
  IF.textW = (str, size, w = 900) => { const m = document.createElement('canvas').getContext('2d'); m.font = FIG(size, w); return m.measureText(str).width; };
  IF.chip = (c, str, x, y, o = {}) => { const size = o.size || 26, p = o.p ?? 1; if (p <= 0) return; const w = IF.textW(str, size, 800) + size * 1.1, h = size * 1.7, x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x; c.save(); c.globalAlpha *= cl(p * 2); const s = cl(p, 0, 1.08); c.translate(x0 + w / 2, y); c.scale(s, s); c.fillStyle = o.fill || pal.navy; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fill(); c.restore(); IF.text(c, str, x0 + w / 2, y + size * 0.36, size, { weight: 800, align: 'center', col: o.col || '#ffffff', alpha: cl(p * 2 - 0.6), ls: 0.04 }); return w; };
  IF.bigNum = (c, value, x, y, size, p = 1, o = {}) => {
    if (p <= 0) return 0; const v = value * oc(cl(p)), s = (o.prefix || '') + IF.num(v, o.dec || 0) + (o.suffix || ''), sc = lp(0.7, 1, cl(p * 1.6));
    c.save(); c.translate(x, y); c.scale(sc, sc); const w = IF.text(c, s, 0, 0, size, { align: o.align || 'left', col: o.col || pal.navy, ls: -0.02 }).w; c.restore();
    if (o.unit) { const ux = o.align === 'center' ? x + w / 2 + 12 : o.align === 'right' ? x + 12 : x + w * sc + 12; IF.text(c, o.unit, ux, y, size * 0.36, { align: 'left', col: o.col || pal.navy, weight: 800, alpha: cl(p * 2 - 0.5) }); }
    return w;
  };
  IF.step = (c, n, cx, cy, r, col, p = 1) => { if (p <= 0) return; const s = cl(p, 0, 1.08); c.save(); c.translate(cx, cy); c.scale(s, s); c.fillStyle = col || pal.navy; c.beginPath(); c.arc(0, 0, r, 0, TWO); c.fill(); c.restore(); IF.text(c, String(n), cx, cy + r * 0.36, r * 1.05, { align: 'center', col: '#ffffff', alpha: cl(p * 2 - 0.5) }); };
  IF.donut = (c, cx, cy, r, parts, p = 1, o = {}) => {
    if (p <= 0) return; const tot = parts.reduce((a, q) => a + q.v, 0), w = r * (o.w ?? 0.36), gap = (o.gap ?? 2) * D; let a = -Math.PI / 2; const end = -Math.PI / 2 + TWO * oc(cl(p));
    c.save(); c.lineCap = 'butt';
    parts.forEach((q, i) => { const da = TWO * q.v / tot, a0 = a + gap / 2, a1 = Math.min(a + da - gap / 2, end); if (a1 > a0) { c.strokeStyle = q.col; c.lineWidth = w * (o.pop === i ? 1.25 : 1); c.beginPath(); c.arc(cx, cy, r - w / 2 + (o.pop === i ? w * 0.12 : 0), a0, a1); c.stroke(); } a += da; });
    c.restore(); if (o.center) IF.text(c, o.center, cx, cy + r * 0.12, r * 0.34, { align: 'center', alpha: cl(p * 2 - 1) });
  };
  IF.bars = (c, x, y, w, items, p = 1, o = {}) => {
    const max = o.max || Math.max(...items.map(q => q.v)), h = o.h || 56, gap = o.gap || 26;
    items.forEach((q, i) => { const pp = typeof p === 'function' ? p(i) : cl((p - i * 0.12) / 0.7); if (pp <= 0) return; const yy = y + i * (h + gap + 40);
      IF.text(c, q.label, x, yy + 26, o.labelSize || 34, { align: 'left', weight: 800, alpha: cl(pp * 3) });
      const bw = Math.max(h, Math.min(w, w * q.v / max) * oc(pp)); c.save(); c.fillStyle = pal.shadow; c.beginPath(); c.roundRect(x + 8, yy + 44, bw, h, h / 2); c.fill(); c.fillStyle = q.col || pal.coral; c.beginPath(); c.roundRect(x, yy + 36, bw, h, h / 2); c.fill(); c.restore();
      if (q.value !== undefined) { const label = typeof q.value === 'function' ? q.value(oc(pp)) : q.value; const lw = IF.textW(label, 32, 900); const inside = bw > lw + 50; IF.text(c, label, inside ? x + bw - 22 : x + bw + 16, yy + 36 + h * 0.68, 32, { align: inside ? 'right' : 'left', col: inside ? '#ffffff' : pal.navy, alpha: cl(pp * 2 - 0.5) }); }
    });
  };
  IF.arrow = (c, pts, p = 1, o = {}) => {
    if (p <= 0 || pts.length < 2) return; const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = L[L.length - 1], target = tot * oc(cl(p)), head = o.head || 46, w = o.w || 22, out = [pts[0]]; let ang = 0;
    for (let i = 1; i < pts.length; i++) { if (L[i] <= target - head * 0.6) { out.push(pts[i]); continue; } const f = cl((target - head * 0.6 - L[i - 1]) / ((L[i] - L[i - 1]) || 1)); out.push([lp(pts[i - 1][0], pts[i][0], f), lp(pts[i - 1][1], pts[i][1], f)]); break; }
    let hx, hy; { let i = 1; while (i < L.length - 1 && L[i] < target) i++; const f = cl((target - L[i - 1]) / ((L[i] - L[i - 1]) || 1)); hx = lp(pts[i - 1][0], pts[i][0], f); hy = lp(pts[i - 1][1], pts[i][1], f); ang = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]); }
    c.save(); c.strokeStyle = o.col || pal.navy; c.fillStyle = o.col || pal.navy; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    if (out.length > 1) { c.beginPath(); out.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
    c.translate(hx, hy); c.rotate(ang); c.beginPath(); c.moveTo(4, 0); c.lineTo(-head, -head * 0.62); c.lineTo(-head * 0.78, 0); c.lineTo(-head, head * 0.62); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 6; c.stroke(); c.fill(); c.restore();
  };
  IF.dots = (c, x0, y0, x1, y1, p = 1, o = {}) => { const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / (o.gap || 22)); c.save(); c.fillStyle = o.col || pal.navy; for (let i = 0; i <= n * cl(p); i++) { const f = i / Math.max(1, n); c.beginPath(); c.arc(lp(x0, x1, f), lp(y0, y1, f), o.r || 5, 0, TWO); c.fill(); } c.restore(); };
  IF.bracket = (c, x, y0, y1, p = 1, o = {}) => { c.save(); c.strokeStyle = o.col || pal.navy; c.lineWidth = o.lw || 8; c.lineCap = 'round'; const s = o.side || 1, u = oc(p), ym = (y0 + y1) / 2; c.beginPath(); c.moveTo(x, lp(ym, y0, u)); c.lineTo(x, ym); c.lineTo(x, lp(ym, y1, u)); c.moveTo(x, lp(ym, y0, u)); c.lineTo(x - 24 * s, lp(ym, y0, u)); c.moveTo(x, lp(ym, y1, u)); c.lineTo(x - 24 * s, lp(ym, y1, u)); c.moveTo(x, ym); c.lineTo(x + 24 * s * u, ym); c.stroke(); c.restore(); };
  IF.isotype = (c, x, y, cols, rows, n, icon, s, p = 1, o = {}) => {
    const gap = o.gap ?? s * 0.25; for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const i = r * cols + k, cx = x + k * (s + gap) + s / 2, cy = y + r * (s + gap) + s / 2, on = i < n * cl(p) ;
      IF.icon(c, icon, cx, cy, s, on ? (o.col || pal.coral) : (o.off || pal.navyL), { p: o.appear !== undefined ? cl((o.appear - i * 0.04) / 0.3) : 1 }); }
  };

  // ═════════════ icons (flat, geometric; drawn in a unit box -0.5..0.5) ═════════════
  const ICONS = {
    drop: (c, k) => { c.beginPath(); c.moveTo(0, -0.48); c.bezierCurveTo(0.12, -0.25, 0.36, -0.05, 0.36, 0.14); c.arc(0, 0.14, 0.36, 0, Math.PI); c.bezierCurveTo(-0.36, -0.05, -0.12, -0.25, 0, -0.48); c.fill(); if (k.col2) { c.fillStyle = k.col2; c.beginPath(); c.ellipse(-0.14, 0.12, 0.06, 0.12, 0.3, 0, TWO); c.fill(); } },
    shower: (c, k) => { c.fillRect(-0.36, -0.44, 0.08, 0.5); c.fillRect(-0.36, -0.44, 0.44, 0.08); c.beginPath(); c.moveTo(0.02, -0.38); c.lineTo(0.38, -0.38); c.lineTo(0.3, -0.22); c.lineTo(0.1, -0.22); c.closePath(); c.fill(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(0.12 + i * 0.08, -0.1 + j * 0.16 + (i % 2) * 0.06, 0.025, 0.05, 0, 0, TWO); c.fill(); } },
    clock: (c, k) => { c.beginPath(); c.arc(0, 0, 0.44, 0, TWO); c.fill(); c.fillStyle = k.col2 || '#ffffff'; c.beginPath(); c.arc(0, 0, 0.34, 0, TWO); c.fill(); c.fillStyle = k.col; const a = k.rot || 0; c.save(); c.rotate(a); c.fillRect(-0.03, -0.26, 0.06, 0.29); c.restore(); c.save(); c.rotate(a / 12 + 1.6); c.fillRect(-0.03, -0.18, 0.06, 0.21); c.restore(); c.beginPath(); c.arc(0, 0, 0.05, 0, TWO); c.fill(); },
    cup: (c, k) => { c.beginPath(); c.moveTo(-0.36, -0.16); c.lineTo(0.22, -0.16); c.lineTo(0.16, 0.3); c.quadraticCurveTo(0.14, 0.38, 0.06, 0.38); c.lineTo(-0.26, 0.38); c.quadraticCurveTo(-0.34, 0.38, -0.32, 0.3); c.closePath(); c.fill(); c.lineWidth = 0.08; c.strokeStyle = k.col; c.beginPath(); c.arc(0.25, 0.04, 0.12, -1.3, 1.5); c.stroke(); c.fillRect(-0.44, 0.42, 0.74, 0.06); c.lineWidth = 0.05; c.lineCap = 'round'; for (const sx of [-0.18, 0, 0.12]) { c.beginPath(); c.moveTo(sx, -0.26); c.quadraticCurveTo(sx + 0.07, -0.34, sx, -0.42); c.stroke(); } },
    leaf: (c, k) => { c.beginPath(); c.moveTo(-0.38, 0.38); c.quadraticCurveTo(-0.42, -0.36, 0.4, -0.4); c.quadraticCurveTo(0.36, 0.38, -0.38, 0.38); c.fill(); c.strokeStyle = k.col2 || '#ffffff'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.32, 0.32); c.lineTo(0.22, -0.22); c.stroke(); },
    burger: (c, k) => { const C2 = k.col2 || pal.mustard; c.beginPath(); c.moveTo(-0.42, -0.04); c.quadraticCurveTo(-0.42, -0.42, 0, -0.42); c.quadraticCurveTo(0.42, -0.42, 0.42, -0.04); c.closePath(); c.fill(); c.fillStyle = pal.teal; c.beginPath(); c.roundRect(-0.46, 0.0, 0.92, 0.08, 0.04); c.fill(); c.fillStyle = pal.navy; c.beginPath(); c.roundRect(-0.42, 0.1, 0.84, 0.13, 0.06); c.fill(); c.fillStyle = k.col; c.beginPath(); c.roundRect(-0.42, 0.25, 0.84, 0.17, [0, 0, 0.12, 0.12]); c.fill(); c.fillStyle = '#ffffff'; for (const [x, y] of [[-0.2, -0.26], [0.04, -0.32], [0.2, -0.2], [-0.04, -0.16]]) { c.beginPath(); c.ellipse(x, y, 0.035, 0.02, 0.4, 0, TWO); c.fill(); } },
    person: (c, k) => { c.beginPath(); c.arc(0, -0.3, 0.16, 0, TWO); c.fill(); c.beginPath(); c.moveTo(-0.3, 0.46); c.lineTo(-0.3, 0.08); c.quadraticCurveTo(-0.3, -0.1, -0.1, -0.1); c.lineTo(0.1, -0.1); c.quadraticCurveTo(0.3, -0.1, 0.3, 0.08); c.lineTo(0.3, 0.46); c.closePath(); c.fill(); },
    bucket: (c, k) => { c.beginPath(); c.moveTo(-0.34, -0.2); c.lineTo(0.34, -0.2); c.lineTo(0.26, 0.42); c.lineTo(-0.26, 0.42); c.closePath(); c.fill(); c.lineWidth = 0.06; c.strokeStyle = k.col; c.beginPath(); c.arc(0, -0.2, 0.3, Math.PI, 0); c.stroke(); if (k.col2) { c.fillStyle = k.col2; c.fillRect(-0.3, -0.12, 0.6, 0.08); } },
    house: (c, k) => { c.beginPath(); c.moveTo(0, -0.46); c.lineTo(0.46, -0.04); c.lineTo(0.36, -0.04); c.lineTo(0.36, 0.42); c.lineTo(-0.36, 0.42); c.lineTo(-0.36, -0.04); c.lineTo(-0.46, -0.04); c.closePath(); c.fill(); c.fillStyle = k.col2 || '#ffffff'; c.fillRect(-0.1, 0.14, 0.2, 0.28); },
    bolt: (c, k) => { c.beginPath(); c.moveTo(0.1, -0.48); c.lineTo(-0.3, 0.06); c.lineTo(-0.02, 0.06); c.lineTo(-0.1, 0.48); c.lineTo(0.3, -0.08); c.lineTo(0.02, -0.08); c.closePath(); c.fill(); },
    phone: (c, k) => { c.beginPath(); c.roundRect(-0.24, -0.46, 0.48, 0.92, 0.08); c.fill(); c.fillStyle = k.col2 || '#ffffff'; c.beginPath(); c.roundRect(-0.18, -0.36, 0.36, 0.66, 0.03); c.fill(); },
    car: (c, k) => { c.beginPath(); c.moveTo(-0.46, 0.18); c.lineTo(-0.46, 0.0); c.lineTo(-0.28, -0.04); c.lineTo(-0.16, -0.26); c.lineTo(0.18, -0.26); c.lineTo(0.32, -0.04); c.lineTo(0.46, 0.0); c.lineTo(0.46, 0.18); c.closePath(); c.fill(); c.fillStyle = k.col2 || pal.navy; for (const x of [-0.26, 0.26]) { c.beginPath(); c.arc(x, 0.2, 0.11, 0, TWO); c.fill(); } },
    heart: (c, k) => { c.beginPath(); c.moveTo(0, 0.42); c.bezierCurveTo(-0.6, 0.0, -0.32, -0.56, 0, -0.2); c.bezierCurveTo(0.32, -0.56, 0.6, 0.0, 0, 0.42); c.fill(); },
    globe: (c, k) => { c.beginPath(); c.arc(0, 0, 0.44, 0, TWO); c.fill(); c.strokeStyle = k.col2 || '#ffffff'; c.lineWidth = 0.05; c.beginPath(); c.ellipse(0, 0, 0.18, 0.44, 0, 0, TWO); c.moveTo(-0.44, 0); c.lineTo(0.44, 0); c.moveTo(-0.38, -0.2); c.lineTo(0.38, -0.2); c.moveTo(-0.38, 0.2); c.lineTo(0.38, 0.2); c.stroke(); },
    cart: (c, k) => { c.beginPath(); c.moveTo(-0.46, -0.34); c.lineTo(-0.3, -0.34); c.lineTo(-0.18, 0.16); c.lineTo(0.34, 0.16); c.lineTo(0.44, -0.2); c.lineTo(-0.24, -0.2); c.closePath(); c.fill(); for (const x of [-0.12, 0.28]) { c.beginPath(); c.arc(x, 0.32, 0.08, 0, TWO); c.fill(); } },
    sun: (c, k) => { c.beginPath(); c.arc(0, 0, 0.22, 0, TWO); c.fill(); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4 + (k.rot || 0)); c.beginPath(); c.roundRect(-0.04, -0.46, 0.08, 0.14, 0.04); c.fill(); c.restore(); } },
    check: (c, k) => { c.beginPath(); c.arc(0, 0, 0.44, 0, TWO); c.fill(); c.strokeStyle = k.col2 || '#ffffff'; c.lineWidth = 0.1; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-0.2, 0.0); c.lineTo(-0.05, 0.16); c.lineTo(0.22, -0.14); c.stroke(); },
    cross: (c, k) => { c.beginPath(); c.arc(0, 0, 0.44, 0, TWO); c.fill(); c.strokeStyle = k.col2 || '#ffffff'; c.lineWidth = 0.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.16, -0.16); c.lineTo(0.16, 0.16); c.moveTo(0.16, -0.16); c.lineTo(-0.16, 0.16); c.stroke(); },
    cow: (c, k) => { c.beginPath(); c.roundRect(-0.4, -0.12, 0.62, 0.34, 0.12); c.fill(); c.beginPath(); c.roundRect(0.14, -0.3, 0.3, 0.28, 0.1); c.fill(); for (const x of [-0.34, -0.18, 0.04, 0.16]) c.fillRect(x, 0.18, 0.07, 0.24); c.fillStyle = k.col2 || '#ffffff'; c.beginPath(); c.ellipse(-0.16, 0.02, 0.1, 0.07, 0.3, 0, TWO); c.fill(); c.beginPath(); c.arc(0.34, -0.18, 0.03, 0, TWO); c.fill(); },
    bread: (c, k) => { c.beginPath(); c.moveTo(-0.42, 0.36); c.lineTo(-0.42, -0.06); c.quadraticCurveTo(-0.46, -0.38, -0.2, -0.38); c.lineTo(0.2, -0.38); c.quadraticCurveTo(0.46, -0.38, 0.42, -0.06); c.lineTo(0.42, 0.36); c.closePath(); c.fill(); },
    shirt: (c, k) => { c.beginPath(); c.moveTo(-0.16, -0.42); c.lineTo(-0.46, -0.24); c.lineTo(-0.34, -0.02); c.lineTo(-0.26, -0.08); c.lineTo(-0.26, 0.44); c.lineTo(0.26, 0.44); c.lineTo(0.26, -0.08); c.lineTo(0.34, -0.02); c.lineTo(0.46, -0.24); c.lineTo(0.16, -0.42); c.quadraticCurveTo(0, -0.28, -0.16, -0.42); c.fill(); },
    factory: (c, k) => { c.beginPath(); c.moveTo(-0.46, 0.42); c.lineTo(-0.46, -0.06); c.lineTo(-0.2, -0.22); c.lineTo(-0.2, -0.06); c.lineTo(0.06, -0.22); c.lineTo(0.06, -0.06); c.lineTo(0.22, -0.14); c.lineTo(0.22, -0.46); c.lineTo(0.38, -0.46); c.lineTo(0.38, -0.22); c.lineTo(0.46, -0.22); c.lineTo(0.46, 0.42); c.closePath(); c.fill(); },
  };
  IF.icons = Object.keys(ICONS);
  IF.icon = (c, name, cx, cy, s, col, o = {}) => { const f = ICONS[name]; if (!f) return; const p = o.p ?? 1; if (p <= 0) return; const k = cl(p, 0, 1.1); c.save(); c.translate(cx, cy); c.rotate(o.tilt || 0); c.scale(s * k, s * k); c.fillStyle = col || pal.navy; c.strokeStyle = col || pal.navy; f(c, { col: col || pal.navy, col2: o.col2, rot: o.rot }); c.restore(); };

  // ═════════════ captions ═════════════
  const CAPS = IF.capStyle = IF.capStyle || { y: 196, x: 90, size: 74, maxW: 900, lead: 0.12, band: true };
  IF.capHide = IF.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  const swapOf = i => { try { const s = typeof captionSwaps === 'function' ? captionSwaps() : {}; return s[i]; } catch (e) { return undefined; } };
  const capWord = (i, ph) => { const o = ph && ph.o && ph.o.swap; const s = o && o[i] !== undefined ? o[i] : swapOf(i); return String(s !== undefined ? s : WORDS[i].w).replace(/[—–]+$/, ''); };
  let CL = null;
  function capLayout() {
    if (CL) return CL; CL = [];
    for (const ph of (typeof PHRASE_LIST !== 'undefined' ? PHRASE_LIST : [])) {
      let size = (ph.o && ph.o.size) || CAPS.size; const maxW = (ph.o && ph.o.maxW) || CAPS.maxW; const idx = []; for (let i = ph.i0; i <= ph.i1; i++) if (capWord(i, ph) !== '') idx.push(i);
      if (!idx.length) { CL.push(null); continue; } let lines, ws, sp; const em = new Set(ph.em || []);
      for (let k = 0; k < 6; k++) { ws = idx.map(i => IF.textW(capWord(i, ph), size) + (em.has(i) ? size * 0.36 : 0)); sp = size * 0.26; lines = [[]]; let lw = 0; idx.forEach((i, j) => { const add = (lines[lines.length - 1].length ? sp : 0) + ws[j]; if (lw + add > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(j); lw += (lines[lines.length - 1].length > 1 ? sp : 0) + ws[j]; }); if (lines.length <= 3) break; size = Math.round(size * 0.9); }
      CL.push({ ph, idx, ws, lines, size, sp, em });
    }
    return CL;
  }
  IF.captions = (c, t, o = {}) => {
    if (typeof WORDS === 'undefined' || !WORDS.length || IF.capHide(t)) return;
    const L = capLayout(); let k = -1; const lead = CAPS.lead ?? 0.12;
    for (let i = 0; i < L.length; i++) { const it = L[i]; if (!it) continue; if (t >= Math.max(0, WORDS[it.idx[0]].s - lead) && t < it.ph.end + 0.05) k = i; }
    if (k < 0) return; const it = L[k], size = it.size, lh = size * 1.14, x0 = o.x ?? CAPS.x, y0 = o.y ?? CAPS.y;
    const tIn = Math.max(0, WORDS[it.idx[0]].s - lead), exitP = cl((t - (it.ph.end - 0.08)) / 0.1);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (CAPS.band !== false) { const bh = y0 + 40 + it.lines.length * lh + 30; c.fillStyle = pal.paper; c.fillRect(0, 0, 1080, bh); const gf = c.createLinearGradient(0, bh, 0, bh + 60); gf.addColorStop(0, 'rgba(245,241,232,1)'); gf.addColorStop(1, 'rgba(245,241,232,0)'); c.fillStyle = gf; c.fillRect(0, bh, 1080, 60); c.fillStyle = pal.navy; c.fillRect(x0, y0 + 40 + it.lines.length * lh + 22, 900 * oc(cl((t - tIn) / 0.4)), 5); }
    c.globalAlpha *= 1 - exitP;
    IF.step(c, String(k + 1).padStart(2, '0'), x0 + 26, y0 - 10, 26, pal.coral, IF.inP(t, tIn, 0.35));
    it.lines.forEach((Lk, li) => {
      let xx = x0; const by = y0 + 40 + lh * li + size * 0.82;
      Lk.forEach(j => {
        const wi_ = it.idx[j], ta = Math.max(tIn, WORDS[wi_].s - lead), u = cl((t - ta) / 0.18), w = it.ws[j], em = it.em.has(wi_), word = capWord(wi_, it.ph);
        if (u > 0) {
          const dy = (1 - oc(u)) * -26;
          if (em) { const s = cl(spr(t - ta, 2.4, 0.5), 0, 1.1); c.save(); c.translate(xx + w / 2, by - size * 0.3); c.scale(s, s); c.fillStyle = pal.coral; c.beginPath(); c.roundRect(-w / 2, -size * 0.6, w, size * 1.14, 14); c.fill(); c.restore(); IF.text(c, word, xx + size * 0.18, by + dy, size, { align: 'left', col: '#ffffff', alpha: oc(u) }); }
          else IF.text(c, word, xx, by + dy, size, { align: 'left', col: pal.navy, alpha: oc(u) });
        }
        xx += w + it.sp;
      });
    });
    c.restore();
  };
})();
