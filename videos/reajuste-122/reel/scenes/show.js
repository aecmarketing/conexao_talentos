// Novelinha "Já gastou o aumento de R$ 122?" · Beto (esquerda) e Carla (direita) · 7 scenes, every beat cued on a word of the dialogue.
(() => {
  const P = CP.pal, END = DUR_END(), W = i => wi(i);
  const cuts = [W(42) - 0.1, W(115) - 0.1, W(161) - 0.1, W(167) - 0.1, W(221) - 0.1, W(239) - 0.1];
  const cap = (T, K, t) => CP.captions(K, t);
  cuts.forEach(c => cue(c - 0.05, 'whoosh', -5));
  const LINES = [[0, 26, 'B'], [27, 41, 'C'], [42, 61, 'B'], [62, 114, 'C'], [115, 122, 'B'], [123, 160, 'C'], [161, 166, 'B'], [167, 220, 'C'], [221, 238, 'B'], [239, 282, 'C']];
  const spk = t => { let w = 'B'; for (const [i0, , who] of LINES) if (W(i0) - 0.05 <= t) w = who; return w; };
  const BETO = { skin: 'c', hair: 'tuft', hairCol: '#2a1a14', top: 'tee', topCol: '#ffd23f', pants: '#2c3e78', shoes: '#ffffff', sole: '#ff4b3e', glasses: false };
  const CARLA = { skin: 'b', hair: 'pony', hairCol: '#2a1a14', top: 'tee', topCol: '#ff7eb6', pants: '#3a3550', shoes: '#ffd23f', sole: '#221a33', glasses: false };
  const BX = 105, CX = 975;
  // draws both characters; the speaker is drawn last so the caption bubble points at them
  const duo = (K, t, o) => {
    const drawB = () => CP.hostAt(K, t, { x: o.bx === undefined ? BX : o.bx, y: 1790, s: 0.72, look: BETO, talk: o.bTalk || false, keys: o.bk || [] });
    const drawC = () => CP.hostAt(K, t, { x: o.cx === undefined ? CX : o.cx, y: 1790, s: 0.72, look: CARLA, flip: true, talk: o.cTalk || false, keys: o.ck || [] });
    if (spk(t) === 'B') { drawC(); drawB(); } else { drawB(); drawC(); }
  };
  const walkB = (t0 = 0) => [t0, 'wave', { x: BX }], walkC = (t0 = 0) => [t0, 'idle', { x: CX }];
  const SIGN = [540, 800];
  const txt = (K, s, x, y, size, col = P.ink) => CP.text(K, s, x, y, size, { col, w: 900 });

  // ═════ 1 · GANCHO [0 → C1] ═════
  {
    const t13 = W(13), t19 = W(19), tC = W(27), tChe = W(36), tNot = W(38);
    cue(t13, 'ding', -4); cue(t19, 'pop', -3); [0, 1, 2].forEach(i => cue(t19 + 0.1 + i * 0.12, 'pop', -6)); cue(tC, 'impact', -3); kick(tC + 0.02, 0.7, 0.7);
    SC.gancho = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [540, 880], rug: [BX, 400], pattern: 'dots' });
      const ph = t < tC ? 0 : 1;
      CP.sign(K, SIGN[0], SIGN[1], 560, 720, { t, t0: 0.5, kind: 'hang', title: ph ? '' : 'SALÁRIO NOVO', titleSize: 50, content(K, w, h) {
        if (!ph) {
          PR.phone(K, w / 2, h / 2 + 40, 1.05, t > t13 ? 'R$ 1.743' : '', t, { rot: Math.sin(t * 2) * 2 });
          if (t > t19) PR.tag(K, w / 2, 110, 340, 100, 'AUMENTO', '+ R$ 122', P.yellow, { size: 52, s: Math.min(1.1, CP.spr(t - t19, 2.6, 0.45)) });
          [0, 1, 2].forEach(i => PR.coin(K, 90 + i * 150, h - 70, 34, t, t19 + 0.1 + i * 0.12));
        } else {
          const u = Math.min(1.1, CP.spr(t - tC, 2.4, 0.5));
          K.save(); K.translate(w / 2, h / 2); K.scale(u, u);
          txt(K, 'NOVO SALÁRIO', 0, -150, 50); txt(K, 'MÍNIMO:', 0, -90, 50); txt(K, 'JÁ CAI EM', 0, 20, 62, P.red); txt(K, 'JANEIRO?', 0, 100, 74, P.red);
          K.restore(); CP.marks.q(K, w - 70, 120, 1.3, t);
        }
      } });
      duo(K, t, { bx: -250, cx: 1330, bTalk: [0, 26], cTalk: [27, 41],
        bk: [[0, 'wave', { x: BX }], [t13 - 0.1, 'present', { at: SIGN, expr: 'happy' }], [t19, 'wow'], [tC, 'idle', { expr: 'worried' }]],
        ck: [[0, 'idle', { x: CX }], [tC - 0.2, 'wow', { expr: 'wow' }], [tChe, 'present', { at: SIGN, expr: 'worried' }]] });
    } };
  }

  // ═════ 2 · CALENDÁRIO [C1 → C2] ═════
  {
    const tVoc = W(62), tData = W(65), tValor = W(68), tConta = W(72);
    const ROWS = [[W(73), '01/01', 'Sex', 'Feriado', 'x'], [W(80), '02/01', 'Sáb', '1º dia útil', 'ok'], [W(91), '03/01', 'Dom', 'Domingo', 'x'], [W(94), '04/01', 'Seg', '2º dia', ''], [W(98), '05/01', 'Ter', '3º dia', ''], [W(101), '06/01', 'Qua', '4º dia', ''], [W(106), '07/01', 'Qui', '5º dia útil', 'gold']];
    cue(tData, 'ding', -4); cue(tValor, 'thud', -4); ROWS.forEach(r => cue(r[0], r[4] === 'x' ? 'thud' : r[4] === 'gold' ? 'ding' : 'pop', -4)); kick(ROWS[6][0] + 0.02, 0.6, 0.5);
    SC.calendario = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [540, 880], rug: [BX, 400], pattern: 'plus', wall: '#ff9f5a', lampCol: P.blue });
      const ph = t < tVoc ? 0 : t < tConta ? 1 : 2;
      CP.sign(K, SIGN[0], 800, 540, 820, { t, t0: cuts[0] + 0.05, kind: 'post', floorY: 1700, title: ph === 2 ? 'JANEIRO' : 'DIA 7?', titleSize: 58, content(K, w, h) {
        if (ph === 0) { txt(K, 'DIA 7 =', w / 2, 220, 70); txt(K, '5º DIA ÚTIL?', w / 2, 320, 62, P.red); CP.marks.q(K, w / 2, 520, 2, t); }
        else if (ph === 1) { PR.tag(K, w / 2, 230, 380, 120, 'A DATA', 'CERTA', '#c8f3d6', { size: 54, s: Math.min(1.1, CP.spr(t - tData, 2.6, 0.45)) }); PR.check(K, w / 2 + 150, 215, 1.1 * Math.min(1, (t - tData) * 4)); if (t > tValor) { PR.tag(K, w / 2, 420, 380, 120, 'O VALOR', 'ERRADO', '#ffd6d0', { size: 54, s: Math.min(1.1, CP.spr(t - tValor, 2.6, 0.45)) }); PR.cross(K, w / 2 + 150, 405, 1.1 * Math.min(1, (t - tValor) * 4)); } }
        else ROWS.forEach(([t0, d, wd, lab, kind], i) => PR.row(K, 30, 110 + i * 94, w - 60, 82, d, wd, lab, kind, Math.min(1, (t - t0) / 0.4), t));
      } });
      duo(K, t, { bTalk: [42, 61], cTalk: [62, 114],
        bk: [[cuts[0], 'think', { expr: 'think' }], [tVoc, 'cross', { expr: 'worried' }], [ROWS[6][0] + 0.3, 'wow', { expr: 'wow' }]],
        ck: [[cuts[0], 'hips', { expr: 'sly' }], [tVoc, 'present', { at: SIGN, expr: 'happy' }], [ROWS[0][0], 'point', { at: [540, 760] }], [ROWS[6][0], 'thumb', { expr: 'happy' }]] });
    } };
  }

  // ═════ 3 · REVIRAVOLTA [C2 → C3] ═════
  {
    const tP = W(117), tNao = W(123), tDez = W(138), tAnt = W(147), tJan = W(158);
    cue(tP, 'pop', -4); cue(tNao, 'impact', -2); kick(tNao + 0.02, 0.8, 0.7); cue(tDez, 'ding', -5); cue(tAnt, 'pop', -3); cue(tJan, 'riser', -5);
    SC.reviravolta = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [540, 880], rug: [BX, 400], pattern: 'zig', wall: '#8a5cf6', lampCol: P.yellow });
      CP.sign(K, SIGN[0], SIGN[1], 560, 800, { t, t0: cuts[1] + 0.05, kind: 'board', edge: P.blue, title: 'PAGO ATÉ 07/01', titleSize: 46, content(K, w, h) {
        const s1 = Math.min(1.1, CP.spr(t - tP, 2.6, 0.45));
        if (t > tP) { PR.tag(K, w / 2, 200, 400, 120, 'SALÁRIO NOVO?', 'R$ 1.743', '#fff0c8', { size: 56, s: s1 }); if (t > tNao) CP.stampX(K, w / 2, 200, 0.45, t - tNao); }
        if (t > tDez) PR.tag(K, w / 2, 360, 400, 100, 'REFERENTE A', 'DEZEMBRO/2026', '#e9f1ff', { size: 40, s: Math.min(1.1, CP.spr(t - tDez, 2.6, 0.45)) });
        if (t > tAnt) PR.tag(K, w / 2, 520, 400, 120, 'VALOR ANTIGO', 'R$ 1.621', '#c8f3d6', { size: 56, s: Math.min(1.1, CP.spr(t - tAnt, 2.6, 0.45)) });
        if (t > tJan) PR.tag(K, w / 2, 670, 420, 90, 'AUMENTO SÓ', 'DE JANEIRO EM DIANTE', '#ffe27a', { size: 30, s: Math.min(1.1, CP.spr(t - tJan, 2.6, 0.45)) });
      } });
      duo(K, t, { bTalk: [115, 122], cTalk: [123, 160],
        bk: [[cuts[1], 'wow', { expr: 'wow' }], [tNao + 0.4, 'shrug', { expr: 'sad' }], [tAnt, 'facepalm', { expr: 'sad' }]],
        ck: [[cuts[1], 'hips', { expr: 'worried' }], [tNao, 'cross', { expr: 'angry' }], [tDez, 'point', { at: SIGN }], [tJan, 'present', { at: SIGN, expr: 'happy' }]] });
    } };
  }

  // ═════ 4 · CADÊ OS R$ 122? [C3 → C4] ═════
  {
    const t122 = W(165);
    cue(cuts[2] + 0.2, 'pop', -4); cue(t122, 'boom', -4);
    SC.cade = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [540, 880], rug: [BX, 400], pattern: 'dots', wall: '#2fc46b', lampCol: P.pink });
      CP.sign(K, SIGN[0], SIGN[1], 560, 660, { t, t0: cuts[2] + 0.05, kind: 'hang', title: 'CADÊ?', titleSize: 80, content(K, w, h) {
        const f = Math.sin(t * 5) * 8; PR.coin(K, w / 2, h / 2 + 60 + f, 120, t, cuts[2] + 0.2); CP.text(K, '122', w / 2, h / 2 + 62 + f, 70, { col: P.ink, w: 900 });
        CP.marks.q(K, 90, 170, 1.2, t); CP.marks.q(K, w - 90, 190, 1.2, t + 1);
      } });
      duo(K, t, { bTalk: [161, 166], cTalk: false, bk: [[cuts[2], 'wow', { expr: 'wow' }], [t122, 'facepalm', { expr: 'sad' }]], ck: [[cuts[2], 'idle', { expr: 'sly' }]] });
    } };
  }

  // ═════ 5 · QUANDO CAI DE VERDADE [C4 → C5] ═════
  {
    const tClt = W(169), tVal = W(179), tFev = W(185), tInss = W(196), tDat = W(213);
    cue(tClt, 'pop', -4); cue(tFev, 'ding', -4); cue(tInss, 'pop', -4); cue(tDat, 'ding', -4);
    SC.quando = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [540, 880], rug: [BX, 400], pattern: 'plus', wall: '#3fb8c9', lampCol: P.pink });
      const pp = t0 => Math.min(1.1, CP.spr(t - t0, 2.6, 0.45));
      CP.sign(K, SIGN[0], 800, 540, 820, { t, t0: cuts[3] + 0.05, kind: 'easel', title: 'QUANDO CAI?', titleSize: 52, content(K, w, h) {
        if (t > tClt) PR.tag(K, w / 2, 190, 420, 130, 'CLT · SALÁRIO DE JANEIRO', t > tVal ? 'R$ 1.743' : '...', '#fff0c8', { size: 56, s: pp(tClt) });
        if (t > tFev) PR.tag(K, w / 2, 350, 420, 120, 'CAI ATÉ O 5º DIA ÚTIL', 'SEX 05/02', '#c8f3d6', { size: 56, s: pp(tFev) });
        if (t > tInss) PR.tag(K, w / 2, 540, 420, 130, 'INSS · ATÉ 1 MÍNIMO', 'AINDA EM JANEIRO', '#e9f1ff', { size: 34, s: pp(tInss) });
        if (t > tDat) PR.tag(K, w / 2, 690, 420, 110, 'ENTRE', '25/01 e 05/02', '#ffe27a', { size: 46, s: pp(tDat) });
      } });
      duo(K, t, { bTalk: false, cTalk: [167, 220], bk: [[cuts[3], 'idle', { expr: 'sad' }], [tInss, 'think', { expr: 'think' }]],
        ck: [[cuts[3], 'present', { at: SIGN, expr: 'happy' }], [tFev, 'point', { at: [540, 760] }], [tInss, 'present', { at: SIGN }], [tDat, 'count', { n: 2, at: [540, 800] }]] });
    } };
  }

  // ═════ 6 · PIZZA [C5 → C6] ═════
  {
    const tPiz = W(224), tSex = W(226), tCar = W(236);
    cue(tPiz, 'pop', -4); cue(tSex, 'impact', -3); kick(tSex + 0.05, 0.6, 0.6); cue(tCar, 'ding', -4);
    SC.pizza = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [540, 880], rug: [BX, 400], pattern: 'zig', wall: '#ff7eb6', lampCol: P.yellow });
      CP.sign(K, SIGN[0], SIGN[1], 560, 700, { t, t0: cuts[4] + 0.05, kind: 'post', floorY: 1700, title: 'PIZZA DE SEXTA', titleSize: 44, content(K, w, h) {
        PR.pizza(K, w / 2, 260, 1.2 * Math.min(1.05, CP.spr(t - tPiz, 2.4, 0.5)), t);
        if (t > tSex) CP.stampX(K, w / 2, 280, 0.7, t - tSex);
        if (t > tCar) { K.save(); K.translate(w / 2, 520); K.scale(Math.min(1.1, CP.spr(t - tCar, 2.6, 0.45)), Math.min(1.1, CP.spr(t - tCar, 2.6, 0.45))); CP.rr(K, -130, -70, 260, 140, 18); CP.ink(K, P.blue, 7); K.fillStyle = P.ink; K.fillRect(-124, -34, 248, 34); CP.text(K, 'CARTÃO', 0, 40, 40, { col: '#fff', w: 900 }); K.restore(); }
      } });
      duo(K, t, { bTalk: [221, 238], cTalk: false, bk: [[cuts[4], 'shrug', { expr: 'sad' }], [tSex, 'facepalm', { expr: 'sad' }], [tCar, 'thumb', { expr: 'happy' }]], ck: [[cuts[4], 'idle', { expr: 'happy' }], [tCar, 'thumb', { expr: 'happy' }]] });
      CP.wipe(K, t, cuts[5]);
    } };
  }

  // ═════ 7 · FECHO [C6 → end] ═════
  {
    const tFer = W(248), tCid = W(246), tPul = W(263), tMan = W(268);
    cue(tFer, 'pop', -4); cue(tPul, 'ding', -4); cue(tMan, 'whoosh', -3); cue(tMan + 0.35, 'boom', -4);
    SC.fecho = { noHeadline: () => true, top: cap, back(T, K, t) {
      CP.set(K, t, { spot: [540, 800], rug: [BX, 400], pattern: 'dots', wall: '#ff9f5a', lampCol: P.blue });
      CP.sign(K, SIGN[0], 640, 560, 580, { t, t0: cuts[5] + 0.05, kind: 'hang', title: 'FIQUE DE OLHO', titleSize: 46, content(K, w, h) {
        if (t > tCid) PR.tag(K, w / 2, 190, 440, 130, 'FERIADO NA SUA CIDADE', 'ENTRE 4 E 7/01?', '#ffd6d0', { size: 46, s: Math.min(1.1, CP.spr(t - tCid, 2.6, 0.45)) });
        if (t > tPul) PR.tag(K, w / 2, 370, 440, 130, '5º DIA ÚTIL PULA PRA', 'SEXTA, 08/01', '#ffe27a', { size: 52, s: Math.min(1.1, CP.spr(t - tPul, 2.6, 0.45)) });
      } });
      CP.sign(K, SIGN[0], 1230, 560, 300, { t, t0: tMan - 0.1, kind: 'hang', fill: '#fff6e6', content(K, w, h) { txt(K, 'MANDA PRO COLEGA', w / 2, 100, 44, P.red); txt(K, 'QUE JÁ GASTOU', w / 2, 170, 44); txt(K, 'O AUMENTO', w / 2, 230, 54); } });
      CP.confetti(K, 540, 1000, t - (tMan + 0.35), { n: 80, seed: 7 });
      duo(K, t, { bTalk: false, cTalk: [239, 282], bk: [[cuts[5], 'idle', { expr: 'happy' }], [tMan, 'wow', { expr: 'happy' }]], ck: [[cuts[5], 'point', { at: SIGN, expr: 'sly' }], [tPul, 'present', { at: SIGN }], [tMan, 'thumb', { expr: 'happy' }]] });
      CP.wipe(K, t, cuts[5]);
    } };
  }
})();
