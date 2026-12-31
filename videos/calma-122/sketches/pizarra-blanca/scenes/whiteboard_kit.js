// ═══════════════════════ whiteboard_kit.js · format "pizarra-blanca" · WHITEBOARD kit (window.PB) ═══════════════════════
// A glossy office whiteboard: dry-erase markers (black, blue, red, green) write and draw live, with the marker visible at the tip.
// Sticky notes and printed cards are held by magnets; a felt eraser wipes the board between sections. Pure functions of t; draw on K.
// Every function draws in the ctx's CURRENT coordinates (place with K.save/translate/scale, or X([K], x, y, s, rot, fn)).
//
// ── COMMON OPTIONS (o) for anything drawn in marker ──
//    p 0..1 draw-on progress (strokes appear in order, like a hand drawing them; default 1) · col marker colour (default black) ·
//    lw line width (default 11) · a alpha · seed (keep it constant for a shape that animates) · wob hand wobble (px) ·
//    tip true/false: the marker drawing at the pen point while 0 < p < 1 (default true; false for captions and labels).
//    Draw-on functions return the tip point [x, y] (or null). PB.draw(t, t0, dur) → eased 0..1 progress for p (0 before t0).
//
// ── COLOURS ── PB.pal: black, blue, red, green, orange, purple (markers) · yellow, pink, mint, sky (sticky notes).
//    Black for the drawing, ONE marker colour for the focus of the beat (red by default), blue/green for a second idea.
//
// ── BACKGROUND (screen space, call in back(T, K, t)) ──
//    PB.bg.board(K, t)   glossy white melamine with soft reflections, faint ghosts of erased lessons, aluminium frame,
//                        a tray with markers and the eraser at the bottom (under the Instagram UI).
//
// ── MARKER PRIMITIVES ──
//    PB.stroke(K, pts, o) freehand line along [[x,y],...] · PB.strokes(K, [pts, pts...], o) several strokes, one progress ·
//    PB.line(K, x0, y0, x1, y1, o) · PB.box(K, x, y, w, h, o: {r}) · PB.circle(K, cx, cy, rx, ry, o) overshooting hand loop ·
//    PB.loop(K, cx, cy, rx, ry, o) scribbled double circle around something (red by default) · PB.arrow(K, x0, y0, x1, y1, o: {bend, head}) ·
//    PB.underline(K, x, y, w, o: {wave, double}) · PB.check(K, x, y, s, o) green · PB.cross(K, x, y, s, o) red ·
//    PB.fill(K, poly, o: {col, p, a, gap, ang}) coloured-in area: marker zigzag clipped to a polygon (use for shirts, bars, highlights) ·
//    PB.axes(K, x, y, w, h, o) chart axes (x, y = origin) · PB.bars(K, x, y, w, h, [v...], o: {p, max, hot, labels, col}) ·
//    PB.plot(K, x, y, w, h, u => 0..1, o) curve.
//    PB.icon(K, name, x, y, s, o) ~200 px doodles at s = 1, centred (o.fill colour colours it in; o.rot; o.t animates sun/rocket/clock):
//      bulb gear clock heart star house phone coin rocket target chart brain cup cloud battery (o.v) person check cross bolt eye (o.lx)
//      magnifier sun moon globe drop leaf book money arrow question. PB.ICONS lists them.
//
// ── HANDWRITING ── marker print (Nunito 800 with per-letter jitter), written left to right.
//    PB.write(K, str, x, y, size, o: {align, p, col, seed, weight, tip}) → {w, tip} (x, y = baseline) · PB.measure(str, size, seed) ·
//    PB.label(K, str, x, y, size, o: {shape 'box'|'circle', box colour}) a word, then a box drawn around it ·
//    PB.say(K, str, x, y, o: {size, to: [x, y], p}) speech balloon with a tail.
//
// ── OBJECTS ──
//    PB.note(K, x, y, o) sticky note held by a magnet: o.w, o.h, o.col, o.rot, o.text ('\n' for lines), o.size, o.p (text),
//                        o.magnet colour | false, o.in 0..1 (scale-in), o.draw(K, w, h) to draw inside it.
//    PB.magnet(K, x, y, r, col) · PB.pen(K, x, y, col, ang) the marker itself (tip at x, y).
//    PB.guy(K, x, y, s, st) whiteboard character, feet at (x, y), ~420 px tall at s = 1, shirt coloured in with marker. st: t, p, col,
//      shirt, armL/armR (deg from hanging, + = outward/up), elbowL/elbowR, legL/legR, walk (phase rad), jump 0..1, lean, look [x, y],
//      mouth 'smile'|'grin'|'o'|'flat'|'frown'|'wow', brow -1..1, hair 'spiky'|'curly'|'bun'|'long'|'cap'|'none', glasses, mark '!'|'?',
//      markCol, flip, seed. Returns { head, handL, handR, top } in caller coords.
//
// ── MOTION AND TRANSITIONS ──
//    PB.pop(t, t0, f, z) spring 0 → 1 · PB.bob(t, seed, amp) · PB.wob(t, seed, amp) · PB.shake(t, t0, amp).
//    PB.eraseAt(tCut, o) at load time: the felt eraser wipes the board below the captions (o.top screen y 470, o.passes 3) in the
//                        last o.dur s (0.6) before the cut, leaving faint ghost streaks. Drawn by PB.captions. Cues its own sound.
//
// ── CAPTIONS ── PB.captions(K, t) in every scene's top(): the spoken line is written in black marker at the top of the board, word by
//    word as it is said (screen y ≈ 200-420); the key word in red, then boxed or underlined. The old line fades to a ghost.
//    Overrides: PB.capEm = {wordIdx: true|false}, PB.capNoEm = {phraseFirstWordIdx: true}, PB.capBreak = {wordIdx: true},
//    PB.capCol = {wordIdx: colour}, PB.capHide(t), PB.capStyle {size, y1, y2, maxW, lead, maxWords}. PB.keyWord(i0, i1) → key word
//    index of a range that skips weak words. PB.phrases() → the caption phrases. reel.json "captions": false (the kit draws its own).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  // ───────────── shared helpers (pure, deterministic) ─────────────
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lp = (a, b, u) => a + (b - a) * u;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  function prng(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const spr = (dt, f = 2.4, z = 0.38) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const rng0 = (dt, f = 3.5, k = 7) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const eo = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const drawP = (t, t0, dur = 0.6) => t <= t0 ? 0 : t >= t0 + dur ? 1 : eio((t - t0) / dur);
  // polylines
  function cum(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; }
  function resample(pts, n) {
    if (pts.length < 2) return Array.from({ length: n }, () => (pts[0] || [0, 0]).slice());
    const L = cum(pts), tot = L[L.length - 1] || 1, out = []; let j = 0;
    for (let k = 0; k < n; k++) { const d = tot * k / (n - 1); while (j < L.length - 2 && L[j + 1] < d) j++; const seg = (L[j + 1] - L[j]) || 1, u = cl((d - L[j]) / seg); out.push([lp(pts[j][0], pts[j + 1][0], u), lp(pts[j][1], pts[j + 1][1], u)]); }
    return out;
  }
  function sub(pts, p) {          // the first p (0..1) of a polyline by length + the tip
    if (p >= 1) return { pts, tip: null }; if (p <= 0 || pts.length < 2) return { pts: [], tip: null };
    const L = cum(pts), d = L[L.length - 1] * p, out = [pts[0]];
    for (let i = 1; i < pts.length; i++) { if (L[i] <= d) { out.push(pts[i]); continue; } const u = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); const q = [lp(pts[i - 1][0], pts[i][0], u), lp(pts[i - 1][1], pts[i][1], u)]; out.push(q); return { pts: out, tip: q }; }
    return { pts: out, tip: null };
  }
  function jit(pts, amp, seed, freq = 0.012) {   // hand wobble along a polyline (deterministic)
    if (!amp) return pts; const L = cum(pts);
    return pts.map((q, i) => [q[0] + nz(L[i] * freq + seed * 7.3) * amp, q[1] + nz(L[i] * freq + seed * 3.1 + 50) * amp]);
  }
  function densify(pts, step = 8) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) out.push([lp(a[0], b[0], k / n), lp(a[1], b[1], k / n)]); } if (pts.length) out.push(pts[pts.length - 1].slice()); return out; }
  const arcP = (cx, cy, rx, ry, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = lp(a0, a1, i / n) * D; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const bezP = (p0, p1, p2, p3, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; });
  const xf = (pts, x, y, s = 1, r = 0) => { const c = Math.cos(r * D), sn = Math.sin(r * D); return pts.map(q => [x + (q[0] * c - q[1] * sn) * s, y + (q[0] * sn + q[1] * c) * s]); };
  const totLen = strokes => strokes.reduce((a, s) => { const L = cum(s); return a + L[L.length - 1]; }, 0);
  function partStrokes(strokes, p) {   // split a draw-on progress over several strokes by length → [{pts, tip}]
    const lens = strokes.map(s => { const L = cum(s); return L[L.length - 1]; }), tot = lens.reduce((a, b) => a + b, 0) || 1; let acc = 0; const out = [];
    strokes.forEach((s, i) => { const a = acc / tot, b = (acc + lens[i]) / tot; acc += lens[i]; const q = p >= b ? 1 : p <= a ? 0 : (p - a) / ((b - a) || 1); if (q > 0) out.push(Object.assign(sub(s, q), { i })); });
    return out;
  }
  // ───────────── doodle library: strokes in a -100..100 box (y down) ─────────────
  const ICONS = {
    bulb: o => [[[-28, 44], ...arcP(0, -28, 64, 64, 128, 412, 36), [28, 44]], [[-28, 44], [-28, 56], [28, 56], [28, 44]], [[-24, 70], [24, 70]], [[-14, 84], [14, 84]], [[-12, 40], [-12, 4], ...Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU * 3; return [-12 + i, -6 + Math.sin(a) * 9]; }), [12, 4], [12, 40]]],
    gear: o => { const n = 9, out = []; for (let i = 0; i <= n * 4; i++) { const a = (i / (n * 4)) * 360 + (o.rot || 0), r = (i % 4 < 2) ? 88 : 66; out.push([Math.cos(a * D) * r, Math.sin(a * D) * r]); } return [out, arcP(0, 0, 26, 26, 0, 360, 24)]; },
    clock: o => { const h = o.h ?? 2, m = o.m ?? (o.t ? o.t * 120 : 50); return [arcP(0, 0, 86, 86, -90, 270, 44), [[0, -86], [0, -70]], [[86, 0], [70, 0]], [[0, 86], [0, 70]], [[-86, 0], [-70, 0]], [[0, 0], [Math.cos((h * 30 - 90) * D) * 40, Math.sin((h * 30 - 90) * D) * 40]], [[0, 0], [Math.cos((m * 6 - 90) * D) * 64, Math.sin((m * 6 - 90) * D) * 64]]]; },
    heart: o => [Array.from({ length: 49 }, (_, i) => { const a = i / 48 * TAU; return [16 * Math.pow(Math.sin(a), 3) * 5.6, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 5.6 - 8]; })],
    star: o => [Array.from({ length: 11 }, (_, i) => { const a = -90 + i * 36, r = i % 2 ? 40 : 92; return [Math.cos(a * D) * r, Math.sin(a * D) * r + 6]; })],
    house: o => [[[-80, 90], [-80, -8], [0, -86], [80, -8], [80, 90], [-80, 90]], [[-22, 90], [-22, 28], [22, 28], [22, 90]], [[38, 10], [62, 10], [62, 34], [38, 34], [38, 10]]],
    phone: o => [[[-52, -88], [52, -88], [58, -82], [58, 88], [52, 94], [-52, 94], [-58, 88], [-58, -82], [-52, -88]], [[-18, -72], [18, -72]], arcP(0, 76, 9, 9, 0, 360, 14), [[-44, -58], [44, -58], [44, 58], [-44, 58], [-44, -58]]],
    coin: o => [arcP(0, 0, 84, 84, -90, 270, 44), arcP(0, 0, 64, 64, -90, 270, 36), [[22, -26], ...bezP([22, -26], [12, -42], [-26, -40], [-24, -16]), ...bezP([-24, -16], [-22, 4], [24, 0], [24, 22]).slice(1), ...bezP([24, 22], [24, 44], [-14, 46], [-24, 28]).slice(1)], [[0, -54], [0, 54]]],
    rocket: o => [[[0, -96], [26, -60], [34, -4], [30, 50], [-30, 50], [-34, -4], [-26, -60], [0, -96]], arcP(0, -18, 15, 15, 0, 360, 18), [[-31, 18], [-58, 70], [-30, 50]], [[31, 18], [58, 70], [30, 50]], [[-15, 58], [0, 96 + (o.t ? Math.sin(o.t * 30) * 8 : 0)], [15, 58]]],
    target: o => [arcP(0, 0, 86, 86, 0, 360, 44), arcP(0, 0, 56, 56, 0, 360, 32), arcP(0, 0, 24, 24, 0, 360, 18), [[0, 0], [80, -80]], [[80, -80], [80, -56]], [[80, -80], [56, -80]]],
    chart: o => [[[-86, -86], [-86, 86], [90, 86]], [[-70, 58], [-32, 16], [0, 34], [62, -52]], [[36, -54], [62, -52], [60, -26]]],
    brain: o => { const out = [[-80, 22], ...bezP([-80, 22], [-96, -30], [-62, -84], [-18, -80]).slice(1), ...bezP([-18, -80], [12, -104], [56, -92], [64, -62]).slice(1), ...bezP([64, -62], [98, -54], [102, 2], [82, 22]).slice(1), ...bezP([82, 22], [92, 48], [62, 66], [40, 52]).slice(1), ...bezP([40, 52], [18, 64], [-14, 58], [-24, 42]).slice(1), ...bezP([-24, 42], [-50, 54], [-78, 46], [-80, 22]).slice(1)];
      return [out, [[4, 54], [10, 94], [26, 94], [22, 56]], bezP([-58, -30], [-40, -52], [-16, -24], [8, -46]), bezP([-60, 8], [-34, -6], [-8, 20], [22, 2]), bezP([22, 2], [36, -8], [52, 12], [70, 4]), bezP([28, -66], [26, -42], [48, -36], [64, -30]), bezP([-24, -76], [-30, -60], [-14, -52], [-18, -40]), bezP([46, 30], [56, 18], [68, 30], [78, 22])]; },
    cup: o => [[[-62, -36], [-50, 82], [50, 82], [62, -36], [-62, -36]], arcP(66, 18, 26, 30, -90, 90, 16), [[-22, -56], ...bezP([-22, -56], [-36, -72], [-8, -82], [-22, -100]).slice(1)], [[18, -56], ...bezP([18, -56], [4, -72], [32, -82], [18, -100]).slice(1)]],
    cloud: o => [Array.from({ length: 61 }, (_, i) => { const a = i / 60 * TAU, r = 62 + 22 * Math.abs(Math.sin(a * 2.5)); return [Math.cos(a) * r * 1.15, Math.min(36, Math.sin(a) * r * 0.72)]; })],
    battery: o => { const v = cl(o.v ?? 0.7), out = [[[-82, -40], [68, -40], [68, 40], [-82, 40], [-82, -40]], [[68, -16], [84, -16], [84, 16], [68, 16]]]; for (let i = 0; i < Math.round(v * 5); i++) out.push([[-68 + i * 26, -26], [-68 + i * 26, 26]]); return out; },
    person: o => [arcP(0, -52, 30, 30, -90, 270, 24), arcP(0, 90, 64, 70, 180, 360, 24)],
    check: o => [[[-62, 0], [-16, 50], [72, -62]]],
    cross: o => [[[-60, -60], [60, 60]], [[60, -60], [-60, 60]]],
    bolt: o => [[[22, -96], [-46, 10], [0, 10], [-22, 96], [46, -10], [0, -10], [22, -96]]],
    eye: o => [[[-92, 0], ...bezP([-92, 0], [-40, -64], [40, -64], [92, 0]).slice(1), ...bezP([92, 0], [40, 64], [-40, 64], [-92, 0]).slice(1)], arcP((o.lx || 0) * 20, 0, 34, 34, 0, 360, 22), arcP((o.lx || 0) * 20, 0, 12, 12, 0, 360, 12)],
    magnifier: o => [arcP(-18, -18, 54, 54, 0, 360, 32), [[22, 22], [86, 86]]],
    sun: o => { const out = [arcP(0, 0, 44, 44, 0, 360, 28)], r = o.rot || (o.t ? o.t * 20 : 0); for (let i = 0; i < 10; i++) { const a = (i * 36 + r) * D; out.push([[Math.cos(a) * 62, Math.sin(a) * 62], [Math.cos(a) * 90, Math.sin(a) * 90]]); } return out; },
    moon: o => [[...arcP(0, 0, 80, 80, -60, 240, 30), ...arcP(34, -20, 66, 66, 205, -30, 26).slice(1)]],
    globe: o => [arcP(0, 0, 86, 86, 0, 360, 44), arcP(0, 0, 36, 86, -90, 270, 30), [[-86, 0], [86, 0]], arcP(0, -44, 74, 14, 0, 180, 14), arcP(0, 44, 74, 14, 180, 360, 14)],
    drop: o => [[[0, -92], ...bezP([0, -92], [30, -40], [66, 4], [60, 36]).slice(1), ...arcP(0, 36, 60, 56, 0, 180, 20).slice(1), ...bezP([-60, 36], [-66, 4], [-30, -40], [0, -92]).slice(1)]],
    leaf: o => [[[-70, 70], ...bezP([-70, 70], [-80, -20], [10, -90], [80, -80]).slice(1), ...bezP([80, -80], [70, 10], [0, 80], [-70, 70]).slice(1)], [[-70, 70], [30, -30]], [[-90, 90], [-70, 70]]],
    book: o => [[[0, -60], ...bezP([0, -60], [-40, -80], [-70, -70], [-90, -60]).slice(1), [-90, 70], ...bezP([-90, 70], [-60, 60], [-30, 60], [0, 80]).slice(1)], [[0, -60], ...bezP([0, -60], [40, -80], [70, -70], [90, -60]).slice(1), [90, 70], ...bezP([90, 70], [60, 60], [30, 60], [0, 80]).slice(1)], [[0, -60], [0, 80]]],
    money: o => [[[-92, -50], [92, -50], [92, 50], [-92, 50], [-92, -50]], arcP(0, 0, 30, 30, 0, 360, 20), [[-72, -30], [-56, -30]], [[56, 30], [72, 30]]],
    arrow: o => [[[-86, 0], [80, 0]], [[48, -34], [86, 0], [48, 34]]],
    question: o => [[[-40, -40], ...bezP([-40, -40], [-40, -92], [48, -96], [44, -42]).slice(1), ...bezP([44, -42], [40, -10], [0, -4], [0, 30]).slice(1)], arcP(0, 70, 8, 8, 0, 360, 10)],
  };
  const iconStrokes = (name, o = {}) => (ICONS[name] || ICONS.star)(o);
  // ───────────── caption phrases: from the engine's phrase list, split to short chunks ─────────────
  const cleanCap = w => String(w).replace(/[—–]+$/, '').replace(/^["“'‘(]+|["”'’)]+$/g, '');
  const WEAKW = new Set(['por', 'que', 'de', 'a', 'o', 'e', 'um', 'uma', 'os', 'as', 'do', 'da', 'dos', 'das', 'no', 'na', 'em', 'pra', 'para', 'com', 'se', 'mas', 'isso', 'eso', 'esto', 'the', 'of', 'and', 'to', 'in', 'is', 'it', 'that', 'this', 'el', 'la', 'los', 'las', 'un', 'una', 'y', 'en', 'del', 'con', 'es', 'lo', 'su', 'seu', 'sua', 'muito', 'mais', 'very', 'so', 'você', 'voce', 'ele', 'ela', 'tem', 'são', 'sao', 'está', 'esta', 'como', 'quando', 'cada', 'tudo', 'nada', 'isso']);
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}%$-]/gu, '');
  const isWeak = w => { const c = cleanW(w).toLowerCase(); let st = false; try { st = typeof isStopWord === 'function' && isStopWord(c); } catch (e) {} return c.length < 3 || WEAKW.has(c) || st; };
  function keyWord(i0, i1, ahead = 4) {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [], end = Math.min(ws.length - 1, i1 + ahead); let best = -1, bs = -1;
    for (let i = Math.max(0, i0); i <= end; i++) { if (i > i1 && best >= 0) break; const w = cleanW(ws[i].w); if (isWeak(w)) continue; const sc = /\d/.test(w) ? 100 : w.length + (i - i0) * 0.5; if (sc > bs) { bs = sc; best = i; } }
    return best;
  }
  function buildCaps(st, measure) {   // st: {maxWords, lead, maxW, size, emMap, noEm, breaks}  measure(str, size) → px
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [], PL = (typeof PHRASE_LIST !== 'undefined' && PHRASE_LIST) || [];
    const cuts = (typeof SCENES !== 'undefined' ? SCENES.map(s => s.start).filter(v => v > 0) : []).sort((a, b) => a - b);
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 0.03) n++; return n; };
    let base = PL.length ? PL.map(p => ({ i0: p.i0, i1: p.i1, em: p.em || [] })) : [{ i0: 0, i1: ws.length - 1, em: [] }];
    const chunks = [];
    for (const b of base) {
      const ix = []; for (let i = b.i0; i <= b.i1; i++) ix.push(i);
      const parts = []; let cur = [];
      ix.forEach((i, k) => { if (cur.length && (st.breaks[i] || seg(i) !== seg(cur[0]))) { parts.push(cur); cur = []; } cur.push(i); });
      if (cur.length) parts.push(cur);
      for (const pt of parts) { const n = Math.ceil(pt.length / st.maxWords), sz = Math.ceil(pt.length / n); for (let k = 0; k < pt.length; k += sz) chunks.push(pt.slice(k, k + sz)); }
    }
    const out = chunks.map((ix, n) => {
      const i0 = ix[0], i1 = ix[ix.length - 1], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => st.emMap[i] === true);
      if (!em.length && !st.noEm[i0]) { const k = keyWord(i0, i1, 0); if (k >= 0 && ix.length >= 2) em = [k]; }
      em = em.filter(i => st.emMap[i] !== false);
      return { n, ix, i0, i1, sg, em, show: Math.max(segStart, ws[i0].s - st.lead) };
    });
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1], last = ws[p.i1].e; p.end = nx ? Math.max(p.show + 0.3, nx.show) : DE + 1; if (nx && nx.show - last > 2.2) p.end = last + 1.2; });
    out.forEach(p => {
      let fs = st.size; const sp = fs * (st.space || 0.3), wd = i => measure(cleanCap(ws[i].w), fs, i);
      const W_ = p.ix.map(wd), tot = W_.reduce((a, b) => a + b, 0) + sp * (W_.length - 1); let lines;
      if (tot <= st.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = W_.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = W_.slice(k).reduce((x, y) => x + y, 0) + sp * (W_.length - k - 1); const m = Math.max(a, b) + (a > b ? 0 : 4); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(L => L.reduce((a, i) => a + W_[p.ix.indexOf(i)], 0) + sp * (L.length - 1)), mx = Math.max(...lw);
      if (mx > st.maxW) fs = Math.floor(fs * st.maxW / mx);
      p.fs = fs; p.lines = lines; p.sp = fs * (st.space || 0.3);
    });
    return out;
  }
  function hookFonts(key, list) {    // make READY wait for this kit's fonts (the engine awaits ASSETS through loadImg)
    try { if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === key)) { const _li = window.loadImg; if (typeof _li === 'function') { const w = function (k, src) { if (k === key) return Promise.all(list.map(f => document.fonts.load(f).catch(() => {}))).then(() => {}); return _li(k, src); }; window.loadImg = w; } ASSETS.push([key, '']); } } catch (e) { console.warn('kit fonts: ' + e.message); }
  }
  const fontStr = (fam, size, weight = 400, italic = false) => `${italic ? 'italic ' : ''}${weight} ${size}px "${fam}", "Fallback", sans-serif`;
  const MC = mk(4, 4).getContext('2d');
  const measureFont = (str, f) => { MC.font = f; return MC.measureText(str).width; };
  const NS = window.PB = {};
  const pal = NS.pal = {
    black: '#1b1f24', blue: '#1d4ec2', red: '#d42630', green: '#12874a', orange: '#ec7612', purple: '#6a3db5',
    yellow: '#ffe56b', pink: '#ff9cc4', mint: '#a6edc3', sky: '#a3d8ff', ghost: 'rgba(60,70,80,0.06)',
  };
  hookFonts('__pbfonts', ['800 100px Nunito', '700 100px Nunito', '900 100px Nunito']);
  const HF = (size, w = 800) => fontStr('Nunito', size, w);
  NS.draw = drawP; NS.keyWord = keyWord; NS.ICONS = Object.keys(ICONS);
  NS.pop = (t, t0, f = 2.6, z = 0.42) => spr(t - t0, f, z);
  NS.bob = (t, seed = 1, amp = 6) => Math.sin(t * 1.7 + seed * 2.1) * amp;
  NS.wob = (t, seed = 1, amp = 2) => nz(t * 0.8 + seed * 9) * amp;
  NS.shake = (t, t0, amp = 12) => rng0(t - t0, 5, 8) * amp;

  // ── marker ink ──
  function path(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); }
  function inkLine(c, pts, col, lw, a = 1) {
    if (pts.length < 2) return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha *= 0.95 * a; c.strokeStyle = col; c.lineWidth = lw; path(c, pts); c.stroke();
    c.globalAlpha = c.globalAlpha / 0.95 * 0.16; c.strokeStyle = '#ffffff'; c.lineWidth = lw * 0.22; c.stroke();   // dry streak along the felt tip
    c.globalAlpha = 0.35 * a; c.fillStyle = col; c.beginPath(); c.arc(pts[0][0], pts[0][1], lw * 0.55, 0, TAU); c.fill();  // ink pools where the tip lands
    c.restore();
  }
  // the marker drawing at the tip (tip at x, y; body up-right)
  NS.pen = (c, x, y, col = pal.black, ang = -38) => {
    c.save(); c.translate(x, y); c.rotate(ang * D);
    const body = (dx, dy, a) => {
      c.save(); c.translate(dx, dy); c.globalAlpha *= a;
      c.fillStyle = a < 1 ? '#000' : col; c.beginPath(); c.moveTo(0, -3); c.lineTo(24, -8); c.lineTo(24, 8); c.lineTo(0, 3); c.closePath(); c.fill();
      c.fillStyle = a < 1 ? '#000' : '#c9cdd2'; c.fillRect(24, -12, 14, 24);
      c.fillStyle = a < 1 ? '#000' : '#f7f8f8'; c.beginPath(); c.roundRect(38, -18, 180, 36, 6); c.fill();
      if (a >= 1) { c.fillStyle = col; c.fillRect(92, -18, 64, 36); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(100, -4, 48, 4); c.fillStyle = col; c.beginPath(); c.roundRect(214, -20, 44, 40, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(40, -14, 172, 6); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(40, 9, 172, 8); }
      else { c.beginPath(); c.roundRect(214, -20, 44, 40, 10); c.fill(); }
      c.restore();
    };
    body(14, 22, 0.16); body(0, 0, 1);
    c.restore();
  };
  // a freehand marker line; o: p, col, lw, seed, wob, tip (marker at the point while drawing), a
  NS.stroke = (c, pts, o = {}) => {
    const lw = o.lw || 11, P = densify(pts, 6), J = jit(P, o.wob ?? 1.6, o.seed || 1), s = sub(J, o.p ?? 1);
    inkLine(c, s.pts, o.col || pal.black, lw, o.a ?? 1);
    if (s.tip && o.tip !== false) NS.pen(c, s.tip[0], s.tip[1], o.col || pal.black);
    return s.tip;
  };
  NS.strokes = (c, strokes, o = {}) => {
    const lw = o.lw || 11, J = strokes.map((s, i) => jit(densify(s, 6), o.wob ?? 1.6, (o.seed || 1) + i * 3)); let tip = null;
    for (const q of partStrokes(J, o.p ?? 1)) { inkLine(c, q.pts, o.col || pal.black, lw, o.a ?? 1); if (q.tip) tip = q.tip; }
    if (tip && o.tip !== false) NS.pen(c, tip[0], tip[1], o.col || pal.black);
    return tip;
  };
  NS.line = (c, x0, y0, x1, y1, o = {}) => NS.stroke(c, [[x0, y0], [x1, y1]], o);
  NS.box = (c, x, y, w, h, o = {}) => { const r = o.r ?? 14, pts = [[x + r, y], [x + w - r, y], ...arcP(x + w - r, y + r, r, r, -90, 0, 5).slice(1), [x + w, y + h - r], ...arcP(x + w - r, y + h - r, r, r, 0, 90, 5).slice(1), [x + r, y + h], ...arcP(x + r, y + h - r, r, r, 90, 180, 5).slice(1), [x, y + r], ...arcP(x + r, y + r, r, r, 180, 270, 5).slice(1), [x + r + 14, y - 2]]; return NS.stroke(c, pts, o); };
  NS.circle = (c, cx, cy, rx, ry = rx, o = {}) => NS.stroke(c, arcP(cx, cy, rx, ry, (o.a0 ?? -120), (o.a0 ?? -120) + (o.over ?? 380), 48), o);
  NS.loop = (c, cx, cy, rx, ry = rx, o = {}) => { const pts = []; for (let i = 0; i <= 80; i++) { const a = (-150 + i / 80 * 720) * D, k = 1 + 0.06 * Math.sin(i * 0.4) + i / 80 * 0.08; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return NS.stroke(c, pts, Object.assign({ col: pal.red, lw: 9 }, o)); };
  NS.arrow = (c, x0, y0, x1, y1, o = {}) => {
    const b = o.bend || 0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const cx = mx + nx * b, cy = my + ny * b, shaft = Array.from({ length: 25 }, (_, i) => { const u = i / 24, v = 1 - u; return [v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1]; });
    const ang = Math.atan2(y1 - cy, x1 - cx), hl = o.head || 38;
    const head = [[x1 + Math.cos(ang + 2.6) * hl, y1 + Math.sin(ang + 2.6) * hl], [x1, y1], [x1 + Math.cos(ang - 2.6) * hl, y1 + Math.sin(ang - 2.6) * hl]];
    return NS.strokes(c, [shaft, head], o);
  };
  NS.underline = (c, x, y, w, o = {}) => { const pts = []; for (let i = 0; i <= 20; i++) pts.push([x + w * i / 20, y + Math.sin(i * 0.9) * (o.wave || 0) + i * 0.15]); const st = [pts]; if (o.double) st.push(pts.map(q => [q[0] + 10, q[1] + 16])); return NS.strokes(c, st, Object.assign({ col: pal.red, lw: 9 }, o)); };
  NS.check = (c, x, y, s = 1, o = {}) => NS.stroke(c, xf([[-62, 0], [-16, 50], [72, -62]], x, y, s), Object.assign({ col: pal.green, lw: 14 }, o));
  NS.cross = (c, x, y, s = 1, o = {}) => NS.strokes(c, [xf([[-60, -60], [60, 60]], x, y, s), xf([[60, -60], [-60, 60]], x, y, s)], Object.assign({ col: pal.red, lw: 14 }, o));
  // coloured-in area: marker zigzag clipped to a polygon (o.p grows it, o.ang, o.gap)
  NS.fill = (c, poly, o = {}) => {
    const p = o.p ?? 1; if (p <= 0 || poly.length < 3) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of poly) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    c.save(); path(c, poly); c.closePath(); c.clip();
    const gap = o.gap || 15, ang = (o.ang ?? -32) * D, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 20, n = Math.ceil(2 * R / gap), pts = [];
    for (let i = 0; i <= n; i++) { const u = -R + i * gap, a = i % 2 ? R : -R; pts.push([cx + Math.cos(ang) * a - Math.sin(ang) * u, cy + Math.sin(ang) * a + Math.cos(ang) * u]); }
    const s = sub(pts, p); c.globalAlpha *= o.a ?? 0.55; inkLine(c, s.pts, o.col || pal.blue, o.lw || gap * 1.25, 1);
    c.restore();
  };
  NS.icon = (c, name, x, y, s = 1, o = {}) => {
    const st = iconStrokes(name, o).map(q => xf(q, x, y, s, o.rot || 0)), p = o.p ?? 1;
    if (o.fill && p > 0.55) NS.fill(c, st[0], { col: o.fill, p: cl((p - 0.55) / 0.45), a: o.fillA ?? 0.5, gap: 14 * Math.max(0.6, s) });
    return NS.strokes(c, st, Object.assign({ lw: 11 * Math.max(0.55, Math.min(1.3, s)) }, o, { p }));
  };
  NS.magnet = (c, x, y, r = 22, col = pal.red) => {
    c.save(); c.fillStyle = 'rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(x + 5, y + 8, r, r * 0.95, 0, 0, TAU); c.fill();
    const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, col);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; c.stroke(); c.restore();
  };
  // ── handwriting (marker print, per-letter jitter, written left to right) ──
  function glyphs(str, size, seed, w) {
    const f = HF(size, w), out = []; let x = 0; const ch = Array.from(String(str));
    ch.forEach((g, i) => { const cw = measureFont(g, f); out.push({ g, x, w: cw, r: (hs(seed * 13 + i) - 0.5) * 5, dy: (hs(seed * 7 + i * 3) - 0.5) * size * 0.05, s: 0.97 + hs(seed + i * 11) * 0.07 }); x += cw * 0.99; });
    return { out, w: x, f };
  }
  NS.measure = (str, size, seed = 1, w = 800) => glyphs(str, size, seed, w).w;
  NS.write = (c, str, x, y, size, o = {}) => {
    const G = glyphs(str, size, o.seed || 1, o.weight || 800), p = o.p ?? 1, n = G.out.length, col = o.col || pal.black;
    const x0 = o.align === 'center' ? x - G.w / 2 : o.align === 'right' ? x - G.w : x, k = p * n;
    if (p <= 0) return { w: G.w, tip: null };
    c.save(); c.font = G.f; c.fillStyle = col; c.strokeStyle = col; c.lineWidth = size * 0.022; c.lineJoin = 'round'; c.textBaseline = 'alphabetic'; c.globalAlpha *= o.a ?? 1;
    let tip = null;
    G.out.forEach((g, i) => {
      if (i >= k) return; const part = k - i < 1 ? k - i : 1;
      c.save(); c.translate(x0 + g.x + g.w / 2, y + g.dy); c.rotate(g.r * D); c.scale(g.s, g.s);
      if (part < 1) { c.beginPath(); c.rect(-g.w / 2 - 4, -size * 1.2, (g.w + 8) * part, size * 1.6); c.clip(); tip = [x0 + g.x + g.w * part, y - size * 0.35 + Math.sin(k * 7) * size * 0.22]; }
      c.fillText(g.g, -g.w / 2, 0); c.strokeText(g.g, -g.w / 2, 0); c.restore();
    });
    c.restore();
    if (tip && o.tip) NS.pen(c, tip[0], tip[1], col);
    return { w: G.w, tip, x0 };
  };
  NS.label = (c, str, x, y, size, o = {}) => {   // a word in a hand-drawn box (o.shape 'box'|'circle'|'cloud'), drawn after the word
    const p = o.p ?? 1, w = NS.measure(str, size, o.seed || 1), r = NS.write(c, str, x, y, size, Object.assign({}, o, { p: cl(p / 0.65), align: 'center' }));
    const bp = cl((p - 0.6) / 0.4); if (bp > 0) { if (o.shape === 'circle') NS.circle(c, x, y - size * 0.32, w * 0.62 + 30, size * 0.8, { p: bp, col: o.box || o.col, lw: o.lw || 9, seed: o.seed, tip: false }); else NS.box(c, x - w / 2 - 28, y - size * 0.95, w + 56, size * 1.32, { p: bp, col: o.box || o.col, lw: o.lw || 9, seed: o.seed, tip: false }); }
    return r;
  };
  NS.say = (c, str, x, y, o = {}) => {   // speech balloon (centred at x, y) with a tail toward o.to
    const size = o.size || 52, w = Math.max(NS.measure(str, size) + 70, 200), h = size * 1.7, p = o.p ?? 1, to = o.to || [x - w * 0.3, y + h];
    const bx = x - w / 2, by = y - h / 2, tx = cl(to[0], bx + 40, bx + w - 40);
    const pts = [[bx + 30, by], [bx + w - 30, by], ...arcP(bx + w - 30, by + 30, 30, 30, -90, 0, 5).slice(1), [bx + w, by + h - 30], ...arcP(bx + w - 30, by + h - 30, 30, 30, 0, 90, 5).slice(1), [tx + 26, by + h], to, [tx - 18, by + h], [bx + 30, by + h], ...arcP(bx + 30, by + h - 30, 30, 30, 90, 180, 5).slice(1), [bx, by + 30], ...arcP(bx + 30, by + 30, 30, 30, 180, 270, 5).slice(1)];
    c.save(); c.fillStyle = 'rgba(255,255,255,0.85)'; path(c, pts); c.closePath(); c.globalAlpha *= cl(p * 3); c.fill(); c.restore();
    NS.stroke(c, pts, { p: cl(p / 0.5), col: o.col || pal.black, lw: 8, seed: o.seed || 3, tip: false });
    NS.write(c, str, x, y + size * 0.35, size, { p: cl((p - 0.4) / 0.6), align: 'center', col: o.txt || pal.black, seed: o.seed || 3 });
  };
  // sticky note held by a magnet (centred at x, y); o: w, col, rot, text, size, p (text), magnet colour, in (0..1 scale-in)
  NS.note = (c, x, y, o = {}) => {
    const w = o.w || 300, h = o.h || w, k = o.in ?? 1; if (k <= 0) return;
    c.save(); c.translate(x, y); c.rotate((o.rot || 0) * D); c.scale(k, k);
    c.fillStyle = 'rgba(0,0,0,0.16)'; c.beginPath(); c.moveTo(-w / 2 + 8, -h / 2 + 12); c.lineTo(w / 2 + 6, -h / 2 + 12); c.lineTo(w / 2 + 10, h / 2 + 14); c.quadraticCurveTo(0, h / 2 + 4, -w / 2 + 4, h / 2 + 18); c.closePath(); c.fill();
    c.fillStyle = o.col || pal.yellow; c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2 - 6); c.quadraticCurveTo(0, h / 2 - 2, -w / 2, h / 2 + 4); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.06)'; c.fillRect(-w / 2, -h / 2, w, h * 0.16);
    if (o.text) { const lines = String(o.text).split('\n'), sz = o.size || Math.min(64, w / 5); lines.forEach((L, i) => NS.write(c, L, 0, -((lines.length - 1) * sz * 1.15) / 2 + i * sz * 1.15 + sz * 0.38, sz, { align: 'center', p: cl((o.p ?? 1) * lines.length - i), col: o.ink || pal.black, seed: (o.seed || 5) + i })); }
    if (o.draw) o.draw(c, w, h);
    if (o.magnet !== false) NS.magnet(c, 0, -h / 2 + 8, 22, o.magnet || pal.red);
    c.restore();
  };
  // whiteboard explainer character (feet at x, y; ~420 px tall at s = 1)
  // st: t, p, col (line), shirt (fill colour), armL/armR (deg from hanging, + = outward/up), elbowL/elbowR, legL/legR, walk (phase),
  //     jump 0..1, lean, look [x, y], mouth 'smile'|'grin'|'o'|'flat'|'frown'|'wow', brow -1..1, hair 'spiky'|'curly'|'bun'|'long'|'cap'|'none',
  //     glasses, mark '!'|'?', flip, seed. Returns { head, handL, handR, top }.
  NS.guy = (c, x, y, s = 1, st = {}) => {
    const t = st.t || 0, seed = st.seed || 1, p = st.p ?? 1, col = st.col || pal.black, br = Math.sin(t * 2.3 + seed) * 3;
    const wk = st.walk != null ? Math.sin(st.walk) : 0, jy = -(st.jump || 0) * 70;
    const legL = (st.legL ?? 6) + wk * 22, legR = (st.legR ?? 6) - wk * 22;
    const fl = st.flip ? -1 : 1, Lz = st.lean || 0;
    const hx = 0, hy = -330 + br, sh = [[-44, -248 + br], [44, -248 + br]], hip = -112;
    const arm = (side, a, e) => { const sx = side < 0 ? sh[0] : sh[1], ang = (90 - side * a) * D, ex = sx[0] + Math.cos(ang) * 74, ey = sx[1] + Math.sin(ang) * 74, ang2 = ang - side * (e || 0) * D; return [sx, [ex, ey], [ex + Math.cos(ang2) * 70, ey + Math.sin(ang2) * 70]]; };
    const aL = arm(-1, st.armL ?? 14, st.elbowL), aR = arm(1, st.armR ?? 14, st.elbowR);
    const leg = (side, a) => { const ang = (90 - side * a) * D; return [[side * 22, hip], [side * 22 + Math.cos(ang) * 104, hip + Math.sin(ang) * 104]]; };
    const lL = leg(-1, legL), lR = leg(1, legR);
    const torso = [[-40, -258 + br], [-52, hip], [52, hip], [40, -258 + br], [-40, -258 + br]];
    const head = arcP(hx, hy, 54, 56, -100, 262, 40);
    const hair = [];
    const hs_ = st.hair || 'spiky';
    if (hs_ === 'spiky') hair.push([[-48, hy - 24], [-36, hy - 70], [-20, hy - 46], [-4, hy - 80], [12, hy - 50], [30, hy - 76], [40, hy - 44], [50, hy - 28]]);
    else if (hs_ === 'curly') hair.push(Array.from({ length: 41 }, (_, i) => { const a = (-200 + i / 40 * 220) * D, r = 62 + 9 * Math.sin(i * 1.9); return [hx + Math.cos(a) * r, hy + Math.sin(a) * r]; }));
    else if (hs_ === 'bun') { hair.push(arcP(hx, hy - 72, 22, 20, 0, 360, 16)); hair.push([[-52, hy - 8], ...bezP([-52, hy - 8], [-40, hy - 62], [40, hy - 62], [52, hy - 8]).slice(1)]); }
    else if (hs_ === 'long') hair.push([[-56, hy + 70], [-58, hy - 10], ...bezP([-58, hy - 10], [-50, hy - 74], [50, hy - 74], [58, hy - 10]).slice(1), [56, hy + 70]]);
    else if (hs_ === 'cap') hair.push([[-56, hy - 18], ...bezP([-56, hy - 18], [-50, hy - 76], [50, hy - 76], [56, hy - 18]).slice(1), [100, hy - 14], [-56, hy - 18]]);
    const strokesL = [head, ...hair, torso, aL, aR, lL[0] && [lL[0], lL[1]], [lR[0], lR[1]]].filter(Boolean);
    c.save(); c.translate(x, y + jy); c.scale(s * fl, s); c.rotate(Lz * D);
    const lw = 10;
    if (p > 0.55) NS.fill(c, torso, { col: st.shirt || pal.blue, p: cl((p - 0.55) / 0.35), a: 0.6, gap: 13 });
    NS.strokes(c, strokesL, { p: cl(p / 0.9), col, lw, seed, tip: false, wob: 1.2 });
    if (p > 0.85) {
      const fa = cl((p - 0.85) / 0.15), lk = st.look || [0, 0], ex = lk[0] * 8, ey = lk[1] * 6, blink = ((t * 0.7 + seed * 0.37) % 3.2) < 0.12;
      c.globalAlpha *= fa; c.fillStyle = col;
      for (const sx of [-19, 19]) { if (blink) inkLine(c, [[hx + sx - 8, hy - 6], [hx + sx + 8, hy - 6]], col, 6); else { c.beginPath(); c.ellipse(hx + sx + ex, hy - 6 + ey, 6.5, 8.5, 0, 0, TAU); c.fill(); } }
      const bw = st.brow || 0; inkLine(c, [[hx - 30, hy - 26 - bw * 8], [hx - 10, hy - 30 - bw * 4]], col, 6); inkLine(c, [[hx + 10, hy - 30 - bw * 4], [hx + 30, hy - 26 - bw * 8]], col, 6);
      const m = st.mouth || 'smile', my = hy + 22;
      if (m === 'o' || m === 'wow') { c.beginPath(); c.ellipse(hx, my + 4, 10, m === 'wow' ? 15 : 11, 0, 0, TAU); c.fill(); }
      else if (m === 'flat') inkLine(c, [[hx - 16, my], [hx + 16, my]], col, 6);
      else if (m === 'frown') inkLine(c, arcP(hx, my + 16, 18, 12, 200, 340, 10), col, 6);
      else if (m === 'grin') { c.beginPath(); c.moveTo(hx - 24, my - 4); c.quadraticCurveTo(hx, my + 30, hx + 24, my - 4); c.closePath(); c.fill(); }
      else inkLine(c, arcP(hx, my - 8, 20, 16, 20, 160, 10), col, 6);
      if (st.glasses) { inkLine(c, arcP(hx - 19, hy - 6, 17, 15, 0, 360, 16), col, 5); inkLine(c, arcP(hx + 19, hy - 6, 17, 15, 0, 360, 16), col, 5); inkLine(c, [[hx - 3, hy - 8], [hx + 3, hy - 8]], col, 5); }
      for (const L of [lL, lR]) { c.beginPath(); c.ellipse(L[1][0] + 10, L[1][1] + 4, 22, 11, 0, 0, TAU); c.fill(); }
      for (const A of [aL, aR]) { c.beginPath(); c.arc(A[2][0], A[2][1], 11, 0, TAU); c.fill(); }
      if (st.mark) { const mc = st.markCol || pal.red; c.save(); c.scale(fl, 1); NS.write(c, st.mark, fl * 72, hy - 70, 92, { col: mc, align: 'center', seed: seed + 4 }); c.restore(); }
    }
    c.restore();
    const W_ = (q) => [x + q[0] * s * fl, y + jy + q[1] * s];
    return { head: W_([hx, hy]), handL: W_(aL[2]), handR: W_(aR[2]), top: W_([hx, hy - 70]) };
  };
  // hand-drawn chart pieces (x, y = baseline left)
  NS.axes = (c, x, y, w, h, o = {}) => NS.strokes(c, [[[x, y - h], [x, y], [x + w, y]], [[x - 18, y - h + 26], [x, y - h], [x + 18, y - h + 26]], [[x + w - 26, y - 18], [x + w, y], [x + w - 26, y + 18]]], Object.assign({ lw: 9 }, o));
  NS.bars = (c, x, y, w, h, vals, o = {}) => {
    const n = vals.length, gap = o.gap ?? 34, bw = (w - gap * (n + 1)) / n, mx = o.max || Math.max(...vals), p = o.p ?? 1;
    vals.forEach((v, i) => {
      const q = cl(p * n - i * 0.7), bh = h * (v / mx) * eo(q), bx = x + gap + i * (bw + gap), hot = o.hot === i, col = hot ? pal.red : (o.col || pal.blue);
      if (q <= 0) return; const poly = [[bx, y], [bx, y - bh], [bx + bw, y - bh], [bx + bw, y]];
      NS.fill(c, poly, { col, a: hot ? 0.7 : 0.45, gap: 14 });
      NS.stroke(c, poly, { col: hot ? pal.red : pal.black, lw: 8, seed: i + 3, tip: false });
      if (o.labels && o.labels[i] && q > 0.8) NS.write(c, String(o.labels[i]), bx + bw / 2, y + 62, 46, { align: 'center', col: pal.black, seed: i + 7, p: cl((q - 0.8) * 5) });
    });
  };
  NS.plot = (c, x, y, w, h, f, o = {}) => NS.stroke(c, Array.from({ length: 41 }, (_, i) => [x + w * i / 40, y - h * f(i / 40)]), Object.assign({ col: pal.red, lw: 11 }, o));

  // ── background: a glossy whiteboard with an aluminium frame, faint ghosts of erased lessons and a marker tray ──
  let BOARD = null;
  function boardCanvas() {
    if (BOARD) return BOARD;
    const cv = mk(1080, 1920), c = cv.getContext('2d'), R = prng(77);
    const g = c.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, '#fbfcfb'); g.addColorStop(0.55, '#f2f4f4'); g.addColorStop(1, '#e8ecee'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    // ghosts of erased writing and eraser swipes
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 5; i++) { c.strokeStyle = `rgba(70,80,95,${0.01 + R() * 0.012})`; c.lineWidth = 80 + R() * 60; const yy = 300 + R() * 1400, xx = R() * 500; c.beginPath(); c.moveTo(xx, yy); c.bezierCurveTo(xx + 200, yy - 40 + R() * 80, xx + 400, yy + R() * 60, xx + 600 + R() * 300, yy - 20 + R() * 40); c.stroke(); }
    for (let i = 0; i < 18; i++) { const cols = ['rgba(30,40,60,', 'rgba(30,70,190,', 'rgba(200,40,50,']; c.strokeStyle = cols[i % 3] + (0.022 + R() * 0.025) + ')'; c.lineWidth = 5 + R() * 4; const x0 = 80 + R() * 760, y0 = 440 + R() * 1300, n = 5 + Math.floor(R() * 7); c.beginPath(); for (let k = 0; k <= n * 12; k++) { const u = k / 12, xx = x0 + u * 34 + Math.cos(u * TAU) * 12, yy = y0 - Math.abs(Math.sin(u * TAU * 0.5)) * (14 + hs(i * 9 + Math.floor(u)) * 22); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
    // gloss
    for (const [x0, wdt, a] of [[180, 260, 0.55], [560, 120, 0.35], [820, 60, 0.3]]) { c.save(); c.translate(x0, 0); c.rotate(-0.42); const gg = c.createLinearGradient(0, 0, wdt, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, `rgba(255,255,255,${a})`); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fillRect(0, -400, wdt, 3000); c.restore(); }
    // aluminium frame
    const metal = (x, y, w, h, vert) => { const m = vert ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(0, y, 0, y + h); m.addColorStop(0, '#eef0f2'); m.addColorStop(0.45, '#b9bfc5'); m.addColorStop(0.7, '#d9dde1'); m.addColorStop(1, '#9aa1a8'); c.fillStyle = m; c.fillRect(x, y, w, h); };
    metal(0, 0, 26, 1920, true); metal(1054, 0, 26, 1920, true); metal(0, 0, 1080, 26, false);
    c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(26, 26, 1028, 6); c.fillRect(26, 26, 5, 1900); c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(1049, 26, 5, 1900);
    c.fillStyle = '#50565d'; for (const [x, y] of [[0, 0], [1036, 0]]) { c.beginPath(); c.roundRect(x, y, 44, 44, 8); c.fill(); }
    // tray with markers and an eraser
    const ty = 1818; metal(0, ty, 1080, 30, false); c.fillStyle = '#c3c8cd'; c.fillRect(0, ty + 30, 1080, 72); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, ty + 30, 1080, 6);
    const lying = (x, col) => { c.save(); c.translate(x, ty + 24); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(4, 6, 250, 30); c.fillStyle = '#f6f7f7'; c.beginPath(); c.roundRect(0, -14, 210, 34, 6); c.fill(); c.fillStyle = col; c.fillRect(60, -14, 70, 34); c.beginPath(); c.roundRect(200, -16, 52, 38, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(4, -10, 200, 6); c.restore(); };
    lying(60, pal.black); lying(330, pal.blue); lying(600, pal.red);
    c.save(); c.translate(960, ty - 8); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(-96, 20, 200, 30); c.fillStyle = '#2a3036'; c.fillRect(-100, 14, 196, 22); c.fillStyle = '#3b6fd6'; c.beginPath(); c.roundRect(-100, -24, 196, 42, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(-90, -18, 176, 8); c.restore();
    BOARD = cv; return cv;
  }
  NS.boardCanvas = boardCanvas;
  NS.bg = { board: (c, t, o = {}) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(boardCanvas(), 0, 0); c.restore(); } };

  // ── eraser transition: a felt eraser wipes the board below the captions in the o.dur s before the cut ──
  const ERASES = [];
  NS.eraseAt = (tc, o = {}) => { const dur = o.dur || 0.6; ERASES.push({ tc, dur, passes: o.passes || 3, top: o.top ?? 470 }); try { cue(tc - dur + 0.02, 'whoosh', -6); cue(tc - dur * 0.4, 'swoosh', -10); } catch (e) {} };
  function eraser(c, x, y, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.roundRect(-118, -40, 260, 120, 18); c.fill();
    c.fillStyle = '#272c31'; c.beginPath(); c.roundRect(-130, 18, 260, 34, 6); c.fill();
    c.fillStyle = '#3c3f44'; for (let i = 0; i < 12; i++) c.fillRect(-124 + i * 21, 40, 12, 10);
    const g = c.createLinearGradient(0, -60, 0, 20); g.addColorStop(0, '#5d8ff0'); g.addColorStop(1, '#2a5bc4'); c.fillStyle = g; c.beginPath(); c.roundRect(-130, -50, 260, 72, 16); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.roundRect(-112, -42, 224, 12, 6); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.roundRect(-60, -18, 120, 22, 8); c.fill();
    c.restore();
  }
  NS.overlay = (c, t) => {
    for (const e of ERASES) {
      const t0 = e.tc - e.dur; if (t < t0 || t > e.tc + 0.22) continue;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      const Y0 = e.top, bh = (1920 - Y0) / e.passes, u = cl((t - t0) / e.dur) * e.passes, k = Math.min(e.passes - 1, Math.floor(u)), f = u - k;
      if (t < e.tc) {
        c.save(); c.beginPath(); for (let j = 0; j < k; j++) c.rect(0, Y0 + j * bh - 30, 1080, bh + 60);
        const dirR = k % 2 === 0, ex = dirR ? lp(-140, 1220, f) : lp(1220, -140, f);
        if (dirR) c.rect(0, Y0 + k * bh - 30, ex, bh + 60); else c.rect(ex, Y0 + k * bh - 30, 1080 - ex, bh + 60);
        c.clip(); c.drawImage(boardCanvas(), 0, 0);
        c.strokeStyle = 'rgba(80,90,105,0.022)'; c.lineCap = 'round'; c.lineWidth = 90; for (let j = 0; j <= k; j++) { c.beginPath(); for (let q = 0; q <= 12; q++) { const xx = q * 95, yy = Y0 + j * bh + bh * 0.5 + Math.sin(q * 1.3 + j) * bh * 0.25; q ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
        c.restore();
        eraser(c, ex, Y0 + k * bh + bh / 2 + Math.sin(f * TAU * 2) * 46, (dirR ? 0.1 : -0.1) + Math.sin(f * 11) * 0.06);
      } else { const v = (t - e.tc) / 0.22; eraser(c, e.passes % 2 ? lp(1080, 1500, v) : lp(0, -420, v), 1920 - bh / 2, 0.1); }
      c.restore();
    }
  };
  // ── captions: the spoken line written in marker at the top of the board, word by word; key word in red, boxed or underlined ──
  NS.capEm = NS.capEm || {}; NS.capNoEm = NS.capNoEm || {}; NS.capBreak = NS.capBreak || {}; NS.capCol = NS.capCol || {};
  const CAPS = NS.capStyle = { size: 104, maxW: 900, y1: 318, y2: [262, 392], lead: 0.18, col: pal.black, em: pal.red, maxWords: 5, space: 0.3 };
  let PH = null;
  NS.phrases = () => PH || (PH = buildCaps({ maxWords: CAPS.maxWords, lead: CAPS.lead, maxW: CAPS.maxW, size: CAPS.size, emMap: NS.capEm, noEm: NS.capNoEm, breaks: NS.capBreak, space: CAPS.space }, (s, fs, i) => NS.measure(s, fs, i)));
  NS.capHide = NS.capHide || (t => t > (typeof DUR_END === 'function' ? DUR_END() : 999) - 0.4);
  function drawPhrase(c, p, t, alpha) {
    const ws = WORDS, ys = p.lines.length === 1 ? [CAPS.y1] : CAPS.y2;
    p.lines.forEach((L, li) => {
      const wd = L.map(i => NS.measure(cleanCap(ws[i].w), p.fs, i)), tw = wd.reduce((a, b) => a + b, 0) + p.sp * (L.length - 1); let xx = 540 - tw / 2; const y = ys[li];
      L.forEach((i, k) => {
        const ta = Math.max(p.show, ws[i].s - CAPS.lead), dur = Math.min(0.36, Math.max(0.14, cleanCap(ws[i].w).length * 0.035 + 0.06)), pr = ta <= 0.001 && p.show <= 0.001 ? 1 : cl((t - ta) / dur);
        if (pr > 0) {
          const em = p.em.includes(i), col = em ? (NS.capCol[i] || CAPS.em) : CAPS.col;
          c.save(); c.globalAlpha *= alpha;
          NS.write(c, cleanCap(ws[i].w), xx, y, p.fs, { p: pr, col, seed: i });
          if (em && pr >= 0.5) { const up = cl((t - ta - dur * 0.5) / 0.22); if (up > 0) { if (p.n % 2) NS.underline(c, xx - 6, y + p.fs * 0.2, wd[k] + 12, { p: up, col, lw: 9, seed: i + 5, tip: false, wave: 3, double: p.n % 4 === 1 }); else NS.box(c, xx - 13, y - p.fs * 0.86, wd[k] + 26, p.fs * 1.18, { p: up, col, lw: 8, seed: i + 5, tip: false, r: 18 }); } }
          c.restore();
        }
        xx += wd[k] + p.sp;
      });
    });
  }
  NS.captions = (c, t, o = {}) => {
    if (o.overlay !== false) NS.overlay(c, t);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (!NS.capHide(t) && typeof WORDS !== 'undefined' && WORDS.length) {
      for (const p of NS.phrases()) {
        if (t >= p.show && t < p.end) drawPhrase(c, p, t, 1);
        else if (t >= p.end && t < p.end + 0.12) { const u = (t - p.end) / 0.12; c.save(); c.translate(-u * 40, -u * 10); drawPhrase(c, p, 99, 0.35 * (1 - u)); c.restore(); }
      }
    }
    c.restore();
  };
})();
