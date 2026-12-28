/* Listening and reading rooms. From lesson 5 on, each lesson has one new text to hear and one to read, made only of words already taught.
   Hearing goes from the gist, to every sentence, to the written lines; reading goes from single words, to the text, to the questions.
   Lessons 1 to 4 train the ear and the reading of pinyin. */
const Skill = (() => {
  const PASS = 60, GOOD = 80;
  const ROOM = {
    nghe: { f: 'li', day: 'n', a: 'koala', tint: 'sky', icon: 'sound', name: 'nghe', t: 'Luyện nghe', sub: 'Nghe trước, xem chữ sau. Tai quen rồi thì câu nào cũng bắt được ý.', lead: 'Nghe trước, xem chữ sau: nghe lấy ý, nghe kĩ từng câu, rồi mới mở lời ra xem.', st: ['Nghe lấy ý', 'Nghe kĩ từng câu', 'Xem lời'], rule: `Đoạn nghe chỉ dùng từ bạn đã học tới bài đó. Đúng từ <b>${PASS}%</b> là đạt và được 2 sao, từ <b>${GOOD}%</b> được 3 sao.` },
    doc: { f: 're', day: 'd', a: 'deer', tint: 'lilac', icon: 'book', name: 'đọc', t: 'Luyện đọc', sub: 'Đoạn văn ngắn, toàn từ đã học. Đọc bằng chữ Hán trước, cần mới mở pinyin.', lead: 'Đọc bằng chữ Hán trước, chỗ nào quên thì bấm vào từ để xem nghĩa.', st: ['Nhận mặt chữ', 'Đọc đoạn văn', 'Trả lời'], rule: `Đoạn đọc chỉ dùng từ bạn đã học tới bài đó. Đúng từ <b>${PASS}%</b> là đạt và được 2 sao, từ <b>${GOOD}%</b> được 3 sao.` },
  };
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const vi = (s) => esc(s).replace(/[\u4e00-\u9fff]+/g, m => zh(m));
  const some = (a, n) => { const k = new Set(pick(a.map((_, i) => i), n)); return a.filter((_, i) => k.has(i)); }; // n of them, still in order

  /* the texts come in their own file and join the course: words, sound packs, clips */
  function load(x) {
    const at = C.packs.length; Object.assign(C.lex, x.lex); C.packs.push(...x.packs); for (const [k, c] of Object.entries(x.clips)) C.clips[k] = [c[0] + at, c[1], c[2]];
    C.texts = x.texts; C.extra = {}; for (const [k, T] of Object.entries(x.texts)) T.x.forEach((d, i) => { d.i = 'x' + k + i; C.extra[d.i] = d; });
  }

  /* ---------- questions ---------- */
  const say = (d) => btnSound('line', d.i, 'Nghe câu');
  const full = (d) => `<div class="exl">${say(d)}<div>${lineHTML(d)}<p>${esc(d.v)}</p></div></div>`;
  /* a sentence that cannot be tapped, so it gives nothing away: hole = the word left out, py = with pinyin */
  const flat = (d, py, hole = -1) => `<span class="ln flat" lang="zh-Hans">${d.t.split(' ').map((t, i) => isPun(t) ? `<span class="pun kai">${t}</span>` : `<span class="tok">${py ? `<span class="p">${i === hole ? '&nbsp;' : pyHTML(d.o?.[i] || W(t).p)}</span>` : ''}${i === hole ? '<span class="hole">?</span>' : zh(t)}</span>`).join('')}</span>`;
  const known = (n) => { const w = C.lessons.filter(l => l.words && l.id <= n).flatMap(l => l.words); return w.length >= 10 ? w : C.lessons.slice(4, 7).flatMap(l => l.words); };
  /* wrong answers look like the right one: about as long, never the same sound or meaning */
  const near = (w, pool, k) => { const used = new Set([W(w).p, W(w).v]), o = []; for (const y of shuffle(pool).sort((a, b) => Math.abs(a.length - w.length) - Math.abs(b.length - w.length))) { if (used.has(W(y).p) || used.has(W(y).v)) continue; used.add(W(y).p); used.add(W(y).v); o.push(y); if (o.length === k) break; } return o; };
  const about = (T, q) => ({ ...(q.tf ? { ask: `<span class="q">Theo bài, câu này đúng hay sai?</span>${lineHTML(q.tf)}`, grid: 'tf', options: [{ html: `${Art.icon.check}<span>Đúng</span>`, ok: q.ok }, { html: `${Art.icon.close}<span>Sai</span>`, ok: !q.ok }] }
    : { ask: `<span class="qv">${vi(q.q)}</span>`, grid: 'long', options: shuffle(q.o.map((o, i) => ({ html: `<span>${vi(o)}</span>`, ok: !i }))) }), explain: q.l.map(i => full(T.x[i])).join('') });
  const toks = (d) => d.t.split(' ').filter(t => !isPun(t)), short = (d) => { const k = toks(d).length; return k >= 3 && k <= 7 && d.t.split(' ').filter(t => /[。？！]/.test(t)).length <= 1; };
  /* the word to leave out: one from this lesson if there is one, else any taught word */
  const gap = (d, n) => { const t = d.t.split(' '), c = t.map((w, i) => i).filter(i => W(t[i])?.b), now = c.filter(i => W(t[i]).b === n && W(t[i]).c !== 'Từ ngữ pháp'); return pick(now.length ? now : c, 1)[0]; };
  const hole = (d, n, ear) => { const i = gap(d, n); if (i === undefined) return null; const w = d.t.split(' ')[i]; return { ask: `<span class="q">${ear ? 'Nghe và chọn từ còn thiếu' : 'Chọn chữ còn thiếu'}</span>${flat(d, ear, i)}${ear ? '' : `<span class="ev">${esc(d.v)}</span>`}`, [ear ? 'audio' : 'after']: 't' + d.i, options: shuffle([w, ...near(w, known(n), 3)]).map(y => ({ ok: y === w, html: `${zh(y, 'mid')}${ear ? pyHTML(W(y).p) : ''}` })), explain: `${lineHTML(d)}<p>${esc(d.v)}</p>` }; };
  const byEar = (d) => ({ kind: 'order', ask: '<span class="q">Nghe rồi xếp lại câu</span>', audio: 't' + d.i, toks: toks(d), d, explain: `${lineHTML(d)}<p>${esc(d.v)}</p>` });
  const means = (d, all, ear) => { const o = [d]; for (const x of shuffle(all)) { if (o.every(y => Exam.alike(x.v, y.v) <= .5)) o.push(x); if (o.length === 3) break; } return { ask: ear ? '<span class="q">Câu này nghĩa là gì?</span>' : `<span class="q">Câu này nghĩa là gì?</span>${flat(d)}`, [ear ? 'audio' : 'after']: 't' + d.i, grid: 'long', options: shuffle(o).map(x => ({ html: `<span>${esc(x.v)}</span>`, ok: x === d })), explain: `${lineHTML(d)}<p>${esc(d.v)}</p>` }; };
  const exp = (w) => `${zh(w)} ${pyHTML(W(w).p)}: ${esc(W(w).v)}`;
  const wordQ = {
    hear: (w, p) => ({ ask: 'Nghe và chọn từ đúng', audio: 'w' + w, w, options: shuffle([w, ...near(w, p, 3)]).map(y => ({ ok: y === w, html: `${zh(y, 'mid')}<small>${esc(W(y).v)}</small>` })), explain: exp(w) }),
    hearMean: (w, p) => ({ ask: 'Từ bạn vừa nghe nghĩa là gì?', audio: 'w' + w, w, options: shuffle([w, ...near(w, p, 3)]).map(y => ({ ok: y === w, html: `<span>${esc(W(y).v)}</span>` })), explain: exp(w) }),
    seeMean: (w, p) => ({ ask: `${zh(w, 'huge')}<span class="q">nghĩa là gì?</span>`, after: 'w' + w, w, options: shuffle([w, ...near(w, p, 3)]).map(y => ({ ok: y === w, html: `<span>${esc(W(y).v)}</span>` })), explain: exp(w) }),
    seeSound: (w, p) => ({ ask: `${zh(w, 'huge')}<span class="q">đọc là gì?</span>`, after: 'w' + w, w, options: shuffle([w, ...near(w, p, 3)]).map(y => ({ ok: y === w, html: `<span class="bigpy">${pyHTML(W(y).p)}</span>` })), explain: exp(w) }),
    seeWord: (w, p) => ({ ask: `<span class="q">Chữ nào nghĩa là</span><span class="bigvi">${esc(W(w).v)}</span>`, after: 'w' + w, w, options: shuffle([w, ...near(w, p, 3)]).map(y => ({ ok: y === w, html: zh(y, 'mid') })), explain: exp(w) }),
  };
  const wordRound = (ws, n, kinds) => ws.map((w, i) => wordQ[kinds[i % kinds.length]](w, known(n)));
  /* pinyin on the page, four sounds to choose from */
  const pyQ = (n) => {
    if (n < 4) { const q = [0, Pin.toneQ, Pin.iniQ, Pin.finQ][n](), r = q.options.find(o => o.ok); return { kind: 'ear', key: r.say, ask: `<span class="q">Âm nào đọc đúng pinyin này?</span><span class="bigpy lone">${pyHTML(r.say.slice(1))}</span>`, options: shuffle(q.options).map(o => ({ ok: o.ok, say: o.say })), explain: `Đáp án: ${pyHTML(r.say.slice(1))}` }; }
    const l = C.lessons.slice(4, 8).flatMap(x => x.words).filter(w => W(w).p.split(' ').filter(Boolean).length === 2), w = pick(l, 1)[0]; return { kind: 'ear', key: w, ask: `<span class="q">Từ nào đọc đúng pinyin này?</span><span class="bigpy lone">${pyHTML(W(w).p)}</span>`, options: shuffle([w, ...near(w, l, 3)]).map(y => ({ ok: y === w, say: 'w' + y })), explain: exp(w) };
  };
  const EARS = [0, 'thanh', 'dau', 'van'], PAIRS = ['你好', '谢谢', '老师', '再见', '中国', '北京', '朋友', '高兴', '学生', '名字', '越南', '医生', '先生', '同学'];
  const distinct = (f, n) => { const o = [], seen = new Set(); for (let g = 0; g < 200 && o.length < n; g++) { const q = f(), k = q.key || q.audio; if (!seen.has(k)) { seen.add(k); o.push(q); } } return o; };
  const lessonLines = (n) => C.sent.filter(s => s.b === n && /[。？！]/.test(s.t));
  const DRILL = {
    nghe: (n, s) => n < 4 ? Pin.many(Pin.EAR[EARS[n]][1], 10) : n === 4 ? distinct(() => Pin.wordPyQ(PAIRS), 10) : s === 'b' ? wordRound(pick(C.lessons[n - 1].words, 10), n, ['hear', 'hearMean'])
      : pick(lessonLines(n), 8).map((d, i) => i % 2 && short(d) ? byEar(d) : means(d, C.sent.filter(x => x.b <= n && x !== d && /[。？！]/.test(x.t)), true)),
    doc: (n, s) => n < 5 ? distinct(() => pyQ(n), 8) : s === 'b' ? wordRound(pick(C.lessons[n - 1].words, 10), n, ['seeMean', 'seeSound', 'seeWord'])
      : pick(lessonLines(n), 8).map((d, i) => (i % 2 && toks(d).length > 2 && hole(d, n)) || means(d, C.sent.filter(x => x.b <= n && x !== d && /[。？！]/.test(x.t)))),
  };
  const sets = (r, n) => {
    if (n < 5) return [r === 'nghe' ? [n + 'a', n < 4 ? Pin.EAR[EARS[n]][0] : 'Hai tiếng đi liền', n < 4 ? '10 câu, nghe rồi chọn' : 'Nghe một từ, chọn pinyin đúng'] : [n + 'a', 'Đọc pinyin', 'Nhìn pinyin, chọn âm đọc đúng']];
    const T = C.texts[n + r[0]]; return r === 'nghe' ? [[n + 'a', T.t, `Đoạn nghe mới, ${T.x.length} câu`], [n + 'b', 'Nghe từ của bài', '10 từ, nghe là hiểu'], [n + 'c', 'Nghe câu của bài', 'Chọn nghĩa, xếp lại câu']]
      : [[n + 'a', T.t, `Đoạn đọc mới, ${T.x.length} câu`], [n + 'b', 'Nhận mặt chữ', 'Nhìn chữ là biết âm và nghĩa'], [n + 'c', 'Đọc câu của bài', 'Không có pinyin']];
  };

  /* ---------- a round ---------- */
  let R = null; // { r: room, k: set, n: lesson, T: text, at: stage, ok, total, seen: words tapped for help }
  const box = () => $('#skbox'), body = () => $('#skbody');
  const frame = (at) => { R.at = at; const st = R.T ? ROOM[R.r].st : [sets(R.r, R.n).find(s => s[0] === R.k)[1]]; box().innerHTML = `<div class="sktop"><button class="snd" data-act="skquit" aria-label="Thoát lượt luyện">${Art.icon.close}</button><ol>${st.map((t, i) => `<li ${i === at ? 'aria-current="step"' : ''} class="${i < at ? 'was' : ''}"><i>${i < at ? Art.icon.check : i + 1}</i><span>${t}</span></li>`).join('')}</ol></div><div id="skbody"></div>`; $('#noi-dung').classList.add('inrun'); };
  const top = () => box()?.scrollIntoView({ block: 'start' });
  const count = (ok, n) => { R.ok += ok; R.total += n; };
  /* plays the text line by line and lights up the line, or only the person speaking */
  let playing = false;
  async function play(slow) {
    if (playing) { Sound.stop(); return; } const T = R.T, r = R; playing = true; label();
    for (const d of T.x) { const on = $$(`[data-line="${d.i}"],.hp[data-who="${d.s}"]`); on.forEach(e => e.classList.add('on')); const go = await sayLine(d, slow); on.forEach(e => e.classList.remove('on')); if (!go || R !== r) break; const tk = Sound.token; await wait(slow ? 520 : 340); if (Sound.token !== tk || R !== r) break; }
    playing = false; label();
  }
  const label = () => $$('[data-act=skplay]').forEach(b => { b.classList.toggle('going', playing); const t = $('span', b); if (t) t.textContent = playing ? 'Dừng' : b.dataset.slow ? 'Nghe chậm' : b.dataset.t; });
  const player = (t) => `<button class="btn soft" data-act="skplay" data-t="${t}">${Art.icon.sound} <span>${t}</span></button><button class="btn soft" data-act="skplay" data-slow="1">${Art.icon.slow} <span>Nghe chậm</span></button>`;
  const toggles = () => `<button class="chip" data-act="skhide" data-arg="nopy" aria-pressed="${!R.nopy}">Hiện pinyin</button><button class="chip" data-act="skhide" data-arg="novi" aria-pressed="${!R.novi}">Hiện nghĩa</button>`;
  const cls = () => `${R.nopy ? 'nopy' : ''} ${R.novi ? 'novi' : ''}`;
  const tip = (what, t) => `<aside class="sktip"><b>${what}</b> ${vi(t)}</aside>`;

  const HEAR = [
    () => {
      frame(0); const T = R.T, who = Object.entries(T.who);
      body().innerHTML = `<section class="card center skhear"><p class="q">Hai người đang nói chuyện</p><h2>${T.t}</h2><div class="hps">${who.map(([s, w]) => `<figure class="hp" data-who="${s}">${Art.face(Lesson.who[w])}<figcaption>${Lesson.nameVi(w)}</figcaption></figure>`).join('')}</div>
        <div class="row center">${player('Nghe cả đoạn')}</div><p>Nghe một hoặc hai lần. Chưa cần hiểu từng chữ, chỉ cần biết họ nói chuyện gì.</p>${tip('Mẹo nghe:', T.tip)}<button class="btn big" data-act="sknext">Trả lời câu hỏi</button></section>`;
    },
    () => { frame(0); const T = R.T; Quiz.run(body(), T.q.map(q => ({ ...about(T, q), above: `<div class="row center above">${player('Nghe lại cả đoạn')}</div>` })), (ok, n) => { count(ok, n); HEAR[2](); }, 'Nghe lấy ý'); top(); },
    () => {
      frame(1); const T = R.T, l = some(T.x.filter(d => toks(d).length > 1), 4), n = R.n;
      Quiz.run(body(), l.map((d, i) => (i % 2 && short(d) ? byEar(d) : hole(d, n, true) || byEar(d))), (ok, k) => { count(ok, k); save(); HEAR[3](); }, 'Nghe kĩ từng câu'); top();
    },
    () => { frame(2); const T = R.T; R.nopy = R.novi = false; body().innerHTML = `<section class="card skscript"><h2>${T.t}</h2><p class="lead">Nghe lại và nhìn theo lời. Câu nào chưa kịp nghe thì bấm nghe riêng câu đó, rồi đọc to theo.</p><div class="toggles">${player('Nghe cả đoạn')}${toggles()}</div><div class="skbub ${cls()}" id="sktext">${T.x.map(d => Lesson.bubble(d, T.who)).join('')}</div><div class="row center"><button class="btn big" data-act="sknext">Xem kết quả</button></div></section>`; top(); },
    () => finish(),
  ];
  const passage = () => { const T = R.T; return `<section class="card sktextcard"><header><h2>${T.t}</h2><div class="toggles">${toggles()}</div></header><div class="skpar ${cls()}" id="sktext">${T.x.map(d => `<div class="pl" data-line="${d.i}">${d.s ? `<b class="pw">${Lesson.nameVi(T.who[d.s])}</b>` : ''}<div>${lineHTML(d)}<p class="vi">${esc(d.v)}</p></div>${say(d)}</div>`).join('')}</div><div class="row">${player('Nghe đọc mẫu')}</div></section>`; };
  const READ = [
    /* first the words of the text that this lesson teaches, on their own */
    () => { frame(0); const all = [...new Set(R.T.x.flatMap(toks))].filter(w => W(w).b), now = all.filter(w => W(w).b === R.n), ws = [...shuffle(now), ...shuffle(all.filter(w => !now.includes(w)))].slice(0, 4); Quiz.run(body(), wordRound(ws, R.n, ['seeMean', 'seeSound']), (ok, n) => { count(ok, n); READ[1](); }, 'Nhận mặt chữ'); top(); },
    () => { frame(1); R.nopy = R.novi = true; body().innerHTML = `<p class="lead">Đọc hết một lượt bằng chữ Hán, đoán thử ý chính. Quên từ nào thì bấm vào từ đó. Đọc xong mới mở nghĩa ra so.</p>${passage()}${tip('Mẹo đọc:', R.T.tip)}<div class="row center"><button class="btn big" data-act="sknext">Trả lời câu hỏi</button></div>`; top(); },
    () => { frame(2); body().innerHTML = `${passage()}<div id="skq" class="skq"></div>`; Quiz.run($('#skq'), R.T.q.map(q => about(R.T, q)), (ok, n) => { count(ok, n); save(); finish(); }, 'Đọc hiểu'); },
  ];
  const STEP = { nghe: HEAR, doc: READ };
  function save() {
    const f = ROOM[R.r].f, old = S[f]?.[R.k]; R.pct = Fx.pct(R.ok, R.total); S[f] = { ...S[f], [R.k]: { m: Math.max(R.pct, old?.m || 0), k: (old?.k || 0) + 1, t: Date.now() } }; mark(ROOM[R.r].day);
  }
  function finish() {
    const r = R, o = ROOM[r.r], el = box(); Sound.stop(); R = null; if (!el) return; $('#noi-dung').classList.remove('inrun');
    const p = r.pct, again = `<button class="btn soft" data-act="skgo" data-arg="${r.r}:${r.k}">Luyện lượt nữa</button>`, more = `<button class="btn" data-act="skback">${$('.stepper') ? `Xong phần ${o.name}` : 'Chọn phần khác'}</button>`, help = [...r.seen], add = help.filter(w => W(w).b && !S.w[w]);
    el.innerHTML = `<section class="card center fin">${Art.buddy(o.a, '', p >= PASS ? 'joy' : '')}<h2>${o.name === 'nghe' ? 'Nghe' : 'Đọc'} đúng ${p}%</h2><p>Đúng ${r.ok}/${r.total} câu ngay lần đầu.${p < PASS ? ` Chưa tới mốc ${PASS}%, bạn làm lại một lượt nữa sẽ quen hơn.` : ''}</p>${Quiz.starRow(Fx.stars(p, 100))}
      ${help.length ? `<h3>Những từ bạn đã bấm xem</h3><div class="row center">${help.map(w => `<button class="chip" data-act="detail" data-arg="${esc(w)}">${zh(w)} ${esc(W(w).v)}</button>`).join('')}</div>${add.length ? `<button class="btn soft" data-act="skcards" data-arg="${esc(add.join(' '))}">Cho ${add.length} từ vào thẻ ôn</button>` : ''}` : ''}<div class="row center">${again}${more}</div></section>`; el.scrollIntoView({ block: 'nearest' });
    Fx.win({ ok: p, total: 100, unit: 'điểm', animal: o.a, text: `Đúng ${r.ok}/${r.total} câu ngay lần đầu`, chips: newcomers(r.met), buttons: `${again}<button class="btn" data-act="winclose">Xem chi tiết</button>` });
  }
  const act = {
    skgo: (a) => { const [r, k] = a.split(':'), n = parseInt(k); Fx.close(); Quiz.stop(); Sound.stop(); playing = false; if (!box()) return; R = { r, k, n, T: n > 4 && k.endsWith('a') ? C.texts[n + r[0]] : null, ok: 0, total: 0, seen: new Set(), met: guests().length }; if (R.T) { Sound.pack('doan-' + String(n).padStart(2, '0')).catch(() => { }); STEP[r][0](); top(); return; } frame(0); Quiz.run(body(), DRILL[r](n, k.slice(-1)), (ok, m) => { count(ok, m); save(); finish(); }, sets(r, n).find(s => s[0] === k)[1]); top(); },
    skplay: (_, b) => R && play(!!b.dataset.slow),
    sknext: () => { if (!R) return; Sound.stop(); R.r === 'doc' ? READ[2]() : R.at === 0 ? HEAR[1]() : HEAR[4](); },
    skhide: (k, b) => { if (!R) return; R[k] = !R[k]; $('#sktext').classList.toggle(k, R[k]); b.setAttribute('aria-pressed', !R[k]); },
    skquit: () => { stop(); Quiz.stop(); Sound.stop(); Main.draw(); }, skback: () => Main.draw(),
    skcards: (ws, b) => { addCards(ws.split(' ')); Store.save(); b.disabled = true; b.textContent = 'Đã cho vào thẻ ôn'; },
    sklesson: (a) => { const [r, n] = a.split(':'); stop(); Quiz.stop(); Sound.stop(); UI.set('sk' + r, +n); Main.draw(); },
  };
  /* a word tapped inside the text to read is one the reader did not know */
  document.addEventListener('click', e => { const t = R?.r === 'doc' && e.target.closest?.('#sktext .tok'); if (t) R.seen.add(t.dataset.arg); });

  /* ---------- pages ---------- */
  const star = (r, k) => { const x = S[ROOM[r].f]?.[k]; return x ? `<span class="spbest">${Quiz.starRow(Fx.stars(x.m, 100))}<small>Cao nhất ${x.m}%</small></span>` : '<small>Chưa luyện</small>'; };
  const cards = (r, n) => `<div class="spsets">${sets(r, n).map((s, i) => `<button class="spset p${i}" data-act="skgo" data-arg="${r}:${s[0]}">${Art.icon[ROOM[r].icon]}<span><b>${s[1]}</b><small>${s[2]}</small></span>${star(r, s[0])}</button>`).join('')}</div>`;
  const rule = (r, n) => `<p class="note sprule">${n < 5 ? `Bốn bài đầu chỉ tập âm. Đoạn văn để ${ROOM[r].name} hiểu có từ bài 5. ` : ''}${n < 5 ? ROOM[r].rule.replace(/^[^.]+\. /, '') : ROOM[r].rule}</p>${n < 5 ? '' : mayNote(r === 'nghe' ? 'Đoạn nghe' : 'Đoạn đọc mẫu')}`;
  const page = (r) => { const o = ROOM[r], nx = nextLesson(), n = UI.get('sk' + r, nx ? Math.max(1, nx.id - 1) : 20); return hero(o.tint, o.a, o.t, o.sub) + `<div class="wrap">${lessonChips('sklesson', n, undefined, r + ':')}<div id="skbox"><h2>Bài ${n}: ${C.lessons[n - 1].t}</h2>${cards(r, n)}${rule(r, n)}</div></div>`; };
  const panel = (r) => (l) => `<div id="skbox"><p class="lead">${l.id < 5 ? (r === 'nghe' ? 'Nghe kĩ rồi chọn. Âm nào hay nhầm thì nghe chậm lại.' : 'Nhìn pinyin mà đọc được là bạn tự tra được mọi từ.') : ROOM[r].lead}</p>${cards(r, l.id)}${rule(r, l.id)}</div>`;
  /* lessons practised in a skill, for the page that shows all four */
  const lessons = (o) => new Set(Object.keys(o || {}).map(k => parseInt(k))).size;
  const ALL = [
    { id: 'luyen-nghe', a: 'koala', c: 'sky', t: 'Nghe', d: 'Đoạn hội thoại mới cho từng bài, nghe hiểu rồi mới xem lời', n: () => [lessons(S.li), 20, 'bài'] },
    { id: 'luyen-noi', a: 'duck', c: 'butter', t: 'Nói', d: 'Đọc theo mẫu, máy chấm đúng bao nhiêu phần trăm', n: () => [lessons(S.sp), 20, 'bài'] },
    { id: 'luyen-doc', a: 'deer', c: 'lilac', t: 'Đọc', d: 'Đoạn văn ngắn toàn từ đã học, bấm vào từ là hiện nghĩa', n: () => [lessons(S.re), 20, 'bài'] },
    { id: 'luyen-viet', a: 'squirrel', c: 'mint', t: 'Viết', d: 'Tập viết chữ Hán bằng bút hoặc ngón tay, có chấm điểm', n: () => [Object.keys(S.wr || {}).length, 0, 'chữ'] },
  ];
  const hub = () => hero('sky', 'panda', 'Bốn kĩ năng', 'Nghe, nói, đọc, viết: mỗi ngày một ít, đều cả bốn.') + `<div class="wrap"><div class="hubs">${ALL.map(x => { const [k, m, u] = x.n(); return `<a class="hubc ${x.c}" href="#${x.id}">${Art.face(x.a)}<span><b>${x.t}</b><small>${x.d}</small><em>${k ? `Đã luyện ${k}${m ? '/' + m : ''} ${u}` : 'Chưa luyện lần nào'}</em></span>${Art.icon.next}</a>`; }).join('')}</div></div>`;
  const stop = () => { R = null; playing = false; $('#noi-dung').classList.remove('inrun'); };
  const mount = () => { if (!box()) { R = null; return; } };
  const starsAll = () => ['li', 're'].flatMap(f => Object.values(S[f] || {})).reduce((a, x) => a + Fx.stars(x.m, 100), 0);
  return { load, page, panel, hub, mount, stop, act, starsAll, sets, DRILL, ALL, active: () => !!R, run: () => R };
})();
