// Starter poster for the flat-infographic format. It proves the kit runs with any script. It is a skeleton: lay out THIS reel's
// facts as blocks, icons, numbers and arrows. One long poster (scene y 380 → 3000); the camera scrolls to each section (IF.scroll).
(() => {
  const b0 = CUT_B;
  const kA = keyWordIdx(0, Math.min(8, WORDS.length - 1)), tA = wi(kA);
  const c2 = clauses(b0, DUR_END()).slice(0, 3);
  kick(tA + 0.05, 0.5, 0.3); cue(tA, 'pop', -3);
  const STOPS = [[0, 480], [b0, 1700]];
  const poster = (T, K, t) => {
    IF.sheet(K, -400, 3200, { title: cleanWord(kA).toUpperCase(), issue: IF.say('issue') + ' 01' });
    // section 1: a hero block + icon + number
    const g = IF.G(0, 4), g2 = IF.G(4, 2);
    IF.tile(K, g.x, 600, g.w, 520, IF.pal.coral, IF.inP(t, 0.1), { from: 'left' });
    IF.icon(K, 'globe', g.x + g.w / 2, 860, 300, '#ffffff', { p: IF.inP(t, 0.35), col2: IF.pal.coral });
    IF.tile(K, g2.x, 600, g2.w, 250, IF.pal.mustard, IF.inP(t, tA - 0.05), { from: 'up' });
    IF.bigNum(K, 87, g2.x + g2.w / 2, 770, 110, IF.prog(t, tA, 0.8), { align: 'center', suffix: '%' });
    IF.tile(K, g2.x, 870, g2.w, 250, IF.pal.teal, IF.inP(t, tA + 0.3), { from: 'down' });
    IF.icon(K, 'person', g2.x + g2.w / 2, 995, 150, '#ffffff', { p: IF.inP(t, tA + 0.45) });
    IF.isotype(K, 90, 1170, 10, 2, 13, 'person', 70, IF.prog(t, tA + 0.4, 1.4), {});
    // section 2: bars from the next clauses + an arrow into a donut
    IF.text(K, cleanWord(kA).toUpperCase(), 90, 1700, 64, { p: IF.prog(t, b0 + 0.1, 0.5) });
    IF.bars(K, 90, 1760, 560, c2.map((q, i) => ({ label: cleanWord(q.key).toUpperCase(), v: [40, 70, 100][i] || 50, col: [IF.pal.sky, IF.pal.teal, IF.pal.coral][i], value: f => IF.num(([40, 70, 100][i] || 50) * f) })), i => c2[i] ? IF.prog(t, c2[i].s, 0.7) : 0);
    IF.arrow(K, [[700, 1840], [800, 1840], [800, 2000]], IF.prog(t, b0 + 0.6, 0.6), { col: IF.pal.navy });
    IF.donut(K, 830, 2200, 160, [{ v: 60, col: IF.pal.coral }, { v: 25, col: IF.pal.mustard }, { v: 15, col: IF.pal.sky }], IF.prog(t, b0 + 0.9, 1.0), { center: '60%' });
  };
  SC.poster_a = { noHeadline: () => true, cam: t => ({ y: IF.scroll(t, STOPS) }), back: (T, K, t) => IF.bg(K, t), draw: poster, top: (T, K, t) => IF.captions(K, t) };
  SC.poster_b = { noHeadline: () => true, cam: t => ({ y: IF.scroll(t, STOPS) }), back: (T, K, t) => IF.bg(K, t), draw: poster, top: (T, K, t) => IF.captions(K, t) };
})();
