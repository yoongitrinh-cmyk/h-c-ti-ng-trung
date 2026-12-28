/* All drawings on the site: the animal faces, small chibi bodies with scarves and bows, and shared pieces. */
const Art = (() => {
  const INK = '#4b2e3e';
  const el = (x, y, rx, ry, f, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${extra}/>`;
  const p = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
  const line = (d, w = 3, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const both = (f) => f + `<g transform="matrix(-1 0 0 1 120 0)">${f}</g>`;
  let mood = ''; // 'joy' draws closed smiling eyes
  const joy = (x, y, r) => line(`M${x - r * 1.25} ${y + r * .5}q${r * 1.25} ${-r * 1.9} ${r * 2.5} 0`, 3.2);
  const eyes = (dx = 19, y = 66, r = 5) => mood === 'joy' ? joy(60 - dx, y, r) + joy(60 + dx, y, r) : both(el(60 - dx, y, r, r * 1.2, INK)) + [60 - dx, 60 + dx].map(x => el(x + 1.6, y - 2.2, 1.8, 1.8, '#fff')).join('');
  const cheeks = (dx = 30, y = 78, c = '#ff9fb4') => both(el(60 - dx, y, 7, 4.6, c, 'opacity=".65"'));
  const mouth = (y = 78) => line(`M54 ${y}q3 4 6 0q3 4 6 0`, 2.6);
  const nose = (y = 73, c = INK) => el(60, y, 4, 2.8, c);
  const head = (c, rx = 44, ry = 38, y = 68) => el(60, y, rx, ry, c);
  /* k: [body colour, belly colour, face markup] */
  const F = {
    chick: ['#ffe08a', '#fffaf0', () => p('M60 34q-10-14-3-20q4 6 5 10q3-7 10-7q0 10-8 17z', '#ffc65c') + head('#ffe08a', 42, 40) + eyes(17, 64) + cheeks(29, 76, '#ffab8f') + p('M52 72q8-6 16 0q-8 11-16 0z', '#ff9d4d') + line('M53 73h14', 1.6, '#d9762b')],
    frog: ['#a9dcae', '#e5f6df', () => both(el(38, 38, 15, 15, '#a9dcae') + el(38, 38, 9.5, 9.5, '#fff') + el(39, 39, 5.4, 6, INK) + el(41, 36.5, 1.8, 1.8, '#fff')) + head('#a9dcae', 46, 34, 70) + el(60, 84, 30, 15, '#d9f0d2') + cheeks(33, 74) + line('M44 76q16 12 32 0', 2.8)],
    duck: ['#fff4d1', '#ffffff', () => p('M56 34q-2-14 8-16q-1 6 2 8q6-2 8 2q-6 2-8 8z', '#ffe08a') + head('#fff4d1', 41, 40) + eyes(18, 60) + cheeks(31, 73) + p('M41 74q4-8 19-8t19 8q-2 11-19 11t-19-11z', '#ffb066') + line('M43 75q17 5 34 0', 1.8, '#d9762b')],
    mouse: ['#cfc9dc', '#f1eef7', () => both(el(29, 37, 20, 20, '#cfc9dc') + el(29, 38, 12.5, 12.5, '#ffc4d2')) + head('#cfc9dc', 40, 36, 70) + eyes(16, 66) + cheeks(27, 79) + nose(76, '#f5839c') + mouth(81) + both(line('M31 76l-14-3M31 81l-13 3', 1.6, '#a79fba'))],
    cat: ['#ffd3ac', '#fff3e4', () => both(p('M22 58q-6-34 2-38q10 0 26 16z', '#ffd3ac') + p('M27 47q-2-16 1-18q5 1 12 8z', '#ffb0bf')) + head('#ffd3ac', 45, 37) + el(60, 84, 21, 14, '#fff3e4') + line('M60 33v10M49 35l2 8M71 35l-2 8', 4, '#f3a977') + eyes(20) + cheeks(33) + nose(75, '#f5839c') + mouth(80) + both(line('M27 72l-14-3M27 78l-14 2', 1.6, '#d79468'))],
    rabbit: ['#fff', '#ffeaf0', () => both(p('M44 44q-22-4-20-34q2-10 10-7q14 10 18 38z', '#fff') + p('M43 36q-13-6-12-26q8 4 13 25z', '#ffc4d2')) + head('#fff', 42, 36, 70) + eyes(18, 67) + cheeks(30, 80) + nose(75, '#f5839c') + mouth(80)],
    panda: ['#fff', '#fff', () => both(el(27, 37, 15, 15, '#5a4450') + el(28, 39, 8, 8, '#7a6070')) + head('#fff', 46, 39) + both(p('M31 72q-4-14 9-17q11 0 10 11q-4 13-13 12q-5-1-6-6z', '#5a4450')) + both(el(41, 66, 4.6, 5.4, '#fff')) + both(el(41.6, 66.6, 3.4, 4, INK)) + cheeks(32, 84) + nose(76) + mouth(81)],
    dog: ['#fff2df', '#fff', () => head('#fff2df', 42, 38) + p('M62 30q34 0 40 34q-12 14-28 6q-12-8-12-40z', '#e3b58c') + both(p('M28 38q-22 0-22 34q2 14 14 10q14-10 16-36z', '#c98f63')) + eyes(18, 64) + cheeks(29, 78) + el(60, 73, 6, 4.4, INK) + mouth(80) + p('M56 85q4 10 8 0z', '#f5839c')],
    pig: ['#ffc3cf', '#ffe0e6', () => both(p('M24 50q-6-26 6-26q12 2 18 14z', '#ffa9bb')) + head('#ffc3cf', 45, 38) + eyes(21, 62) + cheeks(34, 76, '#ff8fa8') + el(60, 76, 15, 11, '#ffa2b5') + both(el(54.5, 76, 2.8, 4, '#c9566f'))],
    bear: ['#d8ae8a', '#f3dcc3', () => both(el(28, 38, 14, 14, '#d8ae8a') + el(28, 39, 8, 8, '#f3cdb0')) + head('#d8ae8a', 45, 38) + el(60, 80, 19, 14, '#f6e3cf') + eyes(20, 63) + cheeks(34, 77) + nose(74) + mouth(80)],
    owl: ['#cdbdea', '#f0e9fb', () => both(p('M22 56q-6-30-2-38q14 4 24 16z', '#b8a3df')) + head('#cdbdea', 44, 40, 66) + both(el(43, 62, 17, 17, '#fff') + el(44, 63, 7, 8, INK) + el(46.5, 60, 2.4, 2.4, '#fff')) + p('M53 71h14l-7 11z', '#ffb84d') + cheeks(33, 85)],
    cow: ['#fff', '#fff', () => both(p('M34 36q-10-4-8-18q10 4 18 14z', '#f0d9a8') + p('M24 48q-20-8-22 6q6 12 24 8z', '#f3dfe3')) + head('#fff', 40, 38, 66) + p('M64 29q34 0 35 30q-12 14-26 4q-10-10-9-34z', '#8a6d7a') + el(60, 87, 27, 16, '#ffc4d2') + both(el(50, 86, 3, 4, '#d06a83')) + eyes(19, 60) + line('M53 95q7 4 14 0', 2.4, '#d06a83')],
    monkey: ['#c99a78', '#f7ddc3', () => both(el(17, 66, 14, 15, '#c99a78') + el(18, 66, 8, 9, '#f7c9b3')) + head('#c99a78', 43, 39, 66) + p('M60 52q-10-12-22-4q-10 9-4 20q-6 24 26 26q32-2 26-26q6-11-4-20q-12-8-22 4z', '#f7ddc3') + eyes(16, 65) + cheeks(24, 78) + both(el(57.5, 75, 1.5, 1.5, INK)) + line('M50 82q10 8 20 0', 2.6)],
    fox: ['#ffb27a', '#fff', () => both(p('M20 58q-6-38 0-42q14 4 30 22z', '#ffb27a') + p('M25 44q-1-15 1-17q7 3 13 11z', '#7a5563')) + p('M12 60q14-30 48-30t48 30q-8 36-48 46q-40-10-48-46z', '#ffb27a') + both(p('M13 62q22-4 36 14q6 12 11 30q-38-10-47-44z', '#fff')) + eyes(20, 68) + cheeks(33, 80) + el(60, 90, 5, 3.8, INK)],
    penguin: ['#8aa8d6', '#fff', () => head('#8aa8d6', 43, 41, 66) + p('M60 48q-12-14-26-3q-10 12-2 28q10 26 28 26t28-26q8-16-2-28q-14-11-26 3z', '#fff') + eyes(16, 66) + cheeks(24, 78) + p('M52 73q8-5 16 0q-8 10-16 0z', '#ffb04d')],
    sheep: ['#fff', '#fbefe6', () => both(p('M26 62q-18-2-20 8q6 10 22 4z', '#f3cfb6')) + [[60, 32, 17], [40, 37, 15], [80, 37, 15], [26, 53, 14], [94, 53, 14], [27, 74, 13], [93, 74, 13], [60, 50, 28]].map(c => el(c[0], c[1], c[2], c[2], '#fff')).join('') + el(60, 73, 29, 27, '#fbe0cc') + el(60, 47, 20, 9, '#fff') + eyes(14, 70) + cheeks(20, 81) + nose(79, '#e58a94') + mouth(84)],
    elephant: ['#b9cdea', '#dfe9f7', () => both(p('M34 40q-32-14-34 16q0 30 26 32q12-2 14-20z', '#b9cdea') + p('M28 48q-20-6-20 10q2 18 18 20q6-6 6-14z', '#ffc9d6')) + head('#b9cdea', 34, 36, 62) + eyes(17, 60) + cheeks(24, 73) + p('M50 68q10-6 20 0q2 14 0 24q0 10 10 8q6 0 5 6q-6 6-16 3q-12-4-12-18q-1-12-7-23z', '#a5bde0') + line('M53 80h16M55 88h14', 1.8, '#89a5d0')],
    lion: ['#ffd98f', '#fff1cf', () => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return el((60 + 38 * Math.cos(a)).toFixed(1), (66 + 35 * Math.sin(a)).toFixed(1), 15, 15, i % 2 ? '#f0a566' : '#f6b478'); }).join('') + head('#ffd98f', 34, 31, 67) + el(60, 80, 15, 11, '#fff3d9') + eyes(15, 64) + cheeks(24, 76) + nose(75) + mouth(80)],
    tiger: ['#ffc070', '#fff3df', () => both(el(28, 37, 13, 13, '#ffc070') + el(28, 38, 7, 7, '#ffd9dd')) + head('#ffc070', 45, 38) + both(el(48, 83, 14, 12, '#fff3df')) + line('M52 36h16M54 43h12M60 32v17', 4, '#7a5145') + both(line('M17 64h11M18 74h10', 4, '#7a5145')) + eyes(20, 64) + cheeks(34, 82) + nose(75, '#f5839c') + mouth(80)],
    dragon: ['#a6dfd0', '#fdf3cf', () => both(line('M40 34q-6-12-3-24M37 22q-8-2-11-9', 6, '#f2c879') + p('M22 58q-18-4-20-18q16-2 26 8z', '#ffb3c1')) + head('#a6dfd0', 43, 37) + el(60, 84, 27, 16, '#cdf0e4') + [46, 60, 74].map(x => el(x, 34, 8, 7, '#ffcf87')).join('') + eyes(20, 63) + cheeks(33, 76) + both(el(52, 80, 2.4, 2.8, '#4f9484')) + line('M46 88q14 9 28 0', 2.6) + both(line('M33 84q-16-2-22 9', 2.6, '#f2a65e'))],
  };
  const face = (k, m = '') => { mood = m; const r = F[k][2](); mood = ''; return r; };
  const svg = (inner, vb = '0 0 120 120', cls = '') => `<svg viewBox="${vb}" class="${cls}" aria-hidden="true" focusable="false">${inner}</svg>`;
  /* chibi body, 120 x 150: big head, small round tummy */
  const PAW = { panda: '#5a4450', cow: '#e9dfe3', chick: '#ffad5c', duck: '#ffad5c', penguin: '#ffb04d', owl: '#ffb84d' };
  const TAIL = {
    cat: line('M82 134q24 2 21-20q-1-9-9-7', 8, '#ffd3ac'), tiger: line('M82 134q24 2 21-20q-1-9-9-7', 8, '#ffc070'), monkey: line('M82 134q28 4 24-20q-3-12-13-6q-5 5 2 9', 5.5, '#c99a78'), mouse: line('M82 138q18 4 24-8q3-9 10-8', 3.6, '#ffb3c4'),
    fox: p('M78 136q34 8 36-24q-1-9-9-5q-10 2-14 10q-6 4-13 5z', '#ffb27a') + p('M114 112q-1-9-9-5q-8 1-12 7q10 6 20 8z', '#fff'), dog: line('M83 130q14-2 14-14', 8, '#e3b58c'), lion: line('M83 134q18 0 20-14', 5, '#ffd98f') + el(104, 116, 7, 8, '#f0a566'),
    pig: line('M85 128q8-6 11 0q1 6-5 5q-4-3 2-7', 3.2, '#ff9db2'), dragon: p('M80 138q26 4 34-20q-14 2-20 8q-6 2-14 0z', '#a6dfd0') + p('M108 120l10-10l0 13z', '#ffcf87'), rabbit: el(86, 134, 9, 8.5, '#fff'), sheep: el(87, 134, 9, 8.5, '#fff'),
  };
  /* small things they wear: 1 at the ear, 2 round the neck */
  const bow = (x, y, s, c, d) => `<g transform="translate(${x} ${y}) scale(${s})">` + p('M0 0q-16-15-17-3q-1 15 17 3zM0 0q16-15 17-3q1 15-17 3z', c) + `<circle r="4.4" fill="${d}"/></g>`;
  const bloom = (x, y, s, c = '#ff9db6') => `<g transform="translate(${x} ${y}) scale(${s})">` + [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-7" rx="5.400" ry="7" fill="${c}" transform="rotate(${a})"/>`).join('') + `<circle r="4" fill="#ffd966"/></g>`;
  const scarf = (c, d) => p('M33 101q27 15 54 0q5 8-1 13q-26 11-52 0q-6-5-1-13z', c) + p('M72 110l13-3q4 12 2 23q-7 3-13 0q1-10-2-20z', d);
  const bell = (c) => p('M36 102q24 13 48 0q3 4 1 8q-25 11-50 0q-2-4 1-8z', c) + el(60, 114, 6, 6, '#ffd25e') + el(60, 116, 1.600, 1.600, '#a9762b');
  const straw = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">` + p('M0 14q-15-8-12-20q12-7 24 0q3 12-12 20z', '#ff7a90') + p('M-12-5q4-7 12-5q8-2 12 5q-6 3-12 1q-6 2-12-1z', '#7cc79b') + [[-5, 1], [4, 0], [-1, 6]].map(a => el(a[0], a[1], 1, 1.500, '#fff3c4')).join('') + `</g>`;
  const crown = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">` + p('M-16 8l-3-17l10 7l9-13l9 13l10-7l-3 17q-16 5-32 0z', '#ffd25e') + el(0, 3, 2.600, 2.600, '#ff8fa8') + '</g>';
  const WEAR = {
    chick: bloom(88, 36, 1), frog: scarf('#ffb3c6', '#ff94ad'), duck: scarf('#9ed0f3', '#7fbdea'), mouse: bow(60, 32, .95, '#ffb3c6', '#ff7f9d'), cat: bell('#ff8fa8'), rabbit: bow(86, 42, .95, '#ff9db6', '#e8638a'),
    panda: scarf('#ff8fa8', '#f0708f'), dog: scarf('#a5dcb8', '#86cda0'), pig: bloom(90, 40, 1.05, '#fff'), bear: straw(88, 34, 1), owl: bow(60, 108, .8, '#ffb84d', '#e8912c'), cow: bloom(30, 38, 1, '#ff9db6'),
    monkey: scarf('#ffe08a', '#f9cf62'), fox: scarf('#a9c8f5', '#8bb3ec'), penguin: scarf('#ff8fa8', '#f0708f'), sheep: bow(88, 38, .9, '#c9b5f2', '#9d83dc'), elephant: bloom(86, 36, 1.05), lion: crown(60, 28, .95), tiger: scarf('#a5dcb8', '#86cda0'), dragon: bow(60, 108, .8, '#ff9db6', '#e8638a'),
  };
  /* k can bring its own body (sea animals, bee, snail…) */
  const BODY = {};
  const buddy = (k, m = '') => {
    const ground = el(60, 145, 30, 4.500, '#4b2e3e', 'opacity=".13"');
    if (BODY[k]) { mood = m; const r = ground + BODY[k]() + (WEAR[k] || ''); mood = ''; return r; }
    const [c, b] = F[k], paw = PAW[k] || c, w = WEAR[k] || '', neck = /^<path d="M3[36]/.test(w);
    return ground + (TAIL[k] || '') + el(60, 121, 27, 24, c) + el(60, 125, 17.500, 17, b) +
      (k === 'panda' ? p('M35 116q6-16 25-16t25 16q-25 10-50 0z', '#5a4450') : '') +
      both(el(38, 119, 6.500, 11, k === 'panda' ? paw : c, 'transform="rotate(24 38 119)"') + el(45, 142, 10, 6.200, paw)) + (neck ? w : '') + face(k, m) + (neck ? '' : w);
  };
  const bun = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + p('M-34 0q-4-34 34-36q38 2 34 36q-34 9-68 0z', '#fffaf4') + p('M-34 0q-1-9 1-15q12 14 34 14t32-15q2 8 1 16q-34 9-68 0z', '#fbe5dc') + line('M0-34q-3 8-13 13M0-34q0 9-1 15M0-34q4 8 13 12', 2.4, '#ecc7ba') + both2(el(-11, -9, 2.6, 3.2, INK) + el(-20, -4, 4.4, 2.8, '#ff9fb4')) + line('M-3-6q3 3 6 0', 2) + `</g>`;
  const both2 = (f) => f + `<g transform="scale(-1 1)">${f}</g>`;
  const cloud = (x, y, s, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}" fill="#fff"><ellipse cx="0" cy="0" rx="46" ry="17"/><circle cx="-18" cy="-12" r="17"/><circle cx="8" cy="-19" r="23"/><circle cx="30" cy="-7" r="14"/></g>`;
  const blossom = (x, y, s, c = '#ffb3c6') => `<g transform="translate(${x} ${y}) scale(${s})">` + [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-7" rx="5" ry="7" fill="${c}" transform="rotate(${a})"/>`).join('') + `<circle r="3.4" fill="#ffe08a"/></g>`;
  const lantern = (x, y, s) => `<g class="sway" style="transform-origin:${x}px ${y}px"><g transform="translate(${x} ${y}) scale(${s})">` + line('M0 0v18', 2.4, '#c98092') + `<rect x="-11" y="17" width="22" height="7" rx="3" fill="#ffd37a"/>` + el(0, 46, 27, 24, '#ff94a8') + el(0, 46, 14, 24, '#ffabbb') + `<rect x="-11" y="67" width="22" height="7" rx="3" fill="#ffd37a"/>` + line('M-5 75v13M0 75v17M5 75v13', 2.2, '#ffc04d') + `<text y="54" text-anchor="middle" font-size="22" fill="#fff" class="kai">福</text></g></g>`;
  const steamer = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">` + bun(-48, -44, .95) + bun(48, -44, .95) + bun(0, -50, 1.12) + p('M-104-46h208v40q0 12-14 12h-180q-14 0-14-12z', '#ecc48f') + p('M-104-46h208v12h-208z', '#d9a869') + line('M-70-30v30M-35-30v33M0-30v34M35-30v33M70-30v30', 3, '#dcae74') + `</g>`;
  const paw = `<svg viewBox="0 0 40 40" class="paw" aria-hidden="true"><g fill="currentColor"><ellipse cx="20" cy="26" rx="10" ry="8"/><ellipse cx="8" cy="17" rx="4" ry="5.4"/><ellipse cx="16" cy="10" rx="4" ry="5.6"/><ellipse cx="25" cy="10" rx="4" ry="5.6"/><ellipse cx="33" cy="17" rx="4" ry="5.4"/></g></svg>`;
  const I = (d) => `<svg viewBox="0 0 24 24" class="ico" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const icon = {
    sound: I('<path d="M4 10v4h3.5L12 18V6L7.5 10z" fill="currentColor"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a8 8 0 0 1 0 10"/>'),
    mic: I('<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7"/>'),
    book: I('<path d="M12 7c-2.500-2-5.500-2.500-8.500-2v12.500c3-.5 6 0 8.500 2 2.500-2 5.500-2.500 8.500-2V5c-3-.5-6 0-8.500 2zM12 7v12.500"/>'),
    slow: I('<path d="M4 16c0-6 3.500-9 7.500-9S19 10 19 16z" fill="currentColor"/><path d="M3 16h16M19 14c2 0 2.500-3.500 0-3.500M7 16v2.500M15 16v2.500"/>'),
    heart: I('<path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z"/>'),
    search: I('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'),
    check: I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
    close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    next: I('<path d="M9 5l7 7-7 7"/>'), prev: I('<path d="M15 5l-7 7 7 7"/>'),
    lock: I('<rect x="5" y="11" width="14" height="9" rx="2.500" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    undo: I('<path d="M8 5L4 9l4 4M4.500 9H14a5.500 5.500 0 0 1 0 11H9"/>'), bin: I('<path d="M5 7h14M9.500 7V4.500h5V7M7 7l1 12.500h8L17 7M10.500 11v5M13.500 11v5"/>'), eye: I('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'),
    pen: I('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'), more: I('<path d="M5 7h14M5 12h14M5 17h14"/>'),
    bell: I('<path d="M5.500 16.500c1.500-1.500 1.700-3.300 1.700-6a4.800 4.800 0 0 1 9.600 0c0 2.700.2 4.500 1.700 6z"/><path d="M10 19.500a2.200 2.200 0 0 0 4 0M12 5.700V4"/>'),
    belloff: I('<path d="M7.200 10.500c0 2.700-.2 4.500-1.700 6h11M9.500 6.400a4.800 4.800 0 0 1 7.300 4.100c0 1 0 1.900.2 2.700M10 19.500a2.200 2.200 0 0 0 4 0M12 5.700V4M4 4l16 16"/>'),
    up: I('<path d="M12 19V6M6 11.500L12 5.500l6 6"/>'),
    clock: I('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>'),
    star: '<svg viewBox="0 0 24 24" class="ico star" aria-hidden="true"><path d="M12 2.800l2.800 5.900 6.400.8-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.8z" fill="currentColor" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/></svg>',
  };
  const pale = (k) => ['rabbit', 'panda', 'sheep', 'cow', 'duck', 'dog', 'unicorn', 'seal'].includes(k) ? 'pale ' : '';
  return { face: (k, cls = '', m = '') => svg(face(k, m), '0 0 120 120', 'face ' + pale(k) + cls), buddy: (k, cls = '', m = '') => svg(buddy(k, m), '0 0 120 150', 'buddy ' + pale(k) + cls), bun: () => svg(bun(40, 46, 1.02), '0 0 80 56', 'bun'), paw, icon, keys: Object.keys(F), raw: face, rawBuddy: buddy, rawBun: bun, svg, kit: { INK, el, p, line, both, eyes, cheeks, mouth, nose, head, joy, scarf, bow, bloom, bell, straw, crown, happy: () => mood === 'joy' }, F, BODY, TAIL, WEAR, PAW, cloud, blossom, lantern, steamer };
})();
