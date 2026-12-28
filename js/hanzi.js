/* Hanzi room: strokes, stroke order, radicals, and the stroke-by-stroke picture (Hanzi Writer). Writing by hand is in write.js. */
const Hanzi = (() => {
  let data = null, wait = null;
  const need = () => wait ||= fetch('data/strokes.json', FRESH).then(r => { if (!r.ok) throw 0; return r.json(); }).then(a => data = Object.fromEntries(a.map(x => [x.c, x]))).catch(e => { wait = null; throw e; });
  /* still picture of a character, strokes in `hot` in the accent colour, `upto` limits how many are drawn */
  const still = (c, hot = [], upto = 99) => { const x = data?.[c]; return x ? `<svg viewBox="0 0 1024 1024" class="still" aria-hidden="true"><g transform="translate(0 900) scale(1 -1)">${x.strokes.map((d, i) => i < upto ? `<path d="${d}" fill="${hot.includes(i) ? '#d23f69' : '#dccbd3'}"/>` : '').join('')}</g></svg>` : zh(c, 'big'); };
  const pad = async (el, c) => {
    if (!el) return;
    el.innerHTML = `<div class="pad"><svg class="grid" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0v100M0 50h100M0 0l100 100M100 0L0 100" fill="none" stroke="#f3b8c6" stroke-width=".6" stroke-dasharray="3 3"/></svg><div class="ink"></div></div>
      <div class="padside"><p class="padmsg" role="status">Đang mở chữ ${zh(c)}…</p><div class="row"><button class="btn soft" data-pad="show">Xem viết mẫu</button><button class="btn" data-act="write" data-arg="${c}">${Art.icon.pen} Tập viết</button></div><div class="order"></div></div>`;
    try { await need(); } catch { $('.padmsg', el).textContent = 'Chưa tải được nét chữ. Bạn mở lại mục này sau nhé.'; return; }
    if (!el.isConnected) return;
    const msg = $('.padmsg', el), ink = $('.ink', el), size = $('.pad', el).clientWidth || 240, n = data[c].strokes.length;
    const wr = HanziWriter.create(ink, c, { width: size, height: size, padding: size * .06, strokeColor: '#4b2e3e', outlineColor: '#f3dbe2', drawingColor: '#d23f69', highlightColor: '#8fd3b0', drawingWidth: 22, strokeAnimationSpeed: 1.1, delayBetweenStrokes: 220, showHintAfterMisses: 2, charDataLoader: (_, ok) => ok(data[c]) });
    msg.innerHTML = `${zh(c)} có ${n} nét. Xem mẫu một lần rồi bấm Tập viết nhé.`;
    $('.order', el).innerHTML = data[c].strokes.map((_, i) => `<span>${still(c, [i], i + 1)}<small>${i + 1}</small></span>`).join('');
    $('[data-pad=show]', el).onclick = () => { wr.showCharacter(); msg.textContent = 'Để ý nét nào viết trước nhé.'; wr.animateCharacter(); };
  };
  const strokes = () => `<p class="lead">Mọi chữ Hán đều ghép từ vài nét cơ bản. Nhớ 8 nét này là bạn viết được hầu hết các chữ.</p>
    <div class="strokes">${C.strokes8.map(s => `<article class="card st">${still(s.c, s.i)}<h3>${s.vi}</h3><p>${zh(s.z)} ${pyHTML(s.p)}</p><p>${s.d}</p><small>trong chữ ${zh(s.c)}</small></article>`).join('')}</div>`;
  const order = () => `<p class="lead">Viết đúng thứ tự thì chữ đẹp, nhanh và dễ nhớ. Bảy quy tắc này dùng cho gần như mọi chữ.</p>
    <div class="ord">${C.rules.map(([t, c]) => `<article class="card"><h3>${t}</h3><div class="order">${(data?.[c]?.strokes || []).map((_, i) => `<span>${still(c, [i], i + 1)}<small>${i + 1}</small></span>`).join('')}</div><button class="mini" data-act="write" data-arg="${c}">Tập viết ${zh(c)}</button></article>`).join('')}</div>`;
  const radicals = () => `<p class="lead">Bộ thủ là mảnh ghép gợi nghĩa. Thấy bộ nước là đoán ngay chữ liên quan tới nước.</p>
    <div class="rads">${C.radicals.map(r => `<article class="card rad">${zh(r[0], 'big')}<div><h3>Bộ ${r[1]}</h3><p>${r[2]}</p><p class="egs">${r[3].split(' ').map(x => zh(x)).join(' ')}</p></div></article>`).join('')}</div>`;
  const page = () => {
    const V = { net: strokes, thu: order, bo: radicals }, had = UI.get('tHan', 'net'), cur = V[had] ? had : 'net';
    if (!data) need().then(() => location.hash === '#chu-han' && Main.draw()).catch(() => { });
    return hero('lilac', 'cat', 'Phòng chữ Hán', 'Mèo cam mài mực sẵn rồi. Bắt đầu từ nét, rồi đến bộ, rồi đến chữ.') + `<div class="wrap">${tabs('tHan', [['net', 'Nét cơ bản'], ['thu', 'Thứ tự nét'], ['bo', 'Bộ thủ']], cur)}<a class="btn soft towrite" href="#luyen-viet">${Art.icon.pen} Sang luyện viết</a><div class="panel">${V[cur]()}</div></div>`;
  };
  return { page, pad, need };
})();
