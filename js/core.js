/* Shared helpers: data, pinyin, saved progress, audio, search. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
let C = null; // course data, filled by main.js

/* ---------- pinyin: "ni3 hao3" -> marked, coloured syllables ---------- */
const MARK = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
function syl(s) {
  const t = +s.slice(-1); let b = s.slice(0, -1).replace(/v/g, 'ü');
  if (t < 5) {
    const i = /a/i.test(b) ? b.search(/a/i) : b.includes('e') ? b.indexOf('e') : b.includes('ou') ? b.indexOf('o') : b.search(/[aeiouü](?!.*[aeiouü])/);
    if (i >= 0) { const m = MARK[b[i].toLowerCase()][t - 1]; b = b.slice(0, i) + (b[i] < 'a' ? m.toUpperCase() : m) + b.slice(i + 1); }
  }
  return { s: b, t };
}
function sylls(p) {
  const out = []; let gap = false; // two spaces in the data mean a written space
  for (const x of p.split(' ')) {
    if (!x) { gap = true; continue; }
    if (x === 'r5' && out.length) { out[out.length - 1].s += 'r'; continue; }
    const y = syl(x); if (gap) { y.s = ' ' + y.s; gap = false; } else if (out.length && /^[aeoāáǎàēéěèōóǒò]/.test(y.s)) y.s = "'" + y.s; out.push(y);
  }
  return out;
}
const pyText = (p) => sylls(p).map(x => x.s).join('');
const pyHTML = (p) => `<span class="py" lang="zh-Latn">${sylls(p).map(x => `<i class="t${x.t}">${x.s}</i>`).join('')}</span>`;
/* how it really sounds: a third tone right before another third tone is said as a second tone. ps = pinyin of each word, null for a pause. '' when nothing changes */
const heard = (ps) => {
  const w = ps.map(p => p && p.split(' ')), f = []; w.forEach((x, i) => x ? x.forEach((s, j) => s && s !== 'r5' && f.push([i, j])) : f.push(null)); let any = false;
  const at = f.map(k => k && w[k[0]][k[1]]); f.forEach((k, n) => { if (k && at[n + 1] && at[n].endsWith('3') && at[n + 1].endsWith('3')) { w[k[0]][k[1]] = at[n].slice(0, -1) + '2'; any = true; } });
  return any ? w.map((x, i) => x ? (i && w[i - 1] ? ' ' : '') + pyHTML(x.join(' ')) : i < w.length - 1 ? ', ' : '').join('') : '';
};
const heardWord = (w) => heard([W(w).p]), heardLine = (d) => heard(d.t.split(' ').map((t, i) => isPun(t) ? null : d.o?.[i] || W(t).p));
const zh = (s, cls = '') => `<span class="kai ${cls}" lang="zh-Hans">${esc(s)}</span>`;
const W = (w) => C.lex[w];
const isPun = (t) => /^[，。？！、：“”]$/.test(t);

/* ---------- saved progress: this browser first, then the person's private store ---------- */
const KEY = 'banhbao1';
const empty = () => ({ v: 1, epoch: 0, done: {}, w: {}, fav: {}, days: {}, ex: {} });
let S = empty();
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function merge(a, b) {
  if (!b || b.v !== 1) return a;
  if ((a.epoch || 0) !== (b.epoch || 0)) return { ...empty(), ...structuredClone((a.epoch || 0) > (b.epoch || 0) ? a : b) };
  const o = { ...empty(), ...structuredClone(a) };
  for (const [k, x] of Object.entries(b.done || {})) { const y = o.done[k]; o.done[k] = y ? { s: Math.max(x.s, y.s), t: Math.min(x.t, y.t) } : { ...x }; }
  for (const [k, x] of Object.entries(b.w || {})) if (!o.w[k] || x[2] > o.w[k][2]) o.w[k] = [...x];
  for (const [k, x] of Object.entries(b.fav || {})) if (!o.fav[k] || Math.abs(x) > Math.abs(o.fav[k])) o.fav[k] = x;
  for (const [k, x] of Object.entries(b.days || {})) { const y = o.days[k] || {}; o.days[k] = { l: Math.max(x.l || 0, y.l || 0), r: Math.max(x.r || 0, y.r || 0), e: Math.max(x.e || 0, y.e || 0) }; for (const z of ['x', 's', 'h', 'n', 'd']) if (x[z] || y[z]) o.days[k][z] = Math.max(x[z] || 0, y[z] || 0); }
  /* weekly tests: best score, c correct out of n, and how many tries */
  for (const [k, x] of Object.entries(b.ex || {})) { const y = o.ex[k]; if (!y) { o.ex[k] = { ...x }; continue; } const m = x.c * y.n > y.c * x.n || (x.c * y.n === y.c * x.n && x.n > y.n) ? x : y; o.ex[k] = { c: m.c, n: m.n, k: Math.max(x.k, y.k), t: Math.max(x.t, y.t) }; }
  /* speaking (sp), listening (li) and reading (re) rounds: best mark in percent, and how many rounds; absent until the first one */
  for (const f of ['sp', 'li', 're']) for (const [k, x] of Object.entries(b[f] || {})) { const y = o[f]?.[k]; o[f] = { ...o[f], [k]: y ? { m: Math.max(x.m, y.m), k: Math.max(x.k, y.k), t: Math.max(x.t, y.t) } : { ...x } }; }
  /* writing: best mark per stage for each character, and when it is due again; absent until the first one */
  for (const [k, x] of Object.entries(b.wr || {})) { const y = o.wr?.[k]; if (!y) { o.wr = { ...o.wr, [k]: { ...x } }; continue; } const z = { ...(x.t > y.t ? x : y), k: Math.max(x.k || 0, y.k || 0) }; for (const s of ['a', 'b', 'm']) if (x[s] !== undefined || y[s] !== undefined) z[s] = Math.max(x[s] || 0, y[s] || 0); o.wr = { ...o.wr, [k]: z }; }
  return o;
}
const same = (a, b) => JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b));
const sortKeys = (x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sortKeys(x[k])])) : x;
const Store = {
  ref: null, ready: false, busy: false, again: false, remote: null, timer: 0, status: 'local',
  load() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x?.v === 1) S = { ...empty(), ...x }; } catch { } },
  local() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } },
  save() { this.local(); clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 1200); },
  async push() {
    if (!this.ready) return; if (this.busy) { this.again = true; return; }
    if (this.remote && same(this.remote, S)) return;
    this.busy = true; const sent = structuredClone(S);
    try { await this.ref.set(sent); this.remote = sent; this.status = 'synced'; } catch { this.status = 'local'; }
    this.busy = false; if (this.again) { this.again = false; this.push(); }
  },
  async connect(onChange) {
    try {
      if (!window.claude?.use) return;
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      const id = await user?.id(); if (!db || !id) return;
      this.ref = db.doc('data/users/' + id + '/progress');
      this.ref.onSnapshot(sn => {
        if (sn.metadata.hasPendingWrites) return;
        const d = sn.exists ? sn.data() : null;
        if (d) { const m = merge(S, d); if (!same(m, S)) { S = m; this.local(); onChange(); } }
        if (!sn.metadata.fromCache) { this.remote = d ? structuredClone(d) : null; this.ready = true; this.status = 'synced'; if (!d ? Object.keys(S.days).length : !same(d, S)) this.save(); }
      }, () => { this.ready = false; this.status = 'local'; });
    } catch { }
  },
};
/* k: l lesson, r review, e ear training, n listening, s speaking, d reading, h writing, x weekly test */
const mark = (k) => { const d = today(), was = streak(); S.days[d] = { l: 0, r: 0, e: 0, ...S.days[d] }; S.days[d][k] = (S.days[d][k] || 0) + 1; Store.save(); drawStreak(); if (streak() > was) { const e = $('#streak'); e.classList.remove('grow'); void e.offsetWidth; e.classList.add('grow'); } };
const didToday = (k) => S.days[today()]?.[k] || 0;
function streak() {
  const d = new Date(); let n = 0;
  if (!S.days[today(d)]) d.setDate(d.getDate() - 1);
  while (S.days[today(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function drawStreak() { const n = streak(); $('#streak').innerHTML = `${Art.paw}<b>${n}</b><span>ngày</span>`; $('#streak').setAttribute('aria-label', `Đã học ${n} ngày liên tiếp`); }
const isFav = (w) => (S.fav[w] || 0) > 0;
const isDone = (n) => !!S.done[n];
const nextLesson = () => C.lessons.find(l => !isDone(l.id)) || null;
/* small view state (open tab, lesson step): this tab only */
const UI = { d: {}, load() { try { this.d = JSON.parse(sessionStorage.getItem(KEY + 'ui')) || {}; } catch { } }, get(k, v) { return this.d[k] ?? v; }, set(k, v) { this.d[k] = v; try { sessionStorage.setItem(KEY + 'ui', JSON.stringify(this.d)); } catch { } } };

/* ---------- spaced repetition ---------- */
const GAP = [0, 1, 3, 7, 14, 30];
const addCards = (ws) => ws.forEach(w => { if (!S.w[w]) S.w[w] = [0, today(), Date.now()]; });
const dueCards = () => Object.entries(S.w).filter(([w, x]) => W(w) && x[1] <= today()).sort((a, b) => a[1][0] - b[1][0] || (a[1][1] < b[1][1] ? -1 : 1)).map(x => x[0]);
function grade(w, ok) {
  const b = ok ? Math.min((S.w[w]?.[0] || 0) + 1, 5) : 0, d = new Date(); d.setDate(d.getDate() + GAP[b]);
  S.w[w] = [b, today(d), Date.now()];
}

/* asks whether the file has changed before using a kept copy: sounds and the table that cuts them must be from the same day */
const FRESH = { cache: 'no-cache' };
/* ---------- audio: each pack is several mp3 clips joined, cut out by byte range ---------- */
const Sound = {
  packs: {}, urls: {}, el: new Audio(), token: 0,
  unlock() { const a = Sound.el; a.src = 'data:audio/mpeg;base64,' + SILENT; a.play().catch(() => { }); },
  pack(n) { return this.packs[n] ||= fetch('audio/' + n + '.mp3', FRESH).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete this.packs[n]; throw e; }); },
  async url(k) {
    if (this.urls[k]) return this.urls[k];
    const c = C.clips[k]; if (!c) throw 0;
    const buf = await this.pack(C.packs[c[0]]);
    return this.urls[k] = URL.createObjectURL(new Blob([buf.slice(c[1], c[1] + c[2])], { type: 'audio/mpeg' }));
  },
  stop() { this.token++; this.el.pause(); },
  /* resolves true when the clip played to its end, false when something newer replaced it */
  async play(k, slow = false, text = '', rate = 1) {
    const me = ++this.token; this.el.pause();
    try {
      const u = await this.url(k); if (me !== this.token) return false;
      const a = this.el; a.src = u; a.preservesPitch = a.webkitPreservesPitch = true; a.defaultPlaybackRate = a.playbackRate = slow ? .65 : rate;
      await a.play();
      return await new Promise(r => { const f = () => { a.removeEventListener('ended', f); a.removeEventListener('pause', f); r(a.ended && me === this.token); }; a.addEventListener('ended', f); a.addEventListener('pause', f); });
    } catch (e) {
      if (me !== this.token || e?.name === 'AbortError') return false;
      if (e?.name === 'NotAllowedError') return false;
      const v = window.speechSynthesis?.getVoices().find(x => /^zh[-_](CN|Hans)/i.test(x.lang));
      if (v && text) { const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = slow ? .6 : .85; speechSynthesis.cancel(); speechSynthesis.speak(u); }
      else peek('Chưa phát được âm thanh. Bạn kiểm tra mạng rồi bấm lại nhé.');
      return false;
    }
  },
};
const SILENT = '//MkxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MkxCMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MkxEYAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MkxGkAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MkxIwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
const sayWord = (w, slow) => Sound.play('w' + w, slow, w);
const saySyl = (s, slow) => Sound.play('s' + s, slow);
const sayLine = (d, slow) => Sound.play('t' + d.i, slow, d.t.replace(/ /g, ''), .92);

/* ---------- small shared pieces ---------- */
let peekTimer = 0;
const hidePeek = () => { clearTimeout(peekTimer); $('#peek').hidden = true; };
/* while the window is open the note sits inside it, else it would hide behind and still be there after closing */
function peek(html, ms = 5200) { const e = $('#peek'), d = $('#dlg'); if (d.open) d.append(e); e.innerHTML = html; e.hidden = false; clearTimeout(peekTimer); peekTimer = setTimeout(hidePeek, ms); }
/* the one window of the site; closing it, in whatever way, leaves nothing behind */
const Dlg = {
  empty() { const d = $('#dlg'); hidePeek(); d.before($('#peek')); d.innerHTML = ''; },
  open(html) { const d = $('#dlg'); this.empty(); d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0; return d; },
  close() { const d = $('#dlg'); if (d.open) d.close(); this.empty(); },
};
const btnSound = (act, arg, label, slow = false) => `<button class="snd" data-act="${act}" data-arg="${esc(arg)}" ${slow ? 'data-slow="1"' : ''} aria-label="${esc(label)}">${slow ? Art.icon.slow : Art.icon.sound}</button>`;
/* which sounds are read by a machine: the words listed in C.may, and every sentence. The page says so wherever one is played */
const isMay = (w) => C.may.includes(w), MAY = '<span class="may">Giọng máy</span>';
const mayNote = (what = 'Các câu ở đây') => `<p class="maynote">${MAY} ${what} do máy đọc, chưa có người bản xứ duyệt. Muốn nghe người thật đọc từng âm, bạn mở <a href="#pinyin">Phòng pinyin</a>.</p>`;
const favBtn = (w) => `<button class="fav" data-act="fav" data-arg="${esc(w)}" aria-pressed="${isFav(w)}" aria-label="Lưu từ ${esc(w)}">${Art.icon.heart}</button>`;
/* the words of a sentence in a row. A mark stays with the word before it, an opening quote with the word after it, so no line of text starts with a comma */
function inLine(d, word, cls = '') {
  const g = []; d.t.split(' ').forEach((t, i) => { const h = isPun(t) ? `<span class="pun kai">${t}</span>` : word(t, i), was = g.at(-1); if (was && (was.open || (isPun(t) && t !== '“'))) { was.h += h; was.n++; was.open = t === '“'; } else g.push({ h, n: 1, open: t === '“' }); });
  return `<span class="ln ${cls}" lang="zh-Hans">${g.map(x => x.n > 1 ? `<span class="keep">${x.h}</span>` : x.h).join('')}</span>`;
}
/* one sentence: pinyin over each word, tap a word for its meaning */
const lineHTML = (d) => inLine(d, (t, i) => `<button class="tok" data-act="tok" data-arg="${esc(t)}"><span class="p">${pyHTML(d.o?.[i] || W(t).p)}</span>${zh(t)}</button>`);
const tabs = (id, list, cur) => `<div class="tabs" role="tablist" id="${id}">${list.map(([k, t]) => `<button role="tab" data-act="tab" data-arg="${id}:${k}" aria-selected="${k === cur}">${t}</button>`).join('')}</div>`;
/* the row of buttons that chooses a lesson; on phones only the numbers show, so all of them fit without scrolling sideways */
const lessonChips = (act, cur, ids = C.lessons.map(x => x.id), pre = '') => `<div class="chips spless" role="group" aria-label="Chọn bài">${ids.map(i => `<button class="chip" data-act="${act}" data-arg="${pre}${i}" aria-pressed="${i === cur}" aria-label="Bài ${i}"><span>Bài </span>${i}</button>`).join('')}</div>`;
const hero = (cls, animal, title, text) => `<header class="hero ${cls}"><div><h1>${title}</h1><p>${text}</p></div>${Deco.trio(animal)}</header>`;
/* every three stars, from lessons, the four skills and weekly tests, bring one more friend */
const allStars = () => Object.values(S.done).reduce((a, x) => a + x.s, 0) + Object.values(S.ex || {}).reduce((a, x) => a + Fx.stars(x.c, x.n), 0) + Object.values(S.sp || {}).reduce((a, x) => a + Fx.stars(x.m, 100), 0) + Write.starsAll() + Skill.starsAll();
const guests = () => C.friends.slice(0, Math.floor(allStars() / 3));
const newcomers = (before) => guests().slice(before).map(f => `${Art.face(f.a)} Bạn mới: ${f.v}`);
function wordCard(w) {
  const x = W(w);
  return `<article class="wc"><button class="wmain" data-act="word" data-arg="${esc(w)}" aria-label="Nghe từ ${esc(w)}">${zh(w, 'big')}${pyHTML(x.p)}${heardWord(w) ? `<span class="heard">đọc là ${heardWord(w)}</span>` : ''}<span class="mean">${esc(x.v)}</span><span class="hv">${x.h ? 'Hán Việt: ' + esc(x.h) : ''}</span>${isMay(w) ? MAY : ''}</button><div class="wtools">${favBtn(w)}<button class="mini" data-act="detail" data-arg="${esc(w)}">Chi tiết</button></div></article>`;
}
function detail(w) {
  const x = W(w), ex = C.sent.filter(s => s.t.split(' ').includes(w)).slice(0, 3), chars = [...new Set(w)].filter(c => C.strokes.has(c));
  Dlg.open(`<button class="x" data-act="close" aria-label="Đóng">${Art.icon.close}</button>
    <div class="dh">${zh(w, 'huge')}<div>${pyHTML(x.p)}${heardWord(w) ? `<p class="heard">Đọc là ${heardWord(w)}, vì hai thanh 3 đi liền</p>` : ''}<p class="mean">${esc(x.v)}</p>${x.h ? `<p class="hv">Hán Việt: ${esc(x.h)}</p>` : ''}</div></div>
    <div class="row">${`<button class="btn soft" data-act="word" data-arg="${esc(w)}">${Art.icon.sound} Nghe</button><button class="btn soft" data-act="word" data-slow="1" data-arg="${esc(w)}">${Art.icon.slow} Nghe chậm</button>`}${favBtn(w)}</div>${isMay(w) ? `<p class="maynote">${MAY} Từ này do máy đọc, chưa có bản thu của người thật.</p>` : ''}
    ${x.n ? `<p class="wnote"><b>Lưu ý:</b> ${esc(x.n)}</p>` : ''}
    ${ex.length ? `<h3>Trong câu ${MAY}</h3>${ex.map(s => `<div class="exl">${btnSound('line', s.i, 'Nghe câu')}<div>${lineHTML(s)}<p>${esc(s.v)}</p></div></div>`).join('')}` : ''}
    ${chars.length ? `<h3>Cách viết</h3><div class="dwrite"><div class="row chars">${chars.map((c, i) => `<button class="chip kai" data-act="dchar" data-arg="${c}" aria-pressed="${!i}">${c}</button>`).join('')}</div><div id="dpad"></div></div>` : ''}
    ${x.b ? `<p class="from">Học ở <a href="#bai-${x.b}" data-act="close">Bài ${x.b}: ${esc(C.lessons[x.b - 1].t)}</a></p>` : ''}`);
  Sound.pack(C.packs[C.clips['w' + w]?.[0]]).catch(() => { });
  if (chars.length) Hanzi.pad($('#dpad'), chars[0]);
}

/* ---------- search ---------- */
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
function searchAll(q) {
  q = q.trim().toLowerCase(); if (!q) return null;
  const n = plain(q), nn = n.replace(/[\s'1-5]/g, ''), marked = q !== n, hit = [];
  for (const w of C.order) {
    const x = W(w); if (!x.b) continue; let s = 0;
    const py = plain(x.p.replace(/v/g, 'u').replace(/[ 1-5]/g, '')), v = x.v.toLowerCase(), h = x.h.toLowerCase(), words = plain(v).split(/[^a-z0-9]+/).join(' ');
    if (w === q) s = 100; else if (w.includes(q) || (q.length > 1 && q.includes(w) && /[\u4e00-\u9fff]/.test(q))) s = 80;
    if (nn && py === nn) s = Math.max(s, 70); else if (nn.length > 1 && py.startsWith(nn)) s = Math.max(s, 50);
    if (v.split(/[,;()] ?|, /).includes(q)) s = Math.max(s, 90); else if (marked && (' ' + v).includes(' ' + q)) s = Math.max(s, 75);
    else if (!marked && (' ' + words).includes(' ' + n)) s = Math.max(s, words.split(' ').includes(n) || words === n ? 60 : 40);
    if (h === q) s = Math.max(s, 65); else if (q.length > 1 && (marked ? h : plain(h)).includes(marked ? q : n)) s = Math.max(s, 35);
    if (s) hit.push([s, w]);
  }
  hit.sort((a, b) => b[0] - a[0]);
  const has = (t) => plain(t).includes(n) || t.includes(q);
  return {
    words: hit.map(h => h[1]),
    gram: C.gram.filter(g => has(g.t + ' ' + g.f) || (n.length > 3 && has(g.e))),
    lessons: C.lessons.filter(l => has(`bài ${l.id} ${l.t} ${l.zh || ''}`)),
    pages: PAGES.filter(x => has(x.t + ' ' + x.k)),
  };
}
