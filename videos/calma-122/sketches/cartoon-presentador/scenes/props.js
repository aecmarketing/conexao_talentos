// Props for the R$ 122 novelinha. window.PR
(() => {
  const P = CP.pal, PR = window.PR = {};
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  PR.check = (c, x, y, s, col = P.green) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-18, 0); c.lineTo(-5, 14); c.lineTo(20, -16); c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = 5; c.strokeStyle = col; c.stroke(); c.restore(); };
  PR.cross = (c, x, y, s, col = P.red) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-16, -16); c.lineTo(16, 16); c.moveTo(16, -16); c.lineTo(-16, 16); c.lineWidth = 10; c.lineCap = 'round'; c.strokeStyle = P.ink; c.stroke(); c.lineWidth = 5; c.strokeStyle = col; c.stroke(); c.restore(); };
  PR.coin = (c, x, y, r, t, t0) => { const k = t < t0 ? 0 : CP.spr(t - t0, 2.6, 0.4); if (k <= 0.01) return; c.save(); c.translate(x, y); c.scale(k, k); CP.ell(c, 0, 0, r, r); CP.ink(c, P.yellow, 7); CP.text(c, 'R$', 0, 2, r * 0.8, { col: P.ink }); c.restore(); };
  // a calendar row; u = 0..1 entrance
  PR.row = (c, x, y, w, h, date, wd, label, kind, u, t) => {
    if (u <= 0) return; const k = CP.spr(u * 0.6, 2.4, 0.5);
    c.save(); c.translate(x + w / 2, y + h / 2); c.scale(Math.min(1.1, k), Math.min(1.1, k)); c.translate(-w / 2, -h / 2);
    const col = kind === 'x' ? '#ffd6d0' : kind === 'gold' ? '#ffe27a' : kind === 'ok' ? '#c8f3d6' : '#e9f1ff';
    CP.rr(c, 0, 0, w, h, 14); CP.ink(c, col, 6);
    CP.text(c, date, 20, h / 2 + 2, 34, { col: P.ink, align: 'left', w: 900 }); CP.text(c, wd, 126, h / 2 + 2, 30, { col: '#6b5f80', align: 'left', w: 800 });
    CP.text(c, label, w - 92, h / 2 + 2, 30, { col: kind === 'x' ? P.redD : P.ink, align: 'right', w: 900 });
    if (kind === 'x') PR.cross(c, w - 44, h / 2, 0.7); else if (kind === 'ok') PR.check(c, w - 44, h / 2, 0.7); else if (kind === 'gold') PR.coin(c, w - 44, h / 2, 22, t, t - 1);
    c.restore();
  };
  PR.phone = (c, x, y, s, text, t, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) * Math.PI / 180);
    CP.rr(c, -130, -230, 260, 460, 40); CP.ink(c, '#2b2540', 8); CP.rr(c, -108, -196, 216, 390, 24); CP.ink(c, '#bfefff', 5);
    CP.text(c, 'CALCULADORA', 0, -160, 22, { col: '#4a4466' });
    CP.rr(c, -92, -140, 184, 80, 12); CP.ink(c, '#fff', 5); CP.text(c, text, 80 - 0, -98, 40, { col: P.ink, align: 'right', w: 900 });
    for (let i = 0; i < 12; i++) { const gx = -66 + (i % 4) * 44, gy = -30 + Math.floor(i / 4) * 56; CP.rr(c, gx - 18, gy - 18, 36, 38, 9); CP.ink(c, i % 4 === 3 ? P.orange : '#e9e2d4', 4); }
    c.restore();
  };
  PR.tag = (c, x, y, w, h, top, big, col, o = {}) => {
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * Math.PI / 180); if (o.s) c.scale(o.s, o.s);
    CP.rr(c, -w / 2, -h / 2, w, h, 18); CP.ink(c, col, 7);
    CP.text(c, top, 0, -h / 2 + 32, 30, { col: o.topCol || P.ink, w: 900 }); CP.text(c, big, 0, 18, o.size || 60, { col: o.bigCol || P.ink, w: 900 });
    c.restore();
  };
  PR.pizza = (c, x, y, s, t, gone) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    CP.ell(c, 0, 0, 130, 130); CP.ink(c, '#f2b45a', 8); CP.ell(c, 0, 0, 104, 104); CP.ink(c, '#ffd56b', 6);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 104, Math.sin(a) * 104); c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke(); }
    [[-40, -30], [30, -50], [50, 20], [-20, 50], [0, 0]].forEach(([px, py]) => { CP.ell(c, px, py, 17, 17); CP.ink(c, P.red, 5); });
    c.restore();
  };
})();
