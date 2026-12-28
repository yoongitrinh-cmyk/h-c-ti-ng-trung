/* A lesson: steps across the top, one panel at a time, then the reward. */
const Lesson = (() => {
  const SKILLS = [['Luyện nghe', Skill.panel('nghe')], ['Luyện nói', Speak.panel], ['Luyện đọc', Skill.panel('doc')]];
  const SOUND = {
    1: [['Thanh điệu', (l) => Pin.tones() + Pages.sayslips(l)], ['Bốn câu đầu tiên', () => `<p class="lead">Chưa cần hiểu từng chữ. Nghe rồi nói theo, bạn đã chào được người Trung Quốc rồi đó!</p><div class="wgrid">${['你好', '谢谢', '再见', '加油'].map(wordCard).join('')}</div>`], ...SKILLS, ['Luyện tập', 'quiz', () => Pin.many(Pin.toneQ, 10)]],
    2: [['21 thanh mẫu', () => Pin.initials()], ['Bật hơi', (l) => Pin.pairs() + Pages.sayslips(l)], ...SKILLS, ['Luyện tập', 'quiz', () => Pin.many(Pin.iniQ, 10)]],
    3: [['36 vần', (l) => Pin.finals() + Pages.sayslips(l)], ...SKILLS, ['Luyện tập', 'quiz', () => Pin.many(Pin.finQ, 10)]],
    4: [['Quy tắc', (l) => Pin.rules() + Pages.sayslips(l)], ...SKILLS, ['Luyện tập', 'quiz', () => [...Pin.many(Pin.toneQ, 3), ...Pin.many(Pin.iniQ, 3), ...Pin.many(Pin.finQ, 2), ...['你好', '谢谢', '老师', '再见'].map(w => Pin.wordPyQ([w]))]]],
  };
  const who = { '小兰': 'rabbit', '王明': 'panda', '安娜': 'cat', '弟弟': 'monkey', '妈妈': 'bear', 'Cô giáo': 'owl', 'Bác sĩ': 'sheep', 'Cả lớp': 'chick', 'Chủ nhà': 'pig', 'Khách': 'dog', 'Em bé': 'chick', 'Phục vụ': 'penguin', 'Người bán': 'fox' };
  const nameVi = (n) => ({ '小兰': 'Tiểu Lan', '王明': 'Vương Minh', '安娜': 'Anna', '弟弟': 'Em trai', '妈妈': 'Mẹ' }[n] || n);
  const words = (l) => `<p class="lead">Bấm vào thẻ để nghe rồi nói theo. Dòng Hán Việt giúp bạn đoán nghĩa nhanh hơn.</p><div class="row"><button class="btn soft" data-act="playwords" data-arg="${l.id}">${Art.icon.sound} Nghe lần lượt ${l.words.length} từ</button></div><div class="wgrid">${l.words.map(wordCard).join('')}</div>`;
  /* one line of a conversation, with the face of the person speaking */
  const bubble = (x, whos) => `<div class="say ${x.s}" data-line="${x.i}">${Art.face(who[whos[x.s]] || 'panda')}<div class="bub"><small>${nameVi(whos[x.s])}</small>${lineHTML(x)}<p class="vi">${esc(x.v)}</p></div><span class="saybtns">${btnSound('line', x.i, 'Nghe câu')}${btnSound('line', x.i, 'Nghe chậm', true)}</span></div>`;
  const dialogs = (l) => `<div class="toggles"><button class="chip" data-act="hide" data-arg="nopy" aria-pressed="${!UI.get('nopy', false)}">Hiện pinyin</button><button class="chip" data-act="hide" data-arg="novi" aria-pressed="${!UI.get('novi', false)}">Hiện nghĩa</button><span>Bấm vào từng từ để xem nghĩa.</span></div>${mayNote('Hội thoại')}
    ${l.dia.map((d, i) => `<section class="dia card"><header><h2>${esc(d.title)}</h2><button class="btn soft" data-act="playdia" data-arg="${l.id}:${i}">${Art.icon.sound} Nghe cả đoạn</button></header>${d.lines.map(x => bubble(x, d.who)).join('')}</section>`).join('')}
    <aside class="tip card">${Art.face('sheep')}<p><b>Mẹo nhỏ:</b> ${esc(l.tip)}</p></aside>`;
  const gram = (l) => `${mayNote('Câu ví dụ')}<div class="gramgrid">${l.gram.map(Pages.gramCard).join('')}${Pages.slips(l)}</div>`;
  const quiz = (l) => { const p = C.lessons.filter(x => x.words && x.id <= l.id).flatMap(x => x.words); return [...Quiz.words(l.words, p.length >= 10 ? p : C.lessons.slice(4, 7).flatMap(x => x.words), 8), ...Quiz.lines([...l.dia.flatMap(d => d.lines), ...l.gram.flatMap(g => g.x)].filter(s => /[。？！]/.test(s.t)), 3)]; };
  const stepsOf = (l) => SOUND[l.id] || [['Từ mới', words], ['Hội thoại', dialogs], ['Ngữ pháp', gram], ...SKILLS, ['Luyện viết', Write.panel], ['Luyện tập', 'quiz', quiz]];
  const page = (n) => {
    const l = C.lessons[n - 1], st = stepsOf(l), cur = Math.min(UI.get('st' + n, 0), st.length - 1), s = st[cur], tint = ['butter', 'rose', 'sky', 'lilac', 'mint'][C.stages.findIndex(x => x.b.includes(n))];
    if (l.words) Sound.pack('bai-' + String(n).padStart(2, '0')).catch(() => { });
    return `<header class="hero lesson ${tint}"><div><a class="back" href="#lo-trinh">${Art.icon.prev} Lộ trình</a><h1>Bài ${n}: ${l.t.replace('Cảm ơn', 'Cảm\u00a0ơn')}</h1>${l.zh ? `<p class="lzh">${zh(l.zh)}</p>` : `<p>${l.sub}</p>`}<ul class="goals">${l.goal.map(g => `<li>${g}</li>`).join('')}</ul></div>${Deco.trio(l.a)}</header>
      <div class="wrap"><ol class="stepper ${st.length > 5 ? 'many' : ''}" style="--n:${st.length}">${st.map((x, i) => `<li><button data-act="step" data-arg="${n}:${i}" ${i === cur ? 'aria-current="step"' : ''} class="${i < cur || isDone(n) ? 'was' : ''}"><i>${i < cur || isDone(n) ? Art.icon.check : i + 1}</i><span>${x[0]}</span></button></li>`).join('')}</ol>
      <div class="panel ${UI.get('nopy', false) ? 'nopy' : ''} ${UI.get('novi', false) ? 'novi' : ''}" id="lpanel">${s[1] === 'quiz' ? `<section class="card center start">${Art.buddy(l.a)}<h2>${isDone(n) ? 'Làm lại cho nhớ nào' : `Làm bài để đón ${l.an.v} về nhà`}</h2><p>Câu sai sẽ quay lại ở cuối, bạn cứ thoải mái.</p><button class="btn big" data-act="lquiz" data-arg="${n}">Bắt đầu</button></section>` : s[1](l)}</div>
      <nav class="lnav" aria-label="Chuyển bước">${cur ? `<button class="btn soft" data-act="step" data-arg="${n}:${cur - 1}">Quay lại</button>` : '<span></span>'}${cur < st.length - 1 ? `<button class="btn" data-act="step" data-arg="${n}:${cur + 1}">Tiếp: ${st[cur + 1][0]}</button>` : ''}</nav></div>`;
  };
  const finish = (n) => (ok, total, el) => {
    const l = C.lessons[n - 1], had = isDone(n), s = Fx.stars(ok, total), met = guests().length;
    S.done[n] = { s: Math.max(s, S.done[n]?.s || 0), t: S.done[n]?.t || Date.now() }; if (l.words) addCards(l.words); if (n === 1) addCards([]); mark('l');
    const nx = C.lessons[n], name = l.an.v[0].toUpperCase() + l.an.v.slice(1), buttons = `<button class="btn soft" data-act="lquiz" data-arg="${n}">Làm lại</button>${nx ? `<a class="btn" href="#bai-${nx.id}">Sang bài ${nx.id}</a>` : '<a class="btn" href="#be-thu">Xem nhà bé thú</a>'}`;
    el.innerHTML = `<section class="card center fin">${Art.buddy(l.a, 'jump')}<h2>${had ? 'Ôn lại giỏi lắm!' : `${name} đã về nhà với bạn!`}</h2><p>${zh(l.an.z, 'mid')} ${pyHTML(l.an.p)}</p>${Quiz.starRow(s)}<p>Đúng ${ok}/${total} câu (${Fx.pct(ok, total)}%) ngay lần đầu.${l.words && !had ? ` ${l.words.length} từ mới đã vào thẻ ôn tập.` : ''}</p><div class="row center">${buttons}</div></section>`;
    $$('.lnav').forEach(x => x.remove()); el.scrollIntoView({ block: 'start' });
    Fx.win({ ok, total, animal: l.a, text: had ? `Bài ${n}: ${l.t}` : `${name} đã về nhà với bạn! ${zh(l.an.z)} ${pyHTML(l.an.p)}`, chips: newcomers(met), buttons, say: () => sayWord(l.an.z) });
  };
  const act = {
    step: (a) => { const [n, i] = a.split(':').map(Number); UI.set('st' + n, i); Sound.stop(); Quiz.stop(); Speak.stop(); Write.stop(); Skill.stop(); Main.draw(); const t = $('.stepper'); if (t.getBoundingClientRect().top < 0) scrollTo({ top: t.getBoundingClientRect().top + scrollY - 76 }); },
    lquiz: (n) => { n = +n; const st = stepsOf(C.lessons[n - 1]).at(-1); Quiz.run($('#lpanel'), st[2](C.lessons[n - 1]), finish(n), 'Bài ' + n); $('.lnav')?.setAttribute('hidden', ''); },
    hide: (k) => { const v = !UI.get(k, false); UI.set(k, v); $('#lpanel').classList.toggle(k, v); $(`[data-arg=${k}]`).setAttribute('aria-pressed', !v); },
    playdia: async (a) => { const [n, i] = a.split(':').map(Number); for (const x of C.lessons[n - 1].dia[i].lines) { const e = $(`[data-line="${x.i}"]`); if (!e) return; e.classList.add('on'); const go = await sayLine(x); e.classList.remove('on'); if (!go) return; await new Promise(r => setTimeout(r, 260)); } },
    playwords: async (n) => { for (const w of C.lessons[n - 1].words) { const e = $$('.wmain').find(x => x.dataset.arg === w); if (!e) return; e.classList.add('on'); const go = await sayWord(w); e.classList.remove('on'); if (!go) return; await new Promise(r => setTimeout(r, 420)); } },
  };
  return { page, act, bubble, who, nameVi };
})();
