/* Game feel: small sounds, sparkles, combo cheers and the reward screen with three stars. */
const Fx = (() => {
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* ---------- sounds, made in the browser ---------- */
  let ctx = null, on = true; try { on = localStorage.getItem(KEY + 'snd') !== '0'; } catch { }
  const wake = () => { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { } };
  const note = (f, at = 0, len = .16, vol = .12, type = 'sine') => {
    if (!on || !ctx) return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .03);
  };
  const bell = (f, at = 0, len = .8, vol = .12) => { note(f, at, len, vol); note(f * 2, at, len * .6, vol * .35); note(f * 3, at, len * .3, vol * .14); };
  const up = (f, k) => f * 2 ** (k / 12);
  const snd = {
    tap: () => note(620, 0, .07, .06, 'triangle'),
    /* the pitch climbs with the combo */
    right: (n = 1) => { const k = Math.min(n - 1, 7); bell(up(659, k), 0, .35, .1); bell(up(988, k), .09, .45, .1); },
    wrong: () => { note(262, 0, .16, .1, 'triangle'); note(208, .13, .24, .1, 'triangle'); },
    star: (i) => { const f = [523, 659, 784][i]; note(f / 2, 0, .14, .16, 'triangle'); bell(f, 0, 1, .14); bell(f * 2, .07, .9, .07); },
    tick: (k) => note(up(440, k), 0, .05, .035, 'triangle'),
    win: (s) => (s === 3 ? [523, 659, 784, 1047, 784, 1047] : s === 2 ? [523, 659, 784] : [523, 587]).forEach((f, i) => bell(f, i * .12, i > 2 ? .9 : .5, .1)),
  };
  /* ---------- sparkles ---------- */
  const SH = {
    star: Art.icon.star, paw: Art.paw,
    heart: '<svg viewBox="0 0 24 24"><path d="M12 21S3 15 3 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9 2.500C21 15 12 21 12 21z" fill="currentColor"/></svg>',
    dot: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="currentColor"/></svg>', bun: Art.bun(),
    ...Object.fromEntries(['flower', 'berry', 'candy', 'cherry', 'lolly', 'butterfly', 'shine', 'donut', 'cloud', 'tanghulu', 'daisy', 'clover'].map(k => [k, Deco.one(k)])),
  };
  const TINT = ['#ff9fb8', '#ffcf5e', '#8fd3a2', '#8fc3f2', '#c3aef0', '#ffb27a'];
  const any = (a) => a[Math.floor(Math.random() * a.length)];
  const layer = () => $('#win')?.open ? $('#win .fxl') : $('#fx');
  function burst(x, y, n = 14, far = 105, shapes = ['star', 'heart', 'paw', 'flower', 'berry', 'shine', 'candy', 'butterfly']) {
    const host = layer(); if (calm() || !host || !host.animate) return;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'), a = (i / n + Math.random() * .08) * Math.PI * 2, d = far * (.55 + Math.random() * .6), s = 12 + Math.random() * 16, dx = Math.cos(a) * d, dy = Math.sin(a) * d, q = Math.random() * 300 - 150;
      e.className = 'bit'; e.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;color:${any(TINT)}`; e.innerHTML = SH[any(shapes)]; host.append(e);
      const at = (k, sc, o, dr = 0) => ({ transform: `translate(-50%,-50%) translate(${dx * k}px,${dy * k + dr}px) scale(${sc}) rotate(${q * k}deg)`, opacity: o });
      e.animate([at(0, .2, 1), { ...at(.85, 1.15, 1), offset: .45 }, at(1, .6, 0, 46)], { duration: 700 + Math.random() * 380, easing: 'cubic-bezier(.16,.8,.35,1)' }).onfinish = () => e.remove();
    }
  }
  const burstAt = (el, n, far, shapes) => { const b = el?.getBoundingClientRect(); if (b) burst(b.left + b.width / 2, b.top + b.height / 2, n, far, shapes); };
  /* falling paws, stars, hearts and baozi */
  function rain(n = 36) {
    const host = layer(); if (calm() || !host || !host.animate) return; const h = innerHeight;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'), s = 18 + Math.random() * 20, sway = Math.random() * 120 - 60;
      e.className = 'bit'; e.style.cssText = `left:${Math.random() * 100}%;top:-50px;width:${s}px;height:${s}px;color:${any(TINT)}`; e.innerHTML = SH[any(['star', 'heart', 'paw', 'bun', 'berry', 'flower', 'candy', 'lolly', 'donut', 'cherry', 'tanghulu', 'daisy'])]; host.append(e);
      e.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${sway}px,${h * .55}px) rotate(${sway * 2}deg)` }, { transform: `translate(${-sway * .4}px,${h + 90}px) rotate(${sway * 5}deg)` }], { duration: 2400 + Math.random() * 1900, delay: Math.random() * 1300, fill: 'backwards', easing: 'cubic-bezier(.3,.1,.7,1)' }).onfinish = () => e.remove();
    }
  }
  /* an animal peeks in from the corner when the combo grows */
  function cheer(animal, text) {
    const host = $('#fx'); if (!host) return; $('.cheer', host)?.remove(); const e = document.createElement('div'); e.className = 'cheer'; e.innerHTML = `<span>${text}</span>${Art.buddy(animal, '', 'joy')}`; host.append(e); setTimeout(() => e.remove(), 1700);
  }
  /* ---------- stars: 80% or more is three, 60% is two, finishing is one ---------- */
  const stars = (ok, n) => ok * 100 >= 80 * n ? 3 : ok * 100 >= 60 * n ? 2 : 1;
  const pct = (ok, n) => n ? Math.floor(ok * 100 / n) : 0;
  const star3 = (n, cls = '') => `<div class="big3 ${cls}" role="img" aria-label="${n} trên 3 ngôi sao">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${Art.icon.star}</i>`).join('')}</div>`;
  /* progress bar with an animal walking along it; from/to in percent */
  const trail = (animal, from, to) => { requestAnimationFrame(() => requestAnimationFrame(() => $$('.trail').forEach(e => e.style.setProperty('--p', to)))); return `<div class="trail" style="--p:${from}"><div class="bar"><i></i></div>${Art.face(animal)}</div>`; };
  const PRAISE = { 3: ['Xuất sắc!', 'Đỉnh quá trời!', 'Siêu quá đi!'], 2: ['Giỏi lắm!', 'Sắp được 3 sao rồi!'], 1: ['Cố lên nhé!', 'Mình thử lại nha!'] };

  /* ---------- reward screen ---------- */
  let raf = 0, skip = null;
  /* o: ok, total, unit, animal, title, text, chips [html], buttons html, say() */
  function win(o) {
    const d = $('#win'), s = stars(o.ok, o.total), pc = pct(o.ok, o.total); cancelAnimationFrame(raf); if (d.open) d.close();
    d.className = '';
    d.innerHTML = `<div class="rays" aria-hidden="true"></div><div class="fxl" aria-hidden="true"></div><div class="crowd" aria-hidden="true">${Deco.some(5).map(k => Art.buddy(k, '', s > 1 ? 'joy' : '')).join('')}</div><button class="x" data-act="winclose" aria-label="Đóng">${Art.icon.close}</button>
      <div class="wbox"><div class="big3 pop" role="img" aria-label="${s} trên 3 ngôi sao">${[1, 2, 3].map(() => `<i>${Art.icon.star}<em>${Art.icon.star}</em></i>`).join('')}</div>
      <h2 class="ribbon" id="winT" role="status">Đang chấm điểm…</h2>
      <div class="wcard">${o.text ? `<p class="wtext">${o.text}</p>` : ''}
        <p class="wnum"><b>0</b><span>/${o.total}</span> ${o.unit || 'câu đúng'}</p>
        <div class="wtrack"><div class="wrun" style="left:0%"><span class="wpct">0%</span>${Art.face(o.animal)}</div><div class="wbar"><i></i><u style="left:60%"></u><u style="left:80%"></u></div><div class="wmarks" aria-hidden="true"><span style="left:60%">60%<small>2 sao</small></span><span style="left:80%">80%<small>3 sao</small></span></div></div>
        ${o.chips?.length ? `<div class="wchips">${o.chips.map(c => `<span>${c}</span>`).join('')}</div>` : ''}
        <div class="row center wbtn">${o.buttons}</div></div></div>`;
    d.showModal(); d.scrollTop = 0; $('.wbox', d).tabIndex = -1; $('.wbox', d).focus({ preventScroll: true });
    const st = $$('.big3 i', d), num = $('.wnum b', d), run = $('.wrun', d), lab = $('.wpct', d), fill = $('.wbar i', d), T = calm() ? 0 : 1500 + pc * 11;
    let lit = 0, last = -1, t0 = 0, over = false;
    const light = () => { const e = st[lit]; e.classList.add('on'); if (T) { snd.star(lit); burstAt(e, 16, 120, ['star', 'star', 'dot']); $('.wbox', d).animate?.([{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'none' }], 170); } lit++; };
    const put = (v) => { fill.style.width = v + '%'; run.style.left = Math.min(96, Math.max(4, v)) + '%'; lab.textContent = Math.floor(v) + '%'; num.textContent = v >= pc ? o.ok : Math.min(o.ok, Math.floor(v * o.total / 100)); if (lit < 1) light(); if (lit < 2 && s >= 2 && v >= Math.min(60, pc)) light(); if (lit < 3 && s >= 3 && v >= Math.min(80, pc)) light(); };
    const end = () => {
      if (over) return; over = true; cancelAnimationFrame(raf); put(pc); while (lit < s) light(); d.className = 's' + s + ' done'; const rb = $('.ribbon', d); rb.textContent = any(PRAISE[s]); rb.classList.add('wow');
      if (T) { snd.win(s); run.classList.add('hoppy'); if (s === 3) rain(34); else if (s === 2) rain(12); }
      o.say && setTimeout(() => { if (d.open) o.say(); }, T ? 1150 : 0);
      $('.wbtn .btn:last-child', d)?.focus({ preventScroll: true });
    };
    const step = (t) => { t0 ||= t; const k = Math.min(1, (t - t0) / T), v = pc * (1 - (1 - k) ** 2.200), q = Math.floor(v / 6); if (q !== last) { last = q; snd.tick(q); } put(v); if (k < 1) raf = requestAnimationFrame(step); else setTimeout(end, 260); };
    skip = end; if (T) setTimeout(() => { if (d.open && !over) raf = requestAnimationFrame(step); }, 420); else end();
  }
  const close = () => { const d = $('#win'); if (d?.open) d.close(); };

  /* switches the little bells and chimes only, never the voices; the site has no music */
  const face = () => on ? Art.icon.bell : Art.icon.belloff;
  const btn = (name = '') => `<button class="snd sndbtn ${name ? 'named' : ''}" data-act="mute" aria-pressed="${on}" aria-label="${name || 'Tiếng hiệu ứng'}" title="Bật hoặc tắt tiếng hiệu ứng (tiếng chuông khi bấm và trả lời). Giọng đọc không bị tắt.">${face()}${name ? `<span>${name}</span>` : ''}</button>`;
  const act = {
    mute: () => { on = !on; try { localStorage.setItem(KEY + 'snd', on ? '1' : '0'); } catch { } $$('.sndbtn').forEach(b => { b.setAttribute('aria-pressed', on); $('svg', b).outerHTML = face(); }); snd.right(1); },
    winclose: close,
  };
  function start() {
    for (const k of ['pointerdown', 'keydown']) document.addEventListener(k, wake, { capture: true });
    document.addEventListener('click', e => { const b = e.target.closest('.btn,.game,.pet,.task,.room,.wk,.steps a'); if (b && !b.disabled && b.getAttribute('aria-disabled') !== 'true') { snd.tap(); if (e.clientX) burst(e.clientX, e.clientY, 7, 44, ['star', 'heart', 'dot']); } }, true);
    const d = $('#win'); d.addEventListener('close', () => { if (d.open) return; cancelAnimationFrame(raf); skip = null; d.innerHTML = ''; });
    d.addEventListener('click', e => { if (e.target.closest('a[href],[data-act]')) { if (!e.target.closest('[data-act=mute]')) setTimeout(close); } else skip?.(); });
    /* on the home page one animal hops now and then, and petals drift down */
    setInterval(() => { if (document.hidden || calm() || $('dialog[open]')) return; const g = $$('.scene .pal'); if (!g.length) return; const x = any(g); x.classList.add('bounce'); setTimeout(() => x.classList.remove('bounce'), 1150); }, 2600);
  }
  const petals = () => `<div class="petals" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<i style="left:${8 + i * 21}%;--d:${(i * 1.700) % 9}s;--t:${8 + (i * 5) % 6}s;--s:${.7 + (i % 3) * .2}"></i>`).join('')}</div>`;
  return { snd, burst, burstAt, rain, cheer, stars, pct, star3, trail, win, close, btn, act, start, petals, calm };
})();
