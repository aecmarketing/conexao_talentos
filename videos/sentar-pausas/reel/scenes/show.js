// "Pode sentar nas pausas?" · 8 scenes, every beat cued on a word of the user's recording (build/word_index.txt).
(() => {
  const P = CP.pal, END = DUR_END(), W = i => wi(i), LOOK = 'adv';
  const cuts = [W(39) - 0.08, W(66) - 0.08, W(91) - 0.08, W(103) - 0.08, W(121) - 0.08, W(137) - 0.08, W(151) - 0.08];
  const cap = (T, K, t) => CP.captions(K, t);
  cuts.forEach(c => cue(c - 0.1, 'whoosh', -5));
  const sp = (K, t, t0, f = 2.6, z = 0.45) => CP.spr(t - t0, f, z);

  // ═════ 1 · GANCHO [0 → C1]: standing all day → swollen legs → back pain → no sitting → "ilegal?" ═════
  {
    const tPe = W(3), tPer = W(12), tDor = W(14), tPerm = W(23), tSen = W(27), tIl = W(38);
    cue(0.05, 'whoosh', -6); cue(tPer, 'thud', -3); cue(tDor, 'pop', -3); cue(tSen, 'impact', -3); cue(tIl, 'boom', -2);
    kick(tIl + 0.02, 0.8, 0.7);
    SC.gancho = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [745, 880], rug: [330, 520], pattern: 'dots' });
      const ph = t < tPer ? 0 : t < tDor ? 1 : t < tPerm ? 2 : 3;
      const title = ['EM PÉ', 'PERNAS', 'COSTAS', 'SENTAR?'][ph];
      CP.sign(K, 745, 880, 560, 640, { t, t0: 0.5, kind: 'hang', title, titleSize: 76, content(K, w, h) {
        if (ph <= 1) PR.legs(K, w / 2, h / 2 + 90, 0.95, ph ? sp(K, t, tPer, 2, 0.5) : 0, t);
        else if (ph === 2) PR.spine(K, w / 2, h / 2 + 60, 0.95, sp(K, t, tDor, 2.2, 0.5), t);
        else { PR.chair(K, w / 2, h / 2 + 50, 1, { back: 1 }); CP.stampX(K, w / 2, h / 2 + 20, 1.1, t - tSen - 0.1); }
      } });
      if (t > tIl) CP.stamp(K, 'ILEGAL?', 800, 1400, { t, t0: tIl, size: 130, rot: -6 });
      CP.hostAt(K, t, { x: -260, y: 1790, s: 0.95, look: LOOK, keys: [[0, 'wave', { x: 290 }], [tPe, 'point', { at: [745, 880] }], [tPer, 'shrug', { expr: 'worried' }], [tDor, 'facepalm', { expr: 'sad' }], [tSen, 'cross', { expr: 'angry' }], [tIl, 'wow'], [tIl + 0.7, 'present', { at: [745, 900], expr: 'sly' }]] });
    } };
  }

  // ═════ 2 · ART. 199 [C1 → C2]: book, standing worker, seats appear, they can rest ═════
  {
    const c = cuts[0], tArt = W(40), tPe = W(52), tAss = W(58), tDes = W(62), tPau = W(65);
    cue(tArt, 'pop', -3); cue(tAss, 'swoosh', -4); cue(tAss + 0.4, 'pop', -4); cue(tAss + 0.8, 'pop', -4); cue(tPau, 'ding', -3);
    SC.art199 = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [745, 880], rug: [300, 480], pattern: 'plus', wall: '#ff9f5a', lampCol: P.blue });
      CP.sign(K, 745, 880, 560, 640, { t, t0: c + 0.05, kind: 'easel', num: '1', title: 'ART. 199 CLT', titleSize: 56, content(K, w, h) {
        PR.book(K, w / 2, 285, 0.5 * Math.min(1.1, sp(K, t, tArt - 0.1, 2.4, 0.5) + 0.01), 'CLT');
        if (t > tPe) { K.save(); K.globalAlpha = Math.min(1, (t - tPe) / 0.2); PR.legs(K, 120, 540, 0.42, 0, t); K.restore(); }
        [0, 1, 2].forEach(i => { const t0 = tAss + i * 0.4; if (t > t0) { K.save(); K.translate(0, -30 * (1 - Math.min(1, (t - t0) / 0.25))); PR.chair(K, 270 + i * 100, 540, 0.36, { back: 0.5 }); K.restore(); } });
        if (t > tDes) CP.stampOK(K, w / 2, h - 90, 0.7, t - tPau + 0.4);
      } });
      CP.hostAt(K, t, { x: 290, y: 1790, s: 0.95, look: LOOK, keys: [[c, 'count', { n: 1, at: [700, 700] }], [tArt, 'point', { at: [745, 800] }], [tPe, 'point', { at: [620, 1000] }], [tAss, 'present', { at: [745, 1000], expr: 'happy' }], [tPau, 'thumb', { expr: 'happy' }]] });
    } };
  }

  // ═════ 3 · NR-17 [C2 → C3]: ergonomics; seat needs a backrest and must be reachable ═════
  {
    const c = cuts[1], tNr = W(68), tErg = W(72), tEnc = W(83), tAce = W(88), tFim = W(90);
    cue(tNr, 'pop', -3); cue(tErg, 'ding', -5); cue(tEnc, 'riser', -6); cue(tAce, 'pop', -3); cue(tFim, 'ding', -3);
    SC.nr17 = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [370, 860], rug: [790, 480], pattern: 'zig', wall: '#3fb8c9', lampCol: P.pink });
      CP.sign(K, 370, 860, 560, 640, { t, t0: c + 0.05, kind: 'post', num: '2', title: 'NR-17', titleSize: 84, floorY: 1560, content(K, w, h) {
        const back = Math.min(1, Math.max(0, (t - tEnc) / 0.5));
        PR.chair(K, w / 2 - 20, h / 2 + 70, 1.1, { back });
        if (t > tEnc) { const u = Math.min(1, (t - tEnc) / 0.3); K.save(); K.globalAlpha = u; CP.text(K, 'ENCOSTO', w / 2 - 20, 175, 44, { col: P.red, w: 900 }); K.restore(); }
        if (t > tAce) { PR.legs(K, w - 90, h / 2 + 150, 0.4, 0, t); K.beginPath(); K.setLineDash([14, 12]); K.moveTo(w - 140, h / 2 + 195); K.lineTo(w / 2 + 120, h / 2 + 195); K.lineWidth = 8; K.strokeStyle = P.green; K.stroke(); K.setLineDash([]); }
        if (t > tFim) CP.stampOK(K, w / 2, h - 90, 0.7, t - tFim);
        if (t > tErg && t < tEnc) CP.marks.bulb(K, w - 80, 120, 1, Math.min(1, (t - tErg) / 0.2));
      } });
      CP.hostAt(K, t, { x: 800, y: 1790, s: 0.95, look: LOOK, keys: [[c, 'count', { n: 2, at: [300, 700] }], [tNr, 'point', { at: [370, 820] }], [tErg, 'think', { expr: 'think' }], [tEnc, 'present', { at: [370, 1000], expr: 'happy' }], [tFim, 'thumb', { expr: 'happy' }]] });
    } };
  }

  // ═════ 4 · CADEIRA [C3 → C4]: a chair you are not allowed to use ═════
  {
    const c = cuts[2], tCad = W(97), tImp = W(99), tUt = W(102);
    cue(tCad, 'pop', -3); cue(tImp, 'swoosh', -4); cue(tUt + 0.05, 'impact', -3); kick(tUt + 0.07, 0.7, 0.7);
    SC.cadeira = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [745, 880], rug: [300, 480], pattern: 'dots', wall: '#8a5cf6', lampCol: P.yellow });
      CP.sign(K, 745, 880, 560, 640, { t, t0: c + 0.05, kind: 'board', num: '3', edge: P.blue, title: 'CADEIRA', titleSize: 70, content(K, w, h) {
        PR.chair(K, w / 2, h / 2 + 60, 1.15, { back: 1 });
        if (t > tImp) { const u = Math.min(1, (t - tImp) / 0.3); K.save(); K.globalAlpha = u; for (const k of [-1, 1]) { K.save(); K.translate(w / 2, h / 2 + 20); K.rotate(k * 0.5); K.fillStyle = P.yellow; K.fillRect(-250 * u, -26, 500 * u, 52); K.strokeStyle = P.ink; K.lineWidth = 6; K.strokeRect(-250 * u, -26, 500 * u, 52); K.restore(); } K.restore(); }
      } });
      CP.stampX(K, 745, 920, 1.15, t - tUt - 0.05);
      CP.hostAt(K, t, { x: 290, y: 1790, s: 0.95, look: LOOK, keys: [[c, 'present', { at: [745, 900], expr: 'worried' }], [tImp, 'shrug', { expr: 'angry' }], [tUt + 0.1, 'hips', { expr: 'angry' }]] });
    } };
  }

  // ═════ 5 · SAÚDE [C4 → C5]: long periods on your feet → circulation, muscles, spine ═════
  {
    const c = cuts[3], tLon = W(107), tCir = W(114), tMus = W(116), tCol = W(120);
    cue(tLon, 'tick', -4); cue(tCir, 'pop', -3); cue(tMus, 'pop', -3); cue(tCol, 'pop', -3);
    const MINI = [[200, 440, 'CIRCULAÇÃO', tCir], [540, 410, 'MÚSCULOS', tMus], [880, 440, 'COLUNA', tCol]];
    SC.saude = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [540, 900], rug: [300, 480], pattern: 'plus', wall: '#ff7eb6', lampCol: P.yellow });
      MINI.forEach(([x, y, title, t0], i) => CP.sign(K, x, y, 270, 330, { t, t0: t0 - 0.15, kind: 'hang', num: String(i + 1), title, titleSize: 34, content(K, w, h) {
        if (i === 0) PR.heart(K, w / 2, h / 2 + 30, 0.9, t, true);
        else if (i === 1) { PR.legs(K, w / 2, h / 2 + 90, 0.42, 1, t); }
        else PR.spine(K, w / 2, h / 2 + 30, 0.42, sp(K, t, t0, 2, 0.5), t);
      } }));
      CP.sign(K, 770, 1090, 400, 480, { t, t0: c + 0.05, kind: 'post', floorY: 1600, title: 'LONGOS PERÍODOS', titleSize: 38, content(K, w, h) { PR.clock(K, w / 2, h / 2 + 30, 0.95, t, c + 0.3); } });
      CP.hostAt(K, t, { x: 290, y: 1790, s: 0.95, look: LOOK, keys: [[c, 'point', { at: [770, 1000], expr: 'worried' }], [tCir, 'point', { at: [200, 450] }], [tMus, 'shrug', { expr: 'sad' }], [tCol, 'facepalm', { expr: 'sad' }]] });
    } };
  }

  // ═════ 6 · DANOS MORAIS [C5 → C6] ═════
  {
    const c = cuts[4], tCirc = W(123), tDesc = W(125), tInd = W(133), tDan = W(135), tMor = W(136);
    cue(tCirc, 'pop', -4); cue(tDesc, 'tick', -4); [0, 1, 2].forEach(i => cue(tInd + i * 0.18, 'ding', -5)); cue(tDan, 'thud', -2); kick(tDan + 0.02, 0.8, 0.6);
    SC.danos = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [745, 880], rug: [300, 480], pattern: 'zig', wall: '#2fc46b', lampCol: P.pink });
      CP.sign(K, 745, 880, 560, 640, { t, t0: c + 0.05, kind: 'hang', num: '4', title: 'DANOS MORAIS', titleSize: 54, content(K, w, h) {
        PR.gavel(K, w / 2, h / 2 + 130, 0.85, t, tDan);
        [0, 1, 2].forEach(i => PR.coin(K, 150 + i * 130, 190, 38, t, tInd + i * 0.18));
        if (t > tMor) CP.stampOK(K, w / 2, h - 90, 0.6, t - tMor);
      } });
      CP.hostAt(K, t, { x: 290, y: 1790, s: 0.95, look: LOOK, keys: [[c, 'think', { expr: 'think' }], [tDesc, 'point', { at: [745, 800], expr: 'worried' }], [tInd, 'present', { at: [745, 1000], expr: 'sly' }], [tDan, 'wow']] });
      if (t > tCirc && t < tDesc) CP.marks.q(K, 330, 560, 1, t);
    } };
  }

  // ═════ 7 · FECHO [C6 → C7]: rest is not laziness · health · a right ═════
  {
    const c = cuts[5], tPre = W(140), tSau = W(145), tDir = W(148), tTra = W(150);
    cue(tPre, 'impact', -3); cue(tSau, 'ding', -4); cue(tDir, 'riser', -5); cue(tTra, 'boom', -3); kick(tTra + 0.02, 0.8, 0.6);
    SC.fecho = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [745, 880], rug: [300, 480], pattern: 'dots', wall: '#3a6df0', lampCol: P.yellow });
      const ph = t < tSau - 0.25 ? 0 : t < tDir - 0.25 ? 1 : 2, title = ['PREGUIÇA?', 'SAÚDE', 'DIREITO'][ph];
      CP.sign(K, 745, 880, 560, 640, { t, t0: c + 0.05, kind: 'easel', title, titleSize: 76, content(K, w, h) {
        if (ph === 0) { PR.chair(K, w / 2, h / 2 + 60, 1, { back: 1 }); CP.text(K, 'ZZZ', w - 110, 170, 60, { col: '#9aa0b4' }); CP.stampX(K, w / 2, h / 2 + 30, 1.1, t - tPre - 0.2); }
        else if (ph === 1) { PR.heart(K, w / 2, h / 2 + 30, 1.5, t, false); CP.stampOK(K, w / 2, h - 90, 0.7, t - tSau); }
        else { PR.scales(K, w / 2, h / 2 + 40, 1, t); CP.stampOK(K, w / 2, h - 90, 0.7, t - tDir - 0.2); }
      } });
      CP.confetti(K, 745, 900, t - tTra, { n: 80, seed: 5 });
      CP.hostAt(K, t, { x: 290, y: 1790, s: 0.95, look: LOOK, keys: [[c, 'shrug', { expr: 'sly' }], [tPre, 'cross', { expr: 'angry' }], [tSau, 'present', { at: [745, 1000], expr: 'happy' }], [tDir, 'thumb', { expr: 'happy' }], [tTra, 'wow']] });
    } };
  }

  // ═════ 8 · CTA [C7 → end]: gather proof · legal advice · "can you sit in your company?" ═════
  {
    const c = cuts[6], tRe = W(157), tPro = W(158), tOri = W(161), tAg = W(163), tSen = W(171);
    [0, 1, 2].forEach(i => cue(tPro + 0.1 + i * 0.12, 'pop', -4)); cue(tOri, 'ding', -4); cue(tAg, 'whoosh', -4); cue(tSen, 'pop', -2);
    SC.cta = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [745, 880], rug: [300, 480], pattern: 'plus', wall: '#ff9f5a', lampCol: P.blue });
      const ph = t < tOri - 0.2 ? 0 : t < tAg - 0.1 ? 1 : 2, title = ['PROVAS', 'JURÍDICO', 'PODE SENTAR?'][ph];
      CP.sign(K, 745, 880, 560, 640, { t, t0: c + 0.05, kind: 'post', floorY: 1560, title, titleSize: ph === 2 ? 46 : 70, content(K, w, h) {
        if (ph === 0) PR.folder(K, w / 2, h / 2 + 60, 1.05, t, [tRe, tPro, tPro + 0.25]);
        else if (ph === 1) { PR.scales(K, w / 2, h / 2 + 40, 1, t); CP.stampOK(K, w / 2, h - 80, 0.6, t - tOri - 0.4); }
        else { PR.chair(K, w / 2, h / 2 + 60, 1, { back: 1 }); CP.marks.q(K, w - 80, 250 + Math.sin(t * 4) * 8, 1.2, t); }
      } });
      CP.hostAt(K, t, { x: 290, y: 1790, s: 0.95, look: LOOK, keys: [[c, 'point', { at: [745, 880] }], [tPro, 'present', { at: [745, 1000] }], [tOri, 'think', { expr: 'happy' }], [tAg, 'present', { at: [745, 900], expr: 'happy' }], [tSen, 'point', { at: [745, 900], expr: 'sly' }]] });
      CP.wipe(K, t, c);
      if (t > END - 0.5) CP.confetti(K, 540, 1100, t - (END - 0.5), { n: 40, seed: 9 });
    } };
  }
})();
