/* Speaking room: listen, record, see how close each initial, final and tone was. The marking itself lives in ear/. */
const Speak = (() => {
  const PASS = 60, GOOD = 80, SIZE = { s: 8, w: 8, t: 6 };
  /* words and sentences the ear cannot judge surely enough even in the sample voice: they are never marked */
  const HARD = new Set('很 呢 坐 茶 的 哪 和 都 五 六 几 月 生日 时候 想 菜 奶茶 冷 伞 穿 去 车 了 王 李 吗 也 不 吧 没 们 哪个 哪些 还 不要'.split(' ')), HARDS = new Set([142, 160]);
  const rand = (n, m, u) => n > m ? `mỗi lượt ${m} ${u} ngẫu nhiên trong ${n} ${u}` : `${n} ${u}`;
  /* single syllables with a clear sample: tone families for lesson 1, initials for lesson 2, finals for lesson 3 */
  const FAM = ['yi', 'hao', 'fan', 'mei', 'qian', 'tong', 'shang', 'xian', 'wu', 'fei'];
  const SYL = { 2: '杯bei1 猫mao1 分fen1 读du2 他ta1 你ni3 来lai2 狗gou3 看kan4 好hao3 九jiu3 七qi1 小xiao3 这zhe4 书shu1 人ren2 在zai4 三san1 口kou3 家jia1 两liang3', 3: '他ta1 我wo3 这zhe4 你ni3 书shu1 来lai2 没mei2 好hao3 狗gou3 看kan4 人ren2 上shang4 能neng2 下xia4 写xie3 小xiao3 九jiu3 点dian3 您nin2 两liang3 请qing3 国guo2 会hui4 二er4 玩wan2 四si4' };
  const EASY = { 1: ['你好', '谢谢', '再见', '加油'], 4: ['你好', '谢谢', '老师', '再见', '不喝', '不是', '一个', '一天', '一本', '漂亮'] };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const tidy = (p) => p.trim().split(/\s+/).join(' ').toLowerCase();

  /* ---------- things to say ---------- */
  const syl = (z, p) => ({ clip: 's' + p, z, p, vi: z && W(z) ? W(z).v : '', kind: 's' });
  const word = (w) => ({ clip: 'w' + w, z: w, p: tidy(W(w).p), vi: W(w).v, kind: 'w' });
  const line = (s) => { const k = s.t.split(' '); return { clip: 't' + s.i, z: k.filter(t => !isPun(t)).join(''), p: tidy(k.map((t, i) => isPun(t) ? '' : s.o?.[i] || W(t).p).join(' ')), vi: s.v, s, kind: 't' }; };
  const okWord = (w) => !HARD.has(w) && C.clips['w' + w] && W(w), okLine = (s) => !HARDS.has(s.i) && /[。？！]/.test(s.t) && line(s).p.split(' ').length <= 12;
  const lines = (n) => C.sent.filter(s => s.b === n && okLine(s));
  const sets = (n) => n === 1 ? [['1s', 'Bốn thanh', 'Một âm, bốn cách lên xuống giọng'], ['1w', 'Bốn câu đầu tiên', '你好, 谢谢, 再见, 加油']] : n === 2 ? [['2s', 'Âm đầu', `Mỗi lượt ${SIZE.s} chữ ngẫu nhiên, đủ các âm đầu`]] : n === 3 ? [['3s', 'Vần', `Mỗi lượt ${SIZE.s} chữ ngẫu nhiên, đủ các vần`]] : n === 4 ? [['4w', 'Ghép vần và biến điệu', `Mỗi lượt ${SIZE.w} từ ngẫu nhiên trong ${EASY[4].length} từ hai chữ`]] : [[n + 'w', 'Luyện từ', cap(rand(C.lessons[n - 1].words.filter(okWord).length, SIZE.w, 'từ'))], [n + 't', 'Luyện câu', cap(rand(lines(n).length, SIZE.t, 'câu'))]];
  const items = (k) => {
    const n = parseInt(k), t = k.slice(-1); let a;
    if (k === '1s') a = pick(FAM, 2).flatMap(b => [1, 2, 3, 4].map(x => syl('', b + x)));
    else if (t === 's') a = pick(SYL[n].split(' '), SIZE.s).map(x => syl(x[0], x.slice(1)));
    else if (t === 'w') a = pick(EASY[n] || C.lessons[n - 1].words.filter(okWord), SIZE.w).map(word);
    else { const l = pick(lines(n), SIZE.t); a = l.sort((x, y) => x.t.length - y.t.length).map(line); }
    /* tones of one syllable need the middle of this person's voice, which a first easy word gives */
    if (t !== 't' && mid() === undefined) a = [word('你好'), ...a.filter(x => x.z !== '你好')].slice(0, 8);
    return a;
  };

  /* ---------- the ear ---------- */
  let wk = null, ready = false, load = 0, seq = 0; const wait = new Map();
  const worker = () => {
    if (wk) return wk; wk = new Worker('ear/worker.js');
    const fail = (m) => { for (const [, f] of wait) f[1](new Error(m)); wait.clear(); wk?.terminate(); wk = null; ready = false; load = 0; };
    wk.onmessage = ({ data: d }) => { if ('load' in d) { load = d.load; ready ||= !!d.ready; const e = $('.sploadp'); if (e) e.textContent = Math.min(99, Math.round(load * 100)) + '%'; return; } const f = wait.get(d.id); if (!f) return; wait.delete(d.id); d.err ? f[1](new Error(d.err)) : f[0](d.res); };
    wk.onerror = () => fail('worker'); return wk;
  };
  const warm = () => { try { worker().postMessage({ warm: true }); } catch { } };
  const judge = (pcm, want) => new Promise((ok, no) => { const id = ++seq; wait.set(id, [ok, no]); try { worker().postMessage({ id, pcm, want, opt: { mid: mid() } }); } catch (e) { wait.delete(id); no(e); } });
  /* middle of this person's voice in semitones, from their last takes on this device */
  const MID = KEY + 'mid'; let mids = null;
  const takes = () => { if (!mids) { try { mids = JSON.parse(localStorage.getItem(MID)) || []; } catch { mids = []; } } return mids; };
  const mid = () => { const a = [...takes()].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : undefined; };
  const learn = (it, r) => { if (it.kind === 's' || !(r.pct >= 50) || !isFinite(r.mid)) return; mids = [...takes(), +r.mid.toFixed(1)].slice(-15); try { localStorage.setItem(MID, JSON.stringify(mids)); } catch { } };

  /* ---------- the microphone ---------- */
  let rec = null;
  const to16k = async (chunks, rate) => { const n = chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(n); let i = 0; for (const c of chunks) { all.set(c, i); i += c.length; } if (rate === 16000) return all; const o = new OfflineAudioContext(1, Math.max(1, Math.ceil(n * 16000 / rate)), 16000), b = o.createBuffer(1, n || 1, rate); b.copyToChannel(all, 0); const s = o.createBufferSource(); s.buffer = b; s.connect(o.destination); s.start(); return (await o.startRendering()).getChannelData(0).slice(); };
  const wav = (x, rate = 16000) => { let top = .05; for (const v of x) top = Math.max(top, Math.abs(v)); const g = Math.min(8, .8 / top), b = new DataView(new ArrayBuffer(44 + x.length * 2)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); b.setUint32(4, 36 + x.length * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, rate, true); b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, x.length * 2, true); for (let i = 0; i < x.length; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i] * g)) * 32767, true); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };
  /* records until the person falls quiet, taps again, or the time runs out */
  async function listen(limit, level) {
    const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(); let stream;
    try { if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('none'), { name: 'NotFoundError' }); if (ctx.state === 'suspended') ctx.resume(); stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch (e) { ctx.close().catch(() => { }); throw e; }
    const src = ctx.createMediaStreamSource(stream), chunks = [], rate = ctx.sampleRate; let node, floor = 1, heard = 0, quiet = 0, total = 0, over = false, done;
    const end = new Promise(r => { done = r; });
    const stop = () => { if (over) return; over = true; stream.getTracks().forEach(t => t.stop()); try { src.disconnect(); node.disconnect(); } catch { } to16k(chunks, rate).then(done).catch(() => done(new Float32Array(0))).finally(() => ctx.close().catch(() => { })); };
    const take = (c) => {
      if (over) return; chunks.push(c); const sec = c.length / rate; total += sec; let e = 0; for (const v of c) e += v * v; e = Math.sqrt(e / c.length); if (total > .12) floor = Math.min(floor * (1 + sec * .25), Math.max(e, 2e-4)); const loud = e > Math.max(floor * 3.2, .006);
      level(Math.min(1, Math.sqrt(e) * 2.2)); if (loud) { heard += sec; quiet = 0; } else quiet += sec;
      if ((heard > .14 && quiet > 1.15) || (heard <= .14 && total > 6) || total > limit) stop();
    };
    try { await ctx.audioWorklet.addModule('ear/tap.js'); node = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 1 }); node.port.onmessage = (e) => take(e.data); }
    catch { node = ctx.createScriptProcessor(1024, 1, 1); node.onaudioprocess = (e) => take(e.inputBuffer.getChannelData(0).slice()); }
    const mute = ctx.createGain(); mute.gain.value = 0; src.connect(node); node.connect(mute).connect(ctx.destination); if (ctx.state === 'suspended') await ctx.resume().catch(() => { });
    stream.getAudioTracks()[0].addEventListener('ended', stop); return { stop, end };
  }

  /* ---------- words about a result ---------- */
  const TONE = { 1: ['cao và ngang', 'Giữ giọng cao, đều như ngân một nốt nhạc.'], 2: ['đi lên', 'Kéo giọng vút lên, như hỏi lại “hả?”.'], 3: ['xuống thấp', 'Hạ giọng thật thấp rồi mới nhấc nhẹ.'], 4: ['rơi nhanh', 'Bắt đầu thật cao rồi thả rơi dứt khoát.'], 5: ['nhẹ', 'Đọc ngắn và nhẹ.'] };
  const rime = (s) => /^[jqxy]$/.test(s.ini) && /^u(?!i)/.test(s.fin) && s.fin !== 'uo' ? 'ü' + s.fin.slice(1) : /^(z|c|s|zh|ch|sh|r)$/.test(s.ini) && s.fin === 'i' ? '-i' : s.fin;
  const tipI = (i) => C.initials.find(x => x[1] === i)?.[5] || (i === 'y' ? 'Như “i” lướt nhanh' : i === 'w' ? 'Như “u” lướt nhanh, tròn môi' : ''), tipF = (f) => { const t = C.finals.find(x => x[1] === f)?.[5] || ''; return t.toLowerCase() === f ? '' : t; };
  const sound = (s) => `${s.c ? zh(s.c) + ' ' : ''}${pyHTML(s.x)}`;
  /* the weakest part of one syllable, said in plain words */
  function note(s) {
    if (s.er) return null; if (s.gone) return [2, `Máy không nghe thấy ${sound(s)}. Bạn đọc đủ từng chữ nhé.`];
    const p = [[s.k.free ? 1 : s.k.m, 'k'], [s.i ? s.i.m : 1, 'i'], [s.f.m, 'f']].sort((a, b) => a[0] - b[0])[0]; if (p[0] >= .8) return null; const sure = p[0] < .6, k = p[1];
    if (k === 'k') return [1 - p[0], `${sound(s)} cần <b>thanh ${s.t}</b> (${TONE[s.t][0]})${sure ? `, bạn đọc gần giống thanh ${s.k.like} (${TONE[s.k.like][0]})` : ', gần đúng rồi'}. ${TONE[s.t][1]}`];
    if (k === 'i') return [1 - p[0], `Âm đầu <b>${s.ini}</b> trong ${sound(s)} ${sure ? `nghe giống “${s.i.like}”` : 'chưa thật rõ'}. ${tipI(s.ini)}.`];
    const r = rime(s), g = tipF(r === '-i' ? /^[zcs]$/.test(s.ini) ? '-i (z c s)' : '-i (zh ch sh r)' : r); return [1 - p[0], `Vần <b>${r}</b> trong ${sound(s)} ${sure ? `nghe giống “${s.f.like}”` : 'chưa thật rõ'}.${g ? ` Cách đọc: ${g}.` : ''}`];
  }
  const cls = (m) => m >= GOOD ? 'good' : m >= PASS ? 'ok' : 'bad';
  const notes = (r, n = 2) => { const all = r.syl.filter(s => !s.er); if (all.length > 2 && all.filter(s => s.m < .3).length > all.length / 2) return '<ul class="spnotes"><li>Nghe khác hẳn câu mẫu. Bạn bấm nghe mẫu, đọc theo chậm từng chữ rồi thử lại nhé.</li></ul>'; const a = r.syl.map(note).filter(Boolean).sort((x, y) => y[0] - x[0]).slice(0, n); return a.length ? `<ul class="spnotes">${a.map(x => `<li>${x[1]}</li>`).join('')}</ul>` : ''; };
  const chips = (r, act = true) => `<div class="spchars">${r.syl.filter(s => !s.er).map((s, i) => { const v = Math.round(s.m * 100); return `<${act ? `button data-act="spchar" data-arg="${i}"` : 'span'} class="sc1 ${cls(v)}">${pyHTML(s.x)}${s.c ? zh(s.c) : ''}<small>${v}%</small></${act ? 'button' : 'span'}>`; }).join('')}</div>`;
  const bar = (p) => `<div class="wtrack spbar"><div class="wbar"><i style="width:${p}%"></i><u style="left:${PASS}%"></u><u style="left:${GOOD}%"></u></div><div class="wmarks" aria-hidden="true"><span style="left:${PASS}%">${PASS}%<small>đạt</small></span><span style="left:${GOOD}%">${GOOD}%<small>tốt</small></span></div></div>`;
  /* this voice drawn over the wanted tone */
  const curve = (r) => { const t = r.syl[0].t; if (!r.tone || t > 4) return ''; const m = mid() ?? r.tone.reduce((a, b) => a + b, 0) / r.tone.length, X = (k) => 14 + k * 232, Y = (v) => 60 - Math.max(-9, Math.min(9, v)) * 5.4, C4 = { 1: [4.6, 4.8, 4.9, 4.8, 4.9], 2: [-.8, -.4, .4, 2.2, 5], 3: [-3.2, -5.2, -6.2, -5.8, -3.6], 4: [5, 4.4, 2.8, .2, -3] }[t], path = (a) => a.map((v, i) => (i ? 'L' : 'M') + X(i / (a.length - 1)).toFixed(1) + ' ' + Y(v).toFixed(1)).join(''), n = r.tone.length, me = Array.from({ length: 12 }, (_, i) => r.tone[Math.min(n - 1, Math.round(i * (n - 1) / 11))] - m); return `<figure class="spcurve"><svg viewBox="0 0 260 120" role="img" aria-label="Đường giọng của bạn so với thanh ${t}"><path d="${path(C4)}" class="c0"/><path d="${path(me)}" class="c1"/></svg><figcaption><i class="c0"></i>Mẫu thanh ${t}<i class="c1"></i>Giọng của bạn</figcaption></figure>`; };

  /* ---------- one recording booth, used by practice and by the weekly test ---------- */
  let B = null; // { el, it, exam, st, res, url, tries, done, why }
  /* pinyin with the same spaces as in the word list */
  const written = (x) => x.kind === 't' ? x.s.t.split(' ').map((t, i) => isPun(t) ? '' : pyHTML(x.s.o?.[i] || W(t).p)).filter(Boolean).join(' ') : pyHTML(x.kind === 'w' ? W(x.z).p : x.p);
  const sounds = (h) => h ? `<p class="heard">Đọc thật là ${h}</p>` : '';
  const show = (it) => it.hide ? `<p class="sphide">${Art.icon.sound} Nghe câu mẫu rồi nhắc lại y như vậy</p>` : it.s ? lineHTML(it.s) + sounds(heardLine(it.s)) : `${it.z ? zh(it.z, it.z.length > 3 ? 'big' : 'huge') : ''}${it.kind === 'w' ? pyHTML(W(it.z).p) + sounds(heardWord(it.z)) : it.z ? pyHTML(it.p) : `<span class="bigpy lone">${pyHTML(it.p)}</span>`}`;
  function booth(el, it, o = {}) { cut(); B = { el, it, exam: !!o.exam, st: o.saved ? 'kept' : 'idle', res: o.saved || null, url: '', tries: o.tries || 0, done: o.done || (() => { }), why: '' }; paint(); }
  const OOPS = { silent: ['Máy chưa nghe thấy tiếng bạn', 'Bạn đưa máy lại gần miệng, đọc to và rõ hơn nhé.'], short: ['Câu vừa rồi ngắn quá', 'Bấm micro, đợi hiện chữ “Đang nghe” rồi hãy đọc.'], noisy: ['Chỗ bạn hơi ồn', 'Tìm góc yên tĩnh hơn, hoặc dùng tai nghe có micro nhé.'] };
  const MIC = () => `<div class="spoff"><h3>Chưa dùng được micro ở đây</h3><ul><li>Vừa bấm “Cho phép”? Đợi trang tự mở lại rồi bấm micro lần nữa.</li><li>Đang mở trong ứng dụng Claude? Ứng dụng chưa cho trang dùng micro. Bạn mở trang này bằng Chrome, Edge hoặc Safari nhé.</li><li>Lỡ bấm chặn? Bấm biểu tượng cạnh địa chỉ trang, bật lại Micro rồi tải lại trang.</li></ul><div class="row center"><button class="btn soft" data-act="spmic">Thử lại micro</button><label class="btn soft">Chọn tệp ghi âm<input class="vh" type="file" id="spfile" accept="audio/*,video/*"></label>${B.exam ? '<button class="btn" data-act="exnomic">Bỏ qua phần nói</button>' : ''}</div></div>`;
  function paint() {
    if (!B) return; const { el, st, res, exam, it } = B, mic = (t, c = '') => `<button class="mic ${c}" data-act="spmic" aria-label="${t}">${c === 'on' ? '<i></i>' : Art.icon.mic}</button><p class="miclab" role="status">${t}</p>`; let h = '';
    if (st === 'idle') h = mic(exam ? 'Bấm rồi nói thật to' : 'Bấm rồi đọc to');
    if (st === 'wake') h = `<span class="mic wait">${Art.icon.mic}</span><p class="miclab" role="status">Đang mở micro…</p>`;
    if (st === 'rec') h = mic('Đang nghe… đọc xong máy tự dừng', 'on');
    if (st === 'think') h = `<span class="mic wait">${Art.icon.mic}</span><p class="miclab" role="status">${ready ? 'Đang chấm…' : `Đang tải bộ nghe, chỉ lâu ở lần đầu… <b class="sploadp">${Math.round(load * 100)}%</b>`}</p>`;
    if (st === 'off') h = MIC();
    if (st === 'oops') h = `<div class="fb bad"><div><b>${B.why[0]}</b><p>${B.why[1]}</p></div></div>${mic('Bấm để đọc lại')}`;
    if (st === 'kept') h = `<div class="fb good"><div><b>Đã ghi câu trả lời</b><p>Điểm và nhận xét hiện ra sau khi nộp bài.</p></div>${B.url ? `<button class="btn soft" data-act="spme">${Art.icon.sound} Nghe lại</button>` : ''}${B.tries < 2 ? '<button class="btn soft" data-act="spmic">Đọc lại, còn 1 lần</button>' : ''}</div>`;
    if (st === 'done') { const c = cls(res.pct); h = `<div class="spres ${c}"><div class="spnum"><b>${res.pct}%</b><span>${c === 'good' ? 'Đọc tốt lắm!' : c === 'ok' ? 'Đạt rồi!' : 'Chưa đạt, đọc lại nhé'}</span></div>${bar(res.pct)}${chips(res)}<div id="spdet"></div>${notes(res)}${it.kind === 's' ? curve(res) : ''}</div><div class="spagain">${mic('Đọc lại')}<button class="btn soft" data-act="spme">${Art.icon.sound} Giọng của bạn</button><button class="btn soft" data-act="spref">${Art.icon.sound} Giọng mẫu</button></div>`; }
    el.innerHTML = h; if (st === 'off') el.scrollIntoView({ block: 'nearest' });
  }
  const cut = () => { rec?.drop?.(); rec = null; if (B?.url) URL.revokeObjectURL(B.url); B = null; player.pause(); };
  const player = new Audio();
  async function grade(pcm) {
    const b = B; b.st = 'think'; paint(); let out; const want = b.it.opts ? b.it.opts.map(x => ({ p: x.p, z: x.z })) : [{ p: b.it.p, z: b.it.z }];
    try { out = await judge(pcm, want); } catch { if (B !== b) return; b.st = 'oops'; b.why = ['Chưa tải được bộ nghe', 'Bạn kiểm tra mạng rồi bấm micro đọc lại nhé.']; paint(); return; }
    if (B !== b) return; if (b.url) URL.revokeObjectURL(b.url); b.url = wav(pcm);
    if (out[0].bad) { b.st = 'oops'; b.why = OOPS[out[0].bad] || OOPS.silent; paint(); return; }
    let k = 0; out.forEach((r, i) => { if (r.pct > out[k].pct) k = i; }); const r = out[k]; learn(b.it, r); b.tries++; const res = { pct: r.pct, pick: k, syl: r.syl.map(({ at, ...s }) => s.er ? s : { ...s, m: +s.m.toFixed(2) }), tone: r.tone };
    if (b.exam) { if (!b.res || res.pct >= b.res.pct) b.res = res; b.st = 'kept'; paint(); b.done(b.res, b.tries); return; }
    b.res = res; b.st = 'done'; paint(); const c = cls(r.pct); if (c === 'bad') Fx.snd.wrong(); else { Fx.snd.right(c === 'good' ? 3 : 1); if (c === 'good') Fx.burstAt($('.spnum', b.el), 10, 80, ['star', 'heart']); } b.done(res, b.tries);
  }
  const act = {
    spmic: async () => {
      if (!B) return; if (rec) { rec.stop?.(); return; } if (B.st === 'think' || B.st === 'wake') return; if (B.exam && B.tries >= 2) return;
      const b = B; Sound.stop(); player.pause(); b.st = 'wake'; paint(); warm(); let gone = false; rec = { drop: () => { gone = true; } };
      let r; try { r = await listen(b.it.kind === 't' || b.it.opts ? 13 : 6, v => { const m = $('.mic.on', b.el); if (m) m.style.setProperty('--lv', v.toFixed(2)); }); } catch (e) { rec = null; if (B !== b) return; b.st = 'off'; paint(); return; }
      if (gone || B !== b) { r.stop(); rec = null; return; } rec = { stop: r.stop, drop: () => { gone = true; r.stop(); } }; b.st = 'rec'; paint(); $('.mic', b.el)?.focus({ preventScroll: true });
      const pcm = await r.end; if (gone || B !== b) return; rec = null; grade(pcm);
    },
    spme: () => { if (!B?.url) return; Sound.stop(); player.src = B.url; player.play().catch(() => { }); },
    spref: (_, b) => { if (!B) return; player.pause(); Sound.play(B.it.clip, !!b.dataset.slow, B.it.z, B.it.kind === 't' ? .92 : 1); },
    spchar: (i) => { const s = B?.res?.syl.filter(x => !x.er)[+i], d = $('#spdet'); if (!s || !d) return; $$('.sc1').forEach((x, j) => x.setAttribute('aria-pressed', j === +i)); const row = (n, v) => `<span class="${cls(v * 100)}">${n}<b>${Math.round(v * 100)}%</b></span>`; d.innerHTML = `<div class="spdet">${s.gone ? 'Máy không nghe thấy chữ này.' : `${s.i ? row(`Âm đầu ${s.ini}`, s.i.m) : ''}${row(`Vần ${rime(s)}`, s.f.m)}${s.t === 5 ? '<span class="ok0">Thanh nhẹ, không chấm</span>' : row(`Thanh ${s.t}`, s.k.m)}`}</div>`; if (C.clips['s' + s.x]) { player.pause(); saySyl(s.x); } },
  };
  async function file(f) { if (!B || !f) return; const b = B; try { const buf = await f.arrayBuffer(), d = await new OfflineAudioContext(1, 16000, 16000).decodeAudioData(buf); if (B !== b) return; const x = new Float32Array(Math.min(d.length, 16000 * 15)); for (let c = 0; c < d.numberOfChannels; c++) { const y = d.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] += y[i] / d.numberOfChannels; } warm(); grade(x); } catch { if (B === b) { b.st = 'oops'; b.why = ['Không đọc được tệp này', 'Bạn thử tệp ghi âm dạng m4a, mp3 hoặc wav nhé.']; paint(); } } }

  /* ---------- a practice round ---------- */
  let R = null; // { k, list, i, best, later, title }
  const keep = () => UI.set('sprun', R && { k: R.k, moved: R.list.map(x => +!!x.moved), list: R.list.map(x => x.kind === 't' ? 't' + x.s.i : x.kind === 'w' ? 'w' + x.z : 's' + x.z + ':' + x.p), i: R.i, best: R.best });
  const back = (x) => x[0] === 't' ? line(C.sent[+x.slice(1)]) : x[0] === 'w' ? word(x.slice(1)) : syl(...x.slice(1).split(':'));
  const nameOf = (k) => { const n = parseInt(k); return `Bài ${n}: ${sets(n).find(s => s[0] === k)?.[1].toLowerCase() || 'luyện nói'}`; };
  const later = () => { const k = R.list.filter((x, i) => x.moved && i > R.i).length, me = R.list[R.i].moved; return k ? `<p class="putoff">Đang để sau ${k} câu, sẽ quay lại ở cuối lượt.</p>` : me ? '<p class="putoff">Câu bạn đã để sau lúc nãy, thử lại nhé.</p>' : ''; };
  function step() {
    const el = $('#spbox'); if (!el || !R) return; $('#noi-dung').classList.add('inrun'); const it = R.list[R.i], n = R.list.length, to = R.i / n * 100, b = R.best[R.i];
    el.innerHTML = `<section class="card sayit"><div class="qtop"><button class="snd" data-act="spquit" aria-label="Thoát lượt luyện">${Art.icon.close}</button>${Fx.trail('duck', R.was || 0, to)}<span>${R.i + 1}/${n}</span>${Fx.btn()}</div>
      <div class="ask spask"><div class="asktext">${show(it)}${it.vi ? `<span class="ev">${esc(it.vi)}</span>` : ''}</div><div class="row center"><button class="btn soft" data-act="spref">${Art.icon.sound} Nghe mẫu</button><button class="btn soft" data-act="spref" data-slow="1">${Art.icon.slow} Nghe chậm</button></div></div>
      ${later()}<div class="booth" id="booth"></div><div class="exnav spnav">${n > 1 && b === null ? '<button class="btn soft" data-act="splater">Để sau</button>' : '<span></span>'}<button class="btn" data-act="spnext" ${b >= PASS ? '' : 'disabled'}>${R.i < n - 1 ? 'Câu tiếp' : 'Xem kết quả'}</button></div></section>`;
    R.was = to; keep();
    booth($('#booth'), it, { done: (r) => { R.best[R.i] = Math.max(R.best[R.i] ?? 0, r.pct); keep(); const nx = $('[data-act=spnext]'); if (nx) { nx.disabled = R.best[R.i] < PASS; if (r.pct >= PASS) { nx.classList.add('ready'); nx.focus({ preventScroll: true }); } } const la = $('[data-act=splater]'); if (la && R.best[R.i] >= PASS) la.style.visibility = 'hidden'; $('.spnav')?.scrollIntoView({ block: 'nearest', behavior: Fx.calm() ? 'auto' : 'smooth' }); } });
    Sound.play(it.clip, false, it.z, it.kind === 't' ? .92 : 1);
  }
  function finish() {
    const el = $('#spbox'), r = R, met = guests().length; cut(); R = null; keep(); if (!el) return; $('#noi-dung').classList.remove('inrun');
    const avg = Math.round(r.best.reduce((a, b) => a + (b ?? 0), 0) / r.best.length), pass = r.best.filter(b => b >= PASS).length, old = S.sp?.[r.k]; S.sp = { ...S.sp, [r.k]: { m: Math.max(avg, old?.m || 0), k: (old?.k || 0) + 1, t: Date.now() } }; mark('s');
    const low = r.best.map((b, i) => [b ?? 0, r.list[i]]).filter(x => x[0] < GOOD).sort((a, b) => a[0] - b[0]).slice(0, 4), again = `<button class="btn soft" data-act="spgo" data-arg="${r.k}">Luyện lượt nữa</button>`, more = $('.stepper') ? '<button class="btn" data-act="spback">Xong phần nói</button>' : '<button class="btn" data-act="spback">Chọn phần khác</button>';
    el.innerHTML = `<section class="card center fin">${Art.buddy('duck', '', avg >= PASS ? 'joy' : '')}<h2>Phát âm đúng ${avg}%</h2><p>${nameOf(r.k)}. Đạt ${pass}/${r.list.length} câu.</p>${Quiz.starRow(Fx.stars(avg, 100))}${low.length ? `<h3>Nên đọc lại</h3><div class="splow">${low.map(([b, x]) => `<div>${btnSound(x.kind === 't' ? 'line' : x.kind === 'w' ? 'word' : 'syl', x.kind === 't' ? x.s.i : x.kind === 'w' ? x.z : x.p, 'Nghe mẫu')}<span>${zh(x.z)} ${written(x)}</span><b class="${cls(b)}">${b}%</b></div>`).join('')}</div>` : ''}<div class="row center">${again}${more}</div></section>`;
    el.scrollIntoView({ block: 'nearest' });
    Fx.win({ ok: avg, total: 100, unit: 'điểm', animal: 'duck', text: `Đạt ${pass}/${r.list.length} câu`, chips: newcomers(met), buttons: `${again}<button class="btn" data-act="winclose">Xem chi tiết</button>` });
  }
  Object.assign(act, {
    spgo: (k) => { Fx.close(); Quiz.stop(); const l = items(k); R = { k, list: l, i: 0, best: l.map(() => null) }; warm(); step(); $('#spbox')?.scrollIntoView({ block: 'start' }); },
    spnext: () => { if (!R || !(R.best[R.i] >= PASS)) return; next(); },
    /* a hard one moves to the end once; the second time it can be left */
    splater: () => { if (!R) return; const x = R.list[R.i]; if (!x.moved && R.i < R.list.length - 1) { x.moved = true; R.list.splice(R.i, 1); R.list.push(x); const b = R.best.splice(R.i, 1)[0]; R.best.push(b); step(); } else { R.best[R.i] ??= 0; next(); } },
    spquit: () => { cut(); R = null; keep(); Sound.stop(); Main.draw(); }, spback: () => { Main.draw(); },
    splesson: (n) => { stop(); Sound.stop(); UI.set('spn', +n); Main.draw(); },
  });
  const next = () => { R.i++; Sound.stop(); while (R.i < R.list.length && R.best[R.i] >= PASS) R.i++; if (R.i < R.list.length) step(); else finish(); };

  /* ---------- pages ---------- */
  const stars = (k) => { const x = S.sp?.[k]; return x ? `<span class="spbest">${Quiz.starRow(Fx.stars(x.m, 100))}<small>Cao nhất ${x.m}%</small></span>` : '<small>Chưa luyện</small>'; };
  const cards = (n) => `<div class="spsets">${sets(n).map((s, i) => `<button class="spset p${i}" data-act="spgo" data-arg="${s[0]}">${Art.icon.mic}<span><b>${s[1]}</b><small>${esc(s[2])}</small></span>${stars(s[0])}</button>`).join('')}</div>`;
  const RULE = () => `<p class="note sprule">Máy so từng âm đầu, vần và thanh với giọng chuẩn. Từ <b>${PASS}%</b> là đạt và được qua câu tiếp, từ <b>${GOOD}%</b> là tốt. Giọng của bạn được chấm ngay trên máy, không gửi đi đâu.</p><p class="note sprule"><b>Điểm chỉ để tham khảo.</b> Máy chưa được thử kĩ với giọng người Việt nên có thể chấm lệch. Thấy lạ thì nghe lại giọng của bạn và giọng mẫu để so nhé.</p>${mayNote('Câu mẫu')}`;
  const page = () => {
    const nx = nextLesson(), n = UI.get('spn', nx ? Math.max(1, nx.id - 1) : 20), l = C.lessons[n - 1]; // the last lesson learned
    return hero('butter', 'duck', 'Luyện nói', 'Nghe mẫu, đọc theo, xem mình đúng bao nhiêu phần trăm.') + `<div class="wrap">${lessonChips('splesson', n)}<div id="spbox" data-n="${n}"><h2>Bài ${n}: ${l.t}</h2>${cards(n)}${RULE()}</div></div>`;
  };
  const panel = (l) => `<div id="spbox" data-n="${l.id}"><p class="lead">Nghe mẫu rồi đọc to. Đạt ${PASS}% là qua câu tiếp.</p>${cards(l.id)}${RULE()}</div>`;
  /* after the page is redrawn or reloaded (allowing the microphone reloads it), go on with the round that was open */
  const mount = () => { const el = $('#spbox'); if (!el) { cut(); R = null; return; } const r = UI.get('sprun'); if (!r || parseInt(r.k) !== +el.dataset.n) return; try { R = { k: r.k, list: r.list.map(back), i: r.i, best: r.best }; r.moved?.forEach((m, i) => { if (m) R.list[i].moved = true; }); warm(); step(); } catch { R = null; } };
  const stop = () => { cut(); if (R) { R = null; UI.set('sprun', null); } };
  document.addEventListener('change', e => { if (e.target.id === 'spfile') file(e.target.files[0]); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) rec?.stop?.(); });
  return { FAM, PASS, GOOD, bar, page, panel, mount, stop, act, booth, cut, show, notes, chips, cls, line, word, syl, okLine, lines, SYL, EASY, sets, warm, active: () => !!R || !!B, busy: () => !!rec };
})();
