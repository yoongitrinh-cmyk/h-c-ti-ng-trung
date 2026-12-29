/* Pages: today, path, words, grammar, review, animal house, about. */
const PAGES = [
  { id: 'hom-nay', t: 'Hôm nay', a: 'panda', k: 'trang chủ kế hoạch' },
  { id: 'lo-trinh', t: 'Lộ trình', a: 'rabbit', k: 'bài học khóa học' },
  { id: 'ki-nang', t: 'Kĩ năng', a: 'koala', k: '4 bốn kĩ năng nghe nói đọc viết' },
  { id: 'luyen-nghe', t: 'Luyện nghe', a: 'koala', k: 'listening nghe hiểu hội thoại đoạn nghe luyện tai' },
  { id: 'luyen-noi', t: 'Luyện nói', a: 'duck', k: 'phát âm speaking nói đọc to micro ghi âm chấm điểm hskk' },
  { id: 'luyen-doc', t: 'Luyện đọc', a: 'deer', k: 'reading đọc hiểu đoạn văn nhận mặt chữ' },
  { id: 'luyen-viet', t: 'Luyện viết', a: 'squirrel', k: 'tập viết chữ writing apple pencil bút ipad chép tay chấm điểm' },
  { id: 'pinyin', t: 'Pinyin', a: 'chick', k: 'phát âm thanh điệu thanh mẫu vận mẫu' },
  { id: 'chu-han', t: 'Chữ Hán', a: 'cat', k: 'nét bộ thủ bút thuận thứ tự' },
  { id: 'tu-vung', t: 'Từ vựng', a: 'bear', k: 'từ điển hsk' },
  { id: 'ngu-phap', t: 'Ngữ pháp', a: 'owl', k: 'mẫu câu cấu trúc' },
  { id: 'on-tap', t: 'Ôn tập', a: 'fox', k: 'thẻ ghi nhớ trò chơi flashcard' },
  { id: 'thi-tuan', t: 'Thi tuần', a: 'penguin', k: 'đề thi bài thi kiểm tra hsk ngôi sao điểm luyện đề' },
  { id: 'be-thu', t: 'Nhà bé thú', a: 'pig', k: 'sưu tập tiến độ thành tích lịch' },
  { id: 'gioi-thieu', t: 'Cách học', a: 'sheep', k: 'giới thiệu nguồn hướng dẫn' },
];
const Pages = (() => {
  const lessonName = (l) => `Bài ${l.id}: ${l.t}`;
  const learned = () => { const w = C.lessons.filter(l => isDone(l.id)).flatMap(l => l.words || []); return w; };
  const pool = () => { const w = [...new Set([...learned(), ...Object.keys(S.w)])].filter(W); return w.length >= 8 ? w : C.lessons[4].words; };
  const daily = () => { const d = new Date(), k = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); const l = C.sent.filter(s => s.dia); return l[(k * 37) % l.length]; };

  const home = () => {
    const nx = nextLesson(), due = dueCards().length, n = Object.keys(S.done).length, first = !n, d = daily();
    const task = (ok, href, a, t, sub) => `<a class="task ${ok ? 'ok' : ''}" href="${href}">${Art.face(a)}<span><b>${t}</b><small>${sub}</small></span><i class="tick">${ok ? Art.icon.check : Art.icon.next}</i></a>`;
    const skill = (ok, id, a, t, sub) => `<a class="skt ${ok ? 'ok' : ''}" href="#${id}" aria-label="Luyện ${t.toLowerCase()}: ${sub.toLowerCase()}${ok ? ', hôm nay đã luyện' : ''}">${Art.face(a)}<span><b>${t}</b><small>${sub}</small></span>${ok ? `<i class="tick">${Art.icon.check}</i>` : ''}</a>`;
    return `<section class="stage"><div class="scenebox">${Deco.scene()}${Fx.petals()}</div>
      <div class="hello"><h1>${first ? 'Chào bạn, mình học tiếng Trung nhé!' : 'Chào bạn, hôm nay học tiếp nha!'}</h1>
      <p>${first ? 'Bắt đầu từ con số 0, mỗi ngày khoảng 15 phút. Học xong một bài là có thêm một bé thú về nhà.' : `Bạn đã xong ${n}/${C.lessons.length} bài và đón ${n} bé thú về nhà.`}</p>
      ${nx ? `<a class="btn big" href="#bai-${nx.id}">${first ? 'Vào bài đầu tiên' : 'Học tiếp bài ' + nx.id}</a>` : `<a class="btn big" href="#on-tap">Ôn tập cùng cáo</a>`}</div></section>
    <div class="wrap homegrid">
      <section class="today"><h2>Kế hoạch hôm nay</h2>
        ${didToday('l') > 0 && nx ? task(true, '#bai-' + nx.id, nx.a, 'Hôm nay đã xong một bài', `Học thêm được thì mở ${lessonName(nx)}`) : task(didToday('l') > 0, nx ? '#bai-' + nx.id : '#lo-trinh', nx ? nx.a : 'dragon', nx ? lessonName(nx) : `Bạn đã học hết ${C.lessons.length} bài`, nx ? (nx.id < 5 ? 'Tập phát âm' : `${nx.words.length} từ mới, ${nx.dia.length} hội thoại`) : 'Mở lại bài nào bạn thích')}
        ${task(didToday('r') > 0 && !due, '#on-tap', 'fox', due ? `Ôn ${due} thẻ từ` : 'Ôn thẻ từ', due ? 'Đến lúc nhắc lại rồi' : didToday('r') > 0 ? 'Đã ôn xong, mai cáo nhắc tiếp' : n ? 'Hôm nay không có thẻ nào đến hạn' : 'Học xong bài 5 sẽ có thẻ đầu tiên')}
        <h3 class="fourh">Luyện đủ 4 kĩ năng</h3><div class="four">${skill(didToday('n') + didToday('e') > 0, 'luyen-nghe', 'koala', 'Nghe', 'Nghe một đoạn')}${skill(didToday('s') > 0, 'luyen-noi', 'duck', 'Nói', 'Đọc to theo mẫu')}${skill(didToday('d') > 0, 'luyen-doc', 'deer', 'Đọc', 'Đọc một đoạn')}${skill(didToday('h') > 0, 'luyen-viet', 'squirrel', 'Viết', Write.due().length ? `Viết lại ${Write.due().length} chữ` : 'Viết vài chữ')}</div>${Backup.remind()}
      </section>
      <section class="daily"><h2>Câu hôm nay ${MAY}</h2><div class="dbox">${lineHTML(d)}<p>${esc(d.v)}</p><div class="row"><button class="btn soft" data-act="line" data-arg="${d.i}">${Art.icon.sound} Nghe</button><button class="btn soft" data-act="line" data-slow="1" data-arg="${d.i}">${Art.icon.slow} Nghe chậm</button></div></div></section>
      ${Exam.band()}
      <section class="rooms"><h2>Muốn học gì cũng có</h2><div class="roomgrid">${[
        ['pinyin', 'butter', 'chick', 'Phòng pinyin', 'Thanh điệu, bảng ghép âm có tiếng'],
        ['chu-han', 'lilac', 'cat', 'Phòng chữ Hán', 'Nét cơ bản, thứ tự nét, bộ thủ'],
        ['tu-vung', 'sky', 'bear', 'Tủ từ vựng', `${C.taught} từ theo chủ đề, có Hán Việt`],
        ['ngu-phap', 'peach', 'owl', 'Sổ ngữ pháp', `${C.gram.length} mẫu câu, so với tiếng Việt`],
        ['on-tap', 'rose', 'fox', 'Góc ôn tập', 'Thẻ ghi nhớ và bốn trò chơi'],
        ['be-thu', 'mint', 'pig', 'Nhà bé thú', `Bạn đang có ${n + guests().length}/${C.lessons.length + C.friends.length} bé`]].map((r, i) => `<a class="room ${r[1]}" href="#${r[0]}">${Art.face(r[2])}<b>${r[3]}</b><span>${r[4]}</span>${Art.buddy(['bee', 'raccoon', 'capybara', 'deer', 'squirrel', 'unicorn'][i], 'peep')}</a>`).join('')}</div></section>
    </div>`;
  };

  const path = () => {
    const nx = nextLesson()?.id;
    return hero('mint', 'rabbit', `Lộ trình ${C.lessons.length} bài`, 'Đi lần lượt từ trên xuống. Bạn vẫn có thể mở bất cứ bài nào nếu muốn.') + `<div class="wrap"><div class="chips jumps" role="group" aria-label="Đến chặng">${nx ? `<button class="chip" data-act="jump" data-arg=".steps .now">Bài ${nx} đang học</button>` : ''}${C.stages.map((s, k) => `<button class="chip" data-act="jump" data-arg=".stagebox.s${k}">Chặng ${k + 1}</button>`).join('')}</div>${C.stages.map((s, k) => {
      const done = s.b.filter(isDone).length;
      return `<section class="stagebox s${k}"><header><h2>${s.t}</h2><p>${s.d}</p><div class="bar" role="img" aria-label="Xong ${done} trên ${s.b.length} bài"><i style="width:${done / s.b.length * 100}%"></i></div></header>
      <ol class="steps">${s.b.map(i => { const l = C.lessons[i - 1], ok = isDone(i); return `<li class="${ok ? 'ok' : ''} ${i === nx ? 'now' : ''}"><a href="#bai-${i}"><span class="node">${Art.face(l.a)}${ok ? `<i class="tick">${Art.icon.check}</i>` : ''}</span><span class="lt"><small>Bài ${i}${i === nx ? ', học bài này nhé' : ''}</small><b>${l.t}</b>${l.zh ? zh(l.zh) : `<span class="sub">${l.sub}</span>`}${ok ? Quiz.starRow(S.done[i].s) : ''}</span></a></li>`; }).join('')}</ol>${k ? '' : '<p class="stagenote">“Biến điệu” ở Bài 4 là khi một chữ đổi thanh vì chữ đứng sau nó. Học tới đó sẽ rõ, hoặc <a href="#pinyin" data-act="luat">xem trước ở mục Quy tắc</a>.</p>'}</section>`;
    }).join('')}</div>`;
  };

  const wordList = () => {
    const q = UI.get('wq', ''), t = UI.get('wt', 'Tất cả'); let ws = q ? searchAll(q)?.words || [] : C.order.filter(w => W(w).b);
    if (t === 'Đã lưu') ws = ws.filter(isFav); else if (t !== 'Tất cả') ws = ws.filter(w => W(w).c === t);
    return `<p class="count">${ws.length} từ</p>${ws.length ? `<div class="wgrid">${ws.map(wordCard).join('')}</div>` : `<div class="emptybox">${Art.buddy('bear')}<p>${t === 'Đã lưu' && !q ? 'Chưa có từ nào được lưu. Bấm trái tim ở một từ để cất vào đây.' : `Không thấy từ này trong ${C.lessons.length} bài. Thử gõ ngắn hơn, hoặc gõ pinyin không dấu.`}</p></div>`}`;
  };
  const words = () => hero('sky', 'bear', 'Tủ từ vựng', `${C.taught} từ, đủ 150 từ HSK 1 bản cũ (HSK 2.0). Bấm vào thẻ để nghe, bấm trái tim để lưu.`) + `<div class="wrap">
    <label class="find">${Art.icon.search}<span class="vh">Tìm trong tủ từ vựng</span><input id="wq" type="search" value="${esc(UI.get('wq', ''))}" placeholder="Gõ tiếng Việt, pinyin hoặc chữ Hán" autocomplete="off"></label>
    <div class="chips" role="group" aria-label="Chủ đề">${['Tất cả', 'Đã lưu', ...C.topics].map(t => `<button class="chip" data-act="topic" data-arg="${t}" aria-pressed="${t === UI.get('wt', 'Tất cả')}">${t}</button>`).join('')}</div><div id="wlist">${wordList()}</div>
    <section class="card prose wfoot"><h2>Trang ghi pinyin thế nào?</h2><ul><li>${zh('不')} và ${zh('一')} ghi theo thanh khi đọc: 不是 bú shì, 一个 yí gè. Từ điển thường ghi thanh gốc là bù và yī.</li><li>Hai thanh 3 đi liền vẫn viết dấu gốc: viết nǐ hǎo, còn đọc là ní hǎo. Thẻ nào như vậy đều có dòng “đọc là”.</li></ul><h2>So với đề thi HSK 1</h2><p>Trang có ${C.taught} từ, gồm đủ 150 từ của HSK 1 bản cũ (HSK 2.0). Đề cương mới (HSK 3.0, bản 2026) yêu cầu 300 từ ở cấp 1, trang có ${C.hsk3} từ trong số đó.</p></section></div>`;

  const gramCard = (g) => `<article class="card gram" id="g${g.id}"><h3>${esc(g.t)}</h3><div class="formula">${g.f.split(' + ').map((x, i) => `<span class="f${i % 4}">${esc(x)}</span>`).join('<i>+</i>')}</div><p>${esc(g.e)}</p>${g.x.map(s => `<div class="exl">${btnSound('line', s.i, 'Nghe câu')}<div>${lineHTML(s)}<p>${esc(s.v)}</p></div></div>`).join('')}</article>`;
  /* slips Vietnamese learners often make, kept apart from the explanations so a wrong sentence is never taken for a model */
  const slips = (l) => l.err ? `<article class="card gram slips"><h3>Lỗi hay gặp</h3>${l.err.map(([no, yes, why]) => { const d = { ...yes }, s = C.sent.find(x => x.t === d.t); return `<div class="slip"><p class="no">${Art.icon.close}<b>Sai</b>${zh(no)}</p><div class="yes">${Art.icon.check}<b>Đúng</b>${lineHTML(d)}${s ? btnSound('line', s.i, 'Nghe câu đúng') : ''}</div><p>${esc(why)}</p></div>`; }).join('')}</article>` : '';
  /* the same for the first four lessons, where the slip is in the mouth and not in the sentence: every line can be heard */
  const sayslips = (l) => `<section class="card slips said"><h2>Lỗi hay gặp</h2>${l.mis.map(([no, yes, why, ks]) => `<div class="slip"><p class="no">${Art.icon.close}<b>Sai</b><span>${esc(no)}</span></p><p class="yes">${Art.icon.check}<b>Đúng</b><span>${esc(yes)}</span></p><p>${esc(why)}</p><div class="row">${ks.map(k => W(k) ? `<button class="chip" data-act="word" data-arg="${k}">${Art.icon.sound} ${zh(k)} ${heardWord(k) || pyHTML(W(k).p)}${isMay(k) ? ' ' + MAY : ''}</button>` : `<button class="chip" data-act="syl" data-arg="${k}">${Art.icon.sound} ${pyHTML(k)}</button>`).join('')}</div></div>`).join('')}</section>`;
  const grammar = () => {
    /* all the lessons at once is a very long page on a phone, so there it opens on the last lesson learned */
    const small = matchMedia('(max-width:699px)').matches, last = Math.max(5, (nextLesson()?.id || C.lessons.length + 1) - 1), cur = UI.get('gb', small ? last : 0);
    return hero('peach', 'owl', 'Sổ ngữ pháp', 'Mỗi mẫu câu có công thức, ví dụ và chỗ khác với tiếng Việt. Mỗi bài có thêm mục lỗi hay gặp.') + `<div class="wrap"><div class="chips" role="group" aria-label="Bài">${[0, ...C.lessons.filter(l => l.gram).map(l => l.id)].map(i => `<button class="chip" data-act="gb" data-arg="${i}" aria-pressed="${i === cur}">${i ? 'Bài ' + i : 'Tất cả'}</button>`).join('')}</div>${mayNote('Câu ví dụ')}
      ${C.lessons.filter(l => l.gram && (!cur || l.id === cur)).map(l => `<section><h2 class="gh">${Art.face(l.a)} <a href="#bai-${l.id}">${lessonName(l)}</a></h2><div class="gramgrid">${l.gram.map(gramCard).join('')}${slips(l)}</div></section>`).join('')}</div>`;
  };

  let deck = null;
  const card = () => {
    const box = $('#play'); if (!deck || !box) return; const w = deck.q[0];
    if (!w) { const n = deck.n; deck = null; Fx.snd.win(3); Fx.rain(30); box.innerHTML = `<section class="card center fin">${Art.buddy('fox')}<h2>Ôn xong ${n} thẻ!</h2><p>Thẻ nào nhớ rồi sẽ được nhắc lại thưa dần: 1, 3, 7, 14 rồi 30 ngày.</p><a class="btn" href="#hom-nay">Về trang Hôm nay</a></section>`; return; }
    const x = W(w);
    box.innerHTML = `<section class="card flash ${deck.open ? 'open' : ''}"><div class="qtop"><span>Còn ${deck.q.length} thẻ</span>${Fx.trail('fox', deck.was || 0, (1 - deck.q.length / deck.n) * 100)}${Fx.btn('Tiếng hiệu ứng')}</div>
      <button class="fc" data-act="flip" aria-label="Lật thẻ">${zh(w, 'huge')}${deck.open ? `${pyHTML(x.p)}<span class="bigvi">${esc(x.v)}</span><span class="hv">${x.h ? 'Hán Việt: ' + esc(x.h) : ''}</span>${isMay(w) ? MAY : ''}` : '<span class="hint">Nhớ nghĩa chưa? Bấm để lật thẻ</span>'}</button>
      ${deck.open ? `<div class="row center"><button class="btn soft" data-act="word" data-arg="${esc(w)}">${Art.icon.sound} Nghe lại</button></div><div class="row center"><button class="btn soft" data-act="grade" data-arg="0">Chưa nhớ</button><button class="btn" data-act="grade" data-arg="1">Nhớ rồi</button></div>` : ''}</section>`;
  };
  const review = () => {
    const due = dueCards().length, all = Object.keys(S.w).length, few = !learned().length;
    return hero('rose', 'fox', 'Góc ôn tập', 'Cáo nhớ dai lắm: từ nào sắp quên, cáo sẽ đưa ra đúng lúc.') + `<div class="wrap"><div class="revtop card">${Art.face('fox')}<div><h2>${due ? `${due} thẻ đang chờ bạn` : all ? 'Hôm nay hết thẻ rồi' : 'Chưa có thẻ nào'}</h2><p>${due ? 'Ôn ngay khi còn hơi nhớ là hiệu quả nhất.' : all ? 'Bạn có thể chơi trò chơi bên dưới, hoặc ôn sớm.' : 'Học xong bài 5, từ mới sẽ tự vào đây. Bạn cũng có thể thử trước với từ của bài 5.'}</p></div><button class="btn" data-act="deck">${due ? 'Bắt đầu ôn' : all ? 'Ôn sớm 10 thẻ' : 'Thử với bài 5'}</button></div>
      <h2>Trò chơi</h2><p class="lead">${few ? 'Đang dùng từ của bài 5. Học thêm bài thì trò chơi sẽ có thêm từ.' : 'Dùng những từ bạn đã học.'}</p>
      <div class="games">${[['nghe', 'koala', 'Nghe và chọn', '10 câu'], ['ghep', 'otter', 'Ghép cặp', '6 cặp'], ['xep', 'dino', 'Xếp câu', '6 câu'], ['thanh', 'bee', 'Đoán thanh điệu', '10 câu']].map((g, i) => `<button class="game g${i}" data-act="game" data-arg="${g[0]}">${Art.face(g[1])}<b>${g[2]}</b><span>${g[3]}</span></button>`).join('')}</div><div id="play"></div></div>`;
  };
  const result = (kind, again) => (ok, n, el) => { mark(kind); el.innerHTML = `<section class="card center fin">${Art.buddy(Deco.some()[0], '', ok / n >= .6 ? 'joy' : '')}<h2>Đúng ${ok}/${n} câu ngay lần đầu</h2>${Quiz.starRow(Fx.stars(ok, n))}<div class="row center">${again}</div></section>`; Fx.win({ ok, total: n, animal: Deco.some()[0], buttons: again + '<button class="btn soft" data-act="winclose">Đóng</button>' }); };
  const game = (k) => {
    const el = $('#play') || $('#earBox'), p = pool(); deck = null; if ($('.revtop')) $('.revtop').hidden = false;
    const again = `<button class="btn" data-act="game" data-arg="${k}">Chơi lại</button>`;
    if (k === 'nghe') Quiz.run(el, Quiz.words(p, p, Math.min(10, p.length)), result('r', again), 'Nghe và chọn');
    if (k === 'ghep') Quiz.match(el, p);
    if (k === 'xep') { const ids = C.lessons.filter(l => l.dia && (isDone(l.id) || l.id === 5 || l.id === 6)).map(l => l.id); Quiz.run(el, Quiz.lines(C.sent.filter(s => ids.includes(s.b) && /[。？！]/.test(s.t)), 6), result('r', again), 'Xếp câu'); }
    if (k === 'thanh') Quiz.run(el, Pin.many(Pin.toneQ, 10), result('e', again), 'Đoán thanh điệu');
  };

  const house = () => {
    const n = Object.keys(S.done).length, d = new Date(), y = d.getFullYear(), m = d.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, last = new Date(y, m + 1, 0).getDate();
    const st = allStars(), gs = guests().length, more = 3 - st % 3;
    return hero('mint', 'pig', 'Nhà bé thú', n ? `Đã có ${n} bé về ở với bạn. Bấm vào từng bé để nghe tên tiếng Trung.` : 'Nhà còn trống. Học xong bài 1, gà con sẽ dọn về đầu tiên.') + `<div class="wrap">
      <div class="zoo">${C.lessons.map(l => { const ok = isDone(l.id); return `<${ok ? 'button data-act="pal" data-arg="' + l.a + '"' : 'a href="#bai-' + l.id + '"'} class="pet ${ok ? '' : 'off'}">${Art.buddy(l.a)}${ok ? `${zh(l.an.z)}${pyHTML(l.an.p)}<span>${l.an.v}</span>` : `<span>Học bài ${l.id} để đón</span>`}</${ok ? 'button' : 'a'}>`; }).join('')}</div>
      <h2>Bạn mới ghé chơi</h2><p class="lead">Cứ 3 ngôi sao là có thêm một bé, tính cả sao bài học, sao luyện nghe, nói, đọc, viết và sao thi tuần. ${gs < C.friends.length ? `Bạn đang có ${st} sao, thêm ${more} sao nữa là gặp ${C.friends[gs].v}.` : 'Bạn đã gặp đủ 20 bé rồi!'}</p>
      <div class="zoo new">${C.friends.map((f, i) => i < gs ? `<button data-act="pal" data-arg="${f.a}" class="pet">${Art.buddy(f.a)}${zh(f.z)}${pyHTML(f.p)}<span>${f.v}</span></button>` : `<div class="pet off">${Art.buddy(f.a)}<span>Cần ${(i + 1) * 3} sao</span></div>`).join('')}</div>
      <div class="two"><section class="card"><h2>Tháng ${m + 1}</h2><div class="cal">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<b>${x}</b>`).join('')}${'<span></span>'.repeat(first)}${Array.from({ length: last }, (_, i) => { const k = today(new Date(y, m, i + 1)), on = S.days[k]; return `<span class="${on ? 'on' : ''} ${k === today() ? 'td' : ''}">${on ? Art.paw : ''}<em>${i + 1}</em></span>`; }).join('')}</div></section>
      <section class="card stats"><h2>Bạn đã đi được</h2><dl><div><dt>ngày liên tiếp</dt><dd>${streak()}</dd></div><div><dt>bài học</dt><dd>${n}<small>/${C.lessons.length}</small></dd></div><div><dt>từ trong thẻ</dt><dd>${Object.keys(S.w).length}</dd></div><div><dt>ngôi sao</dt><dd>${st}</dd></div></dl>
      ${Store.status === 'synced' ? '<p class="savenote">Tiến độ đã lưu vào tài khoản của bạn, mở máy khác vẫn học tiếp được.</p>' : `<p class="wnote"><b>Xoá dữ liệu trình duyệt sẽ mất tiến độ.</b> Tiến độ chỉ nằm trên trình duyệt này. Bạn nên sao lưu mỗi tuần một lần và cất tệp ở nơi dễ tìm.</p><p class="savenote">${Backup.when()}</p>`}${Backup.box()}<button class="mini" data-act="reset">Xoá tiến độ, học lại từ đầu</button></section></div></div>`;
  };

  const about = () => hero('peach', 'sheep', 'Cách học', 'Mỗi ngày một chút, đều đặn quan trọng hơn học dồn.') + `<div class="wrap prose">
    <h2>15 phút mỗi ngày</h2><ol class="plan"><li><b>4 phút</b> ôn thẻ từ đến hạn</li><li><b>6 phút</b> học một phần của bài mới: từ, hội thoại hoặc ngữ pháp</li><li><b>5 phút</b> luyện hai kĩ năng, hôm nay nghe và nói thì mai đọc và viết</li></ol>
    <h2>Vì sao học theo thứ tự này?</h2><p>Trang đi theo trình tự mà các khoá cho người mới hay dùng: phát âm trước, rồi từ và câu, song song với viết chữ. Bốn bài đầu chỉ tập nghe và phát âm. Từ bài 5, mỗi bài có đủ tám bước: từ mới, hội thoại, ngữ pháp, rồi luyện nghe, nói, đọc, viết và bài luyện tập.</p>
    <p>Học hết ${C.lessons.length} bài, bạn biết ${C.taught} từ, trong đó có đủ 150 từ của HSK 1 bản cũ (HSK 2.0).</p>
    <p>Đề cương mới (HSK 3.0, bản áp dụng từ tháng 7 năm 2026) yêu cầu 300 từ ở cấp 1. Trang có ${C.hsk3} từ trong số đó, còn thiếu ${300 - C.hsk3} từ. Các bài từ bài 21 trở đi bổ sung dần phần còn thiếu. Con số 500 từ bạn có thể gặp ở nơi khác là của chuẩn năm 2021. Kỳ thi đang chuyển từ bản cũ sang bản mới, nên trước khi đăng ký, hãy hỏi điểm thi xem đợt của bạn dùng bản nào.</p>
    <h2>Thi tuần để làm gì?</h2><p>Mỗi thứ Hai trang có một đề mới. Đề đủ 4 kĩ năng có 60 câu: 20 nghe, 20 đọc, 10 nói, 10 viết. Câu hỏi lấy từ 20 bài, mỗi bài góp ba câu: luôn có bốn bài phát âm, còn lại trang rút thăm trong các bài sau. Bạn cũng có thể chọn đề 40 câu chỉ nghe và đọc như HSK 1, hoặc đề chỉ hỏi những bài đã học. Đúng từ 60% được 2 sao, từ 80% được 3 sao. Các bài luyện tập cũng tính sao như vậy.</p>
    <p><b>Đây là đề mô phỏng, không phải đề HSK thật.</b> Điểm và mốc đậu trên trang chỉ để bạn tự ước lượng. HSK 1 thật chỉ có nghe và đọc, còn nói thi ở một kỳ riêng tên là HSKK.</p>
    <h2>Luyện nghe thế nào?</h2><p>Mỗi bài có một đoạn hội thoại mới, chỉ dùng từ đã học. Bạn đi qua ba chặng: nghe lấy ý khi chưa thấy chữ, nghe kĩ từng câu để bắt từ còn thiếu, rồi mới mở lời ra xem và đọc theo. Nghe trước khi nhìn chữ thì tai mới phải làm việc.</p>
    <h2>Luyện đọc thế nào?</h2><p>Mỗi bài có một đoạn văn ngắn. Bạn nhận mặt vài chữ trước, đọc cả đoạn bằng chữ Hán, rồi trả lời câu hỏi. Quên từ nào thì bấm vào từ đó để xem nghĩa, cuối lượt trang gom lại để bạn cho vào thẻ ôn. Pinyin và nghĩa đang ẩn, cần thì bạn mở lên.</p>
    <p>Cả hai phần đều tính theo số câu đúng ngay lần đầu: từ 60% là đạt, từ 80% được 3 sao.</p>
    <h2>Luyện nói chấm điểm thế nào?</h2><p>Bạn bấm micro rồi đọc theo mẫu. Trang so từng âm đầu, vần và thanh với giọng chuẩn, rồi cho biết bạn đúng bao nhiêu phần trăm và nên sửa chỗ nào. Một chữ đọc sai kéo điểm cả câu xuống khá nhiều, để bạn không bỏ sót.</p>
    <ul><li><b>Từ 60% là đạt</b>, được qua câu tiếp. Kỳ thi nói HSKK cũng lấy mốc đậu 60/100.</li><li><b>Từ 80% là tốt</b>, phần lớn âm và thanh đã chuẩn.</li></ul>
    <p>Điểm chỉ để tham khảo. Máy học từ giọng người Trung Quốc và chưa được thử kĩ với giọng người Việt, nên có thể chấm lệch. Máy cũng dễ nghe nhầm khi phòng ồn hay micro để xa. Khi thấy lạ, hãy nghe lại giọng của bạn và giọng mẫu để so. Giọng của bạn được chấm ngay trên máy, không gửi đi và không lưu lại.</p>
    <p>Micro dùng được khi mở trang bằng Chrome, Edge hoặc Safari. Ứng dụng Claude hiện chưa cho trang dùng micro.</p>
    <h2>Luyện viết chấm điểm thế nào?</h2><p>Mỗi chữ có ba chặng: tô theo mẫu, nhìn mẫu tự viết, rồi viết từ trí nhớ. Trang so từng nét của bạn với mẫu và chấm ba phần: đúng nét, đúng thứ tự, cân đối.</p>
    <ul><li><b>Từ 60% là đạt</b> và được 2 sao, <b>từ 80%</b> được 3 sao.</li><li>Thiếu nét, thừa nét hoặc viết ra giống chữ khác thì chưa đạt.</li><li>Sai thứ tự hay ngược chiều vẫn có thể đạt, nhưng chưa được 3 sao.</li></ul>
    <p>Chữ đã viết được từ trí nhớ sẽ được nhắc viết lại sau 1, 3, 7, 14 rồi 30 ngày. Máy chấm hình dáng và thứ tự nét, không chấm nét đậm nhạt kiểu thư pháp.</p>
    <p>Trên iPad, bạn viết bằng Apple Pencil và tựa tay lên màn hình được. Từ lúc bút chạm vào ô, trang chỉ nhận nét bút. Muốn viết bằng ngón tay thì tắt nút “Chỉ nhận bút” phía trên ô viết.</p>
    <p>Viết bằng ngón tay hoặc chuột vẫn được, nhưng khó chính xác nên điểm hay thấp hơn khả năng thật của bạn.</p>
    <h2>Giữ tiến độ khỏi mất</h2><p><b>Xoá dữ liệu trình duyệt sẽ mất tiến độ.</b> Trên iPhone và iPad, Safari còn có thể tự xoá nếu bạn dùng Safari khoảng 7 ngày mà không mở lại trang này. Vì vậy bạn nên sao lưu mỗi tuần một lần.</p>
    <h2>Mang tiến độ sang máy khác</h2><p>Mở <a href="#be-thu">Nhà bé thú</a>, bấm “Sao lưu tiến độ” để tải về một tệp nhỏ. Ở máy kia hoặc trang kia, bấm “Khôi phục tiến độ” rồi chọn tệp đó. Khôi phục chỉ cộng thêm, không làm mất phần bạn đã học ở máy đó.</p>
    <h2>Khi nghe và nói</h2><p>Nghe một lần, nói theo thật to, rồi nghe lại để so. Phần so sánh với âm tiếng Việt chỉ để dễ hình dung, hãy tin vào tai nghe hơn là chữ viết.</p>
    <h2>Giọng đọc trong trang là của ai?</h2><ul><li><b>Người thật:</b> mọi âm tiết trong Phòng pinyin và ${C.taught - C.synth} trong ${C.taught} từ của bài học.</li><li><b>Máy đọc:</b> ${C.synth} từ còn lại (${C.may.filter(w => W(w)?.b).join(', ')}), mọi câu, hội thoại, đoạn nghe, đoạn đọc, và các cụm ghép như 一个, 十二. Chỗ nào do máy đọc đều có nhãn ${MAY}.</li></ul>
    <p>Mỗi câu máy đọc đều được hai chương trình nhận dạng tiếng Trung nghe lại và đo cao độ từng thanh. Câu nào sai hoặc chưa rõ thì thu lại. Chưa có người bản xứ nghe duyệt, nên nếu thấy chỗ nào lạ, bạn hãy nghe lại từng chữ trong Phòng pinyin, vì đó là giọng người thật.</p>
    <h2>Nguồn</h2><ul>
      <li>Giọng đọc âm tiết và phần lớn từ đơn: <a href="https://github.com/hugolpz/audio-cmn">Audio-CMN</a> (CC BY-SA 4.0, 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. Đã chỉnh âm lượng và nén lại, 了, 的, 们 cắt từ 为了, 有的, 它们, 呢 rút ngắn từ âm né, tên 考拉 ghép từ hai âm tiết, giữ nguyên giấy phép.</li>
      <li>Giọng đọc 你好: Luilui6666, dự án <a href="https://commons.wikimedia.org/wiki/File:LL-Q9192_(cmn)-Luilui6666-%E4%BD%A0%E5%A5%BD.wav">Lingua Libre trên Wikimedia Commons</a> (CC BY-SA 4.0). Đã cắt khoảng lặng, chỉnh âm lượng và nén lại, giữ nguyên giấy phép.</li>
      <li>Câu, hội thoại, đoạn nghe, đoạn đọc, ${C.synth} từ còn lại và tên các bạn mới trong Nhà bé thú do máy đọc, dùng Kokoro (Apache 2.0).</li>
      <li>Bộ nghe để chấm phát âm: mô hình Zipformer học từ WenetSpeech của <a href="https://github.com/k2-fsa/sherpa-onnx">k2-fsa</a> (Apache 2.0), chạy bằng ONNX Runtime Web (MIT).</li>
      <li>Nét chữ: <a href="https://hanziwriter.org">Hanzi Writer</a> (MIT) với dữ liệu Make Me a Hanzi (Arphic Public License).</li>
      <li>Phông chữ Khải: <a href="https://github.com/lxgw/LxgwWenKai">LXGW WenKai</a> (OFL). Phông Baloo 2, Nunito và Playpen Sans (OFL).</li>
      <li>Từ vựng đối chiếu theo danh sách HSK 1 bản 2012 và đề cương HSK áp dụng từ tháng 7 năm 2026.</li>
      <li>Ngữ pháp và thứ tự bài đã so với phần cấp 1 của đề cương đó, cùng mục lục của Giáo trình chuẩn HSK 1, Giáo trình Hán ngữ 1 (NXB Đại học Ngôn ngữ Bắc Kinh) và Hán ngữ Boya sơ cấp 1 (NXB Đại học Bắc Kinh), tháng 12 năm 2026. Chưa có giáo viên nào duyệt trang này.</li></ul></div>`;

  const act = {
    jump: (q) => $(q)?.scrollIntoView({ block: 'start', behavior: Fx.calm() ? 'auto' : 'smooth' }), luat: () => UI.set('tPin', 'luat'), top: () => { scrollTo({ top: 0, behavior: Fx.calm() ? 'auto' : 'smooth' }); $('#noi-dung').focus({ preventScroll: true }); },
    topic: (t) => { UI.set('wt', t); $$('[data-act=topic]').forEach(b => b.setAttribute('aria-pressed', b.dataset.arg === t)); $('#wlist').innerHTML = wordList(); },
    gb: (i) => { UI.set('gb', +i); Main.draw(); },
    game, ear: (k) => { const [t, f] = Pin.EAR[k]; Quiz.run($('#earBox'), Pin.many(f, 10), result('e', `<button class="btn" data-act="ear" data-arg="${k}">Làm lượt nữa</button>`), t); },
    deck: () => { Quiz.stop(); let q = dueCards(); if (!q.length) q = pick(Object.keys(S.w).filter(W), 10); if (!q.length) q = C.lessons[4].words.slice(0, 8); deck = { q: q.slice(0, 30), n: Math.min(q.length, 30), open: false }; $('.revtop').hidden = true; card(); $('#play .flash')?.scrollIntoView({ block: 'center', behavior: Fx.calm() ? 'auto' : 'smooth' }); },
    flip: () => { deck.open = !deck.open; Fx.snd.tap(); card(); if (deck.open) sayWord(deck.q[0]); },
    grade: (ok, b) => { deck.was = (1 - deck.q.length / deck.n) * 100; deck.run = ok === '1' ? (deck.run || 0) + 1 : 0; if (ok === '1') { Fx.snd.right(deck.run); Fx.burstAt(b, 12, 80); } else Fx.snd.wrong(); const w = deck.q.shift(); grade(w, ok === '1'); if (ok !== '1') { deck.q.push(w); } else mark('r'); deck.open = false; Store.save(); card(); },
    reset: () => { Dlg.open(`<h2>Xoá hết tiến độ?</h2><p>Bài đã học, thẻ từ, từ đã lưu và các bé thú sẽ mất, không lấy lại được.</p><div class="row"><button class="btn soft" data-act="close">Giữ lại</button><button class="btn" data-act="resetyes">Xoá và học lại</button></div>`); },
    resetyes: () => { S = { ...empty(), epoch: Date.now() }; Store.save(); Dlg.close(); drawStreak(); Main.draw(); },
  };
  return { 'hom-nay': home, 'lo-trinh': path, pinyin: Pin.page, 'ki-nang': Skill.hub, 'luyen-nghe': () => Skill.page('nghe'), 'luyen-doc': () => Skill.page('doc'), 'luyen-noi': Speak.page, 'luyen-viet': Write.page, 'chu-han': Hanzi.page, 'tu-vung': words, 'ngu-phap': grammar, 'on-tap': review, 'be-thu': house, 'gioi-thieu': about, 'thi-tuan': () => Exam.page(), act, wordList, gramCard, slips, sayslips };
})();
