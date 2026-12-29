/* Quiz engine: choice questions, sentence building, matching pairs. */
const Quiz = (() => {
  let cur = null;
  const opt = (w, ok, mode) => { const x = W(w); return { ok, say: 'w' + w, html: mode === 'mean' ? `<span>${esc(x.v)}</span>` : mode === 'zh' ? `${zh(w, 'mid')}` : `${zh(w, 'mid')}<small>${esc(x.v)}</small>` }; };
  /* words too close in meaning to be wrong answers for each other: listed here, or one inside the other (雨, 下雨) */
  const NEAR = [['没事', '没关系'], ['能', '可以'], ['很', '非常', '真', '太'], ['有点儿', '一点儿', '一些'], ['休息', '睡', '睡觉'], ['中文', '汉语'], ['上学', '上课', '读书', '学', '学习'], ['小学', '学校'], ['中学', '学校'], ['大学', '学校']];
  const close = (a, b) => a.includes(b) || b.includes(a) || NEAR.some(g => g.includes(a) && g.includes(b));
  const others = (w, pool, n) => { const bad = new Set([W(w).v, W(w).p]); const o = []; for (const y of shuffle(pool)) { if (close(y, w) || bad.has(W(y).v) || bad.has(W(y).p)) continue; bad.add(W(y).v); bad.add(W(y).p); o.push(y); if (o.length === n) break; } return o; };
  const exp = (w) => `${zh(w)} ${pyHTML(W(w).p)}: ${esc(W(w).v)}`;
  const listen = (w, pool) => ({ ask: 'Nghe và chọn từ đúng', audio: 'w' + w, options: shuffle([w, ...others(w, pool, 3)]).map(y => opt(y, y === w, 'both')), explain: exp(w), w });
  const toVi = (w, pool) => ({ ask: `${zh(w, 'huge')}${pyHTML(W(w).p)}<span class="q">nghĩa là gì?</span>`, options: shuffle([w, ...others(w, pool, 3)]).map(y => ({ ...opt(y, y === w, 'mean'), say: '' })), after: 'w' + w, explain: exp(w), w });
  const toZh = (w, pool) => ({ ask: `<span class="q">Chữ nào nghĩa là</span><span class="bigvi">${esc(W(w).v)}</span>`, options: shuffle([w, ...others(w, pool, 3)]).map(y => opt(y, y === w, 'zh')), explain: exp(w), w });
  const order = (d) => ({ kind: 'order', ask: `<span class="q">Xếp thành câu</span><span class="bigvi">${esc(d.v)}</span>`, toks: d.t.split(' ').filter(t => !isPun(t)), d, explain: `${lineHTML(d)}` });
  const words = (ws, pool, n) => { const f = [listen, toVi, toZh, (w) => /[1-4]/.test(W(w).p) ? Pin.wordPyQ([w]) : listen(w, pool)]; /* a word with only neutral tones has no other spelling to offer */
    return pick(ws, n).map((w, i) => f[i % 4](w, pool)); };
  const lines = (ds, n) => pick(ds.filter(d => { const k = d.t.split(' ').filter(t => !isPun(t)).length, stops = d.t.split(' ').filter(t => /[。？！]/.test(t)).length; return k >= 3 && k <= 7 && stops <= 1; }), n).map(order);
  function run(el, qs, done, title = '') {
    cur = { el, qs: [...qs], total: qs.length, i: 0, ok: 0, done, title, redo: new Set(), combo: 0, was: 0, pal: Deco.some()[0] }; show(); el.scrollIntoView({ block: 'start' });
  }
  const sound = (q, slow) => Sound.play(q.audio, slow, '', q.audio[0] === 't' ? .92 : 1);
  function show() {
    const { el, qs, i, title, was, combo } = cur, q = qs[i], to = i / qs.length * 100; cur.lock = false; cur.built = [];
    el.innerHTML = `<section class="quiz card"><div class="qtop"><span>${title || 'Luyện tập'}</span>${Fx.trail(cur.pal, was, to)}<b class="combo" ${combo > 1 ? '' : 'hidden'}>x${combo}</b><span>${i + 1}/${qs.length}</span>${Fx.btn()}</div>
      <div class="ask">${q.above || ''}${q.audio ? `<button class="play" data-act="qplay" aria-label="Nghe lại">${Art.icon.sound}</button><button class="play sm" data-act="qplay" data-slow="1" aria-label="Nghe chậm">${Art.icon.slow}</button>` : ''}<div class="asktext">${q.ask}</div></div>
      ${q.kind === 'order' ? `<div class="built" aria-label="Câu của bạn"></div><div class="bank">${(q.mix ||= shuffle(q.toks.map((t, k) => [t, k]))).map(([t, k]) => `<button class="chip kai" data-act="qtok" data-arg="${k}">${esc(t)}</button>`).join('')}</div><button class="btn" data-act="qcheck" disabled>Kiểm tra</button>`
        : q.kind === 'ear' ? `<div class="opts">${q.options.map((o, k) => `<button class="opt ear" data-act="qear" data-arg="${k}" aria-pressed="false">${Art.icon.sound}<span>Âm ${k + 1}</span></button>`).join('')}</div><div class="row center"><button class="btn" data-act="qcheck" disabled>Chọn âm này</button></div>`
        : `<div class="opts ${q.grid || ''}">${q.options.map((o, k) => `<button class="opt" data-act="qopt" data-arg="${k}">${o.html}</button>`).join('')}</div>`}
      <div class="fb" role="status" hidden></div></section>`;
    cur.was = to; if (q.audio) sound(q);
  }
  /* the word is read a moment after the chime */
  const hear = (f) => { const c = cur, i = cur.i; setTimeout(() => { if (cur === c && c.i === i) f(); }, 380); };
  function verdict(ok) {
    const { el, qs, i } = cur, q = qs[i]; cur.lock = true; const again = cur.redo.has(q);
    if (ok && !again) cur.ok++;
    if (!ok && !again) { cur.redo.add(q); if (q.mix) q.mix = null; qs.push(q); }
    if (q.w && S.w[q.w] && !again) { if (!ok) { grade(q.w, false); Store.save(); } }
    cur.combo = ok ? cur.combo + 1 : 0; const cb = $('.combo', el); cb.hidden = cur.combo < 2; cb.textContent = 'x' + cur.combo; cb.classList.add('up');
    if (ok) { Fx.snd.right(cur.combo); Fx.burstAt($('.opt.right', el) || $('.built', el), 16); if ([3, 5, 8, 12].includes(cur.combo)) Fx.cheer(Deco.some()[0], `${cur.combo} câu liền!`); } else Fx.snd.wrong();
    const fb = $('.fb', el); fb.hidden = false; fb.className = 'fb ' + (ok ? 'good' : 'bad');
    const say = ok ? pick(['Đúng rồi!', 'Giỏi quá!', 'Chuẩn luôn!'], 1)[0] : 'Chưa đúng, câu này sẽ quay lại ở cuối.';
    fb.innerHTML = `${Art.face(Deco.some()[0], '', ok ? 'joy' : '')}<div><b>${say}</b><p>${q.explain}</p></div><button class="btn" data-act="qnext">${i + 1 < qs.length ? 'Câu tiếp' : 'Xem kết quả'}</button>`;
    $('[data-act=qnext]', fb).focus({ preventScroll: true }); fb.scrollIntoView({ block: 'nearest' });
  }
  const act = {
    qplay: (_, b) => cur && sound(cur.qs[cur.i], !!b.dataset.slow),
    /* the choices are sounds: tapping plays one, the button below decides */
    qear: (k, b) => { if (!cur) return; Sound.play(cur.qs[cur.i].options[+k].say); if (cur.lock) return; cur.built = [+k]; $$('.opt', cur.el).forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); }); $('[data-act=qcheck]', cur.el).disabled = false; },
    qopt: (k, b) => {
      if (!cur || cur.lock) return; const q = cur.qs[cur.i], o = q.options[+k];
      $$('.opt', cur.el).forEach((x, j) => { if (q.options[j].ok) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); x.setAttribute('aria-disabled', 'true'); });
      hear(() => { if (q.after) sound({ audio: q.after }); else if (o.say) Sound.play(q.options.find(x => x.ok).say || o.say); });
      verdict(o.ok);
    },
    qtok: (k, b) => {
      if (!cur || cur.lock) return; const at = cur.built.indexOf(k), q = cur.qs[cur.i];
      if (at >= 0) cur.built.splice(at, 1); else cur.built.push(k);
      const bt = $('.built', cur.el); bt.innerHTML = cur.built.map(x => `<button class="chip kai" data-act="qtok" data-arg="${x}">${esc(q.toks[x])}</button>`).join('');
      $$('.bank .chip', cur.el).forEach(x => { const used = cur.built.includes(x.dataset.arg); x.classList.toggle('used', used); x.disabled = used; });
      $('[data-act=qcheck]', cur.el).disabled = cur.built.length !== q.toks.length;
    },
    qcheck: (_, b) => { if (!cur || cur.lock) return; const q = cur.qs[cur.i]; b.hidden = true;
      if (q.kind === 'ear') { const k = cur.built[0]; $$('.opt', cur.el).forEach((x, j) => { x.classList.remove('sel'); if (q.options[j].ok) x.classList.add('right'); else if (j === k) x.classList.add('wrong'); }); hear(() => Sound.play(q.options.find(o => o.ok).say)); verdict(q.options[k].ok); return; }
      hear(() => sayLine(q.d)); const said = cur.built.map(k => q.toks[k]).join(''); /* 我明天去 is as good as 明天我去, unless the sentence was heard */ verdict(q.audio ? said === q.toks.join('') : Exam.orders(q.d).includes(said)); },
    qnext: () => { if (!cur) return; cur.i++; if (cur.i < cur.qs.length) { show(); return; } Sound.stop(); const c = cur; cur = null; c.done(c.ok, c.total, c.el); },
  };
  const starRow = (n) => `<span class="stars" role="img" aria-label="${n} trên 3 sao">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${Art.icon.star}</i>`).join('')}</span>`;
  /* matching pairs */
  let M = null;
  function match(el, ws) {
    const six = []; for (const w of shuffle(ws)) { if (six.length < 6 && six.every(x => W(x).v !== W(w).v && !close(x, w))) six.push(w); } /* 这儿 and 这里 mean the same, so only one of them plays */
    const a = shuffle(six), b = shuffle(six); M = { el, left: six.length, sel: null, miss: 0, t: Date.now() };
    el.innerHTML = `<section class="quiz card"><div class="qtop"><span>Ghép chữ với nghĩa</span></div><div class="match">${a.map((w, i) => `<button class="opt" data-act="mt" data-arg="z:${esc(w)}">${zh(w, 'mid')}</button><button class="opt" data-act="mt" data-arg="v:${esc(b[i])}"><span>${esc(W(b[i]).v)}</span></button>`).join('')}</div><div class="fb" role="status" hidden></div></section>`;
    el.scrollIntoView({ block: 'start' });
  }
  act.mt = (arg, b) => {
    if (!M || b.classList.contains('gone')) return; const w = arg.slice(2); if (arg[0] === 'z') sayWord(w);
    if (!M.sel || M.sel.dataset.arg[0] === arg[0]) { M.sel?.classList.remove('sel'); M.sel = b; b.classList.add('sel'); return; }
    const a = M.sel; M.sel = null; a.classList.remove('sel');
    if (a.dataset.arg.slice(2) === w) { [a, b].forEach(x => { x.classList.add('gone', 'right'); x.setAttribute('aria-disabled', 'true'); Fx.burstAt(x, 9, 70); }); Fx.snd.right(7 - M.left); if (!--M.left) { const s = Math.round((Date.now() - M.t) / 1000), fb = $('.fb', M.el); mark('r'); Fx.snd.win(3); Fx.rain(30); fb.hidden = false; fb.className = 'fb good'; fb.innerHTML = `${Art.face(Deco.some()[0], '', 'joy')}<div><b>Ghép xong!</b><p>${s} giây, nhầm ${M.miss} lần.</p></div><button class="btn" data-act="game" data-arg="ghep">Chơi lại</button>`; fb.scrollIntoView({ block: 'nearest' }); M = null; } }
    else { M.miss++; Fx.snd.wrong();[a, b].forEach(x => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong'), 450); }); }
  };
  return { run, words, lines, act, starRow, match, active: () => !!cur, key: () => cur?.qs[cur.i].options?.findIndex(o => o.ok), stop() { cur = null; M = null; } };
})();
