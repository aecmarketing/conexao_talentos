// ═══════════════════════ cp_kit.js · format "cartoon-presentador" · 2D CARTOON HOST kit (window.CP) ═══════════════════════
// A flat 2D cartoon show: an original host who talks (lip sync from the voice), gestures and points at signs that drop in,
// spring up or stand on easels, numbered 1-2-3, stamped with a big X or a check. Pure functions of t on a canvas ctx.
// Draw everything on K in SCREEN space from the scene's back(T, K, t); captions from top(T, K, t) with CP.captions(K, t).
// reel.json: "captions": false, "presenter": false, "chrome": false.
//
// ── FONTS ── Nunito 900/800 (lettering), Anton (numbers), Barlow Condensed 800 (labels): awaited before frame 0. CP.font(size, w, fam)
//
// ── SET ──
//    CP.set(K, t, o)                  the studio: wall + soft spotlight + backdrop panel + floor planks + rug + hanging lamps.
//                                     o: { wall, wall2, floor, spot: [x, y], pattern: 'dots'|'zig'|'plus'|null, lamps: true,
//                                          rug: [x, w] (under the host), panel: true }
//    CP.pal                           palette (ink, wall, floor, red, green, yellow, blue, purple, orange, pink, cream, wood...)
//
// ── HOST (original cartoon; x, y = feet; ~1170 px tall at s = 1) ──
//    CP.host(K, x, y, s, st)          draws the host. st: { look: 'leo'|'bia'|'max'|object, t, pose: name, at: [x, y] (screen point
//                                     the pose aims at), n (fingers for 'count'), expr: 'neutral'|'happy'|'wow'|'worried'|'sly'|
//                                     'angry'|'think'|'sad', talk 0..1, lean (deg), flip, jump (px up), blink 0..1 }
//                                     poses: idle point present shrug count think (finger up) wow facepalm thumb wave hips cross
//                                     returns anchors { head, mouth, handL, handR, top } in screen coords
//    CP.hostAt(K, t, o)               the usual call: o = { x, y, s, look, keys: [[t0, pose, {at, n, expr, lean, x}], ...],
//                                     expr: default expression, talk: true (lip sync from the voice) | [i0, i1] (only those words) }
//                                     poses cross-fade with a spring (0.28 s), the host steps to a new x when a key carries x,
//                                     hops on 'wow', jabs on emphasised words. Stores its mouth for the caption bubble's tail.
//    CP.looks                         leo (orange hoodie, brown tuft), bia (purple top, ponytail), max (green tee, curls, glasses)
//    CP.talk(t, i0, i1)               jaw 0..1 from the voice words (syllable flaps)
//
// ── SIGNS + MARKS ──
//    CP.sign(K, x, y, w, h, o)        a placard centred at x, y. o: { t, t0 (entrance), kind: 'hang'|'post'|'easel'|'board',
//                                     fill, edge, num ('1'), numCol, title, titleSize, sub, content(K, w, h, lt) (local coords,
//                                     0,0 = top-left of the face), out: t1 (leaves), rot, swing 1 }
//                                     hang = drops from the ceiling on two ropes and swings · post = springs up from the floor on
//                                     a wooden post · easel = slides in on a tripod · board = flips in like a card. returns 0..1
//    CP.badge(K, txt, x, y, r, o)     round number badge with a burst ring (o: { t, t0, fill, col })
//    CP.stampX(K, x, y, s, dt)        big red X drawn in two strokes + shake        CP.stampOK(K, x, y, s, dt) green check
//    CP.stamp(K, word, x, y, o)       rubber-stamp word (o: { t, t0, col, size, rot })
//    CP.arrow(K, x0, y0, x1, y1, o)   hand-drawn curved arrow that draws itself (o: { t, t0, dur, col, bend })
//    CP.marks.lines(K, x, y, r, t)    emphasis strokes around a head      CP.marks.sweat(K, x, y, s, t)   sweat drops
//    CP.marks.q(K, x, y, s, t)        floating ?                          CP.marks.bulb(K, x, y, s, on)   idea bulb
//    CP.marks.stars(K, x, y, r, t)    orbiting stars                      CP.confetti(K, x, y, dt, o)     confetti burst
//
// ── CAMERA + TRANSITION ──
//    CP.cam(K, t, keys, fn)           keys [[t, cx, cy, z], ...]: springs between framings (z 1 = whole frame), runs fn inside
//    CP.zoomIn(t, t0, t1, cx, cy, z)  helper → keys for a punch-in on the host's face between t0 and t1
//    CP.wipe(K, t, t0, o)             striped show wipe: covers the frame just before t0, uncovers after. Call it at the END of
//                                     BOTH scenes' back() (old and new). o: { cols: [..], dur: 0.5 }
//
// ── CAPTIONS ── CP.captions(K, t) in every scene's top(): the voice in a white speech bubble at the top whose tail points at
//    the host's mouth (CP.hostAt stores it). Each word pops in; the key word gets a yellow marker. Phrases split on punctuation,
//    pauses, 6 words and scene cuts. CP.capStyle = { y: 120, size: 66, maxW: 900 } · CP.capEm = { wordIdx: true } ·
//    CP.capNoEm = { firstWordIdx: true } · CP.capBreak = { wordIdx: true } · CP.capHide(t) → true hides (default: last 0.3 s)
//
// Seeded randomness only (CP.rng(seed)); nothing reads the clock.
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(() => {
  const CP = window.CP = {};
  const D = Math.PI / 180, TAU = Math.PI * 2;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lp = (a, b, u) => a + (b - a) * u;
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lp(hs(i), hs(i + 1), u) * 2 - 1; };
  CP.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const spr = (dt, f = 2.4, z = 0.38) => { if (dt <= 0) return 0; const w = TAU * f; return 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt); };
  const ring = (dt, f = 3, k = 6) => dt < 0 ? 0 : Math.exp(-k * dt) * Math.cos(TAU * f * dt);
  const eo = u => 1 - Math.pow(1 - cl(u), 3), eio = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  CP.spr = spr; CP.ring = ring; CP.nz = nz; CP.hs = hs;

  const pal = CP.pal = {
    ink: '#221a33', white: '#ffffff', cream: '#fff6e6', wall: '#3fb8c9', wall2: '#2f97ab', floor: '#f2a65a', floorD: '#d9873c',
    red: '#ff4b3e', redD: '#d23226', green: '#2fc46b', greenD: '#1f9a50', yellow: '#ffd23f', yellowD: '#e8b21c', blue: '#3a6df0',
    purple: '#8a5cf6', orange: '#ff8a2a', pink: '#ff7eb6', wood: '#c78b4f', woodD: '#9c6532', woodL: '#e0ab6e', grey: '#9aa0b4',
    skin: { a: '#ffd8b5', b: '#f2b98a', c: '#c98c5d', d: '#8f5a36' },
  };
  CP.font = (size, weight = 900, fam = 'Nunito') => `${weight} ${size}px ${fam}, Fallback, sans-serif`;
  try {
    const _li = window.loadImg;
    if (typeof _li === 'function' && !_li.__cp) {
      const wrapped = function (k, src) {
        if (k === '__cpfonts') return Promise.all(['900 100px Nunito', '800 100px Nunito', '100px Anton', '800 100px "Barlow Condensed"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => {});
        return _li(k, src);
      };
      wrapped.__cp = true; window.loadImg = wrapped;
    }
    if (typeof ASSETS !== 'undefined' && !ASSETS.some(a => a[0] === '__cpfonts')) ASSETS.push(['__cpfonts', '']);
  } catch (e) { console.warn('cp_kit fonts: ' + e.message); }

  // ── helpers ──
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
  const ell = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), r, 0, TAU); };
  const ink = (c, fill, lw = 6, col = pal.ink) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; if (k < 1) { r *= k; g *= k; b *= k; } else { r += (255 - r) * (k - 1); g += (255 - g) * (k - 1); b += (255 - b) * (k - 1); } return `rgb(${r | 0},${g | 0},${b | 0})`; };
  CP.shade = shade; CP.rr = rr; CP.ell = ell; CP.ink = ink;
  const txt = (c, s, x, y, size, o = {}) => { c.font = CP.font(size, o.w || 900, o.fam || 'Nunito'); c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; if (o.stroke) { c.lineWidth = o.stroke; c.strokeStyle = o.sc || pal.ink; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = o.col || pal.ink; c.fillText(s, x, y); };
  CP.text = txt;
  const fitSize = (c, s, size, maxW, w = 900, fam = 'Nunito') => { c.font = CP.font(size, w, fam); const m = c.measureText(s).width; return m > maxW ? Math.floor(size * maxW / m) : size; };
  CP.fit = fitSize;

  // ═════════════ SET ═════════════
  CP.set = (c, t, o = {}) => {
    const wall = o.wall || pal.wall, wall2 = o.wall2 || shade(wall, 0.82), floor = o.floor || pal.floor, H = 1920, hz = o.horizon || 1330;
    c.save();
    c.fillStyle = wall; c.fillRect(-300, 0, 1680, hz);
    // vertical wall panels
    c.fillStyle = wall2; for (let i = -2; i < 8; i++) { if ((i + 2) % 2) c.fillRect(i * 180, 0, 180, hz); }
    // pattern
    const pat = o.pattern === undefined ? 'dots' : o.pattern;
    if (pat) { c.fillStyle = shade(wall, 1.12); c.strokeStyle = shade(wall, 1.12); c.lineWidth = 6; c.lineCap = 'round';
      for (let yy = 40; yy < hz; yy += 90) for (let xx = (yy / 90 % 2) * 45 + 20 - 270; xx < 1350; xx += 90) {
        const dx = Math.sin(t * 0.6 + yy * 0.01) * 4;
        if (pat === 'dots') { ell(c, xx + dx, yy, 7, 7); c.fill(); }
        else if (pat === 'plus') { c.beginPath(); c.moveTo(xx - 10 + dx, yy); c.lineTo(xx + 10 + dx, yy); c.moveTo(xx + dx, yy - 10); c.lineTo(xx + dx, yy + 10); c.stroke(); }
        else if (pat === 'zig') { c.beginPath(); c.moveTo(xx - 16 + dx, yy + 6); c.lineTo(xx - 5 + dx, yy - 6); c.lineTo(xx + 5 + dx, yy + 6); c.lineTo(xx + 16 + dx, yy - 6); c.stroke(); }
      } }
    // spotlight
    const sp = o.spot || [540, 900];
    const g = c.createRadialGradient(sp[0], sp[1], 40, sp[0], sp[1], 700); g.addColorStop(0, 'rgba(255,255,235,0.55)'); g.addColorStop(0.55, 'rgba(255,255,235,0.18)'); g.addColorStop(1, 'rgba(255,255,235,0)');
    c.fillStyle = g; c.fillRect(-300, 0, 1680, hz);
    // backdrop panel (rounded, with a scalloped top light strip)
    if (o.panel !== false) {
      const px = 90, py = 470, pw = 900, ph = hz - py + 20;
      rr(c, px, py, pw, ph, 60); c.fillStyle = 'rgba(255,255,255,0.10)'; c.fill(); c.lineWidth = 10; c.strokeStyle = 'rgba(255,255,255,0.22)'; c.stroke();
      for (let i = 0; i < 9; i++) { const bx = px + 60 + i * 97.5, on = 0.6 + 0.4 * Math.max(0, Math.sin(t * 5 - i * 0.9)); ell(c, bx, py + 2, 13, 13); c.fillStyle = `rgba(255,240,170,${on})`; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(34,26,51,0.35)'; c.stroke(); }
    }
    // floor: planks in perspective
    const fg = c.createLinearGradient(0, hz, 0, H); fg.addColorStop(0, shade(floor, 0.9)); fg.addColorStop(1, shade(floor, 1.08));
    c.fillStyle = fg; c.fillRect(-300, hz, 1680, H - hz + 200);
    c.strokeStyle = shade(floor, 0.8); c.lineWidth = 4;
    for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(540 + i * 70, hz); c.lineTo(540 + i * 260, H); c.stroke(); }
    for (let k = 1; k < 6; k++) { const yy = hz + (H - hz) * Math.pow(k / 6, 1.6); c.beginPath(); c.moveTo(-300, yy); c.lineTo(1380, yy); c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1; }
    c.fillStyle = shade(wall, 0.6); c.fillRect(-300, hz - 16, 1680, 22); // skirting
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-300, hz - 16, 1680, 5);
    // rug
    if (o.rug) { const [rx, rw] = o.rug; ell(c, rx, 1760, rw / 2, rw * 0.13); c.fillStyle = o.rugCol || pal.purple; c.fill(); ell(c, rx, 1760, rw / 2 - 26, rw * 0.13 - 14); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.setLineDash([18, 14]); c.stroke(); c.setLineDash([]); }
    // hanging lamps
    if (o.lamps !== false) for (const [lx, len, ph] of [[170, 150, 0], [910, 110, 1.7]]) {
      const sw = Math.sin(t * 1.6 + ph) * 3 * D; c.save(); c.translate(lx, 0); c.rotate(sw);
      c.strokeStyle = pal.ink; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len); c.stroke();
      c.beginPath(); c.moveTo(-60, len + 70); c.quadraticCurveTo(0, len - 30, 60, len + 70); c.closePath(); ink(c, o.lampCol || pal.yellow, 6);
      ell(c, 0, len + 72, 22, 12); ink(c, '#fffbe0', 5);
      const lg = c.createRadialGradient(0, len + 80, 10, 0, len + 80, 260); lg.addColorStop(0, 'rgba(255,250,200,0.35)'); lg.addColorStop(1, 'rgba(255,250,200,0)'); c.fillStyle = lg; c.fillRect(-260, len, 520, 360);
      c.restore();
    }
    c.restore();
  };

  // ═════════════ HOST ═════════════
  const LOOKS = CP.looks = {
    leo: { skin: 'b', hair: 'tuft', hairCol: '#5a3416', top: 'hoodie', topCol: '#ff8a2a', pants: '#2c3e78', shoes: '#ffffff', sole: '#ff4b3e', glasses: false },
    bia: { skin: 'c', hair: 'pony', hairCol: '#2a1a14', top: 'tee', topCol: '#8a5cf6', pants: '#26324f', shoes: '#ffd23f', sole: '#221a33', glasses: false },
    adv: { skin: 'b', hair: 'swept', hairCol: '#2b1a12', beard: false, top: 'suit', topCol: '#1c2b4a', tie: '#8ec5f2', pants: '#1c2b4a', shoes: '#2a2230', sole: '#15101a', glasses: false },
    max: { skin: 'a', hair: 'curls', hairCol: '#c0632a', top: 'tee', topCol: '#2fc46b', pants: '#3a3550', shoes: '#ffffff', sole: '#3a6df0', glasses: true },
  };
  const EXPR = {
    neutral: { brow: 0.1, tilt: 0, smile: 0.45, open: 0, squint: 0, pupil: 1 },
    happy: { brow: 0.35, tilt: 0, smile: 1, open: 0.15, squint: 0.3, pupil: 1 },
    wow: { brow: 1, tilt: 0, smile: 0.1, open: 0.85, squint: -0.25, pupil: 0.7 },
    worried: { brow: 0.3, tilt: -1, smile: -0.55, open: 0, squint: 0, pupil: 1 },
    sad: { brow: -0.1, tilt: -1, smile: -0.8, open: 0, squint: 0.15, pupil: 1 },
    sly: { brow: 0.2, tilt: 0.4, smile: 0.75, open: 0, squint: 0.45, pupil: 1, asym: 1 },
    angry: { brow: -0.55, tilt: 1, smile: -0.6, open: 0.1, squint: 0.2, pupil: 0.85 },
    think: { brow: 0.45, tilt: 0, smile: -0.1, open: 0, squint: 0.1, pupil: 1, asym: 1 },
  };
  // a pose = arm angles (deg from hanging, + outward) + elbow bend + hand shape, per arm (L = screen-left)
  const SH = { L: [-122, -740], R: [122, -740] }, UA = 185, FA = 170;
  const aimAng = (side, sx, sy, tx, ty) => { const dx = (tx - sx) * (side === 'L' ? -1 : 1), dy = ty - sy; return Math.atan2(dx, dy) / D; };
  function poseArms(p, at, n) {
    // at = target in host-local coords (already un-flipped); returns {L:{a,b,h,hr}, R:{...}, extra}
    const P = { L: { a: 12, b: -8, h: 'open' }, R: { a: 12, b: -8, h: 'open' }, lean: 0, head: 0 };
    const side = at ? (at[0] < 0 ? 'L' : 'R') : 'R', other = side === 'L' ? 'R' : 'L';
    const aim = s => at ? aimAng(s, SH[s][0], SH[s][1], at[0], at[1]) : 90;
    switch (p) {
      case 'point': P[side] = { a: aim(side), b: 6, h: 'point' }; P[other] = { a: 14, b: -12, h: 'open' }; P.lean = side === 'L' ? -4 : 4; break;
      case 'present': P[side] = { a: Math.min(aim(side), 120), b: 18, h: 'palm' }; P[other] = { a: 22, b: -30, h: 'open' }; P.lean = side === 'L' ? -3 : 3; break;
      case 'shrug': P.L = { a: 28, b: 78, h: 'palm' }; P.R = { a: 28, b: 78, h: 'palm' }; P.head = 8; break;
      case 'count': P[side === 'L' ? 'R' : 'L'] = { a: 14, b: -12, h: 'open' }; P[side === 'L' ? 'L' : 'R'] = { a: 40, b: 112, h: 'n' + (n || 1) }; break;
      case 'think': P.R = { a: 128, b: 42, h: 'n1' }; P.L = { a: 36, b: -118, h: 'fist' }; P.head = -6; break;
      case 'wow': P.L = { a: 150, b: 12, h: 'open' }; P.R = { a: 150, b: 12, h: 'open' }; break;
      case 'facepalm': P.R = { a: 30, b: 150, h: 'palm', face: 1 }; P.L = { a: 14, b: -12, h: 'open' }; P.head = 10; break;
      case 'thumb': P.R = { a: 62, b: 70, h: 'thumb' }; P.L = { a: 30, b: -118, h: 'fist' }; break;
      case 'wave': P.R = { a: 145, b: 25, h: 'open', wave: 1 }; P.L = { a: 14, b: -12, h: 'open' }; break;
      case 'hips': P.L = { a: 36, b: -118, h: 'fist' }; P.R = { a: 36, b: -118, h: 'fist' }; break;
      case 'cross': P.L = { a: -25, b: -65, h: 'fist' }; P.R = { a: -25, b: -65, h: 'fist' }; break;
      default: P.L = { a: 10, b: -10, h: 'open' }; P.R = { a: 10, b: -10, h: 'open' };
    }
    return P;
  }
  CP.talk = (t, i0 = 0, i1 = 1e9) => {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    for (let i = Math.max(0, i0); i <= Math.min(ws.length - 1, i1); i++) {
      const w = ws[i]; if (t < w.s - 0.02) break; if (t > w.e + 0.02) continue;
      const syl = Math.max(1, (String(w.w).match(/[aeiouáéíóúâêôãõày]+/gi) || []).length), u = cl((t - w.s) / Math.max(0.08, w.e - w.s));
      return 0.25 + 0.75 * Math.abs(Math.sin(u * Math.PI * syl));
    }
    return 0;
  };
  const skinOf = lk => pal.skin[lk.skin] || lk.skin || pal.skin.b;

  function hand(c, x, y, ang, shape, skin, s, wave) {
    // ang = direction the forearm points (screen rad)
    c.save(); c.translate(x, y); c.rotate(ang - Math.PI / 2); // local: +y = along the forearm
    const r = 40; c.lineWidth = 6; c.strokeStyle = pal.ink; c.lineJoin = 'round'; c.lineCap = 'round';
    const finger = (fx, fy, len, a, w = 22) => { c.save(); c.translate(fx, fy); c.rotate(a); rr(c, -w / 2, -6, w, len, w / 2); ink(c, skin, 6); c.restore(); };
    if (shape === 'point') { finger(-6, 24, 92, 0, 28); ell(c, 0, 6, r * 0.95, r * 0.85); ink(c, skin, 6); ell(c, 30, 14, 15, 22, -0.4); ink(c, skin, 5); c.beginPath(); c.moveTo(-26, 26); c.lineTo(10, 30); c.lineWidth = 4; c.stroke(); }
    else if (shape === 'thumb') { c.rotate(-(ang - Math.PI / 2)); ell(c, 0, 0, r * 0.95, r * 0.8); ink(c, skin, 6); finger(-12, -24, 64, Math.PI, 26); c.beginPath(); c.moveTo(-26, 6); c.lineTo(22, 6); c.moveTo(-24, 22); c.lineTo(20, 22); c.lineWidth = 4; c.stroke(); }
    else if (shape && shape[0] === 'n') { c.rotate(-(ang - Math.PI / 2)); const n = +shape.slice(1); ell(c, 0, 8, r * 0.95, r * 0.82); ink(c, skin, 6);
      for (let i = 0; i < n; i++) finger(-26 + i * 26 + (3 - n) * 13, -16, 76, Math.PI + (i - (n - 1) / 2) * 0.16, 25);
      ell(c, 30, 14, 16, 22, 0.5); ink(c, skin, 5); }
    else if (shape === 'fist') { ell(c, 0, 8, r * 0.85, r * 0.85); ink(c, skin, 6); c.beginPath(); c.moveTo(-18, 26); c.lineTo(18, 26); c.lineWidth = 4; c.stroke(); }
    else { // open / palm: mitten + thumb + finger lines
      const wv = wave ? Math.sin(wave) * 0.35 : 0; c.rotate(wv);
      c.beginPath(); c.ellipse(0, 26, r * 0.95, r * 1.2, 0, 0, TAU); ink(c, skin, 6);
      finger(shape === 'palm' ? -34 : 30, 4, 40, shape === 'palm' ? 0.9 : -0.9, 22);
      c.beginPath(); for (const fx of [-12, 10]) { c.moveTo(fx, 40); c.lineTo(fx, 62); } c.lineWidth = 4; c.stroke();
    }
    c.restore();
  }
  function arm(c, side, A, lk, skin, flipX) {
    const [sx, sy] = SH[side], sg = side === 'L' ? -1 : 1;
    const a = A.a * D, b = (A.a + A.b) * D;
    const ex = sx + sg * Math.sin(a) * UA, ey = sy + Math.cos(a) * UA;
    const hx = ex + sg * Math.sin(b) * FA, hy = ey + Math.cos(b) * FA;
    const sleeve = lk.topCol, sw = 58;
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy);
    c.lineWidth = sw + 12; c.strokeStyle = pal.ink; c.stroke();
    c.lineWidth = sw; c.strokeStyle = sleeve; c.stroke();
    // forearm skin at the end (rolled sleeve) for tees
    if (lk.top === 'tee') { c.beginPath(); c.moveTo(lp(ex, hx, 0.05), lp(ey, hy, 0.05)); c.lineTo(hx, hy); c.lineWidth = sw - 14; c.strokeStyle = skin; c.stroke(); }
    else { c.beginPath(); c.moveTo(lp(ex, hx, 0.82), lp(ey, hy, 0.82)); c.lineTo(lp(ex, hx, 0.92), lp(ey, hy, 0.92)); c.lineWidth = sw + 4; c.strokeStyle = shade(sleeve, 0.8); c.stroke(); }
    const ang = Math.atan2(hy - ey, hx - ex);
    hand(c, hx + Math.cos(ang) * 18, hy + Math.sin(ang) * 18, ang, A.h, skin, 1, A.wavePh);
    return [hx + Math.cos(ang) * 40, hy + Math.sin(ang) * 40];
  }
  CP.host = (c, x, y, s = 1, st = {}) => {
    const lk = typeof st.look === 'object' ? st.look : (LOOKS[st.look] || LOOKS.leo), skin = skinOf(lk), t = st.t || 0;
    const E = Object.assign({}, EXPR.neutral, EXPR[st.expr] || {}, st.face || {});
    const fl = st.flip ? -1 : 1, jump = st.jump || 0;
    const breathe = Math.sin(t * 2.4) * 0.012, sway = nz(t * 0.5 + 3) * 2.2;
    const at = st.at ? [(st.at[0] - x) / s * fl, (st.at[1] - (y - jump)) / s] : null;
    const P = st.arms || poseArms(st.pose || 'idle', at, st.n);
    const lean = (st.lean || 0) + (P.lean || 0) + sway;
    const out = {};
    c.save(); c.translate(x, y - jump); c.scale(s * fl, s);
    // floor shadow (stays on the floor)
    c.save(); c.translate(0, jump / s); ell(c, 0, 4, 190 - jump * 0.15, 30 - jump * 0.03); c.fillStyle = 'rgba(34,26,51,0.22)'; c.fill(); c.restore();
    // legs
    const stepL = st.step ? Math.sin(st.step) * 30 : 0;
    for (const [lx, ph] of [[-58, 0], [58, 1]]) {
      const kx = lx + (ph ? -stepL : stepL) * 0.4;
      c.beginPath(); c.moveTo(lx * 0.8, -440); c.lineTo(kx, -40);
      c.lineWidth = 92; c.strokeStyle = pal.ink; c.lineCap = 'butt'; c.stroke(); c.lineWidth = 80; c.strokeStyle = lk.pants; c.stroke();
      // shoe
      c.beginPath(); c.moveTo(kx - 52 + (lx < 0 ? -24 : 0), 0); c.quadraticCurveTo(kx - 56 + (lx < 0 ? -24 : 0), -62, kx, -64); c.quadraticCurveTo(kx + 60 + (lx > 0 ? 24 : 0), -60, kx + 62 + (lx > 0 ? 24 : 0), 0); c.closePath(); ink(c, lk.shoes, 6);
      rr(c, kx - 56 + (lx < 0 ? -24 : 0), -14, 118 + 24, 18, 8); ink(c, lk.sole, 5);
    }
    c.rotate(lean * D);
    // torso
    c.save(); c.translate(0, -440); c.scale(1 - breathe * 0.5, 1 + breathe); c.translate(0, 440);
    c.beginPath(); c.moveTo(-150, -420); c.bezierCurveTo(-160, -600, -150, -770, -90, -790); c.lineTo(90, -790); c.bezierCurveTo(150, -770, 160, -600, 150, -420); c.closePath(); ink(c, lk.topCol, 7);
    c.save(); c.clip(); c.fillStyle = shade(lk.topCol, 0.86); c.fillRect(60, -800, 120, 400); c.restore();
    if (lk.top === 'suit') { // white shirt, light tie, lapels
      c.beginPath(); c.moveTo(-62, -790); c.lineTo(62, -790); c.lineTo(8, -560); c.lineTo(-8, -560); c.closePath(); ink(c, '#ffffff', 5);
      c.beginPath(); c.moveTo(-16, -782); c.lineTo(16, -782); c.lineTo(26, -700); c.lineTo(0, -560); c.lineTo(-26, -700); c.closePath(); ink(c, lk.tie, 5);
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 64, -792); c.lineTo(sg * 96, -690); c.lineTo(sg * 10, -540); c.lineTo(sg * 42, -690); c.closePath(); ink(c, shade(lk.topCol, 0.82), 5); }
    }
    if (lk.top === 'hoodie') { // pocket + strings
      rr(c, -95, -560, 190, 100, 30); ink(c, shade(lk.topCol, 0.9), 6);
      c.beginPath(); c.moveTo(-30, -770); c.lineTo(-38, -660); c.moveTo(30, -770); c.lineTo(38, -660); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke();
      ell(c, -38, -654, 8, 8); ink(c, pal.white, 4); ell(c, 38, -654, 8, 8); ink(c, pal.white, 4);
    } else { c.beginPath(); c.moveTo(-60, -788); c.quadraticCurveTo(0, -730, 60, -788); ink(c, skin, 6); }
    c.beginPath(); c.moveTo(-150, -440); c.lineTo(150, -440); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke();
    c.restore();
    // arms
    const wph = t * 14;
    if (P.L.wave) P.L.wavePh = wph; if (P.R.wave) P.R.wavePh = wph;
    const hL = arm(c, 'L', P.L, lk, skin), hR = arm(c, 'R', P.R, lk, skin);
    // head
    const hb = Math.sin(t * 2.4 + 0.6) * 4, tilt = (P.head || 0) + (st.headTilt || 0) + nz(t * 0.7) * 3;
    c.save(); c.translate(0, -800 + hb); c.rotate(tilt * D);
    // neck
    rr(c, -40, -40, 80, 70, 20); ink(c, shade(skin, 0.88), 6);
    const HX = 0, HY = -190;
    // hair back (ponytail / curls behind)
    if (lk.hair === 'pony') { const pw = Math.sin(t * 3) * 8; c.beginPath(); c.moveTo(120, -300); c.quadraticCurveTo(250 + pw, -260, 215 + pw, -110); c.quadraticCurveTo(190 + pw, -40, 160, -60); c.quadraticCurveTo(200, -170, 110, -240); c.closePath(); ink(c, lk.hairCol, 6); }
    if (lk.hair === 'curls') for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; ell(c, HX + Math.cos(a) * 172, HY - 20 + Math.sin(a) * 170, 52, 52); ink(c, lk.hairCol, 6); }
    // ears
    for (const sx of [-1, 1]) { ell(c, HX + sx * 168, HY + 10, 34, 44); ink(c, skin, 6); ell(c, HX + sx * 172, HY + 12, 14, 22); c.fillStyle = shade(skin, 0.85); c.fill(); }
    // face shape: soft pear
    c.beginPath(); c.moveTo(HX, HY - 190); c.bezierCurveTo(HX + 120, HY - 190, HX + 175, HY - 120, HX + 172, HY + 10); c.bezierCurveTo(HX + 168, HY + 150, HX + 100, HY + 190, HX, HY + 190); c.bezierCurveTo(HX - 100, HY + 190, HX - 168, HY + 150, HX - 172, HY + 10); c.bezierCurveTo(HX - 175, HY - 120, HX - 120, HY - 190, HX, HY - 190); c.closePath();
    ink(c, skin, 7);
    c.save(); c.clip(); ell(c, HX + 150, HY + 60, 90, 200); c.fillStyle = shade(skin, 0.92); c.fill(); c.restore();
    // hair front
    c.fillStyle = lk.hairCol;
    if (lk.hair === 'tuft') {
      c.beginPath(); c.moveTo(HX - 176, HY - 10); c.bezierCurveTo(HX - 190, HY - 170, HX - 90, HY - 215, HX + 10, HY - 210); c.bezierCurveTo(HX + 120, HY - 205, HX + 190, HY - 150, HX + 176, HY - 20);
      c.quadraticCurveTo(HX + 150, HY - 110, HX + 60, HY - 120); c.quadraticCurveTo(HX - 20, HY - 80, HX - 70, HY - 120); c.quadraticCurveTo(HX - 130, HY - 90, HX - 176, HY - 10); c.closePath(); ink(c, lk.hairCol, 7);
      const tw = Math.sin(t * 3.1) * 6; c.beginPath(); c.moveTo(HX - 20, HY - 205); c.quadraticCurveTo(HX + 10 + tw, HY - 300, HX + 90 + tw, HY - 280); c.quadraticCurveTo(HX + 40, HY - 250, HX + 60, HY - 200); c.closePath(); ink(c, lk.hairCol, 6);
    } else if (lk.hair === 'swept') {
      c.beginPath(); c.moveTo(HX - 176, HY - 5); c.bezierCurveTo(HX - 195, HY - 170, HX - 90, HY - 222, HX + 10, HY - 214); c.bezierCurveTo(HX + 120, HY - 208, HX + 192, HY - 150, HX + 176, HY - 5);
      c.quadraticCurveTo(HX + 150, HY - 100, HX + 100, HY - 112); c.quadraticCurveTo(HX + 10, HY - 150, HX - 80, HY - 112); c.quadraticCurveTo(HX - 140, HY - 100, HX - 176, HY - 5); c.closePath(); ink(c, lk.hairCol, 7);
      c.beginPath(); c.moveTo(HX - 150, HY - 150); c.quadraticCurveTo(HX - 20, HY - 255, HX + 150, HY - 150); c.quadraticCurveTo(HX + 20, HY - 205, HX - 150, HY - 150); c.closePath(); ink(c, lk.hairCol, 6);
    } else if (lk.hair === 'pony') {
      c.beginPath(); c.moveTo(HX - 178, HY + 20); c.bezierCurveTo(HX - 200, HY - 170, HX - 80, HY - 222, HX + 20, HY - 215); c.bezierCurveTo(HX + 140, HY - 205, HX + 196, HY - 120, HX + 178, HY + 10);
      c.quadraticCurveTo(HX + 120, HY - 140, HX - 40, HY - 130); c.quadraticCurveTo(HX - 130, HY - 110, HX - 178, HY + 20); c.closePath(); ink(c, lk.hairCol, 7);
      ell(c, HX + 150, HY - 140, 20, 26); ink(c, pal.yellow, 5);
    } else if (lk.hair === 'curls') {
      for (let i = 0; i < 7; i++) { const a = Math.PI * 1.08 + i / 6 * Math.PI * 0.84; ell(c, HX + Math.cos(a) * 150, HY - 30 + Math.sin(a) * 150, 50, 46); ink(c, lk.hairCol, 6); }
    }
    // brows
    const by = HY - 66 - E.brow * 22;
    for (const sx of [-1, 1]) {
      const asy = E.asym && sx > 0 ? -16 : 0, ti = E.tilt * 14 * sx;
      c.save(); c.translate(HX + sx * 66, by + asy); c.rotate((E.tilt * 12) * D * sx); rr(c, -38, -9, 76, 18, 9); c.fillStyle = lk.hairCol === '#c0632a' ? '#8a3f17' : pal.ink; c.fill(); c.restore(); void ti;
    }
    // eyes
    const blink = st.blink !== undefined ? st.blink : (() => { const ph = (t + hs(Math.floor(t / 3.3)) * 1.2) % 3.3; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; })();
    const lx = cl((st.lookAt ? st.lookAt[0] : 0), -1, 1), ly = cl((st.lookAt ? st.lookAt[1] : 0), -1, 1);
    for (const sx of [-1, 1]) {
      const ex = HX + sx * 66, ey = HY + 4, rx = 34, ry = 44 * (1 - cl(E.squint, -0.3, 0.6) * 0.45);
      c.save(); ell(c, ex, ey, rx, ry); ink(c, pal.white, 6); c.clip();
      const pr = 18 * E.pupil; ell(c, ex + lx * 12, ey + ly * 12 + 4, pr, pr * 1.1); c.fillStyle = pal.ink; c.fill(); ell(c, ex + lx * 12 + 6, ey + ly * 12 - 4, 5, 5); c.fillStyle = pal.white; c.fill();
      if (blink > 0.01) { c.fillStyle = skin; c.fillRect(ex - rx - 4, ey - ry - 4, rx * 2 + 8, (ry * 2 + 8) * blink); }
      c.restore();
      if (blink > 0.5) { c.beginPath(); c.moveTo(ex - rx, ey); c.quadraticCurveTo(ex, ey + 12, ex + rx, ey); c.lineWidth = 6; c.strokeStyle = pal.ink; c.stroke(); }
      if (lk.glasses) { ell(c, ex, ey, 54, 54); c.lineWidth = 8; c.strokeStyle = pal.ink; c.stroke(); }
    }
    if (lk.glasses) { c.beginPath(); c.moveTo(HX - 14, HY - 2); c.quadraticCurveTo(HX, HY - 12, HX + 14, HY - 2); c.lineWidth = 8; c.stroke(); }
    // nose + cheeks
    c.beginPath(); c.moveTo(HX + 6, HY + 30); c.quadraticCurveTo(HX + 32, HY + 70, HX + 4, HY + 80); c.lineWidth = 6; c.strokeStyle = shade(skin, 0.6); c.stroke();
    for (const sx of [-1, 1]) { ell(c, HX + sx * 110, HY + 82, 30, 18); c.fillStyle = 'rgba(255,110,110,0.32)'; c.fill(); }
    // short beard (stubble) + moustache
    if (lk.beard) { c.save(); c.globalAlpha = 0.5; c.fillStyle = lk.hairCol;
      c.beginPath(); c.moveTo(HX - 166, HY + 40); c.bezierCurveTo(HX - 160, HY + 150, HX - 100, HY + 186, HX, HY + 186); c.bezierCurveTo(HX + 100, HY + 186, HX + 160, HY + 150, HX + 166, HY + 40); c.quadraticCurveTo(HX + 120, HY + 90, HX + 70, HY + 96); c.quadraticCurveTo(HX, HY + 80, HX - 70, HY + 96); c.quadraticCurveTo(HX - 120, HY + 90, HX - 166, HY + 40); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(HX - 62, HY + 100); c.quadraticCurveTo(HX, HY + 84, HX + 62, HY + 100); c.quadraticCurveTo(HX, HY + 106, HX - 62, HY + 100); c.fill(); c.restore(); }
    // mouth
    const talk = cl(st.talk || 0), open = cl(Math.max(E.open, talk * 0.9 + (E.open > 0.5 ? E.open : 0) * 0.2)), sm = E.smile;
    const mx = HX + (E.asym ? 10 : 0), my = HY + 118, mw = 58 + sm * 10;
    if (open < 0.08) { c.beginPath(); c.moveTo(mx - mw, my - sm * 10); c.quadraticCurveTo(mx, my + sm * 34, mx + mw, my - sm * 10 - (E.asym ? 12 : 0)); c.lineWidth = 7; c.strokeStyle = pal.ink; c.lineCap = 'round'; c.stroke(); }
    else {
      const oh = 14 + open * 58, ow = mw * (E.open > 0.6 && sm < 0.3 ? 0.62 : 1);
      c.beginPath(); c.moveTo(mx - ow, my - 6 - sm * 8); c.quadraticCurveTo(mx, my - 6 + sm * 10 - 4, mx + ow, my - 6 - sm * 8); c.quadraticCurveTo(mx + ow * 0.8, my + oh, mx, my + oh); c.quadraticCurveTo(mx - ow * 0.8, my + oh, mx - ow, my - 6 - sm * 8); c.closePath();
      ink(c, '#5a1a2a', 6); c.save(); c.clip(); ell(c, mx, my + oh + 6, ow * 0.6, oh * 0.45); c.fillStyle = '#ff7a8a'; c.fill(); c.fillStyle = '#fff'; c.fillRect(mx - ow, my - 14 - sm * 8, ow * 2, 14); c.restore();
    }
    if (st.sweat) { ell(c, HX + 150, HY - 90, 14, 22); ink(c, '#bfefff', 4); }
    out.head = [HX, HY]; out.mouth = [mx, my + 20]; out.top = [HX, HY - 230];
    c.restore();
    // hands that go to the face are drawn over the head
    if (P.R.face) { c.save(); c.translate(0, -800 + hb); c.rotate(tilt * D); c.translate(60, -170); c.rotate(-0.25); c.scale(1.5, 1.5);
      c.beginPath(); c.ellipse(0, 0, 46, 54, 0, 0, TAU); ink(c, skin, 5);
      for (let i = 0; i < 4; i++) { c.save(); c.translate(-30 + i * 20, -40); c.rotate(-0.1 + i * 0.07); rr(c, -9, -40, 18, 46, 9); ink(c, skin, 4.5); c.restore(); }
      c.save(); c.translate(44, 10); c.rotate(0.9); rr(c, -9, -36, 18, 40, 9); ink(c, skin, 4.5); c.restore(); c.restore(); }
    c.restore();
    // anchors back to screen
    const toS = ([lx2, ly2], head) => {
      let px = lx2, py = ly2;
      if (head) { const a = tilt * D, hx0 = px * Math.cos(a) - py * Math.sin(a), hy0 = px * Math.sin(a) + py * Math.cos(a); px = hx0; py = hy0 - 800 + hb; }
      const a2 = lean * D, rx = px * Math.cos(a2) - py * Math.sin(a2), ry = px * Math.sin(a2) + py * Math.cos(a2);
      return [x + rx * s * fl, y - jump + ry * s];
    };
    return { head: toS(out.head, 1), mouth: toS(out.mouth, 1), top: toS(out.top, 1), handL: toS(hL), handR: toS(hR) };
  };

  // timeline-driven host
  const lerpArm = (A, B, u) => ({ a: lp(A.a, B.a, u), b: lp(A.b, B.b, u), h: u < 0.5 ? A.h : B.h, wave: u < 0.5 ? A.wave : B.wave, face: u > 0.6 ? B.face : A.face });
  CP.hostAt = (c, t, o = {}) => {
    const keys = (o.keys || []).slice().sort((a, b) => a[0] - b[0]);
    let x = o.x || 300; const y = o.y || 1780, s = o.s || 1;
    // x moves: each key with x moves the host there with a hop-step
    let step = 0, xPrev = x;
    for (const k of keys) { if (k[2] && k[2].x !== undefined) { if (t >= k[0]) { const u = eio((t - k[0]) / 0.5); x = lp(xPrev, k[2].x, u); if (u < 1) step = u * Math.PI * 4; } xPrev = k[2].x; } }
    let cur = null, prev = null;
    for (const k of keys) { if (k[0] <= t) { prev = cur; cur = k; } }
    const mk = k => { const p = (k && k[1]) || 'idle', op = (k && k[2]) || {}; const at = op.at ? [(op.at[0] - x) / s * (o.flip ? -1 : 1), (op.at[1] - y) / s] : null; return { P: poseArms(p, at, op.n), op, p }; };
    const A = mk(prev), B = mk(cur);
    const u = cur ? cl(spr(t - cur[0], 3.4, 0.5), 0, 1.15) : 1;
    const arms = { L: lerpArm(A.P.L, B.P.L, Math.min(1, u)), R: lerpArm(A.P.R, B.P.R, Math.min(1, u)), lean: lp(A.P.lean || 0, B.P.lean || 0, u), head: lp(A.P.head || 0, B.P.head || 0, u) };
    // overshoot on the arm angle
    if (u > 1) { arms.L.a += (u - 1) * 30; arms.R.a += (u - 1) * 30; }
    const op = B.op || {};
    const expr = op.expr || o.expr || (B.p === 'wow' ? 'wow' : B.p === 'facepalm' ? 'worried' : B.p === 'thumb' ? 'happy' : 'neutral');
    let jump = 0; if (cur && cur[1] === 'wow') jump = Math.max(0, Math.sin(cl((t - cur[0]) / 0.42) * Math.PI)) * 90;
    let talk = 0; if (o.talk !== false) talk = Array.isArray(o.talk) ? CP.talk(t, o.talk[0], o.talk[1]) : CP.talk(t);
    // jab on emphasised words: a small dip of the pointing arm
    let jab = 0; try { if (typeof EMPH_TIMES !== 'undefined') for (const et of EMPH_TIMES) jab += Math.max(0, ring(t - et, 4, 9)) * 8; } catch (e) {}
    if (B.p === 'point' || B.p === 'present') { arms.L.a += jab; arms.R.a += jab; }
    const at = op.at || null;
    const look = at ? [cl((at[0] - x) / 500, -1, 1), cl((at[1] - (y - 980 * s)) / 500, -1, 1)] : (o.lookAt || [0, 0.1]);
    const st = { look: o.look, t, arms, expr, talk, jump, lean: op.lean || 0, flip: o.flip, step, lookAt: look, sweat: op.sweat, face: op.face };
    const anc = CP.host(c, x, y, s, st);
    CP._mouth = anc.mouth; CP._head = anc.head; CP._top = anc.top;
    return anc;
  };

  // ═════════════ SIGNS ═════════════
  CP.sign = (c, x, y, w, h, o = {}) => {
    const t = o.t || 0, t0 = o.t0 || 0, lt = t - t0, kind = o.kind || 'hang';
    if (lt < 0) return 0;
    let ox = 0, oy = 0, rot = (o.rot || 0) * D, sx = 1, a = 1, sc = 1;
    const p = spr(lt, 2.2, 0.42);
    if (kind === 'hang') { oy = -(1 - p) * (y + h); rot += Math.sin(lt * 4.2) * Math.exp(-lt * 1.6) * 9 * D * (o.swing === undefined ? 1 : o.swing) + Math.sin(t * 1.3) * 1.2 * D; }
    else if (kind === 'post') { sc = cl(p, 0, 1.2); }
    else if (kind === 'easel') { ox = (1 - p) * (x > 540 ? 900 : -900); rot += (1 - p) * 10 * D * (x > 540 ? 1 : -1); }
    else if (kind === 'board') { sx = Math.cos((1 - cl(p, 0, 1)) * Math.PI / 2); }
    if (o.out !== undefined && t > o.out) { const q = eo((t - o.out) / 0.35); oy -= q * 1400; a = 1 - q * 0.2; }
    c.save(); c.globalAlpha = a;
    if (kind === 'hang') {
      c.translate(x + ox, oy); // pivot at the ceiling
      c.rotate(rot);
      c.strokeStyle = pal.ink; c.lineWidth = 6; c.beginPath(); c.moveTo(-w * 0.32, 0); c.lineTo(-w * 0.32, y - h / 2 + 8); c.moveTo(w * 0.32, 0); c.lineTo(w * 0.32, y - h / 2 + 8); c.stroke();
      c.translate(0, y);
    } else if (kind === 'post') {
      const base = o.floorY || 1500; c.translate(x, base); c.scale(1, sc); c.rotate(rot + Math.sin(lt * 5) * Math.exp(-lt * 2.4) * 5 * D);
      rr(c, -22, -(base - y) + h / 2 - 20, 44, base - y - h / 2 + 30, 10); ink(c, pal.wood, 6);
      ell(c, 0, 8, 80, 16); c.fillStyle = 'rgba(34,26,51,0.22)'; c.fill();
      c.translate(0, -(base - y));
    } else if (kind === 'easel') {
      c.translate(x + ox, y); c.rotate(rot);
      c.strokeStyle = pal.ink; c.lineWidth = 6; c.lineCap = 'round';
      for (const [x0, x1] of [[-w * 0.3, -w * 0.46], [w * 0.3, w * 0.46]]) { c.beginPath(); c.moveTo(x0, -h * 0.4); c.lineTo(x1, h / 2 + 330); c.lineWidth = 30; c.strokeStyle = pal.ink; c.stroke(); c.lineWidth = 20; c.strokeStyle = pal.wood; c.stroke(); }
      c.beginPath(); c.moveTo(0, -h * 0.3); c.lineTo(0, h / 2 + 300); c.lineWidth = 26; c.strokeStyle = pal.ink; c.stroke(); c.lineWidth = 16; c.strokeStyle = pal.woodD; c.stroke();
      rr(c, -w / 2 - 20, h / 2 - 6, w + 40, 30, 10); ink(c, pal.wood, 6);
    } else { c.translate(x, y); c.rotate(rot); c.scale(sx, 1); }
    // face
    c.save(); c.translate(-w / 2, -h / 2);
    rr(c, 10, 16, w, h, 34); c.fillStyle = 'rgba(34,26,51,0.25)'; c.fill();
    rr(c, 0, 0, w, h, 34); ink(c, o.edge || pal.wood, 8);
    rr(c, 18, 18, w - 36, h - 36, 22); ink(c, o.fill || pal.cream, 6);
    c.save(); rr(c, 18, 18, w - 36, h - 36, 22); c.clip();
    // shine
    c.globalAlpha = 0.25; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w * 0.55, 18); c.lineTo(w * 0.75, 18); c.lineTo(w * 0.45, h); c.lineTo(w * 0.25, h); c.closePath(); c.fill(); c.globalAlpha = 1;
    let ty = 70;
    if (o.num) { const br = Math.min(62, h * 0.2); CP.badge(c, o.num, br + 32, br + 32, br, { t, t0: t0 + 0.15, fill: o.numCol || pal.red }); }
    if (o.title) { const br = Math.min(62, h * 0.2), tx0 = o.num ? br * 2 + 86 : w / 2; const fs = fitSize(c, o.title, o.titleSize || 70, o.num ? w - tx0 - 40 : w - 90); txt(c, o.title, tx0, br + 34, fs, { align: o.num ? 'left' : 'center', col: o.titleCol || pal.ink }); ty += fs + 10; }
    if (o.sub) { const fs = fitSize(c, o.sub, o.subSize || 44, w - 80, 800); txt(c, o.sub, w / 2, h - 60, fs, { w: 800, col: o.subCol || shade(pal.ink, 1.6) }); }
    if (o.content) { c.save(); o.content(c, w, h, lt); c.restore(); }
    c.restore(); c.restore();
    c.restore();
    return cl(p);
  };
  CP.badge = (c, s, x, y, r, o = {}) => {
    const t = o.t || 0, lt = t - (o.t0 || 0); if (lt < 0) return;
    const p = spr(lt, 3, 0.4); c.save(); c.translate(x, y); c.scale(p, p); c.rotate(Math.sin(t * 2) * 4 * D);
    c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, rr2 = i % 2 ? r * 1.08 : r * 1.22; c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } c.closePath(); ink(c, o.burst || pal.yellow, 5);
    ell(c, 0, 0, r, r); ink(c, o.fill || pal.red, 6);
    txt(c, String(s), 0, 4, r * 1.25, { fam: 'Anton', w: 400, col: o.col || pal.white });
    c.restore();
  };
  CP.stampX = (c, x, y, s = 1, dt = 0) => {
    if (dt < 0) return; const u1 = eo(dt / 0.12), u2 = eo((dt - 0.1) / 0.12), sh = ring(dt, 9, 8) * 10;
    c.save(); c.translate(x + sh, y); c.scale(s, s); c.lineCap = 'round';
    const L = 170;
    const seg = (ax, ay, bx, by, u) => { if (u <= 0) return; c.beginPath(); c.moveTo(ax, ay); c.lineTo(lp(ax, bx, u), lp(ay, by, u)); c.lineWidth = 74; c.strokeStyle = pal.ink; c.stroke(); c.lineWidth = 56; c.strokeStyle = pal.red; c.stroke(); };
    seg(-L, -L, L, L, u1); seg(L, -L, -L, L, u2);
    c.restore();
  };
  CP.stampOK = (c, x, y, s = 1, dt = 0) => {
    if (dt < 0) return; const u = eo(dt / 0.22), p = spr(dt, 3, 0.4);
    c.save(); c.translate(x, y); c.scale(s * (0.7 + 0.3 * p), s * (0.7 + 0.3 * p)); c.lineCap = 'round'; c.lineJoin = 'round';
    ell(c, 0, 0, 150, 150); ink(c, pal.green, 8);
    const pts = [[-70, 0], [-20, 55], [80, -60]]; c.beginPath(); c.moveTo(...pts[0]);
    const tot = u * 2; if (tot <= 1) c.lineTo(lp(pts[0][0], pts[1][0], tot), lp(pts[0][1], pts[1][1], tot)); else { c.lineTo(...pts[1]); c.lineTo(lp(pts[1][0], pts[2][0], tot - 1), lp(pts[1][1], pts[2][1], tot - 1)); }
    c.lineWidth = 40; c.strokeStyle = pal.white; c.stroke();
    c.restore();
  };
  CP.stamp = (c, word, x, y, o = {}) => {
    const lt = (o.t || 0) - (o.t0 || 0); if (lt < 0) return;
    const p = lt < 0.12 ? 1.8 - lt / 0.12 * 0.8 : 1 + ring(lt - 0.12, 5, 9) * 0.06, size = o.size || 90, col = o.col || pal.red;
    c.save(); c.translate(x, y); c.rotate((o.rot === undefined ? -10 : o.rot) * D); c.scale(p, p); c.globalAlpha = cl(lt / 0.06);
    c.font = CP.font(size, 900); const w = c.measureText(word).width + size * 0.9, h = size * 1.4;
    rr(c, -w / 2, -h / 2, w, h, 22); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill(); c.lineWidth = 12; c.strokeStyle = col; c.stroke();
    rr(c, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 14); c.lineWidth = 4; c.stroke();
    txt(c, word, 0, 4, size, { col });
    c.restore();
  };
  CP.arrow = (c, x0, y0, x1, y1, o = {}) => {
    const u = eo(((o.t || 0) - (o.t0 || 0)) / (o.dur || 0.35)); if (u <= 0) return;
    const bend = o.bend === undefined ? 0.3 : o.bend, mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
    const N = 30, pts = []; for (let i = 0; i <= N * u; i++) { const k = i / N; pts.push([(1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * mx + k * k * x1, (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * my + k * k * y1]); }
    if (pts.length < 2) return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
    c.lineWidth = 26; c.strokeStyle = pal.ink; c.stroke(); c.lineWidth = 14; c.strokeStyle = o.col || pal.yellow; c.stroke();
    if (u > 0.95) { const [ax, ay] = pts[pts.length - 1], [bx, by] = pts[pts.length - 3] || pts[0], a = Math.atan2(ay - by, ax - bx);
      c.translate(ax, ay); c.rotate(a); c.beginPath(); c.moveTo(16, 0); c.lineTo(-34, -30); c.lineTo(-34, 30); c.closePath(); ink(c, o.col || pal.yellow, 7); }
    c.restore();
  };
  CP.marks = {
    lines(c, x, y, r, t) { c.save(); c.lineCap = 'round'; c.strokeStyle = pal.ink; c.lineWidth = 9; for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.95 + i / 6 * Math.PI * 0.9, k = 0.5 + 0.5 * Math.sin(t * 16 + i); c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 30 + 30 * k), y + Math.sin(a) * (r + 30 + 30 * k)); c.stroke(); } c.restore(); },
    sweat(c, x, y, s, t) { for (let i = 0; i < 3; i++) { const ph = (t * 1.4 + i / 3) % 1; c.save(); c.translate(x + i * 40 * s, y + ph * 120 * s); c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(0, -24 * s); c.quadraticCurveTo(18 * s, 6 * s, 0, 14 * s); c.quadraticCurveTo(-18 * s, 6 * s, 0, -24 * s); ink(c, '#9fe3ff', 4); c.restore(); } },
    q(c, x, y, s, t) { c.save(); c.translate(x, y + Math.sin(t * 3) * 10); c.rotate(Math.sin(t * 2) * 0.15); txt(c, '?', 0, 0, 150 * s, { col: pal.yellow, stroke: 14 }); c.restore(); },
    bulb(c, x, y, s, on = 1) { c.save(); c.translate(x, y); c.scale(s, s); if (on > 0) { c.strokeStyle = pal.yellow; c.lineWidth = 10; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 95, Math.sin(a) * 95 - 20); c.lineTo(Math.cos(a) * (95 + 40 * on), Math.sin(a) * (95 + 40 * on) - 20); c.stroke(); } }
      ell(c, 0, -20, 70, 72); ink(c, on > 0 ? '#fff3a0' : '#e6e6e6', 7); rr(c, -34, 46, 68, 50, 10); ink(c, pal.grey, 6); c.restore(); },
    stars(c, x, y, r, t) { for (let i = 0; i < 4; i++) { const a = t * 3 + i / 4 * TAU; CP.star(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3, 24, pal.yellow); } },
  };
  CP.star = (c, x, y, r, col) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr2 = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); ink(c, col, 5); };
  CP.confetti = (c, x, y, dt, o = {}) => {
    if (dt < 0 || dt > 2.4) return; const R = CP.rng(o.seed || 7), cols = o.cols || [pal.red, pal.yellow, pal.green, pal.blue, pal.pink, pal.purple];
    for (let i = 0; i < (o.n || 60); i++) {
      const a = -Math.PI / 2 + (R() - 0.5) * 2.4, v = 900 + R() * 900, px = x + Math.cos(a) * v * dt, py = y + Math.sin(a) * v * dt + 1400 * dt * dt, rot = dt * (6 + R() * 10);
      c.save(); c.translate(px, py); c.rotate(rot); c.globalAlpha = cl(2.4 - dt); c.fillStyle = cols[i % cols.length]; c.fillRect(-14, -7, 28, 14 * Math.abs(Math.cos(rot * 0.7)) + 2); c.restore();
    }
  };

  // ═════════════ CAMERA + WIPE ═════════════
  CP.cam = (c, t, keys, fn) => {
    let cx = 540, cy = 960, z = 1;
    if (keys && keys.length) {
      [, cx, cy, z] = keys[0];
      for (let i = 1; i < keys.length; i++) { const k = keys[i]; if (t < k[0]) break; const u = cl(spr(t - k[0], 1.6, 0.75), 0, 1.04); cx = lp(cx, k[1], u); cy = lp(cy, k[2], u); z = lp(z, k[3], u); }
    }
    c.save(); c.translate(540, 960); c.scale(z, z); c.translate(-cx, -cy); fn(); c.restore();
  };
  CP.zoomIn = (t0, t1, cx, cy, z = 1.6) => [[0, 540, 960, 1], [t0, cx, cy, z], [t1, 540, 960, 1]];
  CP.wipe = (c, t, t0, o = {}) => {
    const dur = o.dur || 0.5, u = (t - t0) / dur + 0.5; if (u <= 0 || u >= 1) return;
    const cols = o.cols || [pal.yellow, pal.red, pal.purple], e = eio(u), off = lp(-2600, 2600, e);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(540, 960); c.rotate(-24 * D);
    cols.forEach((col, i) => { const bw = 900, bx = off - (i - 1) * 260; c.fillStyle = col; c.fillRect(bx - bw / 2, -1500, bw, 3000); c.lineWidth = 10; c.strokeStyle = pal.ink; c.strokeRect(bx - bw / 2, -1500, bw, 3000); });
    c.restore();
  };

  // ═════════════ CAPTIONS: the host's speech bubble ═════════════
  CP.capEm = CP.capEm || {}; CP.capNoEm = CP.capNoEm || {}; CP.capBreak = CP.capBreak || {};
  const CAPS = CP.capStyle = { y: 110, size: 74, maxW: 900, lead: 0.28, maxWords: 6, fill: '#ffffff', ink: pal.ink, mark: pal.yellow };
  const MC = document.createElement('canvas').getContext('2d');
  let PH = null;
  const cleanW = w => String(w).replace(/[^\p{L}\p{N}'’%$-]/gu, '');
  const capW = w => String(w).replace(/[—–]+$/, '');
  const isStop = w => { try { return typeof isStopWord === 'function' ? isStopWord(w, (typeof REEL !== 'undefined' && REEL.language) || 'pt') : false; } catch (e) { return false; } };
  function buildPhrases() {
    const ws = (typeof WORDS !== 'undefined' && WORDS) || [];
    const cuts = (typeof SCENES !== 'undefined' ? SCENES.slice(1).map(s => s.start) : []).concat(CP.cuts || []).sort((a, b) => a - b);
    const seg = i => { let n = 0; for (const c of cuts) if (ws[i].s >= c - 1e-3) n++; return n; };
    const groups = []; let cur = [];
    for (let i = 0; i < ws.length; i++) {
      if (cur.length) { const p = ws[i - 1]; if (seg(i) !== seg(i - 1) || /[.,!?;:…—]["'”’)]*$/.test(p.w) || ws[i].s - p.e > 0.35 || CP.capBreak[i] || cur.length >= CAPS.maxWords) { groups.push(cur); cur = []; } }
      cur.push(i);
    }
    if (cur.length) groups.push(cur);
    for (let k = 1; k < groups.length; k++) if (groups[k].length === 1 && groups[k - 1].length > 3 && seg(groups[k][0]) === seg(groups[k - 1][0]) && !/[.,!?;:…—]["'”’)]*$/.test(ws[groups[k - 1][groups[k - 1].length - 1]].w)) groups[k].unshift(groups[k - 1].pop());
    const out = groups.map((ix, n) => {
      const i0 = ix[0], sg = seg(i0), segStart = sg > 0 ? cuts[sg - 1] : 0;
      let em = ix.filter(i => CP.capEm[i]);
      if (!em.length && !CP.capNoEm[i0]) { let best = -1, bs = -1; for (const i of ix) { const w = cleanW(ws[i].w); const sc = /\d/.test(w) ? 100 : isStop(w) || w.length < 4 ? -1 : w.length + (i - i0) * 0.3; if (sc > bs) { bs = sc; best = i; } } if (best >= 0 && bs > 0) em = [best]; }
      return { n, ix, i0, i1: ix[ix.length - 1], seg: sg, show: Math.max(segStart, ws[i0].s - CAPS.lead), em };
    });
    for (let k = 1; k < out.length; k++) { const p = out[k], pr = out[k - 1]; if (p.seg !== pr.seg) continue; p.show = Math.max(p.show, Math.min(ws[p.i0].s - 0.06, ws[pr.i1].s + 0.3)); }
    const DE = typeof DUR_END === 'function' ? DUR_END() : 999;
    out.forEach((p, k) => { const nx = out[k + 1]; const last = ws[p.i1].e; p.end = nx ? nx.show : DE + 1; if (nx && nx.show - last > 2.0) p.end = last + 1.2; });
    out.forEach(p => {
      let fs = CAPS.size; MC.font = CP.font(fs); const sp = MC.measureText(' ').width;
      const wd = p.ix.map(i => MC.measureText(capW(ws[i].w)).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1);
      let lines;
      if (tot <= CAPS.maxW || p.ix.length < 2) lines = [p.ix.slice()];
      else { let bk = 1, bw = 1e9; for (let k = 1; k < p.ix.length; k++) { const a = wd.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = wd.slice(k).reduce((x, y) => x + y, 0) + sp * (wd.length - k - 1); const m = Math.max(a, b); if (m < bw) { bw = m; bk = k; } } lines = [p.ix.slice(0, bk), p.ix.slice(bk)]; }
      const lw = lines.map(L => L.reduce((a, i) => a + MC.measureText(capW(ws[i].w)).width, 0) + sp * (L.length - 1)), mx = Math.max(...lw);
      if (mx > CAPS.maxW) fs = Math.floor(fs * CAPS.maxW / mx);
      p.fs = fs; p.lines = lines;
    });
    return out;
  }
  CP.phrases = () => (PH || (PH = buildPhrases()));
  CP.capHide = CP.capHide || (t => { const DE = typeof DUR_END === 'function' ? DUR_END() : 999; return t > DE - 0.3; });
  CP.captions = (c, t) => {
    if (CP.capHide(t)) return;
    const ph = CP.phrases(), ws = WORDS, p = ph.find(q => t >= q.show && t < q.end); if (!p) return;
    const fs = p.fs; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = CP.font(fs);
    const sp = c.measureText(' ').width, lh = fs * 1.12;
    const lw = p.lines.map(L => L.reduce((a, i) => a + c.measureText(capW(ws[i].w)).width, 0) + sp * (L.length - 1));
    const bw = Math.max(...lw) + fs * 1.1, bh = p.lines.length * lh + fs * 0.7;
    const lt = t - p.show, inP = p.show <= 0.001 ? 1 : spr(lt, 3.4, 0.5), outP = cl((t - (p.end - 0.08)) / 0.08);
    const bx = 540 - bw / 2, by = CAPS.y;
    const m = CP._mouth || [540, 1000];
    c.globalAlpha = 1 - outP;
    c.translate(540, by + bh); c.scale(0.6 + 0.4 * inP, 0.6 + 0.4 * inP); c.translate(-540, -(by + bh));
    // tail toward the mouth (stops short)
    const tx0 = cl(m[0], bx + 90, bx + bw - 90), dx = m[0] - tx0, dy = m[1] - (by + bh), L = Math.hypot(dx, dy), k = Math.min(1, 150 / Math.max(1, L)) ;
    const tipX = tx0 + dx * k * 0.9 + 0, tipY = by + bh + Math.min(150, dy * k);
    const drawShape = () => { rr(c, bx, by, bw, bh, 46); c.moveTo(tx0 - 40, by + bh - 4); };
    c.fillStyle = 'rgba(34,26,51,0.28)'; rr(c, bx + 10, by + 14, bw, bh, 46); c.fill();
    c.beginPath(); c.moveTo(tx0 - 44, by + bh - 6); c.lineTo(tipX, tipY); c.lineTo(tx0 + 44, by + bh - 6); c.closePath(); ink(c, CAPS.fill, 8);
    rr(c, bx, by, bw, bh, 46); ink(c, CAPS.fill, 8);
    c.beginPath(); c.moveTo(tx0 - 40, by + bh - 2); c.lineTo(tipX, tipY - 14); c.lineTo(tx0 + 40, by + bh - 2); c.closePath(); c.fillStyle = CAPS.fill; c.fill(); void drawShape;
    c.textBaseline = 'middle'; c.textAlign = 'center';
    p.lines.forEach((Lw, li) => {
      let xx = 540 - lw[li] / 2; const yy = by + fs * 0.35 + lh * li + lh / 2 + fs * 0.02;
      Lw.forEach(i => {
        const w = capW(ws[i].w), wd = c.measureText(w).width, ta = Math.max(p.show, ws[i].s - CAPS.lead), dt = t - ta;
        if (dt >= 0) {
          const s = ta <= 0.001 ? 1 : 0.5 + 0.5 * spr(dt, 4, 0.5), em = p.em.includes(i);
          if (em) { const mu = eo((dt - 0.05) / 0.2); c.save(); c.globalAlpha *= 0.95; c.fillStyle = CAPS.mark; c.beginPath(); c.roundRect(xx - 10, yy - fs * 0.42, (wd + 20) * mu, fs * 0.86, 14); c.fill(); c.restore(); }
          c.save(); c.translate(xx + wd / 2, yy); c.scale(s, s); c.rotate(em ? -2 * D : 0);
          c.fillStyle = em ? pal.ink : CAPS.ink; c.fillText(w, 0, 0); c.restore();
        }
        xx += wd + sp;
      });
    });
    c.restore();
  };
})();
