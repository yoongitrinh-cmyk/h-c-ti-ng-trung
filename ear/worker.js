/* Runs the listening ear away from the page, so the page stays smooth. Everything happens on this device: no sound is sent anywhere. */
importScripts('ort.wasm.min.js', 'core.js');
const SIZE = { 'model.json': 5652255, 'ort-wasm-simd-threaded.wasm': 11246032 }, got = {};
const bytes = async (f) => {
  const r = await fetch(f); if (!r.ok) throw new Error('fetch ' + f); const out = []; let n = 0;
  for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; out.push(value); n += value.length; got[f] = Math.min(n, SIZE[f]); postMessage({ load: Object.values(got).reduce((a, b) => a + b, 0) / (SIZE['model.json'] + SIZE['ort-wasm-simd-threaded.wasm']) }); }
  const b = new Uint8Array(n); let i = 0; for (const c of out) { b.set(c, i); i += c.length; } return b;
};
const raw = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let ear = null;
const open = () => ear ||= (async () => {
  const [m, wasm] = await Promise.all([bytes('model.json').then(b => JSON.parse(new TextDecoder().decode(b))), bytes('ort-wasm-simd-threaded.wasm')]);
  for (const k of ['enc', 'dec', 'join']) m[k] = raw(m[k]);
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = new URL('.', location.href).href; ort.env.wasm.wasmBinary = wasm.buffer;
  const e = await EarCore.create(ort, m); postMessage({ load: 1, ready: true }); return e;
})().catch(e => { ear = null; throw e; });
const all = async (e, d) => { const o = []; for (const t of d.want) o.push(await e.score(d.pcm, t, d.opt || {})); return o; };
let line = Promise.resolve(); // one at a time
onmessage = ({ data: d }) => { line = line.then(async () => { try { const e = await open(); if (d.warm) return; postMessage({ id: d.id, res: await all(e, d) }); } catch (x) { postMessage({ id: d.id, err: String(x?.message || x) }); } }); };
