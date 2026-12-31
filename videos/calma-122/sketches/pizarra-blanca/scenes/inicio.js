(() => {
  const W = i => wi(i);
  const rows = [[37, '01/01 Sex', 'Feriado', 'x'], [41, '02/01 Sáb', '1º dia útil', 'ok'], [52, '03/01 Dom', 'Domingo', 'x'], [54, '04/01 Seg', '2º', ''], [55, '05/01 Ter', '3º', ''], [56, '06/01 Qua', '4º', ''], [57, '07/01 Qui', '5º dia útil', 'hot']];
  SC.lousa_a = {
    noHeadline: () => true,
    back: (T, K, t) => PB.bg.board(K, t),
    draw(T, K, t) {
      rows.forEach(([wi0, d, lab, k], i) => {
        const y = 640 + i * 112, p = PB.draw(t, W(wi0), 0.5), col = k === 'x' ? PB.pal.red : k === 'ok' ? PB.pal.green : k === 'hot' ? PB.pal.red : PB.pal.black;
        PB.write(K, d, 150, y + 40, 60, { p, col: PB.pal.black, seed: i + 3 });
        PB.write(K, lab, 520, y + 40, 60, { p: PB.draw(t, W(wi0) + 0.15, 0.5), col, seed: i + 30 });
        if (k === 'x') PB.cross(K, 930, y + 10, 0.4, { p });
        if (k === 'ok') PB.check(K, 930, y + 10, 0.4, { p });
        if (k === 'hot') { PB.loop(K, 530, y + 18, 300, 62, { p: PB.draw(t, W(wi0) + 0.3, 0.6), col: PB.pal.red }); PB.icon(K, 'coin', 940, y + 10, 0.5, { p: PB.draw(t, W(wi0) + 0.4, 0.6), fill: PB.pal.yellow }); }
      });
      PB.note(K, 880, 520, { w: 250, h: 150, rot: 5, in: PB.pop(t, W(65)), col: PB.pal.yellow, text: 'R$ 1.743?', size: 54, p: PB.draw(t, W(65), 0.4), magnet: PB.pal.blue });
      PB.guy(K, 190, 1560, 0.75, { t, p: 1, armR: 120, elbowR: 40, armL: 20, mouth: 'grin', hair: 'spiky', shirt: PB.pal.blue, seed: 5 });
    },
    top: (T, K, t) => PB.captions(K, t),
  };
})();
