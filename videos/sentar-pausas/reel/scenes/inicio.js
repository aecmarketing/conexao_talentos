// Starter scenes for the cartoon-host format. They prove the kit runs with any script; they are a skeleton: write this reel's own
// signs, props and acting. Screen space (draw in back()). Captions: CP.captions in top() (speech bubble pointing at the host).
(() => {
  const P = CP.pal, b0 = CUT_B, END = DUR_END();
  const iB = Math.max(1, WORDS.findIndex(w => w.s >= b0)), kw = keyWordIdx(0, Math.max(0, Math.min(iB - 1, Math.ceil(iB * 0.6)))), T_K = wi(kw);
  cue(0.05, 'whoosh', -6); cue(T_K, 'pop', -2);
  const cap = (T, K, t) => CP.captions(K, t);
  // 1 · the host walks in waving; the hook's key word drops on a hanging sign and he jumps
  SC.abre = { noHeadline: () => true, top: cap, back(T, K, t) {
    CP.set(K, t, { spot: [700, 860], rug: [300, 480] });
    CP.sign(K, 740, 860, 560, 520, { t, t0: Math.min(0.6, Math.max(0.2, T_K - 0.35)), kind: 'hang', title: cleanWord(kw).toUpperCase(), titleSize: 96, content(K, w, h) { CP.marks.bulb(K, w / 2, h * 0.62, 1.1, Math.min(1, Math.max(0, (t - T_K) / 0.2))); } });
    CP.hostAt(K, t, { x: -240, y: 1790, s: 0.95, look: 'adv', keys: [[0, 'wave', { x: 290 }], [T_K - 0.3, 'point', { at: [740, 860] }], [T_K + 0.05, 'wow'], [T_K + 0.6, 'present', { at: [740, 900], expr: 'happy' }]] });
    CP.wipe(K, t, b0);
  } };
  // 2 · one numbered sign per clause (up to 3), the host counts and points; each gets a check on its key word
  const CL = clauses(b0, END).slice(0, 3), kinds = ['easel', 'post', 'hang'], xs = [[720, 900], [720, 880], [720, 860]];
  CL.forEach((q, i) => cue(q.s, i ? 'pop' : 'swoosh', -4));
  SC.lista = { noHeadline: () => true, top: cap, back(T, K, t) {
    CP.set(K, t, { wall: P.purple, spot: [720, 880], rug: [300, 480], pattern: 'plus', lampCol: P.yellow });
    let cur = -1; CL.forEach((q, i) => { if (t >= q.s - 0.2) cur = i; });
    CL.forEach((q, i) => {
      if (i !== cur) return;
      CP.sign(K, xs[i][0], xs[i][1], 560, 600, { t, t0: q.s - 0.2, kind: kinds[i], num: String(i + 1), title: cleanWord(q.key).toUpperCase(), titleSize: 70,
        content(K, w, h) { CP.stampOK(K, w / 2, h * 0.6, 0.9, t - wi(q.key) - 0.15); } });
    });
    const keys = CL.map((q, i) => [q.s - 0.1, 'count', { n: i + 1, at: [720, 700] }]).concat(CL.map(q => [wi(q.key), 'point', { at: [720, 900] }]));
    CP.hostAt(K, t, { x: 290, y: 1790, s: 0.95, look: 'adv', keys: keys.length ? keys : [[b0, 'present', { at: [720, 900] }]] });
    if (t > END - 0.9) CP.confetti(K, 540, 1100, t - (END - 0.9), { n: 50 });
    CP.wipe(K, t, b0);
  } };
})();
