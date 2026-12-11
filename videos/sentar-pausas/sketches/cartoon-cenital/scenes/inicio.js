// Starter scenes for the cartoon-cenital format. They prove the kit runs with any script. They are a skeleton: invent this reel's own props.
// Each scene draws the whole frame from back() through CN.stage (world px, top-down camera). Captions (one big word) come from the stage.
// Key content between screen y 300 and 1450 and inside x 60..1020; the caption word sits at screen y 1300.
(() => {
  const a0 = 0, b0 = CUT_B, end = DUR_END();
  // the n strongest words spoken in [t0, t1): numbers first, then the longest non-stop words, at least 0.45 s apart, in time order
  const kw = (t0, t1, n) => {
    const c = [];
    for (let i = 0; i < WORDS.length; i++) { const w = WORDS[i], k = cleanWord(i); if (w.s < t0 || w.s >= t1 - 0.15 || isStopWord(w.w) || (k.length < 4 && !/\d/.test(k))) continue; c.push({ i, t: w.s, s: k, sc: (/\d/.test(k) ? 100 : 0) + k.length }); }
    c.sort((a, b) => b.sc - a.sc || a.t - b.t); const out = [];
    for (const q of c) { if (out.length >= n) break; if (out.every(o => Math.abs(o.t - q.t) > 0.45)) out.push(q); }
    return out.sort((a, b) => a.t - b.t);
  };
  const A = kw(a0, b0, 4); while (A.length < 4) A.push({ i: 0, t: a0 + 0.4 + A.length * 0.5, s: '' });
  A.forEach((k, j) => cue(k.t, j === 3 ? 'pop' : 'tick', -6));
  const LENS_T = A[3].t;

  // ── scene 1: someone asleep, seen from above; spots light up on the key words, then a lens opens over the last one ──
  SC.quarto = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const cam = CN.cam(t, [[a0, 540, 820, 1.55], [A[1].t, 540, 980, 1.0], [LENS_T, 560, 1020, 1.12]]), d = CN.drift(t, 6);
      CN.stage(K, t, { cam: { x: cam.x + d.x, y: cam.y + d.y, z: cam.z }, shake: [[LENS_T, 0.5]] }, (K, t) => {
        CN.room(K, 40, 120, 1000, 1700, { floor: 'wood', door: 'b', doorAt: 0.8 });
        CN.rug(K, 640, 1230, 330, 470, { col: '#b8433c' });
        CN.lightPatch(K, 120, 140, 300, 600, { skew: 200 });
        const B = CN.bed(K, 240, 300, 600, 1180, { t, blanket: CN.C.teal, who: { mood: t > LENS_T ? 'worried' : 'sleep', hair: 'curly', hairCol: 'grey', skin: 'light', top: CN.C.pink } });
        CN.nightstand(K, 60, 330, 0.9, { t, ring: A[2].t });
        CN.plant(K, 940, 300, 70, t);
        CN.slippers(K, 900, 1560, 0.9, 12);
        const spots = [B.shoulders[0], B.hips, B.heels[0], B.heels[1]];
        spots.forEach((p, j) => CN.spot(K, p[0], p[1], j === 1 ? 70 : 46, CN.pop(t, A[Math.min(j, 3)].t), t));
        CN.lens(K, B.hips[0] + 30, B.hips[1] - 330, 210, t, { t0: LENS_T, target: B.hips }, (K, r, t) => CN.skin(K, r, t, { press: CN.P(t, LENS_T + 0.3, 1.2) }));
        if (t < A[0].t + 0.2) CN.zzz(K, 610, 380, t);
      });
    },
  };

  // ── scene 2: the bathroom, someone walks in, a counter chip and a tag on the key words ──
  const Bk = kw(b0, end, 3); while (Bk.length < 3) Bk.push({ i: 0, t: b0 + 0.5 + Bk.length * 0.6, s: '' });
  Bk.forEach(k => cue(k.t, 'pop', -6));
  SC.banheiro = {
    noHeadline: () => true,
    back: (T, K, t) => {
      const cam = CN.cam(t, [[b0, 540, 900, 1.25], [Bk[1].t, 540, 1000, 1.0]]);
      CN.stage(K, t, { cam, iris: [b0] }, (K, t) => {
        CN.room(K, 40, 160, 1000, 1640, { floor: 'azulejo', door: 'l', doorAt: 0.75 });
        CN.tub(K, 560, 260, 420, 820, { t, who: { mood: t > Bk[2].t ? 'shock' : 'calm', hair: 'short', hairCol: 'black', skin: 'brown', top: CN.C.mustard } });
        CN.sink(K, 110, 230, 1, { t, drip: true });
        CN.towel(K, 130, 560, 200, 110, {});
        CN.toilet(K, 140, 760, 0.9);
        const wx = CN.lerp(-80, 330, CN.ease(CN.P(t, b0 + 0.1, 1.6)));
        CN.walker(K, wx, 1480, 1.5, { t, dir: 90, walk: wx < 320 ? t * 9 : null, hair: 'bun', hairCol: 'brown', skin: 'tan', top: CN.C.blue });
        if (Bk[0].s) CN.tag(K, Bk[0].s, 330, 1090, { k: CN.pop(t, Bk[0].t), size: 54 });
        CN.chip(K, 760, 1180, String(Bk.length), Bk[1].s.slice(0, 10), { k: CN.pop(t, Bk[1].t) });
      });
    },
  };
})();
