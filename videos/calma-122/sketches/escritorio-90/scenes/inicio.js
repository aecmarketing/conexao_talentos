(() => {
  const W = i => wi(i), C = DK.C, R = '#c01818', G = '#108040', Y = '#e0b000';
  const rows = [[37, '01/01 Sex', 'Feriado', R], [41, '02/01 Sáb', '1º dia útil', G], [52, '03/01 Dom', 'Domingo', R], [54, '04/01 Seg', '2º dia', '#000'], [55, '05/01 Ter', '3º dia', '#000'], [56, '06/01 Qua', '4º dia', '#000'], [57, '07/01 Qui', '5º dia útil', Y]];
  SC.janelas = { noHeadline: () => true, back: (T, K, t) => DK.stage(K, t, { tasks: [{ label: 'Calendario.exe', icon: 'chart', active: true }], cursor: DK.mouse(t, [[0, 700, 1400], [W(40), 700, 900]]) }, (K, t) => {
    DK.win(K, 80, 560, 920, 900, { title: 'Calendario.exe - Janeiro 2027', icon: 'chart', open: 1, active: true, status: 'Contando dias úteis...' }, (K, x, y, w, h) => {
      rows.forEach(([wi0, d, lab, col], i) => {
        if (t < W(wi0)) return; const yy = y + 20 + i * 108;
        K.fillStyle = '#000'; K.fillRect(x + 22, yy + 4, w - 40, 88); K.fillStyle = col === '#000' ? '#fff' : '#e8e8e8'; K.fillRect(x + 20, yy, w - 40, 88);
        DK.text(K, d, x + 40, yy + 58, 38, '#000', { weight: 800 }); DK.text(K, lab, x + w - 60, yy + 58, 38, col, { align: 'right', weight: 800 });
      });
    });
  }) };
})();
