/* hands the raw microphone samples to the page */
registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(1024); this.n = 0; }
  process(i) { const c = i[0]?.[0]; if (c) for (const v of c) { this.b[this.n++] = v; if (this.n === 1024) { this.port.postMessage(this.b); this.b = new Float32Array(1024); this.n = 0; } } return true; }
});
