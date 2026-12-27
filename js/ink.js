/* Marks handwriting: compares the strokes a person drew with the model strokes of a character.
   Everything is in model units: a 1024 square, y going down. No page code here, so it can be tested on its own. */
const Ink = (() => {
  const BOX = 1024, N = 24, PASS = 60, GOOD = 80;
  const hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const len = (p) => { let s = 0; for (let i = 1; i < p.length; i++) s += hyp(p[i - 1], p[i]); return s; };
  const ramp = (x, good, bad) => Math.max(0, Math.min(1, (bad - x) / (bad - good)));
  const avg = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  /* N points at equal steps along the line */
  function even(p, n = N) {
    if (p.length < 2) return Array.from({ length: n }, () => [...p[0]]);
    const L = len(p), out = [[...p[0]]]; let i = 1, a = p[0], left = L / (n - 1) || 0, need = left; if (!L) return Array.from({ length: n }, () => [...p[0]]);
    while (out.length < n - 1 && i < p.length) { const d = hyp(a, p[i]); if (d >= need) { const t = need / d; a = [a[0] + (p[i][0] - a[0]) * t, a[1] + (p[i][1] - a[1]) * t]; out.push(a); need = left; } else { need -= d; a = p[i++]; } }
    while (out.length < n) out.push([...p.at(-1)]); return out;
  }
  const model = (x) => x.medians.map(m => { const p = m.map(([a, b]) => [a, 900 - b]); return { p: even(p), L: len(p) }; });
  const take = (p) => ({ p: even(p), L: len(p) });
  const flip = (p) => [...p].reverse();
  const mid = (p) => [avg(p.map(a => a[0])), avg(p.map(a => a[1]))];
  /* mean angle between two lines, step by step, in degrees; the drawn line may run a little ahead or behind */
  function turn(a, b) {
    const dir = (p) => p.slice(2).map((q, i) => Math.atan2(q[1] - p[i][1], q[0] - p[i][0])), x = dir(a), y = dir(b); let s = 0;
    for (let i = 0; i < x.length; i++) { let best = 9; for (let k = -2; k <= 2; k++) { const j = i + k; if (j < 0 || j >= y.length) continue; let d = Math.abs(x[i] - y[j]) % (2 * Math.PI); if (d > Math.PI) d = 2 * Math.PI - d; best = Math.min(best, d + Math.abs(k) * .09); } s += best; }
    return s / x.length * 180 / Math.PI;
  }
  /* how well drawn stroke u fits model stroke m: near = right place, form = right shape, size = right length */
  function fit(u, m) {
    const one = (p) => { const cu = mid(p), cm = mid(m.p), k = 1 / BOX; let d = 0, f = 0; for (let i = 0; i < N; i++) { d += hyp(p[i], m.p[i]); f += Math.hypot(p[i][0] - cu[0] - m.p[i][0] + cm[0], p[i][1] - cu[1] - m.p[i][1] + cm[1]); } return { d: d * k / N, f: f * k / N, a: turn(p, m.p) }; };
    const go = one(u.p), back = one(flip(u.p)), short = Math.min(u.L, m.L) < 110;
    const rev = back.a + 40 < go.a && back.d < go.d && Math.max(u.L, m.L) > 90, g = rev || (short && back.a < go.a && back.d < go.d) ? back : go;
    const r = Math.abs(Math.log2((u.L + 25) / (m.L + 25)));
    const near = ramp(g.d, .04, .17), form = Math.min(ramp(g.a, short ? 32 : 15, short ? 90 : 50), ramp(g.f, .03, .115)), size = ramp(r, .4, 1.7);
    return { near, form, size, rev, q: .42 * near + .4 * form + .18 * size, d: g.d };
  }
  /* cheapest pairing of rows to columns (Hungarian method, square matrix) */
  function pair(c) {
    const n = c.length, u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), w = Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) { p[0] = i; let j0 = 0; const lo = Array(n + 1).fill(Infinity), used = Array(n + 1).fill(false); do { used[j0] = true; const i0 = p[j0]; let d = Infinity, j1 = 0; for (let j = 1; j <= n; j++) if (!used[j]) { const x = c[i0 - 1][j - 1] - u[i0] - v[j]; if (x < lo[j]) { lo[j] = x; w[j] = j0; } if (lo[j] < d) { d = lo[j]; j1 = j; } } for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else lo[j] -= d; j0 = j1; } while (p[j0]); do { const j1 = w[j0]; p[j0] = p[j1]; j0 = j1; } while (j0); }
    const r = Array(n); for (let j = 1; j <= n; j++) r[p[j] - 1] = j - 1; return r;
  }
  const box = (ps) => { const x = ps.flat().map(a => a[0]), y = ps.flat().map(a => a[1]), a = Math.min(...x), b = Math.max(...x), c = Math.min(...y), d = Math.max(...y); return { x: (a + b) / 2, y: (c + d) / 2, w: b - a, h: d - c }; };
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const move = (us, t) => us.map(u => { const p = u.p.map(([x, y]) => [x * t.sx + t.x, y * t.sy + t.y]); return { p, L: len(p) }; });
  const same = { sx: 1, sy: 1, x: 0, y: 0 };
  function match(us, ms) {
    const n = Math.max(us.length, ms.length), f = us.map(u => ms.map(m => fit(u, m))), c = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i < us.length && j < ms.length ? 1 - f[i][j].q + Math.min(1, f[i][j].d) * .8 + (f[i][j].rev ? .12 : 0) : 1.15)), r = pair(c);
    const at = ms.map(() => -1); r.forEach((j, i) => { if (i < us.length && j < ms.length) at[j] = i; }); return { at, f, cost: r.reduce((s, j, i) => s + c[i][j], 0) };
  }
  /* slide and stretch the whole drawing onto the model, so that small or shifted writing can still be compared stroke by stroke */
  function lay(us, ms) {
    const a = box(us.map(u => u.p)), b = box(ms.map(m => m.p)), big = (o) => Math.max(o.w, o.h, 60), k = lim(big(b) / big(a), .5, 3), kx = a.w > 120 && b.w > 120 ? lim(b.w / a.w, k * .75, k * 1.33) : k, ky = a.h > 120 && b.h > 120 ? lim(b.h / a.h, k * .75, k * 1.33) : k;
    let best = null;
    for (const s of [same, { sx: k, sy: k, x: b.x - a.x * k, y: b.y - a.y * k }, { sx: kx, sy: ky, x: b.x - a.x * kx, y: b.y - a.y * ky }]) {
      let t = s, r = match(move(us, t), ms);
      for (let go = 0; go < 2; go++) {
        const P = [], Q = []; r.at.forEach((i, j) => { if (i >= 0 && r.f[i][j].q > .25) { const rv = r.f[i][j].rev, p = rv ? flip(us[i].p) : us[i].p; for (let z = 0; z < N; z += 3) { P.push(p[z]); Q.push(ms[j].p[z]); } } }); if (P.length < 8) break;
        const ls = (d) => { const mp = avg(P.map(a => a[d])), mq = avg(Q.map(a => a[d])); let u = 0, v = 0; P.forEach((p, i) => { u += (p[d] - mp) * (Q[i][d] - mq); v += (p[d] - mp) ** 2; }); return [u, v, mp, mq]; }, X = ls(0), Y = ls(1), g = lim((X[0] + Y[0]) / Math.max(1, X[1] + Y[1]), .5, 3), sx = X[1] > 4e4 ? lim(X[0] / X[1], g * .85, g * 1.18) : g, sy = Y[1] > 4e4 ? lim(Y[0] / Y[1], g * .85, g * 1.18) : g;
        const t2 = { sx, sy, x: X[3] - X[2] * sx, y: Y[3] - Y[2] * sy }, r2 = match(move(us, t2), ms); if (r2.cost > r.cost) break; t = t2; r = r2;
      }
      if (!best || r.cost < best.r.cost) best = { t, r };
    }
    return best;
  }
  /* longest run of strokes already in the right order; the others were written too early or too late */
  function late(seq) { const n = seq.length, L = Array(n).fill(1), B = Array(n).fill(-1); let e = 0; for (let i = 0; i < n; i++) { for (let j = 0; j < i; j++) if (seq[j] < seq[i] && L[j] + 1 > L[i]) { L[i] = L[j] + 1; B[i] = j; } if (L[i] > L[e]) e = i; } const keep = new Set(); for (let i = e; i >= 0; i = B[i]) keep.add(seq[i]); return seq.filter(x => !keep.has(x)); }

  /* mean fit of a drawing to a character once laid over it: used to see whether it looks more like another one */
  const looks = (us, ms, r = lay(us, ms).r) => avg(r.at.map((i, j) => i < 0 ? 0 : r.f[i][j].q));
  function rival(us, ms, r, all, c) {
    const me = looks(us, ms, r); if (me > .97) return null; let best = me + .035, who = null;
    for (const y of all) { if (y.c === c || y.medians.length !== us.length) continue; const v = looks(us, model(y)); if (v > best) { best = v; who = y.c; } } return who;
  }
  /* o.guide: written over the grey model, so place is compared as it stands; o.slips: strokes refused while tracing; o.hints: strokes shown; o.all: every character, to spot a look-alike */
  function mark(draw, x, o = {}) {
    const ms = model(x), n = ms.length; let us = draw.filter(p => p.length).map(take), ids = us.map((_, i) => i);
    /* a stray touch of the pen is not a stroke */
    if (us.length > n) { ids = ids.filter(i => us[i].L > 26); us = ids.map(i => us[i]); }
    if (!us.length) return { pct: 0, empty: true, n, form: 0, order: 0, place: 0, bad: [], miss: ms.map((_, i) => i), extra: [], late: [], rev: [], ids };
    const { t, r } = o.guide ? { t: same, r: match(us, ms) } : lay(us, ms), F = r.at.map((i, j) => i < 0 ? null : r.f[i][j]);
    const miss = [], bad = [], rev = []; F.forEach((f, j) => { if (!f || f.q < .22) miss.push(j); else if (f.form < .34 || f.q < .45) bad.push(j); if (f && f.rev && f.q >= .22) rev.push(j); });
    const got = r.at.map((i, j) => [i, j]).filter(([i, j]) => i >= 0 && !miss.includes(j)), seq = [...got].sort((a, b) => a[0] - b[0]).map(a => a[1]), out = late(seq), used = new Set(got.map(a => a[0])), extra = us.map((_, i) => i).filter(i => !used.has(i));
    const easy = (v) => 1 - (1 - v) ** 1.25; // small wobbles cost little
    const form = avg(F.map((f, j) => miss.includes(j) ? 0 : easy(f.form * .75 + f.size * .25))), near = avg(F.map((f, j) => miss.includes(j) ? 0 : easy(f.near)));
    /* how the whole character sits in its square */
    const b = box(us.map(u => u.p)), m = box(ms.map(m => m.p)), k = Math.max(b.w, b.h, 40) / Math.max(m.w, m.h), off = [(b.x - m.x) / BOX, (b.y - m.y) / BOX], sit = o.guide ? 1 : ramp(Math.abs(Math.log2(k)), .35, 1.4) * .6 + ramp(Math.hypot(...off), .08, .3) * .4;
    const wrong = out.length + rev.length, slips = o.slips || 0, order = Math.max(0, 1 - wrong / n * 1.5) * n / (n + slips * .8), place = near * .75 + sit * .25;
    let pct = 100 * (.45 * form + .25 * order + .3 * place) - (o.hints || 0) * 6 - extra.length * 6;
    if (miss.length || extra.length) pct = Math.min(pct * (1 - (miss.length + extra.length * .5) / (n + 1) * .6), PASS - 5); else if (bad.length) pct = Math.min(pct, bad.length * 3 > n ? PASS - 5 : GOOD - 1);
    if (wrong) pct = Math.min(pct, GOOD - 1);
    const like = o.all && us.length === n && pct >= 40 ? rival(us, ms, r, o.all, x.c) : null; if (like) pct = Math.min(pct, PASS - 5);
    return { pct: Math.round(lim(pct, 0, 100)), n, form: Math.round(form * 100), order: Math.round(order * 100), place: Math.round(place * 100), bad, miss, extra: extra.map(i => ids[i]), late: out, rev, like, at: r.at.map(i => i < 0 ? -1 : ids[i]), k, off, near: F.map(f => f ? f.near : 0), t };
  }
  /* one stroke drawn over the grey model: is it the stroke whose turn it is? */
  function next(p, x, j, done = []) {
    const ms = model(x), u = take(p), f = fit(u, ms[j]); if (u.L < 14 && ms[j].L > 60) return { ok: false, why: 'dot' };
    if (f.rev && f.q > .4) return { ok: false, why: 'rev' };
    let k = -1, best = f.q + .12; ms.forEach((m, i) => { if (i === j || done.includes(i)) return; const g = fit(u, m); if (g.q > best && g.near > .45) { best = g.q; k = i; } });
    if (k >= 0 && f.near < .75) return { ok: false, why: 'order', k };
    if (f.near < .3) return { ok: false, why: 'far' }; if (f.form < .3) return { ok: false, why: 'form' }; if (f.size < (u.L < ms[j].L ? .62 : .35)) return { ok: false, why: u.L < ms[j].L ? 'short' : 'long' };
    return { ok: true, q: f.q };
  }
  const stars = (p) => p >= GOOD ? 3 : p >= PASS ? 2 : 0;
  return { BOX, PASS, GOOD, mark, next, model, even, len, fit, stars };
})();
if (typeof module !== 'undefined') module.exports = Ink;
