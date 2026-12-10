// Starter scenes for the sticker format. They prove the kit runs with any script; they are a skeleton: draw this reel's own sticker
// art (see ejemplo/scenes/props.js) and give every stressed word a sticker that slaps, peels or bounces. Captions: ST.captions in top().
(() => {
  const P = ST.pal, b0 = CUT_B, END = DUR_END();
  const iB = Math.max(1, WORDS.findIndex(w => w.s >= b0)), s0 = SENTENCES.length ? SENTENCES[0].i1 : iB - 1, kw = keyWordIdx(0, Math.max(0, Math.min(iB - 1, s0))), T_K = wi(kw);
  cue(0.03, 'stamp', -4); cue(T_K, 'stamp');
  const top = (T, K, t) => ST.captions(K, t);
  // 1 · a big face sticker slaps in, the hook's key word lands on it, two small stickers around
  const page1 = (K, t) => {
    ST.bg(K, t, { col: ST.bgs.pink, pattern: 'dots' });
    ST.sticker(K, t > T_K ? 'tplWow' : 'tplSmile', c => (t > T_K ? ST.art.wow : ST.art.smile)(c, 1.2), 540, 960, { t, t0: 0, mode: t > T_K ? 'none' : 'slap', size: [320, 320], s: 1.4, rot: -5 });
    ST.word(K, cleanWord(kw).toUpperCase(), 540, 1330, { t, t0: T_K, size: 130, col: P.yellow, rot: 4 });
    ST.sticker(K, 'tplStar', c => ST.art.star(c, 0.7), 220, 640, { t, t0: 0.35, mode: 'pop', size: [200, 200], rot: -14 });
    ST.sticker(K, 'tplBolt', c => ST.art.bolt(c, 0.7), 860, 680, { t, t0: 0.6, mode: 'peel', from: 'tr', size: [140, 210], rot: 12 });
  };
  SC.abre = { noHeadline: () => true, top, back: (T, K, t) => page1(K, t) };
  // 2 · one sticker per stressed word (up to 4), each with its key word; the old frame peels away first
  const ARTS = ['bulb', 'heart', 'fire', 'check'], POS = [[300, 700], [790, 860], [300, 1250], [780, 1380]];
  // beats: content words after the cut, at least 0.8 s apart (up to 4); the first sticker lands right at the cut
  const CL = []; for (let i = iB; i < WORDS.length && CL.length < 4; i++) { const w = WORDS[i]; if (w.s > END - 0.5 || isStopWord(w.w) || cleanWord(i).length < 4) continue; if (CL.length && w.s - CL[CL.length - 1].s < 0.8) continue; CL.push({ key: i, s: w.s }); }
  CL.forEach((q, i) => { q.t0 = i ? q.s - 0.12 : Math.min(q.s - 0.12, b0 + 0.15); cue(q.t0 + 0.08, 'pop', -2); }); cue(b0, 'swoosh');
  SC.lista = { noHeadline: () => true, top, back(T, K, t) {
    ST.bg(K, t, { col: ST.bgs.teal, pattern: 'grid' });
    CL.forEach((q, i) => { const tt = q.t0, [x, y] = POS[i];
      ST.sticker(K, 'tpl' + ARTS[i], c => ST.art[ARTS[i]](c, 0.8), x, y + ST.bounce(t, tt + 0.1, 24), { t, t0: tt, mode: i % 2 ? 'peel' : 'slap', from: 'bl', size: [260, 260], s: 1.5, rot: i % 2 ? 8 : -8 });
      ST.label(K, cleanWord(q.key).toUpperCase(), x, y + 230, { t, t0: Math.max(tt + 0.25, wi(q.key) - 0.1), size: 56, bg: P.white, rot: i % 2 ? -4 : 4 }); });
    ST.peelAway(K, t, b0, x => page1(x, b0 - 0.02));
  } };
})();
