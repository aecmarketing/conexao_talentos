// Starter scenes for the escritorio-90 format. They prove the kit runs with any script. They are a skeleton: invent this reel's own windows.
// Everything is drawn from back() in SCREEN space. Captions come from DK.stage. Key content between y 470 and 1480, x 60..1020.
(() => {
  const a0 = 0, b0 = CUT_B;
  // the n strongest words spoken in [t0, t1): numbers first, then the longest non-stop words, at least 0.35 s apart, in time order
  const kw = (t0, t1, n) => {
    const c = [];
    for (let i = 0; i < WORDS.length; i++) { const w = WORDS[i], k = cleanWord(i); if (w.s < t0 || w.s >= t1 - 0.15 || isStopWord(w.w) || (k.length < 4 && !/\d/.test(k))) continue; c.push({ i, t: w.s, s: k, sc: (/\d/.test(k) ? 100 : 0) + k.length }); }
    c.sort((a, b) => b.sc - a.sc || a.t - b.t); const out = [];
    for (const q of c) { if (out.length >= n) break; if (out.every(o => Math.abs(o.t - q.t) > 0.35)) out.push(q); }
    return out.sort((a, b) => a.t - b.t);
  };
  const A = kw(a0, b0, 3);
  while (A.length < 3) A.push({ i: 0, t: a0 + 0.5 + A.length * 0.6, s: '' });
  A.forEach(k => cue(k.t, 'click', -6));
  const path = [[0, 760, 1300], [A[0].t - 0.3, 130, 760], [A[0].t, 130, 760, 'click'], [A[1].t - 0.2, 600, 900], [A[1].t, 600, 900, 'click'], [A[2].t, 520, 1200, 'click']];

  SC.janelas = {
    noHeadline: () => true,
    back: (T, K, t) => DK.stage(K, t, Object.assign({ tasks: A.filter(k => k.s && t > k.t).map(k => ({ label: k.s, icon: 'doc' })), cursor: DK.mouse(t, path) }, DK.trans(t, [b0], 'dim')), (K, t) => {
      A.forEach((k, i) => { if (!k.s) return; DK.notepad(K, 120 + i * 120, 470 + i * 220, 760, 420, k.s, Math.floor((t - k.t) * 20), t, { title: k.s.toLowerCase() + '.txt', open: DK.prog(t, k.t, 0.25), from: [130, 760], active: i === A.filter(q => q.s && t > q.t).length - 1, size: 54 }); });
    }),
  };

  const R = kw(b0, DUR_END(), 2);
  R.forEach(k => cue(k.t, 'ding', -5));
  SC.alerta = {
    noHeadline: () => true,
    back: (T, K, t) => DK.stage(K, t, Object.assign({ wall: 'navy', cursor: { x: 640, y: 1100, kind: t > (R[1] ? R[1].t : 1e9) ? 'wait' : 'arrow' } }, DK.trans(t, [b0], 'dim')), (K, t) => {
      R.forEach((k, i) => { if (k.s) DK.dialog(K, 160 + i * 60, 560 + i * 300, 760, { kind: i ? 'warn' : 'info', title: k.s, text: k.s.toUpperCase() + '!', open: DK.prog(t, k.t, 0.2), from: [540, 1500] }); });
    }),
  };
})();
