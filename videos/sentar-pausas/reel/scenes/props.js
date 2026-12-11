// This reel's own props, in the kit's style (ink outline 6-8 px, flat colour, one shade). window.PR.
(() => {
  const P = CP.pal, PR = window.PR = {};
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // chair; back 0..1 grows the backrest (encosto)
  PR.chair = (c, x, y, s, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    const back = o.back === undefined ? 1 : o.back;
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 78, 20); c.lineTo(sx * 96, 190); c.lineWidth = 16; c.strokeStyle = P.ink; c.lineCap = 'round'; c.stroke(); c.lineWidth = 8; c.strokeStyle = P.woodD; c.stroke(); }
    if (back > 0.02) { const bh = 190 * back; CP.rr(c, -86, -20 - bh, 172, bh, 22); CP.ink(c, o.col || P.blue, 7); if (back > 0.6) { c.beginPath(); c.moveTo(-60, -20 - bh * 0.5); c.lineTo(60, -20 - bh * 0.5); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,0.55)'; c.stroke(); } }
    CP.rr(c, -110, -26, 220, 56, 20); CP.ink(c, o.col2 || P.orange, 7);
    c.restore();
  };
  // two legs standing; swell 0..1 puffs calves and ankles; red = inflamed tint
  PR.legs = (c, x, y, s, swell, t, o = {}) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (const sx of [-1, 1]) {
      const w = 62 + swell * 44, ank = 40 + swell * 26;
      c.beginPath(); c.moveTo(sx * 80 - w / 2, -230); c.bezierCurveTo(sx * 80 - w / 2 - 10, -80, sx * 80 - w / 2 + 6, -50, sx * 80 - ank / 2, 60);
      c.lineTo(sx * 80 + ank / 2, 60); c.bezierCurveTo(sx * 80 + w / 2 - 6, -50, sx * 80 + w / 2 + 10, -80, sx * 80 + w / 2, -230); c.closePath();
      CP.ink(c, swell > 0.5 ? '#f08c78' : '#f2b98a', 7);
      CP.rr(c, sx * 80 - 56 + (sx > 0 ? 12 : -12), 56, 112, 44, 20); CP.ink(c, P.ink, 6);
      c.beginPath(); c.moveTo(sx * 80 - ank / 2 - 4, 40); c.lineTo(sx * 80 + ank / 2 + 4, 40); c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke();
    }
    if (swell > 0.3) CP.marks.lines(c, 0, -60, 190 * s, t);
    c.restore();
  };
  PR.spine = (c, x, y, s, pain, t) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (let i = 0; i < 7; i++) { const yy = -200 + i * 62, xx = Math.sin(i * 0.9) * 16; CP.rr(c, xx - 44, yy, 88, 44, 18); CP.ink(c, pain > 0.5 && i > 2 && i < 6 ? '#ffb4a0' : '#f4ead6', 7); }
    if (pain > 0.05) { const k = 1 + 0.12 * Math.sin(t * 14); c.save(); c.translate(0, 20); c.scale(pain * k, pain * k); CP.star(c, 0, 0, 90, P.red); c.restore(); }
    c.restore();
  };
  PR.heart = (c, x, y, s, t, bad) => {
    c.save(); c.translate(x, y); const k = s * (1 + 0.08 * Math.sin(t * (bad ? 9 : 5))); c.scale(k, k);
    c.beginPath(); c.moveTo(0, 70); c.bezierCurveTo(-120, -10, -80, -90, 0, -40); c.bezierCurveTo(80, -90, 120, -10, 0, 70); c.closePath(); CP.ink(c, P.red, 7);
    CP.ell(c, -36, -30, 14, 9); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fill();
    c.restore();
  };
  PR.book = (c, x, y, s, label) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    CP.rr(c, -120, -150, 240, 300, 18); CP.ink(c, P.blue, 8); CP.rr(c, -120, -150, 36, 300, 14); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fill();
    CP.rr(c, -60, -100, 150, 90, 12); CP.ink(c, P.cream, 6); CP.text(c, label, 15, -55, 56, { col: P.ink });
    CP.text(c, '§', 15, 70, 90, { col: P.yellow });
    c.restore();
  };
  PR.clock = (c, x, y, s, t, t0) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    CP.ell(c, 0, 0, 120, 120); CP.ink(c, '#fff', 8);
    const a = Math.max(0, t - t0) * 6;
    for (const [len, sp, w] of [[70, 1, 9], [95, 12, 6]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a * sp) * len, -Math.cos(a * sp) * len); c.lineWidth = w; c.strokeStyle = P.ink; c.lineCap = 'round'; c.stroke(); }
    CP.ell(c, 0, 0, 10, 10); c.fillStyle = P.ink; c.fill();
    c.restore();
  };
  PR.gavel = (c, x, y, s, t, t0) => {
    const u = t - t0, hit = u > 0 ? Math.max(0, 1 - u * 3) : 1;
    c.save(); c.translate(x, y); c.scale(s, s);
    CP.rr(c, -130, 60, 260, 40, 16); CP.ink(c, P.woodD, 7);
    c.save(); c.rotate(-0.9 * hit - 0.05); c.beginPath(); c.moveTo(0, 60); c.lineTo(0, -120); c.lineWidth = 22; c.strokeStyle = P.ink; c.lineCap = 'round'; c.stroke(); c.lineWidth = 12; c.strokeStyle = P.wood; c.stroke();
    CP.rr(c, -70, -170, 140, 80, 22); CP.ink(c, P.wood, 8); c.restore();
    c.restore();
  };
  PR.coin = (c, x, y, r, t, t0) => {
    const u = cl((t - t0) / 0.35); if (u <= 0) return; const k = CP.spr(t - t0, 2.6, 0.4);
    c.save(); c.translate(x, y - Math.sin(u * Math.PI) * 60); c.scale(k, k); CP.ell(c, 0, 0, r, r); CP.ink(c, P.yellow, 7); CP.text(c, 'R$', 0, 2, r * 0.8, { col: P.ink }); c.restore();
  };
  PR.folder = (c, x, y, s, t, ts) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    CP.rr(c, -130, -70, 260, 190, 18); CP.ink(c, P.orange, 8);
    ts.forEach((t0, i) => { const u = cl((t - t0) / 0.3); if (u <= 0) return; c.save(); c.translate(-60 + i * 60, -70 - 60 * (1 - u) + 0); c.rotate((i - 1) * 0.12); CP.rr(c, -44, -90, 88, 110, 8); CP.ink(c, '#fff', 6); c.beginPath(); c.moveTo(-26, -66); c.lineTo(26, -66); c.moveTo(-26, -44); c.lineTo(26, -44); c.lineWidth = 5; c.strokeStyle = '#9aa0b4'; c.stroke(); c.restore(); });
    CP.rr(c, -130, -20, 260, 140, 18); CP.ink(c, P.yellow, 8);
    c.restore();
  };
  PR.scales = (c, x, y, s, t) => {
    c.save(); c.translate(x, y); c.scale(s, s); const tilt = Math.sin(t * 2) * 0.05;
    CP.rr(c, -14, -120, 28, 250, 10); CP.ink(c, P.woodD, 7); CP.rr(c, -80, 120, 160, 30, 12); CP.ink(c, P.woodD, 7);
    c.save(); c.translate(0, -120); c.rotate(tilt); c.beginPath(); c.moveTo(-150, 0); c.lineTo(150, 0); c.lineWidth = 12; c.strokeStyle = P.ink; c.stroke();
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 150, 0); c.lineTo(sx * 100, 110); c.lineTo(sx * 200, 110); c.closePath(); c.lineWidth = 5; c.strokeStyle = P.ink; c.stroke(); c.beginPath(); c.ellipse(sx * 150, 118, 62, 20, 0, 0, Math.PI * 2); CP.ink(c, P.yellow, 7); }
    c.restore(); c.restore();
  };
})();
