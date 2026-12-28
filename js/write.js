/* Writing room: a square that takes Apple Pencil, finger or mouse; trace, copy, then write from memory. The marking lives in ink.js. */
const Write = (() => {
  const PASS = Ink.PASS, GOOD = Ink.GOOD, EDGE = 31, SPAN = Ink.BOX + EDGE * 2, INKED = '#3b2331', RED = '#d23f69';
  const STAGE = { a: ['Tô theo mẫu', 'Tô từng nét theo mũi tên.'], b: ['Nhìn mẫu, tự viết', 'Nhìn chữ mẫu rồi viết lại vào ô trống.'], m: ['Viết từ trí nhớ', 'Không có mẫu. Nhớ chữ rồi viết ra nhé.'] };
  let data = null, all = [];
  const need = () => Hanzi.need().then(d => { data = d; all = Object.values(d); });

  /* ---------- what a character sounds like and means, taken from the words it is in ---------- */
  let book = null;
  const facts = (c) => {
    if (!book) {
      book = {}; for (const [w, x] of Object.entries(C.lex)) { const p = x.p.trim().split(/\s+/); [...w].forEach((ch, i) => (book[ch] ||= []).push({ w, p: (p[i] || '').toLowerCase(), b: x.b || 99 })); }
      for (const ch in book) { const a = book[ch].sort((x, y) => x.b - y.b || x.w.length - y.w.length), one = a.find(x => x.w === ch), p = (one || a.find(x => !/5$/.test(x.p)) || a[0]).p, inW = one || a.find(x => x.p === p) || a[0]; book[ch] = { p, w: inW.w, one: !!one, n: a[0].b < 99 ? a[0].b : 0, m: C.lessons.flatMap(l => l.chars || []).find(y => y.c === ch)?.m }; }
    }
    return book[c];
  };
  const say = (c) => { const f = facts(c), k = f.one ? 'w' + c : C.clips['w' + f.w] ? 'w' + f.w : 's' + f.p; return Sound.play(C.clips[k] ? k : 's' + f.p, false, f.one ? c : f.w); };
  /* a character that never stands alone is asked for inside its word, with a gap */
  const told = (c, hide) => { const f = facts(c), x = W(f.w); return f.one ? `<p class="wrpy">${pyHTML(f.p)}</p><p class="wrvi">${esc(x.v)}</p>` : `<p class="wrpy">${hide ? '' : pyHTML(f.p)}</p><p class="wrvi">${hide ? '' : 'trong từ '}<span class="kai" lang="zh-Hans">${[...f.w].map(z => z === c ? (hide ? '<i class="gap"></i>' : `<b>${z}</b>`) : z).join('')}</span> ${pyHTML(x.p)}: ${esc(x.v)}</p>`; };
  const charsOf = (n) => { const l = C.lessons[n - 1]; return l?.chars ? [...new Set([...l.chars.map(x => x.c), ...l.words.flatMap(w => [...w])])].filter(c => C.strokes.has(c)) : []; };
  const main = (n) => C.lessons[n - 1].chars.map(x => x.c);

  /* ---------- drawing ---------- */
  const glyph = (x, f) => `<g transform="translate(0 900) scale(1 -1)">${x.strokes.map((d, i) => { const c = f(i); return c ? `<path d="${d}" fill="${c}"/>` : ''; }).join('')}</g>`;
  const frame = (h, cls) => `<svg viewBox="${-EDGE} ${-EDGE} ${SPAN} ${SPAN}" class="${cls}" aria-hidden="true">${h}</svg>`;
  const GRID = frame(`<path d="M512 -31V1055M-31 512H1055M-31 -31L1055 1055M1055 -31L-31 1055" fill="none" stroke="#f6c9d4" stroke-width="5" stroke-dasharray="26 26"/>`, 'grid');
  const line = (m) => m.map(([a, b], i) => (i ? 'L' : 'M') + a + ' ' + (900 - b)).join('');
  /* stroke whose turn it is: number at the start, dashed way, arrow at the end */
  const guide = (x, j) => { const m = Ink.model(x)[j].p, a = m[0], e = m.at(-1), k = m.at(-4), t = Math.atan2(e[1] - k[1], e[0] - k[0]), h = (d) => `${(e[0] - 58 * Math.cos(t + d)).toFixed(0)} ${(e[1] - 58 * Math.sin(t + d)).toFixed(0)}`; return `<g class="way"><path d="${line(x.medians[j])}" fill="none" stroke="${RED}" stroke-width="9" stroke-dasharray="20 18" stroke-linecap="round"/><path d="M${h(.55)}L${e[0]} ${e[1]}L${h(-.55)}" fill="none" stroke="${RED}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${a[0]}" cy="${a[1]}" r="37" fill="${RED}"/><text x="${a[0]}" y="${a[1] + 17}" text-anchor="middle" font-size="50" font-weight="800" fill="#fff" font-family="Baloo 2,sans-serif">${j + 1}</text></g>`; };
  let uid = 0;
  /* draws the model stroke by stroke inside an svg; only: one stroke */
  async function play(svg, x, only = -1, base = '#ecd9e0', ink = INKED) {
    const me = svg.dataset.run = String(++uid), id = 'wc' + me, on = (i) => only < 0 || i === only;
    svg.innerHTML = `<defs>${x.strokes.map((d, i) => on(i) ? `<clipPath id="${id}-${i}"><path d="${d}"/></clipPath>` : '').join('')}</defs>${only < 0 ? glyph(x, () => base) : ''}<g transform="translate(0 900) scale(1 -1)">${x.medians.map((m, i) => on(i) ? `<g clip-path="url(#${id}-${i})"><path class="mv" d="${m.map(([a, b], k) => (k ? 'L' : 'M') + a + ' ' + b).join('')}" fill="none" stroke="${ink}" stroke-width="150" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1.2 2" stroke-dashoffset="1.35"/></g>` : '').join('')}</g>`;
    const ps = $$('.mv', svg), L = x.medians.filter((_, i) => on(i)).map(m => Ink.len(m));
    for (let i = 0; i < ps.length; i++) { if (svg.dataset.run !== me || !svg.isConnected) return false; const T = Fx.calm() ? 0 : 260 + L[i] * .75; if (T && ps[i].animate) await ps[i].animate([{ strokeDashoffset: 1.35 }, { strokeDashoffset: 0 }], { duration: T, easing: 'ease-in-out' }).finished.catch(() => { }); ps[i].setAttribute('stroke-dashoffset', 0); await new Promise(r => setTimeout(r, Fx.calm() ? 350 : 170)); }
    return svg.dataset.run === me;
  }

  /* ---------- pen or finger: once a pen has touched the square, a resting hand no longer draws ---------- */
  const BUT = KEY + 'but'; let pen = null, penEnd = -1e9, penOn = false; try { pen = localStorage.getItem(BUT); } catch { }
  const setPen = (v) => { pen = v; try { localStorage.setItem(BUT, v); } catch { } $$('.wrpen').forEach(b => { b.hidden = false; b.setAttribute('aria-pressed', v === '1'); }); };
  /* a palm that lands on a button while the pen is writing must not press it */
  let palm = false;
  document.addEventListener('pointerdown', e => { palm = e.pointerType === 'touch' && (penOn || performance.now() - penEnd < 450); }, true);
  document.addEventListener('click', e => { if (palm) { palm = false; e.stopPropagation(); e.preventDefault(); } }, true);

  /* ---------- the square ---------- */
  let P = null; // the square on screen
  const tool = (k, icon, t, cls = '') => `<button class="wrt ${cls}" data-act="wrtool" data-arg="${k}">${icon}<span>${t}</span></button>`;
  /* o: s stage, exam, saved strokes, done(result, strokes) */
  function square(el, c, o) {
    const x = data[c], n = x.strokes.length, s = o.s;
    el.innerHTML = `<div class="wrtools">${tool('undo', Art.icon.undo, 'Xoá nét')}${tool('clear', Art.icon.bin, 'Viết lại')}${o.exam || s === 'a' ? '' : tool('hint', Art.icon.eye, 'Gợi ý')}${s === 'a' ? '' : tool('mark', Art.icon.check, o.exam ? 'Xong chữ này' : 'Chấm điểm', 'go')}<button class="wrpen" data-act="wrpen" aria-pressed="${pen === '1'}" ${pen === null ? 'hidden' : ''}><i></i>Chỉ nhận bút</button></div>
      <p class="padmsg wrmsg" role="status"></p>
      <div class="wrpad">${GRID}${frame('', 'under')}<canvas aria-label="Ô viết chữ"></canvas><div class="wrstars" aria-hidden="true"></div></div>`;
    const box = $('.wrpad', el), cv = $('canvas', el), g = cv.getContext('2d'), under = $('.under', el), msg = $('.wrmsg', el);
    const me = { el, c, x, s, exam: !!o.exam, strokes: [], live: null, slips: 0, run: 0, hints: 0, over: false, timer: 0, touched: 0, k: 1 }; P = me;
    const text = (h) => { msg.innerHTML = h; };
    const U = (i) => { const w = $(`[data-arg=${i}]`, el); return w; }, tools = () => { const some = me.strokes.length > 0; U('undo').disabled = !some || me.over; U('clear').disabled = !some && !me.slips; if (U('mark')) U('mark').disabled = !some || me.over; if (U('hint')) U('hint').disabled = me.over; };
    /* ink: thicker when pressed harder; without a pen, thinner when faster */
    const at = (e, r) => [(e.clientX - r.left) / r.width * SPAN - EDGE, (e.clientY - r.top) / r.height * SPAN - EDGE];
    const seg = (p, i, col) => { const a = p[i - 1], b = p[i], z = p[i - 2]; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = (a[2] + b[2]) / 2; g.beginPath(); if (z) g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); else g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.stroke(); };
    const tail = (p, col) => { const b = p.at(-1), a = p.at(-2) || b; g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = Math.max(6, b[2]); g.beginPath(); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.lineTo(b[0] + .01, b[1]); g.stroke(); };
    const stroke = (p, col) => { for (let i = 1; i < p.length; i++) seg(p, i, col); tail(p, col); };
    const wipe = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const k = cv.width / SPAN; g.setTransform(k, 0, 0, k, EDGE * k, EDGE * k); };
    const redraw = () => { wipe(); const bad = me.bad || new Map(); me.strokes.forEach((q, i) => stroke(q.p, bad.has(i) ? RED : INKED)); if (me.live) stroke(me.live.p, INKED); bad.forEach((t, i) => { if (!t || !me.strokes[i]) return; const [a, b] = me.strokes[i].p[0]; g.fillStyle = '#fff'; g.strokeStyle = RED; g.lineWidth = 7; g.beginPath(); g.arc(a, b, 33, 0, 7); g.fill(); g.stroke(); g.fillStyle = RED; g.font = '800 44px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, a, b + 4); }); };
    const size = () => { const w = box.clientWidth; if (!w) return; cv.width = cv.height = Math.round(w * Math.min(3, devicePixelRatio || 1)); redraw(); };
    new ResizeObserver(() => { if (me.el.isConnected && P === me) size(); }).observe(box); size();
    const show = () => { under.dataset.run = ''; under.innerHTML = s === 'a' && !me.over ? glyph(x, i => i === me.strokes.length ? '#ffc3d0' : '#efe1e7') + (me.strokes.length < n ? guide(x, me.strokes.length) : '') : ''; };
    const width = (e, q, v) => { const last = q.p.at(-1)?.[2], t = q.type === 'pen' ? 40 * (.3 + 1.15 * (e.pressure || .5)) : 40 * Math.max(.55, Math.min(1.1, 1.15 - v * .13)); return last ? last * .72 + t * .28 : t * .8; };
    const WHY = {
      rev: (v, j) => `Nét ${j + 1} viết ngược chiều. Đặt bút ở chấm số ${j + 1} rồi kéo theo mũi tên.`, order: (v, j) => `Đó là nét ${v.k + 1}. Nét ${j + 1} viết trước nhé.`, far: (v, j) => `Nét ${j + 1} chưa nằm trên khung mờ.`, form: (v, j) => `Nét ${j + 1} chưa đúng hình. Tô theo mũi tên nhé.`,
      short: (v, j) => `Nét ${j + 1} hơi ngắn, kéo tới đầu mũi tên nhé.`, long: (v, j) => `Nét ${j + 1} hơi dài, dừng ở đầu mũi tên nhé.`, dot: (v, j) => `Đặt bút ở chấm số ${j + 1} rồi kéo theo mũi tên.`,
    };
    const flash = (p) => { me.ghost = true; redraw(); stroke(p, RED); setTimeout(() => { if (P === me && me.ghost) { me.ghost = false; if (!me.live) redraw(); } }, 420); };
    function put(q) {
      if (s === 'a') {
        const j = me.strokes.length, v = Ink.next(q.p, x, j, [...Array(j).keys()]);
        if (!v.ok) { me.slips++; me.run++; Fx.snd.wrong(); flash(q.p); text(WHY[v.why](v, j)); if (me.run >= 2) { const w = under; play(w, x, j, '', '#ff9fb8').then(ok => { if (ok && P === me && !me.over) show(); }); } tools(); return; }
        me.run = 0; me.strokes.push(q); redraw(); show(); tools(); if (me.strokes.length === n) return finish(); Fx.snd.tick(me.strokes.length); text(`Đúng rồi! Còn ${n - me.strokes.length} nét.`); return;
      }
      me.strokes.push(q); redraw(); show(); tools(); const k = me.strokes.length;
      if (k < n) text(o.exam ? `Chữ này có ${n} nét, bạn đã viết ${k}.` : `Đã viết ${k} nét.`); else { text(o.exam ? 'Đủ nét rồi. Nhấc bút là máy ghi lại.' : 'Đủ nét rồi. Nhấc bút là máy chấm.'); me.timer = setTimeout(finish, 1500); }
    }
    const cut = () => { me.live = null; redraw(); };
    const down = (e) => {
      if (me.over || e.button > 0) return; const now = performance.now();
      if (e.pointerType === 'pen') { penOn = true; if (me.live) cut(); if (pen !== '1') { setPen('1'); me.strokes = me.strokes.filter(q => q.type === 'pen' || now - q.t > 1500); if (!me.strokes.length) me.slips = me.run = 0; redraw(); show(); } }
      else if (e.pointerType === 'touch') { if (pen === '1') { if (!penOn && now - penEnd > 2500 && ++me.touched > 1) text('Ô này đang chỉ nhận bút. Muốn viết bằng ngón tay thì tắt nút “Chỉ nhận bút” nhé.'); return; } if (me.live) return; }
      else if (me.live) return;
      e.preventDefault(); clearTimeout(me.timer); try { box.setPointerCapture(e.pointerId); } catch { }
      if (me.ghost) { me.ghost = false; redraw(); } const [a, b] = at(e, cv.getBoundingClientRect()), q = { id: e.pointerId, type: e.pointerType, p: [], t: now, at: e.timeStamp }; q.p.push([a, b, width(e, q, 0)]); me.live = q; box.classList.add('busy');
    };
    const go = (e) => {
      const q = me.live; if (!q || q.id !== e.pointerId) return; e.preventDefault(); const r = cv.getBoundingClientRect(); let evs = e.getCoalescedEvents?.() || []; if (!evs.length) evs = [e];
      for (const v of evs) { const [a, b] = at(v, r), z = q.p.at(-1), d = Math.hypot(a - z[0], b - z[1]); if (d < 2.5) continue; const dt = Math.max(1, v.timeStamp - q.at); q.at = v.timeStamp; q.p.push([a, b, width(v, q, d / dt)]); seg(q.p, q.p.length - 1, INKED); }
    };
    const up = (e) => {
      const q = me.live; if (e.pointerType === 'pen') { penOn = false; penEnd = performance.now(); } if (!q || q.id !== e.pointerId) return; me.live = null; box.classList.remove('busy');
      if (e.type === 'pointercancel') { redraw(); return; } put(q);
    };
    /* the square listens a little beyond its border, so a stroke may start on the edge */
    box.addEventListener('pointerdown', down); box.addEventListener('pointermove', go); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    /* iPad: stops scrolling, the loupe and Scribble from stealing the strokes */
    for (const t of ['touchstart', 'touchmove']) box.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); box.addEventListener('contextmenu', e => e.preventDefault());
    function finish() {
      clearTimeout(me.timer); if (me.over || P !== me || !me.strokes.length) return; me.over = true; me.live = null;
      const r = Ink.mark(me.strokes.map(q => q.p), x, { guide: s === 'a', slips: me.slips, hints: me.hints, all }); r.slips = me.slips; r.hints = me.hints; r.drawn = me.strokes.length; r.L = me.strokes.map(q => Ink.len(q.p)); me.res = r;
      if (!o.exam) reveal(); tools(); text(o.exam ? 'Đã ghi chữ của bạn. Kết quả hiện sau khi nộp bài.' : ''); o.done(r, me.strokes.map(q => Ink.even(q.p, 14).map(z => [Math.round(z[0]), Math.round(z[1])])));
    }
    /* after marking: the model shows in green under the ink, strokes to fix turn red */
    function reveal() { const r = me.res; me.bad = new Map(); [...r.bad, ...r.rev, ...r.late].forEach(j => { if (r.at[j] >= 0) me.bad.set(r.at[j], j + 1); }); r.extra.forEach(i => me.bad.set(i, '')); if (r.like) me.bad.clear(); under.innerHTML = glyph(x, i => r.miss.includes(i) ? '#7cc79c' : '#c9ead6'); redraw(); }
    me.finish = finish; me.text = text;
    me.tool = {
      undo: () => { if (me.over) return; clearTimeout(me.timer); me.strokes.pop(); redraw(); show(); tools(); text('Đã xoá nét cuối.'); },
      clear: () => { clearTimeout(me.timer); if (o.exam && me.over) return; const was = me.over; Object.assign(me, { strokes: [], live: null, slips: 0, run: 0, hints: 0, over: false, bad: null, res: null }); redraw(); show(); tools(); text(STAGE[s][1]); if (was) o.redo?.(); },
      hint: () => { if (me.over) return; const j = me.strokes.length; if (j >= n) return; clearTimeout(me.timer); me.hints++; text(`Nét ${j + 1} viết thế này. Mỗi gợi ý trừ 6 điểm.`); play(under, x, j, '', '#ffb3c4').then(ok => ok && setTimeout(() => { if (P === me && !me.over) show(); }, 700)); },
      mark: finish,
    };
    if (o.saved) { me.strokes = o.saved.map(p => ({ type: 'old', t: 0, p: p.map(([a, b]) => [a, b, 34]) })); me.over = true; redraw(); }
    show(); tools(); text(o.saved ? 'Đã ghi chữ của bạn. Kết quả hiện sau khi nộp bài.' : o.exam ? `Chữ này có ${n} nét. Viết bằng bút, ngón tay hoặc chuột.` : STAGE[s][1]); return me;
  }

  /* ---------- words about a result ---------- */
  const cls = (p) => p >= GOOD ? 'good' : p >= PASS ? 'ok' : 'bad';
  function notes(r, x, s) {
    const a = [], N = (j) => `Nét ${j + 1}`, few = (l) => l.slice(0, 3).map(j => j + 1).join(', '); if (r.empty) return ['Ô còn trống, bạn viết chữ rồi hãy chấm nhé.'];
    if (r.like) a.push(`Trông giống chữ ${zh(r.like)} hơn. Bạn so lại với mẫu nhé.`);
    else if (r.miss.length + r.bad.length > r.n / 2) a.push('Chưa giống chữ mẫu. Bấm vào chữ mẫu để xem cách viết rồi thử lại nhé.');
    else {
      if (r.drawn < r.n) a.push(`Chữ này có <b>${r.n} nét</b>, bạn viết ${r.drawn}. Thiếu nét ${few(r.miss)}. Nhớ nhấc bút sau mỗi nét.`); else if (r.miss.length) a.push(`Nét ${few(r.miss)} chưa giống mẫu.`);
      if (r.extra.length && r.drawn > r.n) a.push(`Thừa ${r.drawn - r.n} nét. Chữ này chỉ có ${r.n} nét.`);
      for (const j of r.rev) { const m = Ink.model(x)[j].p, dx = m.at(-1)[0] - m[0][0], dy = m.at(-1)[1] - m[0][1]; a.push(`<b>${N(j)}</b> viết ngược chiều. Bắt đầu từ ${Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'bên trái' : 'bên phải') : dy > 0 ? 'phía trên' : 'phía dưới'} nhé.`); }
      if (r.late.length) a.push(`<b>Sai thứ tự</b> ở nét ${few(r.late)}. Đúng thứ tự thì chữ dễ nhớ và viết nhanh hơn.`);
      for (const j of r.bad) { const k = r.L[r.at[j]] / Ink.model(x)[j].L * (s === 'a' ? 1 : r.t.sx); a.push(`<b>${N(j)}</b> ${k < .62 ? 'hơi ngắn' : k > 1.6 ? 'hơi dài' : 'chưa giống mẫu'}.`); }
      if (r.slips) a.push(`Có ${r.slips} lần tô chưa đúng nét.`);
      if (s !== 'a') { if (r.k < .7) a.push('Chữ hơi nhỏ, viết to ra cho gần đầy ô nhé.'); else if (Math.hypot(...r.off) > .12) a.push(`Chữ hơi lệch ${Math.abs(r.off[0]) > Math.abs(r.off[1]) ? (r.off[0] > 0 ? 'sang phải' : 'sang trái') : r.off[1] > 0 ? 'xuống dưới' : 'lên trên'}, canh vào giữa ô nhé.`); }
      if (!a.length && r.place < 80) a.push('Khoảng cách giữa các nét chưa đều, nhìn mẫu để canh lại nhé.');
      if (!a.length && r.pct < 95) a.push('Đúng hết các nét. Viết chậm lại một chút là nét sẽ gọn hơn.');
    }
    if (!a.length) a.push(s === 'a' ? 'Tô đúng từng nét, đúng thứ tự. Giờ thử tự viết nhé!' : 'Đúng từng nét, đúng thứ tự, cân đối. Cứ giữ như vậy nhé!');
    return a.slice(0, 3);
  }
  const list = (a) => a.length ? `<ul class="spnotes">${a.map(t => `<li>${t}</li>`).join('')}</ul>` : '';
  const sheet = (r, x, s) => { const c = cls(r.pct), n = Ink.stars(r.pct); return `<div class="spres ${c}">${n ? Quiz.starRow(n) : ''}<div class="spnum"><b>${r.pct}%</b><span>${n === 3 ? any(['Viết đẹp lắm!', 'Xuất sắc!', 'Chữ xinh quá!']) : n ? 'Đạt rồi!' : 'Chưa đạt, viết lại nhé'}</span></div>${Speak.bar(r.pct)}<dl class="wrparts">${[['Đúng nét', r.form], ['Thứ tự', r.order], ['Cân đối', r.place]].map(([t, v]) => `<div class="${cls(v)}"><dt>${t}</dt><dd><i style="width:${v}%"></i></dd><span>${v}%</span></div>`).join('')}</dl>${list(notes(r, x, s))}</div>`; };
  const any = (a) => a[Math.floor(Math.random() * a.length)];
  /* stars land one by one over the square, like the end of a game level */
  function cheer(el, n) {
    const host = $('.wrstars', el); if (!host) return; if (Fx.calm()) { Fx.snd.win(n); return; }
    host.innerHTML = `<div class="big3 pop">${[1, 2, 3].map(() => `<i>${Art.icon.star}<em>${Art.icon.star}</em></i>`).join('')}</div>`; host.className = 'wrstars go';
    const st = $$('i', host), ok = () => host.isConnected && P?.over; for (let i = 0; i < n; i++) setTimeout(() => { if (!ok()) return; st[i].classList.add('on'); Fx.snd.star(i); Fx.burstAt(st[i], 14, 120, ['star', 'star', 'dot', 'shine']); }, 260 + i * 340);
    setTimeout(() => { if (ok()) { Fx.snd.win(n); if (n === 3) Fx.burstAt(host, 26, 230, ['star', 'heart', 'star', 'flower']); } }, 260 + n * 340 + 120); setTimeout(() => { host.className = 'wrstars bye'; setTimeout(() => { if (host.classList.contains('bye')) { host.innerHTML = ''; host.className = 'wrstars'; } }, 320); }, 2500);
  }

  /* ---------- saved results: best mark for each stage, and when to write the character again ---------- */
  const got = (c, s) => S.wr?.[c]?.[s] ?? null;
  function save(c, s, p) {
    const o = S.wr?.[c] || {}, x = { ...o, [s]: Math.max(o[s] || 0, p), k: (o.k || 0) + 1, t: Date.now() };
    if (s === 'm') { if (p < PASS) { x.r = 0; x.d = today(); } else if (!o.d || o.d <= today()) { const r = Math.min((o.r || 0) + 1, 5), d = new Date(); d.setDate(d.getDate() + GAP[r]); x.r = r; x.d = today(d); } }
    S.wr = { ...S.wr, [c]: x }; Store.save();
  }
  const due = () => Object.entries(S.wr || {}).filter(([c, x]) => C.strokes.has(c) && x.d && x.d <= today()).sort((a, b) => a[1].d < b[1].d ? -1 : 1).map(x => x[0]);

  /* ---------- a round ---------- */
  let R = null; // { k, n, list: [[char, stage]], i, best }
  const free = () => R.k[0] === 'c';
  const keep = () => UI.set('wrrun', R && { k: R.k, n: R.n, list: R.list, i: R.i, best: R.best });
  const items = (k) => {
    const n = parseInt(k), t = k.slice(-1); if (k === 'on') return pick(due(), 8).map(c => [c, 'm']); if (k[0] === 'c') return ['a', 'b', 'm'].map(s => [k[1], s]);
    const m = main(n); if (t === 'L') return [...m.flatMap(c => [[c, 'a'], [c, 'b']]), ...m.map(c => [c, 'm'])];
    return shuffle([...m, ...charsOf(n).filter(c => !m.includes(c) && got(c, 'b') >= PASS)]).slice(0, 8).map(c => [c, 'm']);
  };
  const later = () => { const k = R.list.filter((x, i) => x[2] && i > R.i).length; return k ? `<p class="putoff">Đang để sau ${k} chữ, sẽ quay lại ở cuối lượt.</p>` : ''; };
  const busy = (on) => document.body.classList.toggle('writing', on);
  function step() {
    const el = $('#wrbox'); if (!el || !R) return; $('#noi-dung').classList.add('inrun'); busy(true); const [c, s] = R.list[R.i], n = R.list.length, to = R.i / n * 100, f = facts(c), x = data[c], hide = s === 'm';
    el.innerHTML = `<section class="card wrrun"><div class="qtop"><button class="snd" data-act="wrquit" aria-label="Thoát lượt viết">${Art.icon.close}</button>${Fx.trail('squirrel', R.was || 0, to)}<span>${R.i + 1}/${n}</span>${Fx.btn()}</div>
      <div class="wrgo"><ol class="wrstage">${Object.entries(STAGE).map(([k, v], i) => `<li ${k === s ? 'aria-current="step"' : ''}>${free() ? `<button data-act="wrstep" data-arg="${i}">` : '<span>'}<i>${i + 1}</i>${v[0]}${free() ? '</button>' : '</span>'}</li>`).join('')}</ol><div class="wrinfo"><button class="wrmodel ${hide ? 'q' : ''}" data-act="wrshow" ${hide ? 'disabled' : ''} aria-label="Xem viết mẫu chữ ${hide ? 'này' : c}">${hide ? '<b>?</b>' : frame(glyph(x, () => INKED), 'mod')}</button><div class="wrtold">${told(c, hide)}<div class="row"><button class="btn soft" data-act="wrsay">${Art.icon.sound} Nghe</button><button class="btn soft wrsee" data-act="wrshow" ${hide ? 'hidden' : ''}>${Art.icon.eye} Xem mẫu</button></div></div></div>${f.m && s === 'a' ? `<p class="mnemo"><b>Mẹo nhớ:</b> ${esc(f.m)}</p>` : ''}
      ${later()}<div class="wrmain" id="wrpad"></div><div class="wrres" id="wrres" aria-live="polite"></div>
      <div class="exnav wrnav">${'<button class="btn soft" data-act="wrlater">' + (free() ? 'Bỏ qua' : 'Để sau') + '</button>'}<button class="btn" data-act="wrnext" disabled>${R.i < n - 1 ? (free() ? 'Chặng tiếp' : 'Chữ tiếp') : 'Xem kết quả'}</button></div></div></section>`;
    R.was = to; keep(); scrollTo({ top: 0, behavior: 'instant' });
    square($('#wrpad'), c, { s, redo: () => { $('#wrres').innerHTML = ''; if (hide) veil(true); }, done: (r) => done(r) });
    ready(); say(c); if (s === 'a' && R.shown !== c) { R.shown = c; const m = $('.mod', el); if (m) play(m, x); }
  }
  const ready = () => { const nx = $('[data-act=wrnext]'), la = $('[data-act=wrlater]'), ok = R.best[R.i] >= PASS; if (!nx) return; nx.disabled = !ok; nx.classList.toggle('ready', ok); la.style.visibility = ok ? 'hidden' : ''; };
  const veil = (on) => { const b = $('.wrmodel'), [c] = R.list[R.i], see = $('.wrsee'); if (!b) return; b.disabled = on; b.classList.toggle('q', on); b.innerHTML = on ? '<b>?</b>' : frame(glyph(data[c], () => INKED), 'mod'); see.hidden = on; };
  function done(r) {
    const [c, s] = R.list[R.i], n = Ink.stars(r.pct), el = $('#wrbox'); R.best[R.i] = Math.max(R.best[R.i] ?? 0, r.pct); save(c, s, r.pct); keep(); $('#wrres').innerHTML = sheet(r, data[c], s); if (s === 'm') veil(false); ready();
    if (n) { cheer(el, n); setTimeout(() => { if (P?.over && P.c === c && el.isConnected) say(c); }, Fx.calm() ? 300 : 1900); } else Fx.snd.wrong();
    if (matchMedia('(max-width:899px)').matches) setTimeout(() => { if (P?.over) $('.wrnav')?.scrollIntoView({ block: 'end', behavior: Fx.calm() ? 'auto' : 'smooth' }); }, n && !Fx.calm() ? 1900 : 250);
  }
  function finish() {
    const el = $('#wrbox'), r = R, met = r.met; P = null; R = null; keep(); busy(false); if (!el) return; $('#noi-dung').classList.remove('inrun'); if (r.k[0] === 'c') { const on = r.best.map(b => b !== null); r.list = r.list.filter((_, i) => on[i]); r.best = r.best.filter(b => b !== null); if (!r.list.length) { Main.draw(); return; } }
    const avg = Math.round(r.best.reduce((a, b) => a + (b ?? 0), 0) / r.best.length), pass = r.best.filter(b => b >= PASS).length; mark('h');
    const cs = [...new Set(r.list.map(x => x[0]))], best = (c) => Math.min(...r.list.map((x, i) => x[0] === c ? r.best[i] ?? 0 : 100)), again = `<button class="btn soft" data-act="wrgo" data-arg="${r.k}">Viết lượt nữa</button>`, know = cs.filter(c => r.list.some((x, i) => x[0] === c && x[1] === 'm' && r.best[i] >= PASS));
    el.innerHTML = `<section class="card center fin">${Art.buddy('squirrel', '', avg >= PASS ? 'joy' : '')}<h2>Viết đúng ${avg}%</h2><p>Đạt ${pass}/${r.list.length} lượt viết.${know.length ? ` Đã tự nhớ được ${know.map(c => zh(c)).join(' ')}.` : ''}</p>${Quiz.starRow(Fx.stars(avg, 100))}<div class="wrtiles center">${cs.map(c => tile(c, `<small class="${cls(best(c))}">${best(c)}%</small>`)).join('')}</div><p class="wrsoon">Vài hôm nữa trang sẽ nhắc bạn viết lại để nhớ lâu.</p><div class="row center">${again}<button class="btn" data-act="wrback">${$('.stepper') ? 'Xong phần viết' : 'Chọn chữ khác'}</button></div></section>`; el.scrollIntoView({ block: 'nearest' });
    Fx.win({ ok: avg, total: 100, unit: 'điểm', animal: 'squirrel', text: `Đạt ${pass}/${r.list.length} lượt viết`, chips: [...know.map(c => `Nhớ được ${zh(c)}`), ...newcomers(met)], buttons: `${again}<button class="btn" data-act="winclose">Xem chi tiết</button>` });
  }
  const next = () => { R.i++; Sound.stop(); while (R.i < R.list.length && R.best[R.i] >= PASS && !free()) R.i++; if (R.i < R.list.length) step(); else finish(); };
  let want = null; // a character asked for from another page
  const begin = (k, n) => { R = { k, n, list: items(k), i: 0, best: [], met: guests().length }; R.best = R.list.map(() => null); };
  const open = async () => { const el = $('#wrbox'); if (!el || !R) return; if (!data) { el.innerHTML = '<p class="lead" role="status">Đang mở ô viết…</p>'; try { await need(); } catch { R = null; busy(false); el.innerHTML = '<div class="emptybox"><p>Chưa tải được nét chữ. Bạn kiểm tra mạng rồi thử lại nhé.</p><button class="btn" data-act="wrback">Quay lại</button></div>'; return; } if (!R || !el.isConnected) return; } step(); };
  const act = {
    wrgo: (k) => { Fx.close(); Quiz.stop(); Speak.stop(); const n = +$('#wrbox')?.dataset.n || 5; begin(k, n); if (!R.list.length) { R = null; Main.draw(); return; } keep(); open(); },
    wrtool: (k) => P?.tool[k]?.(), wrpen: () => { setPen(pen === '1' ? '0' : '1'); P?.text(pen === '1' ? 'Chỉ nhận bút. Bạn cứ tựa tay lên màn hình.' : 'Viết được cả bằng ngón tay.'); },
    wrsay: () => R && say(R.list[R.i][0]), wrshow: () => { const m = $('.wrmodel .mod'); if (m && R) play(m, data[R.list[R.i][0]]); },
    wrnext: () => { if (R && R.best[R.i] >= PASS) next(); },
    wrlater: () => { if (!R) return; const x = R.list[R.i]; if (!free() && !x[2] && R.i < R.list.length - 1) { x[2] = 1; R.list.splice(R.i, 1); R.list.push(x); R.best.push(R.best.splice(R.i, 1)[0]); step(); } else { if (!free()) R.best[R.i] ??= 0; next(); } },
    wrstep: (i) => { if (!R || !free()) return; Sound.stop(); R.i = +i; step(); },
    wrquit: () => { stop(); Sound.stop(); Main.draw(); scrollTo(0, 0); }, wrback: () => { Main.draw(); scrollTo(0, 0); },
    wrlesson: (n) => { stop(); Sound.stop(); UI.set('wrn', +n); Main.draw(); },
    /* from anywhere on the site: practise this one character */
    write: (c) => { stop(); Dlg.close(); const n = facts(c)?.n >= 5 ? facts(c).n : 5; UI.set('wrn', n); want = { k: 'c' + c, n }; if (location.hash === '#luyen-viet') Main.draw(); else location.hash = 'luyen-viet'; },
  };

  /* ---------- pages ---------- */
  const tile = (c, more = '') => { const st = ['a', 'b', 'm'].map(s => got(c, s) >= PASS), k = st.filter(Boolean).length; return `<button class="wrtile ${st[2] ? 'know' : ''}" data-act="write" data-arg="${c}" aria-label="Viết chữ ${c}, đã đạt ${k} trên 3 chặng">${zh(c)}<span class="wr3">${st.map(o => `<i class="${o ? 'on' : ''}"></i>`).join('')}</span>${more}</button>`; };
  /* stars of a lesson's own characters, once all of them have been written from memory */
  const lessonStars = (n) => { const m = C.lessons[n - 1].chars ? main(n).map(c => got(c, 'm')) : []; return !m.length || m.some(v => !(v >= PASS)) ? 0 : m.every(v => v >= GOOD) ? 3 : 2; };
  const starsAll = () => C.lessons.reduce((a, l) => a + lessonStars(l.id), 0);
  const body = (n) => {
    const m = main(n), know = m.filter(c => got(c, 'm') >= PASS).length, rest = charsOf(n).filter(c => !m.includes(c)), card = (k, p, icon, t, sub, end) => `<button class="spset p${p}" data-act="wrgo" data-arg="${k}">${icon}<span><b>${t}</b><small>${sub}</small></span>${end}</button>`, d = due();
    return `<div class="spsets">${d.length ? card('on', 2, Art.icon.clock, `Ôn ${Math.min(8, d.length)} chữ đến hạn`, 'Viết lại từ trí nhớ để không quên', '') : ''}${card(n + 'L', 0, Art.icon.pen, `Học viết ${m.length} chữ`, `${m.join(' ')}: tô, nhìn mẫu, rồi tự nhớ`, know ? `<span class="spbest">${Quiz.starRow(lessonStars(n))}<small>Nhớ ${know}/${m.length} chữ</small></span>` : '<small>Chưa viết</small>')}${card(n + 'M', 1, Art.icon.eye, 'Viết từ trí nhớ', 'Nghe âm, xem nghĩa, tự viết ra chữ', '')}</div>
      <h3>Hoặc chọn một chữ</h3><div class="wrtiles">${m.map(c => tile(c)).join('')}</div>${rest.length ? `<h3>Chữ khác trong bài</h3><div class="wrtiles">${rest.map(c => tile(c)).join('')}</div>` : ''}<p class="wrkey"><span class="wr3"><i class="on"></i><i class="on"></i><i></i></span> Ba vạch là ba chặng đã đạt: tô, nhìn mẫu, tự nhớ.</p>`;
  };
  const RULE = `<p class="note sprule">Máy so từng nét với mẫu: đúng nét chưa, đúng thứ tự chưa, có cân đối không. Từ <b>${PASS}%</b> là đạt và được 2 sao, từ <b>${GOOD}%</b> được 3 sao.</p>`;
  const TIP = `<div class="wrtip">${Art.icon.pen}<div><p><b>Khuyên dùng iPad và Apple Pencil.</b> Bạn cứ tựa tay lên màn hình, trang chỉ nhận nét bút.</p><details><summary>Đang dùng ngón tay hoặc chuột?</summary><ul><li>Vẫn viết và chấm điểm được, nhưng khó chính xác nên điểm hay thấp hơn khả năng thật của bạn.</li><li><b>Ngón tay:</b> xoay ngang máy cho ô to ra, viết chậm và viết to gần kín ô. Bút cảm ứng đầu nhỏ sẽ dễ hơn ngón tay.</li><li><b>Chuột:</b> nhấn giữ rồi kéo chậm, thả ra sau mỗi nét.</li><li><b>Vẫn khó?</b> Xem thứ tự nét ở <a href="#chu-han">Phòng chữ Hán</a> rồi tập trên giấy ô vuông. Nhớ đúng nét và thứ tự quan trọng hơn điểm số.</li></ul></details></div></div>`;
  const here = () => { const nx = nextLesson(); return Math.max(5, UI.get('wrn', nx ? nx.id - 1 : C.lessons.length)); };
  const page = () => { const n = here(); return hero('mint', 'squirrel', 'Luyện viết', 'Viết đẹp nhất bằng iPad và Apple Pencil. Đạt là có sao.') + `<div class="wrap">${lessonChips('wrlesson', n, C.lessons.filter(l => l.chars?.length).map(l => l.id))}<div id="wrbox" data-n="${n}"><h2>Bài ${n}: ${C.lessons[n - 1].t}</h2>${TIP}${body(n)}${RULE}</div></div>`; };
  const panel = (l) => `<div id="wrbox" data-n="${l.id}"><p class="lead">Viết tay mỗi chữ vài lần thì nhớ lâu hơn chỉ nhìn. Đạt ${PASS}% là qua chữ tiếp.</p>${TIP}${body(l.id)}${RULE}</div>`;
  const mount = () => { P = null; const el = $('#wrbox'); if (!el) { R = null; busy(false); return; } need().catch(() => { }); if (want?.n === +el.dataset.n) { begin(want.k, want.n); want = null; open(); return; } const r = UI.get('wrrun'); if (!r || r.n !== +el.dataset.n) { busy(false); return; } R = { ...r, met: guests().length }; open(); };
  const stop = () => { if (P) clearTimeout(P.timer); P = null; busy(false); if (R) { R = null; UI.set('wrrun', null); } };
  /* leaving a test question right after the last stroke must not lose it */
  const flush = () => { if (P?.exam && !P.over && P.strokes.length) P.finish(); };

  /* ---------- weekly test: written from memory, marked when the paper is handed in; the better of two tries counts ---------- */
  async function exam(el, c, o) {
    let v = o.saved?.p === undefined ? null : o.saved; el.innerHTML = '<p class="padmsg" role="status">Đang mở ô viết…</p>'; try { await need(); } catch { el.innerHTML = '<p class="padmsg" role="status">Chưa tải được ô viết. Bạn chuyển câu rồi quay lại nhé.</p>'; return; } if (!el.isConnected) return;
    const go = (saved) => { const me = square(el, c, { s: 'm', exam: true, saved, done: (r, d) => { const k = (v?.n || 0) + 1, w = { p: r.pct, n: k, d: d.map(p => p.flat()), x: notes(r, data[c], 'm').slice(0, 2) }; v = v && v.p > w.p ? { ...v, n: k } : w; again(); o.done(v); } }); if (saved) again(); return me; };
    const again = () => { $('.wrtools', el).innerHTML = v.n < 2 ? '<button class="btn soft" id="wragain">Viết lại, còn 1 lần</button>' : ''; const b = $('#wragain'); if (b) b.onclick = () => go(null); };
    const back = v?.d?.map(p => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2], p[i * 2 + 1]])); go(back || null);
  }
  const review = (c, v) => `${v.d ? `<div class="wrpair"><figure>${frame(v.d.map(p => `<path d="${p.map((z, i) => (i % 2 ? ' ' : i ? 'L' : 'M') + z).join('')}" fill="none" stroke="${INKED}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>`).join(''), 'mod')}<figcaption>Bạn viết</figcaption></figure><figure>${zh(c)}<figcaption>Mẫu</figcaption></figure></div>` : ''}<p class="rva">Viết đúng <b>${v.p}%</b>, ${v.p >= GOOD ? 'đẹp lắm' : v.p >= PASS ? 'đạt' : `chưa tới mốc ${PASS}%`}.</p>${list(v.x || [])}`;
  return { PASS, page, panel, mount, stop, flush, act, exam, review, due, starsAll, facts, charsOf, active: () => !!R, now: () => P, run: () => R };
})();
