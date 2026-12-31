(() => {
  const P = CP.pal, W = i => wi(i);
  const ROWS = [[37, '01/01', 'Sex', 'Feriado', 'x'], [41, '02/01', 'Sáb', '1º dia útil', 'ok'], [52, '03/01', 'Dom', 'Domingo', 'x'], [54, '04/01', 'Seg', '2º dia', ''], [55, '05/01', 'Ter', '3º dia', ''], [56, '06/01', 'Qua', '4º dia', ''], [57, '07/01', 'Qui', '5º dia útil', 'gold']];
  SC.calendario = { noHeadline: () => true, top: (T, K, t) => CP.captions(K, t), back(T, K, t) {
    CP.set(K, t, { spot: [540, 880], rug: [300, 400], pattern: 'plus', wall: '#ff9f5a', lampCol: P.blue });
    CP.sign(K, 640, 820, 640, 820, { t, t0: 0.1, kind: 'post', floorY: 1700, title: 'JANEIRO', titleSize: 58, content(K, w, h) {
      ROWS.forEach(([i0, d, wd, lab, kind], i) => PR.row(K, 30, 110 + i * 94, w - 60, 82, d, wd, lab, kind, Math.min(1, (t - W(i0)) / 0.4), t));
    } });
    CP.hostAt(K, t, { x: 190, y: 1790, s: 0.8, look: { skin: 'b', hair: 'swept', hairCol: '#2a1a14', top: 'tee', topCol: '#ff7eb6', pants: '#3a3550', shoes: '#ffd23f', sole: '#221a33', glasses: false }, talk: [0, 224], keys: [[0, 'idle', { x: 190 }], [W(41), 'count', { n: 2, at: [640, 800] }], [W(57), 'present', { at: [640, 800], expr: 'happy' }]] });
  } };
})();
