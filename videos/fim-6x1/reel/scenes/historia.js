// "Fim da 6x1: fique atento!" · 5 scenes on the escritorio-90 kit. Everything is cued on words of the user's own recording
// (build/word_index.txt: 0 "O" … 15 "Primeira:" · 42 "Segunda:" · 65 "Terceira:" · 97 "Guarde" · 123 end).
(() => {
  const END = DUR_END();
  const cuts = [wi(15) - 0.08, wi(42) - 0.08, wi(65) - 0.08, wi(97) - 0.08];
  const W = i => wi(i);
  const C = DK.C;
  // on-screen text banner (the "Texto na tela" of each scene)
  const banner = (K, t, t0, txt, col = C.navy) => {
    const p = DK.pop(t, t0, 2.8, 0.5); if (p <= 0) return;
    K.save(); K.translate(540, 505); K.scale(0.6 + 0.4 * Math.min(1.08, p), 0.6 + 0.4 * Math.min(1.08, p));
    K.fillStyle = '#000'; K.fillRect(-476, -46, 960, 104); K.fillStyle = col; K.fillRect(-480, -50, 960, 100);
    K.strokeStyle = '#fff'; K.lineWidth = 3; K.strokeRect(-470, -40, 940, 80);
    DK.text(K, txt, 0, 12, 44, '#fff', { align: 'center', weight: 800 }); K.restore();
  };
  // week row: cells [{t: label, col, txt}]
  const week = (K, x, y, w, cells, t) => {
    const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'], cw = w / 7;
    cells.forEach((c, i) => {
      const cx = x + i * cw; DK.text(K, days[i], cx + cw / 2, y, 26, '#000', { align: 'center', weight: 700 });
      const sh = c.shake ? Math.sin(t * 60) * c.shake : 0;
      K.fillStyle = '#000'; K.fillRect(cx + 5 + sh, y + 24, cw - 8, 130); K.fillStyle = c.col; K.fillRect(cx + 3 + sh, y + 22, cw - 8, 130);
      DK.text(K, c.txt, cx + cw / 2 + sh, y + 100, c.size || 30, c.ink || '#fff', { align: 'center', weight: 800 });
    });
  };
  const R = '#c01818', G = '#108040', Y = '#e0b000';

  // ═════════════ 1 · GANCHO [0 → C1] ═════════════
  {
    const t6 = W(4), tChe = W(6), tCui = W(8), tFr = W(12);
    cue(0.1, 'pop', -5); cue(t6, 'click', -6); cue(tCui, 'ding', -4); cue(tFr, 'pop', -4);
    const path = [[0, 760, 1400], [t6 - 0.3, 500, 800], [t6, 500, 800, 'click'], [tCui - 0.3, 760, 1380], [tCui + 0.9, 600, 1370]];
    SC.gancho = { noHeadline: () => true, back: (T, K, t) => DK.stage(K, t, Object.assign({ tasks: [{ label: 'Escala.exe', icon: 'chart', active: true }], cursor: DK.mouse(t, path) }, DK.trans(t, cuts, 'dim')), (K, t) => {
      banner(K, t, 0.15, 'Fim da 6x1: fique atento!', C.red || '#a01010');
      DK.win(K, 80, 620, 920, 520, { title: 'Escala.exe - Minha semana', icon: 'chart', open: DK.prog(t, t6 - 0.1, 0.22), from: [500, 800], active: tCui > t, status: 'Escala atual: 6x1' }, (K, x, y, w, h) => {
        const turn = DK.prog(t, tChe, 0.4);
        week(K, x + 25, y + 20, w - 50, [R, R, R, R, R, R, G].map((c, i) => ({ col: i === 5 ? (turn > 0.5 ? Y : R) : c, txt: i === 6 ? 'Folga' : (i === 5 && turn > 0.5 ? '?' : 'Trab'), size: 28 })), t);
        DK.text(K, 'Atualizando escala...', x + 25, y + 235, 32, '#000', { weight: 700 });
        DK.progress(K, x + 25, y + 255, w - 50, DK.prog(t, t6, tCui - t6 + 0.4), { h: 48 });
      });
      DK.dialog(K, 150, 1190, 780, { kind: 'warn', title: 'Atenção', text: '3 frases para ficar atento', buttons: ['OK'], open: DK.prog(t, tCui, 0.2), from: [700, 1250] });
    }) };
  }

  // ═════════════ 2 · PRIMEIRO ALERTA [C1 → C2] ═════════════
  {
    const c = cuts[0], tQ = W(16), tVoc = W(24), tPeca = W(32), tEsc = W(23);
    cue(tQ, 'click', -6); cue(tVoc, 'ding', -5); cue(tPeca, 'click', -6);
    const path = [[c, 540, 1000], [tQ - 0.3, 700, 760], [tQ, 700, 760, 'click'], [tVoc, 540, 1100], [tPeca - 0.3, 560, 1380], [tPeca, 560, 1380, 'click']];
    SC.alerta1 = { noHeadline: () => true, back: (T, K, t) => DK.stage(K, t, Object.assign({ tasks: [{ label: 'Mensagem', icon: 'chat' }, { label: 'Minha escala', icon: 'chart', active: t < tPeca }, { label: 'Pedido.txt', icon: 'text', active: t >= tPeca }].filter((_, i) => t >= [0, tEsc, tPeca][i] - 0.01 || i === 0), cursor: DK.mouse(t, path) }, DK.trans(t, cuts, 'dim')), (K, t) => {
      banner(K, t, c + 0.1, '1. Ninguém explica a nova escala');
      DK.notepad(K, 80, 600, 920, 290, '"Depois a gente vê como fica sua escala."', Math.floor((t - tQ) * 26), t, { title: 'Mensagem do chefe', open: DK.prog(t, tQ - 0.1, 0.2), from: [700, 760], active: t < tVoc, size: 44 });
      DK.win(K, 80, 920, 920, 330, { title: 'Minha escala', icon: 'chart', open: DK.prog(t, tVoc, 0.22), from: [540, 1100], active: t < tPeca, status: 'Dias de folga: ?' }, (K, x, y, w, h) => {
        week(K, x + 25, y + 20, w - 50, Array.from({ length: 7 }, (_, i) => ({ col: '#707070', txt: DK.blink(t + i * 0.13, 1.6) ? '?' : '  ', size: 56 })), t);
      });
      DK.notepad(K, 80, 1275, 920, 195, 'Pedido: horários e dias de folga, por escrito.', Math.floor((t - tPeca - 0.1) * 28), t, { title: 'Pedido.txt', open: DK.prog(t, tPeca - 0.1, 0.2), from: [560, 1380], active: t >= tPeca, size: 30 });
    }) };
  }

  // ═════════════ 3 · SEGUNDO ALERTA [C2 → C3] ═════════════
  {
    const c = cuts[1], tQ = W(43), tMen = W(45), tGan = W(48), tNao = W(57), tSal = W(64);
    cue(tQ, 'click', -6); cue(tMen, 'tick', -5); cue(tGan, 'thud', -5); cue(tNao, 'impact', -4);
    const path = [[c, 540, 1000], [tQ - 0.3, 700, 760], [tQ, 700, 760, 'click'], [tNao - 0.2, 780, 1180], [tNao + 0.5, 780, 1180, 'click']];
    SC.alerta2 = { noHeadline: () => true, back: (T, K, t) => DK.stage(K, t, Object.assign({ tasks: [{ label: 'Mensagem', icon: 'chat' }, { label: 'Contracheque', icon: 'money', active: true }], cursor: DK.mouse(t, path) }, DK.trans(t, cuts, 'dim')), (K, t) => {
      banner(K, t, c + 0.1, '2. Querem reduzir seu salário');
      DK.notepad(K, 80, 600, 920, 235, '"Vai trabalhar menos? Então vai ganhar menos."', Math.floor((t - tQ) * 26), t, { title: 'Mensagem do chefe', open: DK.prog(t, tQ - 0.1, 0.2), from: [700, 760], active: false, size: 34 });
      DK.win(K, 80, 855, 920, 340, { title: 'Contracheque', icon: 'money', open: DK.prog(t, tMen - 0.4, 0.22), from: [540, 1000], active: true, status: t > tNao ? 'Salário mantido' : 'Calculando...' }, (K, x, y, w, h) => {
        const jor = 1 - 0.35 * DK.prog(t, tMen, 0.7);
        const dip = t < tGan ? 0 : t < tNao ? DK.prog(t, tGan, 0.5) * 0.35 : Math.max(0, 0.35 * (1 - DK.pop(t, tNao, 3, 0.4)));
        const sal = 1 - dip;
        const bar = (yy, lab, v, col) => { DK.text(K, lab, x + 25, yy, 32, '#000', { weight: 800 }); K.fillStyle = '#fff'; K.fillRect(x + 25, yy + 12, w - 50, 46); K.strokeStyle = '#000'; K.lineWidth = 3; K.strokeRect(x + 25, yy + 12, w - 50, 46); K.fillStyle = col; K.fillRect(x + 31, yy + 18, (w - 62) * Math.max(0.02, v), 34); };
        bar(y + 24, 'Jornada (horas)', jor, '#1040c0');
        bar(y + 112, 'Salário', sal, dip > 0.01 ? '#c01818' : '#108040');
      });
      DK.dialog(K, 110, 1215, 860, { kind: 'error', title: 'Corte de salário', text: 'A redução da jornada não autoriza cortar o seu salário.', buttons: ['OK'], open: DK.prog(t, tNao, 0.18), from: [780, 1180], press: t > tNao + 0.5 ? 0 : undefined });
    }) };
  }

  // ═════════════ 4 · TERCEIRO ALERTA [C3 → C4] ═════════════
  {
    const c = cuts[2], tQ = W(66), tDois = W(76), tComp = W(83), tDes = W(93), tApag = W(96);
    cue(tQ, 'click', -6); cue(tDois, 'ding', -5); cue(tComp, 'pop', -5); cue(tApag, 'impact', -4);
    const path = [[c, 540, 1000], [tQ - 0.3, 700, 740], [tQ, 700, 740, 'click'], [tDes - 0.3, 560, 1500], [tDes + 0.1, 880, 1090, 'click'], [tApag + 0.3, 880, 1090]];
    SC.alerta3 = { noHeadline: () => true, back: (T, K, t) => DK.stage(K, t, Object.assign({ tasks: [{ label: 'Mensagem', icon: 'chat' }, { label: 'Escala da semana', icon: 'chart', active: true }], cursor: DK.mouse(t, path) }, DK.trans(t, cuts, 'dim')), (K, t) => {
      banner(K, t, c + 0.1, '3. A segunda folga fica na promessa');
      DK.notepad(K, 80, 600, 920, 220, '"Sua segunda folga é quando der."', Math.floor((t - tQ) * 26), t, { title: 'Mensagem do chefe', open: DK.prog(t, tQ - 0.1, 0.2), from: [700, 740], active: false, size: 38 });
      DK.win(K, 80, 840, 920, 360, { title: 'Escala da semana', icon: 'chart', open: DK.prog(t, tQ + 0.6, 0.22), from: [540, 1000], active: true, status: t >= tDois ? 'Descanso remunerado: 2 dias' : 'Folga 2: quando der' }, (K, x, y, w, h) => {
        const cells = [R, R, R, R, R, G, 0].map((col, i) => i < 6 ? { col, txt: i < 5 ? 'Trab' : 'Folga', size: 28 } : t >= tDois ? { col: G, txt: 'Folga', size: 28, shake: t > tDes && t < tApag + 0.4 ? 3 : 0 } : { col: Y, txt: DK.blink(t, 1.8) ? 'quando der' : '...', size: 22, ink: '#000' });
        week(K, x + 25, y + 15, w - 50, cells, t);
      });
      if (t >= tComp && t < tDes - 0.1) DK.dialog(K, 110, 1215, 860, { kind: 'info', title: 'Compensação', text: 'Pode existir, mas precisa seguir as regras aplicáveis.', buttons: ['OK'], open: DK.prog(t, tComp, 0.18), from: [540, 1000] });
      if (t >= tApag) DK.dialog(K, 110, 1215, 860, { kind: 'error', title: 'Excluir folga', text: 'O descanso não pode simplesmente desaparecer.', buttons: ['OK'], open: DK.prog(t, tApag, 0.15), from: [880, 1090] });
    }) };
  }

  // ═════════════ 5 · ORIENTAÇÃO + CTA [C4 → end] ═════════════
  {
    const c = cuts[3], tEs = W(99), tPo = W(101), tMe = W(106), tJur = W(111), tAg = W(114), tSua = W(117);
    cue(tEs, 'pop', -5); cue(tPo, 'pop', -5); cue(tMe, 'pop', -5); cue(tJur, 'ding', -5); cue(tAg, 'ding', -4);
    const path = [[c, 540, 1000], [tEs, 200, 760, 'click'], [tPo, 540, 760, 'click'], [tMe, 840, 760, 'click'], [tJur + 0.2, 560, 1350], [tAg + 0.3, 560, 1350], [tSua + 0.6, 700, 1370]];
    const ITEMS = [['doc', 'Escalas', tEs, 0.2], ['clock', 'Ponto', tPo, 0.5], ['chat', 'Mensagens', tMe, 0.8]];
    SC.final = { noHeadline: () => true, back: (T, K, t) => DK.stage(K, t, Object.assign({ tasks: [{ label: 'Provas', icon: 'folderOpen', active: true }], cursor: DK.mouse(t, path), dim: Math.max(DK.trans(t, cuts, 'dim').dim || 0, DK.prog(t, END - 0.3, 0.3)) }), (K, t) => {
      banner(K, t, c + 0.1, 'Peça por escrito. Guarde os registros.');
      DK.win(K, 80, 620, 920, 420, { title: 'Provas', icon: 'folderOpen', open: DK.prog(t, c + 0.1, 0.22), from: [540, 1000], active: t < tJur, status: 'Guarde tudo' }, (K, x, y, w, h) => {
        ITEMS.forEach(([ic, lab, t0, cx]) => { const p = DK.pop(t, t0 - 0.05, 2.8, 0.45); if (p <= 0.01) return; K.save(); K.translate(x + w * cx, y + 190); K.scale(p, p); DK.icon(K, ic, 0, -140, 4, { label: lab, labelCol: '#000' }); K.restore(); });
      });
      if (t < tAg - 0.05) DK.dialog(K, 110, 1100, 860, { kind: 'info', title: 'Dica', text: 'Na dúvida, procure orientação jurídica.', buttons: ['OK'], open: DK.prog(t, tJur, 0.18), from: [560, 1350] });
      else DK.dialog(K, 110, 1100, 860, { kind: 'question', title: 'E a sua empresa?', text: 'Sua empresa já explicou como vai funcionar?', buttons: ['Sim', 'Ainda não'], focus: 1, open: DK.prog(t, tAg, 0.18), from: [560, 1350] });
    }) };
  }
})();
