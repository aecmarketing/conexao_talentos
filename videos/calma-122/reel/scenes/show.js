(() => {
  const P = CP.pal, W = i => wi(i), END = DUR_END();
  const cuts = [W(29) - 0.1, W(79) - 0.1, W(119) - 0.1, W(182) - 0.1];
  cuts.forEach(c => cue(c - 0.05, 'whoosh', -5));
  const LOOK = { skin: 'b', hair: 'tuft', hairCol: '#2a1a14', top: 'tee', topCol: '#2fc4b8', pants: '#3a3550', shoes: '#ffd23f', sole: '#221a33', glasses: false };
  const HX = 170, SX = 660;
  const host = (K, t, keys) => CP.hostAt(K, t, { x: HX, y: 1790, s: 0.8, look: LOOK, keys });
  const pp = (t, t0) => Math.min(1.1, CP.spr(t - t0, 2.6, 0.45));
  const txt = (K, s, x, y, size, col = P.ink) => CP.text(K, s, x, y, size, { col, w: 900 });
  const octagon = (K, x, y, r, s) => { K.save(); K.translate(x, y); K.scale(s, s); K.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; K.lineTo(Math.cos(a) * r, Math.sin(a) * r); } K.closePath(); CP.ink(K, P.red, 9); CP.text(K, 'PARE', 0, 14, r * 0.5, { col: '#fff', w: 900 }); K.restore(); };

  // ═════ 1 · GANCHO ═════
  {
    const tApp = W(2), tPara = W(0), t122 = W(13), tCalma = W(21), tSalv = W(25);
    cue(0.2, 'impact', -3); kick(0.22, 0.7, 0.7); cue(t122, 'pop', -4); cue(tCalma, 'ding', -4); cue(tSalv, 'pop', -4);
    SC.gancho = { noHeadline: () => true, top: (T, K, t) => CP.captions(K, t), back(T, K, t) {
      CP.set(K, t, { spot: [540, 880], rug: [HX, 400], pattern: 'dots', wall: '#ff6b6b', lampCol: P.yellow });
      CP.sign(K, SX, 760, 560, 780, { t, t0: 0.1, kind: 'hang', title: 'PARA TUDO!', titleSize: 64, content(K, w, h) {
        octagon(K, w / 2, 235, 95, pp(t, 0.3)); txt(K, 'NÃO GASTA OS', w / 2, 400, 52); 
        K.save(); K.translate(w / 2, 520); K.scale(pp(t, t122), pp(t, t122)); txt(K, 'R$ 122', 0, 0, 110, P.red); K.restore();
        txt(K, 'AINDA!', w / 2, 650, 80, P.red);
      } });
      host(K, t, [[0, 'wow', { expr: 'wow' }], [tApp, 'point', { at: [SX, 760], expr: 'worried' }], [tCalma, 'present', { at: [SX, 760], expr: 'happy' }], [tSalv, 'thumb', { expr: 'happy' }]]);
    } };
  }

  // ═════ 2 · CALENDÁRIO ═════
  {
    const ROWS = [[37, '01/01', 'Sex', 'Feriado', 'x'], [41, '02/01', 'Sáb', '1º dia útil', 'ok'], [52, '03/01', 'Dom', 'Domingo', 'x'], [54, '04/01', 'Seg', '2º dia', ''], [55, '05/01', 'Ter', '3º dia', ''], [56, '06/01', 'Qua', '4º dia', ''], [57, '07/01', 'Qui', '5º dia útil', 'gold']];
    const tVal = W(67), tPiz = W(71), tDet = W(77);
    ROWS.forEach(r => cue(W(r[0]), r[4] === 'x' ? 'thud' : r[4] === 'gold' ? 'ding' : 'pop', -4)); cue(tVal, 'ding', -4); cue(tPiz, 'pop', -4); cue(tDet, 'riser', -5); kick(W(57) + 0.02, 0.6, 0.5);
    SC.calendario = { noHeadline: () => true, top: (T, K, t) => CP.captions(K, t), back(T, K, t) {
      CP.set(K, t, { spot: [540, 880], rug: [HX, 400], pattern: 'plus', wall: '#ff9f5a', lampCol: P.blue });
      CP.sign(K, SX, 820, 560, 820, { t, t0: cuts[0] + 0.05, kind: 'post', floorY: 1700, title: 'JANEIRO', titleSize: 58, content(K, w, h) {
        ROWS.forEach(([i0, d, wd, lab, kind], i) => PR.row(K, 30, 110 + i * 94, w - 60, 82, d, wd, lab, kind, Math.min(1, (t - W(i0)) / 0.4), t));
      } });
      if (t > tVal) PR.tag(K, 975, 1000, 180, 100, 'CAI', 'R$ 1.743', '#fff0c8', { size: 32, rot: 8, s: pp(t, tVal) });
      if (t > tPiz) PR.pizza(K, 900, 1560, 0.8 * pp(t, tPiz), t);
      if (t > tDet) CP.marks.q(K, 960, 400, 1.4, t);
      host(K, t, [[cuts[0], 'think', { expr: 'sly' }], [W(41), 'count', { n: 2, at: [SX, 800] }], [W(54), 'count', { n: 4, at: [SX, 800] }], [W(57), 'wow', { expr: 'wow' }], [tPiz, 'hips', { expr: 'happy' }], [tDet, 'hips', { expr: 'sly' }]]);
    } };
  }

  // ═════ 3 · BALDE DE ÁGUA FRIA ═════
  {
    const tDez = W(86), tAnt = W(96), tAum = W(104), tPiz = W(116);
    cue(cuts[1] + 0.05, 'impact', -3); kick(cuts[1] + 0.07, 0.8, 0.7); cue(tDez, 'ding', -5); cue(tAnt, 'boom', -3); kick(tAnt + 0.02, 0.8, 0.7); cue(tAum, 'pop', -4); cue(tPiz, 'thud', -3);
    SC.balde = { noHeadline: () => true, top: (T, K, t) => CP.captions(K, t), back(T, K, t) {
      CP.set(K, t, { spot: [540, 880], rug: [HX, 400], pattern: 'zig', wall: '#8a5cf6', lampCol: P.yellow });
      CP.sign(K, SX, 800, 560, 800, { t, t0: cuts[1] + 0.05, kind: 'board', edge: P.blue, title: '07/01 = DEZEMBRO', titleSize: 46, content(K, w, h) {
        PR.tag(K, w / 2, 190, 420, 130, 'SALÁRIO DE', 'DEZEMBRO/2026', '#e9f1ff', { size: 46, s: pp(t, tDez) });
        if (t > tAnt) PR.tag(K, w / 2, 380, 420, 130, 'PISO ANTIGO', 'R$ 1.621 🥲'.replace(' 🥲', ''), '#c8f3d6', { size: 62, s: pp(t, tAnt) });
        if (t > tAum) PR.tag(K, w / 2, 590, 440, 120, 'AUMENTO SÓ A PARTIR DE', '1º DE JANEIRO', '#ffe27a', { size: 40, s: pp(t, tAum) });
      } });
      if (t > tPiz) { PR.pizza(K, 900, 1560, 0.8 * pp(t, tPiz), t); CP.stampX(K, 900, 1560, 0.6, t - tPiz); }
      host(K, t, [[cuts[1], 'present', { at: [SX, 800], expr: 'worried' }], [tAnt, 'facepalm', { expr: 'sad' }], [tAum, 'present', { at: [SX, 800], expr: 'worried' }], [W(112), 'shrug', { expr: 'sly' }], [tPiz, 'shrug', { expr: 'happy' }]]);
    } };
  }

  // ═════ 4 · QUANDO CAI DE VERDADE ═════
  {
    const tClt = W(127), tVal = W(130), tFev = W(147), tIns = W(158), tDat = W(170);
    cue(tClt, 'pop', -4); cue(tFev, 'ding', -4); cue(tIns, 'pop', -4); cue(tDat, 'ding', -4);
    SC.quando = { noHeadline: () => true, top: (T, K, t) => CP.captions(K, t), back(T, K, t) {
      CP.set(K, t, { spot: [540, 880], rug: [HX, 400], pattern: 'plus', wall: '#3fb8c9', lampCol: P.pink });
      CP.sign(K, SX, 820, 560, 820, { t, t0: cuts[2] + 0.05, kind: 'easel', title: 'QUANDO CAI?', titleSize: 54, content(K, w, h) {
        if (t > tClt) PR.tag(K, w / 2, 190, 440, 130, 'CLT · SALÁRIO DE JANEIRO', t > tVal ? 'R$ 1.743' : '...', '#fff0c8', { size: 58, s: pp(t, tClt) });
        if (t > tFev) PR.tag(K, w / 2, 360, 440, 120, 'ATÉ O 5º DIA ÚTIL', 'SEX 05/02', '#c8f3d6', { size: 58, s: pp(t, tFev) });
        if (t > tIns) PR.tag(K, w / 2, 550, 440, 130, 'INSS · ATÉ 1 MÍNIMO', 'AINDA EM JANEIRO', '#e9f1ff', { size: 34, s: pp(t, tIns) });
        if (t > tDat) PR.tag(K, w / 2, 710, 440, 110, 'ENTRE', '25/01 e 05/02', '#ffe27a', { size: 48, s: pp(t, tDat) });
      } });
      host(K, t, [[cuts[2], 'present', { at: [SX, 800], expr: 'happy' }], [tFev, 'point', { at: [SX, 760] }], [tIns, 'present', { at: [SX, 800], expr: 'happy' }], [tDat, 'thumb', { expr: 'happy' }]]);
    } };
  }

  // ═════ 5 · FECHO ═════
  {
    const tFer = W(186), tPul = W(205), tMan = W(208);
    cue(tFer, 'pop', -4); cue(tPul, 'ding', -4); cue(tMan, 'whoosh', -3); cue(tMan + 0.35, 'boom', -4);
    SC.fecho = { noHeadline: () => true, top: (T, K, t) => CP.captions(K, t), back(T, K, t) {
      CP.set(K, t, { spot: [540, 800], rug: [HX, 400], pattern: 'dots', wall: '#ff9f5a', lampCol: P.blue });
      CP.sign(K, SX, 640, 560, 580, { t, t0: cuts[3] + 0.05, kind: 'hang', title: 'FIQUE DE OLHO', titleSize: 46, content(K, w, h) {
        if (t > tFer) PR.tag(K, w / 2, 190, 440, 130, 'FERIADO NA SUA CIDADE', 'ENTRE 4 E 7/01?', '#ffd6d0', { size: 46, s: pp(t, tFer) });
        if (t > tPul) PR.tag(K, w / 2, 370, 440, 130, '5º DIA ÚTIL PULA PRA', 'SEXTA, 08/01', '#ffe27a', { size: 52, s: pp(t, tPul) });
      } });
      CP.sign(K, 760, 1330, 520, 300, { t, t0: tMan - 0.1, kind: 'post', floorY: 1700, fill: '#fff6e6', content(K, w, h) { txt(K, 'MANDA PRO AMIGO', w / 2, 100, 46, P.red); txt(K, 'QUE JÁ GASTOU', w / 2, 170, 46); txt(K, 'O AUMENTO 😂'.replace(' 😂', ''), w / 2, 235, 56); } });
      CP.confetti(K, 540, 1000, t - (tMan + 0.35), { n: 80, seed: 7 });
      host(K, t, [[cuts[3], 'present', { at: [SX, 640], expr: 'sly' }], [tPul, 'point', { at: [SX, 640] }], [tMan, 'thumb', { expr: 'happy' }]]);
    } };
  }
})();
