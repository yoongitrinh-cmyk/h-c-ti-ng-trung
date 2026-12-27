/* The listening ear: turns a recording into marks for each initial, final and tone of a known sentence.
   Used inside ear/worker.js. A small acoustic model gives the chance of every initial and every toned final at each
   moment; the marks compare the wanted sound with all the other sounds that could stand in the same place. */
const EarCore = (() => {
  const SR = 16000, EPS = Math.log(1.1920929e-7), NEG = -1e30;
  const lse = (a, b) => a < b ? (a = [b, b = a][0], a + Math.log1p(Math.exp(b - a))) : a + Math.log1p(Math.exp(b - a));
  const sum = (a) => { let s = NEG; for (const x of a) s = lse(s, x); return s; };

  /* ---------- FFT ---------- */
  function fft(re, im) {
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, st = n / L, T = tw(n); for (let i = 0; i < n; i += L) for (let k = 0; k < h; k++) { const c = T[0][k * st], s = T[1][k * st], a = i + k, b = a + h, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
  }
  const TW = {}, tw = (n) => TW[n] ||= [Float64Array.from({ length: n / 2 }, (_, k) => Math.cos(2 * Math.PI * k / n)), Float64Array.from({ length: n / 2 }, (_, k) => -Math.sin(2 * Math.PI * k / n))];

  /* ---------- 80 log-mel values every 10 ms, the way the model was trained (Kaldi) ---------- */
  let BANK = null;
  const bank = () => BANK ||= (() => { const mel = (f) => 1127 * Math.log(1 + f / 700), lo = mel(20), hi = mel(7600), d = (hi - lo) / 81, out = []; for (let b = 0; b < 80; b++) { const l = lo + b * d, c = l + d, r = c + d, w = []; let first = -1; for (let i = 0; i < 256; i++) { const m = mel(i * SR / 512); if (m > l && m < r) { if (first < 0) first = i; w.push(m <= c ? (m - l) / (c - l) : (r - m) / (r - c)); } } out.push([first, w]); } return out; })();
  const WIN = Float64Array.from({ length: 400 }, (_, i) => (.5 - .5 * Math.cos(2 * Math.PI * i / 399)) ** .85);
  function fbank(x) {
    const n = x.length, T = Math.floor((n + 80) / 160), out = new Float32Array(T * 80), re = new Float64Array(512), im = new Float64Array(512), B = bank();
    for (let t = 0; t < T; t++) {
      re.fill(0); im.fill(0); const s0 = t * 160 + 80 - 200; let m = 0;
      for (let i = 0; i < 400; i++) { let k = s0 + i; while (k < 0 || k >= n) k = k < 0 ? -k - 1 : 2 * n - 1 - k; re[i] = x[k]; m += x[k]; }
      m /= 400; for (let i = 0; i < 400; i++) re[i] -= m; for (let i = 399; i > 0; i--) re[i] -= .97 * re[i - 1]; re[0] -= .97 * re[0]; for (let i = 0; i < 400; i++) re[i] *= WIN[i];
      fft(re, im); for (let i = 0; i < 256; i++) re[i] = re[i] * re[i] + im[i] * im[i];
      for (let b = 0; b < 80; b++) { const [f, w] = B[b]; let e = 0; for (let i = 0; i < w.length; i++) e += w[i] * re[f + i]; out[t * 80 + b] = e > 1.1920929e-7 ? Math.log(e) : EPS; }
    }
    return { T, data: out };
  }

  /* ---------- pitch every 10 ms: autocorrelation, then the smoothest path through the candidates ---------- */
  function pitch(x) {
    const sr = 8000, N = 400, H = 80, F = 1024, mn = Math.floor(sr / 480), mx = Math.floor(sr / 65), y = new Float64Array(x.length >> 1); for (let i = 0; i < y.length; i++) y[i] = (x[2 * i] + x[2 * i + 1]) / 2;
    const w = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1))), re = new Float64Array(F), im = new Float64Array(F);
    const ac = () => { im.fill(0); fft(re, im); for (let i = 0; i < F; i++) { re[i] = re[i] * re[i] + im[i] * im[i]; im[i] = 0; } fft(re, im); return re; };
    re.fill(0); re.set(w); const aw = Float64Array.from(ac().subarray(0, mx + 2)), a0 = aw[0]; for (let i = 0; i < aw.length; i++) aw[i] /= a0;
    const n = Math.max(0, Math.floor((y.length - N) / H) + 1), cand = [], en = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      re.fill(0); let m = 0, e = 0; for (let k = 0; k < N; k++) m += y[i * H + k]; m /= N; for (let k = 0; k < N; k++) { const v = (y[i * H + k] - m) * w[k]; re[k] = v; e += v * v; } en[i] = 10 * Math.log10(e + 1e-10);
      ac(); const r0 = re[0] + 1e-9, r = new Float64Array(mx + 2); for (let l = mn - 1; l < mx + 2; l++) r[l] = re[l] / r0 / aw[l];
      const pk = []; for (let l = mn; l < mx; l++) if (r[l] > r[l - 1] && r[l] >= r[l + 1] && r[l] > .3) { const a = r[l - 1], b = r[l], c = r[l + 1], d = .5 * (a - c) / (a - 2 * b + c + 1e-12); pk.push([sr / (l + d), Math.min(1, b - .25 * (a - c) * d)]); }
      pk.sort((a, b) => b[1] - a[1]); cand.push([[0, .45], ...pk.slice(0, 6).map(([h, v]) => [h, v - .01 * Math.log2(480 / h)])]);
    }
    const hz = new Float64Array(n); if (!n) return { hz, en };
    const top = [...en].sort((a, b) => a - b)[Math.floor(.95 * (n - 1))], back = []; let D = null;
    for (let i = 0; i < n; i++) {
      const loc = cand[i].map(([h, v]) => h ? v : en[i] > top - 30 ? .45 : 1.2); if (!D) { D = loc; back.push(null); continue; }
      const p = cand[i - 1], nd = [], bk = []; cand[i].forEach(([h], j) => { let best = -1e9, bi = 0; p.forEach(([q], k) => { const s = D[k] - (!h && !q ? 0 : !h || !q ? .14 : .7 * Math.abs(Math.log2(h / q))); if (s > best) { best = s; bi = k; } }); nd.push(loc[j] + best); bk.push(bi); }); D = nd; back.push(bk);
    }
    let j = D.indexOf(Math.max(...D)); for (let i = n - 1; i >= 0; i--) { hz[i] = cand[i][j][0]; if (i) j = back[i][j]; }
    return { hz, en };
  }
  const st = (h) => 12 * Math.log2(h / 55), med = (a) => { a = [...a].sort((x, y) => x - y); return a[a.length >> 1]; };
  /* longest voiced stretch, in semitones, lightly smoothed */
  function melody(hz) {
    let a = 0, b = 0; for (let i = 0; i < hz.length;) { if (!hz[i]) { i++; continue; } let j = i; while (j < hz.length && hz[j]) j++; if (j - i > b - a) { a = i; b = j; } i = j; }
    if (b - a < 6) return null; const s = [...hz.slice(a, b)].map(st); return { a, b, s: s.map((_, i) => (s[Math.max(0, i - 1)] + s[i] + s[Math.min(s.length - 1, i + 1)]) / 3) };
  }
  /* mean shape of each tone, semitones from the middle of the voice at five points, measured on 1,659 recorded syllables */
  const SHAPE = { 1: [[4.4, 4.8, 4.9, 4.8, 5], [1.2, .6, .5, .5, .6]], 2: [[-.7, -.4, .3, 2, 4.8], [.8, .8, 1, 1.4, 1.9]], 3: [[-3.6, -5.1, -6, -5.9, -4.4], [2.2, 2.1, 2, 2.1, 3.3]], 4: [[4.2, 4.3, 3.4, 1.6, -.4], [2, 1.7, 1.8, 2, 2.1]] };
  /* chance of each tone from the melody alone; mid is the middle of this person's voice when we already know it */
  function toneOf(mel, mid) {
    const n = mel.s.length, q = [[.08, .25], [.25, .42], [.42, .58], [.58, .75], [.75, .94]].map(([a, b]) => { const p = mel.s.slice(Math.floor(n * a), Math.max(Math.floor(n * b), Math.floor(n * a) + 1)); return p.reduce((x, y) => x + y, 0) / p.length; });
    const L = {}, all = q.reduce((a, b) => a + b, 0) / 5; for (const t of [1, 2, 3, 4]) { const [mu, sd] = SHAPE[t]; let s = NEG; for (const k of [.5, .75, 1, 1.3]) for (let m = all - 9; m <= all + 9; m += .5) { let l = mid ? -.5 * ((m - mid) / 2.2) ** 2 : -.5 * ((m - 19) / 7) ** 2; for (let j = 0; j < 5; j++) { const v = sd[j] ** 2 + 1.1; l -= .5 * (q[j] - m - mu[j] * k) ** 2 / v + .5 * Math.log(v); } s = lse(s, l); } L[t] = s; }
    const z = sum(Object.values(L)); return Object.fromEntries(Object.entries(L).map(([t, v]) => [t, v - z]));
  }

  /* ---------- pinyin <-> model sounds ---------- */
  const MARK = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
  const cut = (b) => { const m = b.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(.+)$/); return [m[1] || '', m[2].replace(/v/g, 'ü')]; };
  const INI = 'b p m f d t n l g k h j q x r z c s y w zh ch sh'.split(' ');
  function lexicon(tokens) {
    const id = Object.fromEntries(tokens.map((t, i) => [t, i])), fin = {}, of = {}, ini = INI.map(x => id[x]);
    tokens.forEach((tk, i) => { if (i < 3 || INI.includes(tk) || !/^\p{Ll}/u.test(tk)) return; let t = 5; const b = tk.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g, m => { t = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 }[m]; return ''; }).normalize('NFC'); (fin[b] ||= {})[t] = i; of[i] = [b, t]; });
    return { id, fin, of, ini, tokens };
  }
  const OTHER = { 谁: ['ui'], 那: ['ei'], 哪: ['ei'], 这: ['ei'] }; // spoken variants that are just as right
  /* "ni3 hao3" and 你好 -> what is wanted at each place, with every reading that counts as right */
  function want(p, z) {
    const s = p.toLowerCase().trim().split(/\s+/), ch = [...z.replace(/[^\u4e00-\u9fff]/g, '')];
    return s.map((x, i) => { const t = +x.slice(-1), [ini, fin] = cut(x.slice(0, -1)), c = ch[i] || '', ok = new Set([t]); if (c === '不') [2, 4].forEach(k => ok.add(k)); if (c === '一') [1, 2, 4].forEach(k => ok.add(k)); if (t === 3 && s[i + 1]?.endsWith('3')) ok.add(2); return { x, c, ini, fin, t, tones: [...ok], alt: OTHER[c] || [], er: x === 'r5' }; });
  }

  /* ---------- the model ---------- */
  async function create(ort, m) {
    const opt = { executionProviders: ['wasm'], graphOptimizationLevel: 'all', logSeverityLevel: 3 };
    const [enc, dec, join] = [await ort.InferenceSession.create(m.enc, opt), await ort.InferenceSession.create(m.dec, opt), await ort.InferenceSession.create(m.join, opt)], LX = lexicon(m.tokens), V = m.vocab, NT = LX.tokens.length;
    const zero = () => Object.fromEntries(Object.entries(m.states).map(([k, d]) => { const n = d.reduce((a, b) => a * b, 1); return [k, k === 'processed_lens' ? new ort.Tensor('int64', new BigInt64Array(n), d) : new ort.Tensor('float32', new Float32Array(n), d)]; }));
    async function encode(x) {
      const f = fbank(x), rows = []; let s = zero();
      for (let i = 0; i < f.T; i += 32) { const c = new Float32Array(45 * 80).fill(EPS); c.set(f.data.subarray(i * 80, Math.min(f.T, i + 45) * 80)); const r = await enc.run({ x: new ort.Tensor('float32', c, [1, 45, 80]), ...s }); rows.push(r.encoder_out.data); s = Object.fromEntries(Object.keys(s).map(k => [k, r['new_' + k]])); }
      const T = rows.length * 8, out = new Float32Array(T * 320); rows.forEach((r, i) => out.set(r, i * 2560)); return { T, data: out };
    }
    /* log chances for every frame, place in the sentence and sound */
    async function lattice(e, seq) {
      const U = seq.length + 1, y = new BigInt64Array(U * 2); for (let u = 0; u < U; u++) { y[2 * u] = BigInt(u > 1 ? seq[u - 2] : 0); y[2 * u + 1] = BigInt(u > 0 ? seq[u - 1] : 0); }
      const d = (await dec.run({ y: new ort.Tensor('int64', y, [U, 2]) })).decoder_out.data, L = [];
      for (let u = 0; u < U; u++) { const rep = new Float32Array(e.T * 320); for (let t = 0; t < e.T; t++) rep.set(d.subarray(u * 320, u * 320 + 320), t * 320); const z = Float64Array.from((await join.run({ encoder_out: new ort.Tensor('float32', e.data, [e.T, 320]), decoder_out: new ort.Tensor('float32', rep, [e.T, 320]) })).logit.data); for (let t = 0; t < e.T; t++) { let mx = -Infinity, s = 0; for (let k = 0; k < V; k++) mx = Math.max(mx, z[t * V + k]); for (let k = 0; k < V; k++) s += Math.exp(z[t * V + k] - mx); s = mx + Math.log(s); for (let k = 0; k < V; k++) z[t * V + k] -= s; } L.push(z); }
      return L;
    }
    /* for each place: how likely every sound is there, given that the rest of the sentence is as wanted */
    async function align(e, seq) {
      const L = await lattice(e, seq), U = seq.length, T = e.T, A = [], B = []; let c = new Float64Array(U + 1).fill(NEG); c[0] = 0;
      for (let t = 0; t < T; t++) { for (let u = 1; u <= U; u++) c[u] = lse(c[u], c[u - 1] + L[u - 1][t * V + seq[u - 1]]); A.push(c); c = c.map((v, u) => v + L[u][t * V]); }
      const total = c[U]; let n = new Float64Array(U + 1).fill(NEG); n[U] = 0;
      for (let t = T - 1; t >= 0; t--) { n = n.map((v, u) => v + L[u][t * V]); for (let u = U - 1; u >= 0; u--) n[u] = lse(n[u], L[u][t * V + seq[u]] + n[u + 1]); B[t] = n; }
      const out = []; for (let u = 0; u < U; u++) { const g = new Float64Array(NT).fill(NEG); let at = 0, bw = -Infinity; for (let t = 0; t < T; t++) { const w = A[t][u] + B[t][u + 1]; if (w < total - 60) continue; for (let k = 3; k < NT; k++) g[k] = lse(g[k], w + L[u][t * V + k]); const v = w + L[u][t * V + seq[u]]; if (v > bw) { bw = v; at = t; } } out.push({ g, at }); }
      /* how much better the recording fits when places a..b-1 were never said: wait at a, then go straight on to the sound at b */
      const skip = (a, b) => { if (b === U) return c[a] - total; let m = NEG; for (let t = 0; t < T; t++) m = lse(m, A[t][a] + L[a][t * V + seq[b]] + B[t][b + 1]); return m - total; };
      return { out, total, skip };
    }

    /* 1 when the sound is clear, about .6 when another sound is ten times likelier, 0 from three hundred times */
    const mark = (lp) => Math.max(0, Math.min(1, 1 + .4 * lp / Math.LN10));
    async function score(pcm, target, o = {}) {
      const w = want(target.p, target.z || ''), v = trim(pcm); if (v.bad) return { bad: v.bad, snr: v.snr };
      const one = w.length === 1, pad = (parts) => { const n = parts.reduce((a, b) => a + b.length, 0), x = new Float32Array(n); let i = 0; for (const p of parts) { x.set(p, i); i += p.length; } return x; }, hush = (s) => new Float32Array(Math.round(s * SR));
      /* one syllable alone is too short for the model, so it hears it twice and the second time counts */
      const x = one ? pad([hush(.3), v.x, hush(.1), v.x, hush(.6)]) : pad([hush(.3), v.x, hush(.6)]), e = await encode(x);
      const build = (er) => { const seq = [], pos = []; for (let k = 0; k < (one ? 2 : 1); k++) w.forEach((s, i) => { if (s.er) { if (er) seq.push(LX.id['ér']); return; } const f = LX.fin[s.fin] || {}, q = {}; if (s.ini) { q.i = seq.length; seq.push(LX.id[s.ini]); } q.f = seq.length; seq.push(f[s.t] ?? f[4] ?? Object.values(f)[0]); if (k) q.was = pos[i]; pos[i] = q; }); return { seq, pos }; };
      let b = build(false), r = await align(e, b.seq); if (w.some(s => s.er)) { const b2 = build(true), r2 = await align(e, b2.seq); if (r2.total > r.total) { b = b2; r = r2; } }
      /* a light syllable, 不, 一 and a third tone before another third tone have several right readings: keep the one that was said */
      let moved = false; w.forEach((s, i) => { if (s.er) return; const k = b.pos[i].f, { g } = r.out[k]; let best = b.seq[k]; for (const n of [s.fin, ...s.alt]) for (const t of s.t === 5 ? [1, 2, 3, 4, 5] : [...s.tones, 5]) { const id = LX.fin[n]?.[t]; if (id !== undefined && g[id] > g[best] + .7) best = id; } if (best !== b.seq[k]) { b.seq[k] = best; moved = true; } });
      if (moved) r = await align(e, b.seq);
      const P = pitch(v.x), mel = melody(P.hz), voiced = [...P.hz].filter(Boolean); if (voiced.length < 8) return { bad: 'silent', snr: v.snr };
      const byEar = one && mel && w[0].t < 5 ? toneOf(mel, o.mid) : null;
      const syl = w.map((s, i) => {
        if (s.er) return { c: s.c, x: s.x, er: true };
        const q = b.pos[i], out = { c: s.c, x: s.x, ini: s.ini, fin: s.fin, t: s.t }; let gi = null;
        if (q.i !== undefined) { const lo = (g) => g[LX.id[s.ini]] - sum(LX.ini.map(k => g[k])), g1 = q.was && r.out[q.was.i].g, g = g1 && lo(g1) > lo(r.out[q.i].g) ? g1 : r.out[q.i].g, z = sum(LX.ini.map(k => g[k])), my = g[LX.id[s.ini]] - z, top = LX.ini.filter(k => LX.tokens[k] !== s.ini).sort((a, b) => g[b] - g[a])[0]; gi = mark(my); out.i = { m: gi, like: LX.tokens[top], lp: g[top] - z }; }
        const names = Object.keys(LX.fin), lf = (g) => sum(Object.values(LX.fin[s.fin]).map(k => g[k])) - sum(Object.values(LX.fin).flatMap(Object.values).map(k => g[k])), at = r.out[q.f].at, g2 = q.was && r.out[q.was.f].g, g = g2 && lf(g2) > lf(r.out[q.f].g) ? g2 : r.out[q.f].g, mass = Object.fromEntries(names.map(n => [n, sum(Object.values(LX.fin[n]).map(k => g[k]))])), z = sum(Object.values(mass)), good = [s.fin, ...s.alt];
        const mine = sum(good.map(n => mass[n])) - z, top = names.filter(n => !good.includes(n)).sort((a, b) => mass[b] - mass[a])[0]; const gf = mark(mine); out.f = { m: gf, like: top, lp: mass[top] - z };
        const T = {}; for (const t of [1, 2, 3, 4, 5]) T[t] = sum(good.map(n => LX.fin[n]?.[t]).filter(k => k !== undefined).map(k => g[k])) - (mine + z);
        if (byEar) { let zt = NEG; for (const t of [1, 2, 3, 4]) { T[t] = byEar[t] * .8 + .25 * Math.max(-9, lse(T[t], T[5] - 1)); zt = lse(zt, T[t]); } for (const t of [1, 2, 3, 4]) T[t] -= zt; T[5] = NEG; }
        const okT = s.t === 5 ? 0 : sum([...s.tones, 5].map(t => T[t])), gt = s.t === 5 ? 1 : mark(okT), said = [1, 2, 3, 4].filter(t => !s.tones.includes(t)).sort((a, b) => T[b] - T[a])[0]; out.k = { m: gt, like: said, free: s.t === 5 };
        const parts = [...(gi === null ? [] : [[gi, .3]]), [gf, gi === null ? .6 : .35], ...(s.t === 5 ? [] : [[gt, gi === null ? .4 : .35]])], W = parts.reduce((a, p) => a + p[1], 0), avg = parts.reduce((a, p) => a + p[0] * p[1], 0) / W, min = Math.min(...parts.map(p => p[0]));
        out.m = .15 * avg + .85 * min; if (!one && r.skip(q.i ?? q.f, q.f + 1) > 2.5) { out.gone = true; out.m = 0; } out.at = at; return out;
      });
      const real = syl.filter(s => !s.er), pct = Math.min(100, Math.round(real.reduce((a, s) => a + s.m, 0) / real.length * 100));
      return { pct, syl, snr: v.snr, dur: v.x.length / SR, mid: st(med(voiced)) - .6 * w.reduce((a, q) => a + [0, 4.8, 1.2, -5, 2.6, -1][q.t], 0) / w.length, voiced: voiced.length, tone: one && mel ? mel.s : null, fit: r.total / b.seq.length };
    }
    return { score, encode, align };
  }

  /* find the speech inside the recording, bring it to a steady loudness */
  function trim(x) {
    const H = 160, n = Math.floor(x.length / H), en = new Float64Array(n); let dc = 0; for (const v of x) dc += v; dc /= x.length || 1;
    for (let i = 0; i < n; i++) { let e = 0; for (let k = 0; k < H; k++) { const v = x[i * H + k] - dc; e += v * v; } en[i] = 10 * Math.log10(e / H + 1e-10); }
    if (n < 20) return { bad: 'short' }; const so = [...en].sort((a, b) => a - b), top = so[Math.floor(.97 * (n - 1))], floor = so[Math.floor(.08 * (n - 1))], snr = top - floor; if (top < -52) return { bad: 'silent', snr }; if (n > 60 && snr < 7) return { bad: 'noisy', snr };
    const th = Math.max(top - 30, Math.min(floor + 9, top - 12)), on = [...en].map(v => v > th), runs = []; for (let i = 0; i < n;) { if (!on[i]) { i++; continue; } let j = i; while (j < n && (on[j] || on[j + 1] || on[j + 2] || on[j + 3])) j++; runs.push([i, j]); i = j; }
    const long = runs.filter(([a, b]) => b - a >= 8); if (!long.length) return { bad: 'silent', snr };
    const a = Math.max(0, long[0][0] - 8) * H, b = Math.min(n, long.at(-1)[1] + 12) * H; if (b - a < SR * .16) return { bad: 'short', snr };
    let s = 0, c = 0; for (let i = Math.floor(a / H); i < Math.floor(b / H); i++) if (on[i]) { s += 10 ** (en[i] / 10); c++; }
    const gain = .11 / Math.sqrt(s / c), y = new Float32Array(b - a); for (let i = 0; i < y.length; i++) y[i] = Math.max(-1, Math.min(1, (x[a + i] - dc) * gain)); return { x: y, snr };
  }
  return { create, fbank, pitch, melody, toneOf, trim, want, st };
})();
if (typeof module === 'object') module.exports = EarCore;
