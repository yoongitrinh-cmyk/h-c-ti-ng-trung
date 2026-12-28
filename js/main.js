/* Start-up, menu, routing and the one click handler for the whole site. */
const Main = (() => {
  const route = () => decodeURIComponent(location.hash.slice(1)) || 'hom-nay';
  let last = null;
  /* a phone shows the main items and one door to the four skills; a tablet has room for the skills themselves; a computer shows all */
  const MAIN = ['hom-nay', 'lo-trinh', 'on-tap', 'thi-tuan'], FOUR = Skill.ALL.map(x => x.id), size = (id) => id === 'ki-nang' ? 'hub' : MAIN.includes(id) ? 'main' : FOUR.includes(id) ? 'mid' : 'extra';
  const nav = () => {
    const item = x => `<a href="#${x.id}" data-id="${x.id}" class="${size(x.id)}">${Art.face(x.a)}<span>${x.t}</span></a>`;
    $('#nav').innerHTML = PAGES.map(item).join('') + `<button class="more" data-act="menu" aria-haspopup="dialog">${Art.icon.more}<span>Tất cả</span></button>` + Deco.corner();
  };
  /* pages for reading and writing stay plain, so nothing sits next to the characters; the parade walks only on these */
  const PLAY = ['hom-nay', 'lo-trinh', 'on-tap', 'thi-tuan', 'be-thu'], PARADE = ['hom-nay', 'lo-trinh', 'be-thu'];
  function draw() {
    let r = route(); const m = r.match(/^bai-(\d+)$/), n = m && +m[1];
    if (m ? !C.lessons[n - 1] : !Pages[r] || r === 'act') { r = 'hom-nay'; }
    const lesson = m && C.lessons[n - 1], moved = last !== r;
    if (moved) { Sound.stop(); Quiz.stop(); Speak.stop(); Write.stop(); Skill.stop(); Exam.stop(); Fx.close(); Dlg.close(); }
    const box = $('#noi-dung'); box.innerHTML = lesson ? Lesson.page(n) : Pages[r](); if (PARADE.includes(r)) box.insertAdjacentHTML('beforeend', Deco.parade()); box.className = 'pg-' + (lesson ? 'lesson' : r) + (PLAY.includes(r) ? '' : ' calm') + (moved ? ' enter' : '');
    $$('#nav a').forEach(a => a.dataset.id === (lesson ? 'lo-trinh' : r) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    $('#nav .more').classList.toggle('on', !lesson && size(r) === 'extra'); $('#nav .hub').classList.toggle('on', !lesson && FOUR.includes(r));
    if (moved) { scrollTo(0, 0); if (last !== null) box.focus({ preventScroll: true }); } last = r;
    if (moved) setTimeout(() => box.classList.remove('enter'), 900); // later redraws of a list should not pop again
    Speak.mount(); Write.mount(); Skill.mount(); Exam.mount(); topBtn();
    $$('.tabs').forEach(t => { const s = $('[aria-selected=true]', t); if (s) t.scrollLeft = s.offsetLeft - 24; });
  }
  /* long pages get a button back to the top once the reader is more than a screen down */
  const LONG = ['hom-nay', 'lo-trinh', 'pinyin', 'chu-han', 'tu-vung', 'ngu-phap', 'thi-tuan', 'be-thu', 'gioi-thieu'];
  const topBtn = () => { $('#lenDau').hidden = !(LONG.includes(last) && !Exam.active() && scrollY > innerHeight * 1.2); };
  const act = {
    ...Pages.act, ...Quiz.act, ...Speak.act, ...Write.act, ...Skill.act, ...Backup.act, ...Lesson.act, ...Exam.act, ...Fx.act,
    word: (w, b) => sayWord(w, !!b.dataset.slow), syl: (s, b) => saySyl(s, !!b.dataset.slow), line: (i, b) => sayLine(C.sent[i] || C.extra[i], !!b.dataset.slow),
    seq: async (a, b) => { for (const s of a.split(' ')) { if (!await saySyl(s, !!b.dataset.slow)) return; await new Promise(r => setTimeout(r, 160)); } },
    tok: (w) => { const x = W(w); sayWord(w); peek(`${zh(w, 'mid')}<div>${pyHTML(x.p)}<b>${esc(x.v)}</b>${x.h ? `<small>Hán Việt: ${esc(x.h)}</small>` : ''}${isMay(w) ? MAY : ''}</div><button class="mini" data-act="detail" data-arg="${esc(w)}">Chi tiết</button>`); },
    /* the cursor leaves the search box first, else closing the window puts it back there and the list drops down again */
    detail: (w) => { closeFound(); $('#q').value = ''; if (document.activeElement?.tagName === 'INPUT') document.activeElement.blur(); detail(w); },
    close: () => Dlg.close(),
    fav: (w, b) => { S.fav[w] = isFav(w) ? -Date.now() : Date.now(); if (isFav(w)) addCards([w]); Store.save(); $$('[data-act=fav]').forEach(x => { if (x.dataset.arg === w) x.setAttribute('aria-pressed', isFav(w)); }); peek(isFav(w) ? `${zh(w)} đã vào mục Đã lưu và thẻ ôn tập.` : `Đã bỏ lưu ${zh(w)}.`, 2400); },
    dchar: (c) => { $$('[data-act=dchar]').forEach(b => b.setAttribute('aria-pressed', b.dataset.arg === c)); Hanzi.pad($('#dpad'), c); },
    tab: (a) => { const [id, k] = a.split(':'); UI.set(id, k); Quiz.stop(); Speak.stop(); Write.stop(); Skill.stop(); Sound.stop(); draw(); },
    ini: (i) => { UI.set('ini', i); draw(); },
    pal: (k, g) => { const x = C.lessons.find(l => l.a === k)?.an || C.friends.find(f => f.a === k); g?.classList.remove('bounce'); void g?.getBoundingClientRect(); g?.classList.add('bounce'); sayWord(x.z); peek(`${Art.face(k)}<div>${zh(x.z, 'mid')} ${pyHTML(x.p)}<b>${x.v}</b></div>`); },
    menu: () => { Dlg.open(`<button class="x" data-act="close" aria-label="Đóng">${Art.icon.close}</button><h2>Tất cả các mục</h2><p>${Fx.btn('Tiếng hiệu ứng')}</p><div class="allmenu">${PAGES.filter(x => x.id !== 'ki-nang').map(x => `<a href="#${x.id}" data-act="close">${Art.face(x.a)}<span>${x.t}</span></a>`).join('')}</div>`); },
    go: (h) => { closeFound(); $('#q').value = ''; if (h[0] === 'g') { UI.set('gb', 0); const id = h; location.hash = 'ngu-phap'; setTimeout(() => { draw(); $('#' + id)?.scrollIntoView({ block: 'center' }); $('#' + id)?.classList.add('flashit'); }, 60); } else location.hash = h; },
  };
  const closeFound = () => { $('#found').hidden = true; };
  function find() {
    const r = searchAll($('#q').value), f = $('#found'); if (!r) { f.hidden = true; return; }
    const sec = (t, l) => l.length ? `<h3>${t}</h3>${l.join('')}` : '';
    f.innerHTML = (sec('Từ vựng', r.words.slice(0, 7).map(w => `<button data-act="detail" data-arg="${esc(w)}">${zh(w, 'mid')}<span>${pyHTML(W(w).p)}<small>${esc(W(w).v)}</small></span></button>`))
      + sec('Bài học', r.lessons.slice(0, 4).map(l => `<button data-act="go" data-arg="bai-${l.id}">${Art.face(l.a)}<span>Bài ${l.id}: ${l.t}</span></button>`))
      + sec('Ngữ pháp', r.gram.slice(0, 4).map(g => `<button data-act="go" data-arg="g${g.id}">${Art.face('owl')}<span>${esc(g.t)}<small>${esc(g.f)}</small></span></button>`))
      + sec('Mục', r.pages.slice(0, 3).map(p => `<button data-act="go" data-arg="${p.id}">${Art.face(p.a)}<span>${p.t}</span></button>`))) || `<p>Chưa thấy “${esc($('#q').value)}” trong ${C.lessons.length} bài. Thử gõ ngắn hơn hoặc gõ pinyin không dấu nhé.</p>`;
    f.hidden = false;
  }
  /* while the microphone listens, nothing on the page may make a sound */
  const LOUD = new Set(['word', 'syl', 'line', 'seq', 'tok', 'skplay', 'pal', 'detail', 'spref', 'spme', 'spchar', 'explay', 'exsay', 'mute']);
  function fire(e, b) { const f = act[b.dataset.act]; if (!f || b.getAttribute('aria-disabled') === 'true') return; if (Speak.busy() && LOUD.has(b.dataset.act)) return; if (b.tagName !== 'A') e.preventDefault(); f(b.dataset.arg, b); }
  async function start() {
    $('#brandArt').innerHTML = Art.bun(); $('#lenDau').innerHTML = Art.icon.up; $('#searchIco').innerHTML = Art.icon.search; $('#sndTop').innerHTML = Fx.btn('Hiệu ứng'); Deco.paint(); Fx.start(); nav(); Store.load(); UI.load(); drawStreak();
    if (matchMedia('(max-width:699px)').matches) $('#q').placeholder = 'Tìm từ, bài học';
    try {
      const [a, b] = await Promise.all(['course', 'skills'].map(async n => { const r = await fetch(`data/${n}.json`, FRESH); if (!r.ok) throw 0; return r.json(); })); C = a; Skill.load(b);
      C.strokes = new Set(C.strokes); C.sent.forEach((s, i) => { s.i = i; });
      C.lessons.forEach(l => { l.dia?.forEach(d => { d.lines = d.lines.map(i => C.sent[i]); }); l.gram?.forEach(g => { g.x = g.x.map(i => C.sent[i]); }); });
      C.gram = C.lessons.flatMap(l => l.gram || []);
    } catch { $('#noi-dung').innerHTML = `<div class="emptybox">${Art.buddy('bear')}<p>Chưa tải được bài học. Bạn kiểm tra mạng rồi mở lại trang nhé.</p></div>`; return; }
    draw(); addEventListener('hashchange', () => { if (route() !== 'noi-dung') draw(); });
    Store.connect(() => { drawStreak(); if (!Quiz.active() && !Speak.active() && !Write.active() && !Skill.active() && !Exam.active() && !$('.exres') && !$('#dlg').open && !$('#win').open && !$('.fc') && !$('.fin') && document.activeElement?.tagName !== 'INPUT') draw(); });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (b) fire(e, b);
    /* tapping the menu item of the page you are on goes back to its start */
    const a = e.target.closest('#nav a'); if (a && a.hash === location.hash) { if (Exam.active()) act.exquit(); else { Quiz.stop(); Speak.stop(); Write.stop(); Skill.stop(); Sound.stop(); draw(); scrollTo(0, 0); } }
    if (!e.target.closest('#searchBox')) closeFound(); if (e.target === $('#dlg')) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) Dlg.close(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeFound();
    const b = e.target.closest?.('g[data-act]'); if (b && (e.key === 'Enter' || e.key === ' ')) fire(e, b);
    if ((Quiz.active() || Exam.active()) && !$('dialog[open]') && /^[1-4]$/.test(e.key) && e.target.tagName !== 'INPUT') $$('.quiz .opt, .exq .opt')[+e.key - 1]?.click();
  });
  document.addEventListener('input', e => { if (e.target.id === 'q') find(); if (e.target.id === 'wq') { UI.set('wq', e.target.value); $('#wlist').innerHTML = Pages.wordList(); } });
  addEventListener('scroll', topBtn, { passive: true });
  $('#q').addEventListener('focus', find);
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('#found button')?.click(); } }); // without preventDefault the same key press also presses the close button of the window it opens
  document.addEventListener('pointerdown', Sound.unlock, { once: true });
  $('#dlg').addEventListener('close', () => { Sound.stop(); if (!$('#dlg').open) Dlg.empty(); });
  start();
  return { draw };
})();
