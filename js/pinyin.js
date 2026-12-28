/* Pinyin room: tones, initials, finals, spelling rules, syllable chart and ear training. */
const Pin = (() => {
  const TC = ['', 't1', 't2', 't3', 't4', 't5'];
  /* pitch curve on five lines, high at the top */
  const curve = (pts, t, big) => {
    const w = big ? 150 : 64, h = big ? 92 : 40, m = big ? 12 : 6, X = i => m + i * (w - 2 * m) / (pts.length - 1), Y = v => m + (5 - v) * (h - 2 * m) / 4;
    let d = `M${X(0)} ${Y(pts[0])}`; if (pts.length === 3) d += `Q${X(1) - (big ? 6 : 2)} ${Y(pts[1]) + (big ? 12 : 5)} ${X(2)} ${Y(pts[2])}`; else d += `L${X(1)} ${Y(pts[1])}`;
    const grid = big ? [1, 2, 3, 4, 5].map(v => `<path d="M${m} ${Y(v)}H${w - m}" stroke="#4b2e3e" stroke-opacity=".12" stroke-dasharray="3 5"/>`).join('') : '';
    return `<svg viewBox="0 0 ${w} ${h}" class="curve ${TC[t]}" aria-hidden="true">${grid}<path d="${d}" fill="none" stroke="currentColor" stroke-width="${big ? 8 : 5.5}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  };
  const tones = () => `
    <section class="card anatomy"><h2>Một âm tiết gồm ba phần</h2>
      <div class="split"><span class="syllable"><i class="a1">h</i><i class="a2">ǎo</i></span>
      <ul><li><b class="a1">h</b> thanh mẫu: âm đầu</li><li><b class="a2">ao</b> vận mẫu: vần phía sau</li><li><b class="t3">ˇ</b> thanh điệu: dấu, tức là cách lên xuống giọng</li></ul>
      <button class="btn soft" data-act="syl" data-arg="hao3">${Art.icon.sound} hǎo ${zh('好')} tốt</button></div>
      <p>Pinyin là cách ghi âm tiếng Trung bằng chữ cái Latinh. Tiếng Việt có 6 thanh nên bạn đã quen lên xuống giọng rồi, đây là lợi thế lớn.</p></section>
    <h2>Bốn thanh và thanh nhẹ</h2>
    <div class="tones">${C.tones.map(t => `<button class="tone ${TC[t.n]}" data-act="syl" data-arg="${t.p}">${curve(t.c, t.n, true)}<b>${t.name}: ${t.short}</b><span class="tsyl">${pyHTML(t.p)} ${zh(t.z)} ${t.v}</span><span class="tnote">${t.note}</span></button>`).join('')}</div>
    <div class="row"><button class="btn" data-act="seq" data-arg="ma1 ma2 ma3 ma4">${Art.icon.sound} Nghe liền 4 thanh</button><button class="btn soft" data-act="seq" data-slow="1" data-arg="ma1 ma2 ma3 ma4">${Art.icon.slow} Nghe chậm</button></div>
    <p class="note"><b>Thanh 3 trong câu</b> đổi theo chữ đứng sau. Trước thanh 1, 2, 4: chỉ hạ thấp, không nhấc lên, gọi là nửa thanh 3. Trước một thanh 3 khác: đọc thành thanh 2, nên ${w('你好')} đọc là <b>ní hǎo</b>. Xem kĩ ở <a href="#bai-4">Bài 4</a>.</p>
    <p class="note"><b>Thanh nhẹ</b> không có dấu, đọc ngắn và nhẹ, hay gặp ở chữ thứ hai: ${['妈妈', '谢谢'].map(w => `<button class="chip" data-act="word" data-arg="${w}">${zh(w)} ${pyHTML(W(w).p)}</button>`).join(' ')}</p>`;
  const group = (rows, f) => { const g = {}; rows.forEach(r => (g[r[0]] ||= []).push(r)); return Object.entries(g).map(([k, v]) => `<h3>${k}</h3><div class="sounds">${v.map(f).join('')}</div>`).join(''); };
  const sound = (r) => `<button class="sound" data-act="syl" data-arg="${r[2]}"><b>${r[1]}</b><span class="tip">${r[5]}</span><span class="eg">${zh(r[3])} ${pyHTML(r[2])} ${r[4]}</span></button>`;
  const initials = () => `<p class="lead">Có 21 thanh mẫu. Bấm vào từng ô để nghe trong một chữ thật.</p><p class="note"><b>Đừng đọc b, d, g như tiếng Việt.</b> Trong pinyin, b, d, g không rung cổ họng và không bật hơi. Còn p, t, k cũng không rung cổ họng, nhưng bật hơi thật mạnh. Khác nhau là ở luồng hơi, không phải ở giọng rung.</p>${group(C.initials, sound)}`;
  const pairs = () => `<h2>Cặp âm bật hơi và không bật hơi</h2><p class="lead">Đặt một tờ giấy mỏng trước miệng. Đọc âm bên trái giấy đứng yên, đọc âm bên phải giấy phải rung.</p>
    <div class="pairs">${C.pairs.map(p => `<div class="pair"><button data-act="syl" data-arg="${p[2]}"><b>${p[0]}</b>${pyHTML(p[2])}<small>giấy đứng yên</small></button><button class="puff" data-act="syl" data-arg="${p[3]}"><b>${p[1]}</b>${pyHTML(p[3])}<small>giấy rung</small></button></div>`).join('')}</div>`;
  const finals = () => `<p class="lead">Có 36 vần, phần lớn gần giống vần tiếng Việt, cộng thêm hai âm đặc biệt cùng viết là -i. Chữ nhỏ là cách đọc gần đúng.</p>${group(C.finals, sound)}
    <h3>Hai âm -i khác nhau, nghe thử từng cặp</h3><div class="pairs">${[['si4', 'shi4'], ['zi4', 'zhi4'], ['ci2', 'chi2']].map(p => `<div class="pair"><button data-act="syl" data-arg="${p[0]}"><b>-i</b>${pyHTML(p[0])}<small>lưỡi thẳng</small></button><button class="puff" data-act="syl" data-arg="${p[1]}"><b>-i</b>${pyHTML(p[1])}<small>lưỡi cong</small></button></div>`).join('')}</div>
    <p class="note"><b>Hai vần hiếm:</b> ueng chỉ gặp khi đứng một mình, viết là weng. Vần ê đứng một mình chỉ có trong vài tiếng gọi như 诶 (này, ê). Hai vần này bạn biết mặt là đủ, chưa cần học.</p>`;
  const s = (k, t = pyText(k)) => `<button class="chip" data-act="syl" data-arg="${k}">${pyHTML(k)}</button>`;
  const w = (k) => `<button class="chip" data-act="word" data-arg="${k}">${zh(k)} ${pyHTML(W(k).p)}</button>`;
  const rules = () => `<div class="rules">
    <article class="card"><h3>Đứng một mình thì thêm y, w</h3><p>i, u, ü không có âm đầu phải mặc thêm “áo”: i thành yi, u thành wu, ü thành yu.</p><div class="row">${['yi1', 'ye3', 'you3', 'wu3', 'wo3', 'yu2', 'yue4'].map(x => s(x)).join('')}</div></article>
    <article class="card"><h3>ü bỏ hai chấm sau j, q, x, y</h3><p>Viết ju, qu, xu, yu nhưng miệng vẫn chu lại đọc ü. Sau n và l thì giữ hai chấm.</p><div class="row">${['ju2', 'qu4', 'xue2', 'nv3', 'lv4'].map(x => s(x)).join('')}</div></article>
    <article class="card"><h3>Ba vần viết gọn</h3><p>iou viết thành iu, uei thành ui, uen thành un. Khi đọc vẫn lướt nhẹ qua âm giữa.</p><div class="row">${['liu4', 'shui3', 'chun1'].map(x => s(x)).join('')}</div></article>
    <article class="card"><h3>Dấu thanh đặt ở đâu?</h3><p>Ưu tiên a, rồi đến o và e. Với iu và ui, dấu nằm ở chữ cái đứng sau.</p><div class="row">${['hao3', 'xie4', 'gou3', 'liu4', 'dui4'].map(x => s(x)).join('')}</div></article>
    <article class="card"><h3>Hai thanh 3 đi liền</h3><p>Chữ đầu đọc thành thanh 2, còn khi viết vẫn giữ dấu cũ. Viết nǐ hǎo, đọc ní hǎo.</p><div class="row">${w('你好')}</div></article>
    <article class="card"><h3>${zh('不')} đổi thanh</h3><p>Bình thường đọc bù. Đứng trước thanh 4 thì đọc bú.</p><div class="row">${w('不喝')}${w('不是')}</div></article>
    <article class="card"><h3>${zh('一')} đổi thanh</h3><p>Đếm số đọc yī. Trước thanh 4 đọc yí. Trước thanh 1, 2, 3 đọc yì.</p><div class="row">${w('一')}${w('一个')}${w('一天')}${w('一本')}</div></article>
    <article class="card"><h3>i sau z, c, s, zh, ch, sh, r</h3><p>Chữ i ở đây không đọc là “i” mà gần “ư”. Sau z, c, s thì lưỡi để thẳng, sau zh, ch, sh, r thì lưỡi cong lên.</p><div class="row">${['zi4', 'ci2', 'si4', 'zhi1', 'chi1', 'shi4', 'ri4'].map(x => s(x)).join('')}</div></article></div>`;
  const INI = ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w', ''];
  const cut = (b) => { const m = b.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(.+)$/); return [m[1] || '', m[2]]; };
  const chart = () => {
    const cur = UI.get('ini', 'b'), rows = Object.keys(C.syl).filter(b => cut(b)[0] === cur);
    return `<p class="lead">Chọn âm đầu, rồi bấm từng thanh để nghe. Bảng có ${Object.values(C.syl).join('').length} âm tiết do người bản ngữ đọc.</p>
    <div class="chips" role="group" aria-label="Âm đầu">${INI.map(i => `<button class="chip" data-act="ini" data-arg="${i}" aria-pressed="${i === cur}">${i || 'không âm đầu'}</button>`).join('')}</div>
    <div class="chart">${rows.map(b => `<div class="crow"><b>${b.replace('v', 'ü')}</b>${[1, 2, 3, 4].map(t => C.syl[b].includes(t) ? `<button data-act="syl" data-arg="${b}${t}">${pyHTML(b + t)}</button>` : '<span></span>').join('')}</div>`).join('')}</div>`;
  };
  /* ear-training questions */
  const has = (b, t) => C.syl[b]?.includes(t), rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const BASE = ['ma', 'ba', 'shu', 'yi', 'wu', 'tang', 'fei', 'qing', 'xie', 'guo', 'hao', 'xian', 'bao', 'mai', 'hua', 'yu', 'tian', 'zhu', 'shi', 'ying'];
  const toneQ = () => {
    let b, t; do { b = rnd(BASE); t = 1 + Math.floor(Math.random() * 4); } while (![1, 2, 3, 4].every(x => has(b, x)));
    return { ask: 'Bạn nghe thấy thanh nào?', audio: 's' + b + t, options: C.tones.map(x => ({ html: `${curve(x.c, x.n)}<span>${x.name}</span><small>${x.short}</small>`, ok: x.n === t, say: 's' + b + x.n })), grid: 'four', explain: `Đáp án: ${pyHTML(b + t)}` };
  };
  const setQ = (sets, make) => { for (let i = 0; i < 300; i++) { const st = rnd(sets), t = 1 + Math.floor(Math.random() * 4), bs = make(st); if (bs && bs.every(b => has(b, t))) { const a = rnd(bs); return { ask: 'Bạn nghe thấy âm nào?', audio: 's' + a + t, options: shuffle(bs).map(b => ({ html: `<span class="bigpy">${pyHTML(b + t)}</span>`, ok: b === a, say: 's' + b + t })), explain: `Đáp án: ${pyHTML(a + t)}` }; } } return toneQ(); };
  const RIMES = ['a', 'ao', 'an', 'ang', 'ou', 'u', 'i', 'e', 'ai', 'uan', 'un', 'uo', 'ie', 'iao', 'ian', 'ing', 'in', 'eng', 'en'];
  const iniQ = () => setQ([['b', 'p'], ['d', 't'], ['g', 'k'], ['j', 'q', 'x'], ['zh', 'ch', 'sh'], ['z', 'c', 's'], ['zh', 'z'], ['ch', 'c'], ['sh', 's'], ['n', 'l'], ['r', 'l']], (st) => { const r = rnd(RIMES); return st.map(i => i + r); });
  const finQ = () => setQ([['an', 'ang'], ['en', 'eng'], ['in', 'ing'], ['ian', 'iang'], ['uan', 'uang'], ['ai', 'ei'], ['ao', 'ou'], ['uo', 'ou'], ['v', 'u'], ['un', 'ong']], (st) => { const i = rnd(st[0] === 'v' ? ['n', 'l'] : INI.slice(0, 21)); return st.map(f => i + f); });
  const wordPyQ = (ws) => { const w = rnd(ws), p = W(w).p; const alt = new Set([p]), heard = p.replace(/3(\s+\S+3)/, '2$1'); let n = 0; while (alt.size < 4 && n++ < 80) alt.add(p.split(' ').map(x => !x || /5$/.test(x) ? x : (Math.random() < .55 ? x.slice(0, -1) + (1 + Math.floor(Math.random() * 4)) : x)).join(' ')), heard !== p && alt.delete(heard); // two third tones sound like 2-3, so that spelling would also be right
     return { ask: `Chọn pinyin đúng của ${zh(w, 'mid')}`, audio: 'w' + w, options: shuffle([...alt]).map(x => ({ html: `<span class="bigpy">${pyHTML(x)}</span>`, ok: x === p })), explain: `${zh(w)} ${pyHTML(p)}: ${esc(W(w).v)}` }; };
  const many = (f, n) => { const o = [], seen = new Set(); let g = 0; while (o.length < n && g++ < 200) { const q = f(); if (seen.has(q.audio)) continue; seen.add(q.audio); o.push(q); } return o; };
  const EAR = { thanh: ['Đoán thanh điệu', toneQ], dau: ['Âm đầu dễ nhầm', iniQ], van: ['Vần dễ nhầm', finQ] };
  const ear = () => `<p class="lead">Mỗi lượt 10 câu, chỉ mất khoảng hai phút. Tai quen rồi thì nói sẽ chuẩn hơn hẳn.</p><div class="games">${Object.entries(EAR).map(([k, x], i) => `<button class="game g${i}" data-act="ear" data-arg="${k}">${Art.face(['chick', 'frog', 'duck'][i])}<b>${x[0]}</b><span>10 câu</span></button>`).join('')}</div><div id="earBox"></div>`;
  const page = () => {
    const cur = UI.get('tPin', 'thanh'), V = { thanh: tones, dau: () => initials() + pairs(), van: finals, luat: rules, bang: chart, tai: ear };
    return hero('butter', 'chick', 'Phòng pinyin', 'Gà con ríu rít cả ngày ở đây. Nghe, bắt chước, rồi nghe lại.') + `<div class="wrap">${tabs('tPin', [['thanh', 'Thanh điệu'], ['dau', 'Thanh mẫu'], ['van', 'Vận mẫu'], ['luat', 'Quy tắc'], ['bang', 'Bảng ghép âm'], ['tai', 'Luyện tai']], cur)}<div class="panel">${V[cur]()}</div></div>`;
  };
  return { page, tones, initials, pairs, finals, rules, toneQ, iniQ, finQ, wordPyQ, many, EAR, curve };
})();
