/* Little stickers, the wallpaper made from them, the home scene and the parade at the foot of every page. */
const Deco = (() => {
  const { INK, el, p, line } = Art.kit;
  const c = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
  const smile = (x, y, s = 1) => c(x - 4 * s, y, 1.3 * s, INK) + c(x + 4 * s, y, 1.3 * s, INK) + line(`M${x - 1.8 * s} ${y + 1.6 * s}q${1.8 * s} ${1.8 * s} ${3.6 * s} 0`, 1.2 * s) + c(x - 7 * s, y + 2 * s, 1.5 * s, '#ff8fa8', 'opacity=".6"') + c(x + 7 * s, y + 2 * s, 1.5 * s, '#ff8fa8', 'opacity=".6"');
  /* each sticker is 40 x 40 */
  const M = {
    star: p('M20 4l4.700 9.900 10.800 1.300-8 7.500 2.100 10.700L20 28.100l-9.600 5.300 2.100-10.700-8-7.500 10.800-1.300z', '#ffd25e', 'stroke="#ffd25e" stroke-width="3" stroke-linejoin="round"') + smile(20, 20, .9),
    heart: p('M20 35S5 25 5 14.500A8.200 8.200 0 0 1 20 10a8.200 8.200 0 0 1 15 4.500C35 25 20 35 20 35z', '#ff9db6') + el(12, 14, 3, 2.200, '#ffd0db'),
    flower: [0, 72, 144, 216, 288].map(a => `<ellipse cx="20" cy="10.500" rx="6.500" ry="7.500" fill="#ffb3c6" transform="rotate(${a} 20 20)"/>`).join('') + c(20, 20, 5.500, '#ffd966'),
    daisy: Array.from({ length: 8 }, (_, i) => `<ellipse cx="20" cy="9.500" rx="4" ry="7" fill="#fff" transform="rotate(${i * 45} 20 20)"/>`).join('') + c(20, 20, 5.500, '#ffc94d'),
    berry: p('M20 37Q3 27 6 15q14-9 28 0q3 12-14 22z', '#ff7a90') + p('M7 15q4-8 13-5q9-3 13 5q-7 4-13 0q-6 4-13 0z', '#7cc79b') + line('M20 10V5', 2.400, '#5fae80') + [[13, 21], [20, 19], [27, 21], [16, 27], [24, 27], [20, 32]].map(a => el(a[0], a[1], 1.100, 1.700, '#fff3c4')).join(''),
    cherry: line('M12 27Q14 12 26 6Q27 16 28 25', 2.200, '#7fb98f') + p('M26 6q9-3 11 4q-8 3-11-4z', '#8fd3a2') + c(12, 28, 7.500, '#f4657c') + c(28, 27, 7.500, '#f4657c') + el(9.500, 25, 2, 1.500, '#ffb3bf') + el(25.500, 24, 2, 1.500, '#ffb3bf'),
    candy: p('M9 20L2 13q-1 7 1 14zM31 20l7-7q1 7-1 14z', '#c9b5f2') + c(20, 20, 11, '#d9cbf8') + p('M12 13q8 6 0 14M20 9q8 11 0 22M28 13q4 7 0 14', 'none', 'stroke="#ff9db6" stroke-width="3" stroke-linecap="round"'),
    lolly: line('M20 24v14', 3, '#e8c9a8') + c(20, 15, 12.500, '#ffb3c6') + p('M20 15q3-5 6-1q2 7-6 8q-9-1-8-9q2-8 10-8', 'none', 'stroke="#fff" stroke-width="2.600" stroke-linecap="round"'),
    cupcake: p('M9 21h22l-3.500 15h-15z', '#ffd98f') + line('M15 23l1.500 12M20 23v12M25 23l-1.500 12', 1.600, '#f0b75e') + p('M6 21q-1-7 6-7q1-7 8-8q7 1 8 8q7 0 6 7q-14 5-28 0z', '#ffb3c6') + c(20, 6, 3.400, '#f4657c') + [[13, 18, '#fff'], [20, 14, '#a9d6f7'], [27, 18, '#fff3a8']].map(a => c(a[0], a[1], 1.300, a[2])).join(''),
    donut: c(20, 20, 15, '#e8b98a') + p('M20 6q13 1 13 14q-3 4-6 1q-3 6-7 2q-4 5-7 0q-4 3-6-2q0-14 13-15z', '#ffb3c6') + c(20, 20, 5, '#fff3f6') + [[12, 13, '#fff'], [20, 10, '#a9d6f7'], [28, 14, '#fff3a8'], [29, 20, '#fff']].map(a => c(a[0], a[1], 1.300, a[2])).join(''),
    cream: p('M12 20h16l-8 18z', '#f0c08a') + line('M15 24l7 8M25 24l-7 8', 1.300, '#d99e5f') + p('M9 20q-1-14 11-15q12 1 11 15q-3 4-5.500 0q-2.500 4-5.500 0q-3 4-5.500 0q-3 4-5.500 0z', '#c4ecd4') + smile(20, 14, .8),
    boba: line('M23 12l4-10', 3, '#ff9db6') + p('M9 11h22l-3 24q-8 4-16 0z', '#f3d6b8') + p('M7.500 8h25v4.500h-25z', '#ffb3c6') + [[14, 32], [19, 34], [25, 32], [16.500, 28.500], [22, 29]].map(a => c(a[0], a[1], 2, '#6f4a35')).join('') + smile(20, 20, .8),
    tanghulu: line('M20 3v35', 2, '#d9ab78') + [8, 17, 26].map(y => c(20, y, 6, '#f4566e') + el(17.500, y - 2, 2, 1.400, '#ffb3bf')).join(''),
    shroom: p('M14 21h12q-1 9 2 14q-8 4-16 0q3-5 2-14z', '#fff4e4') + p('M4 22q0-17 16-17t16 17q-16 6-32 0z', '#ff8b9d') + [[12, 15, 3], [21, 10, 2.600], [29, 17, 2.800]].map(a => c(a[0], a[1], a[2], '#fff')).join('') + smile(20, 28, .7),
    clover: [0, 90, 180, 270].map(a => `<path d="M20 20q-9-4-6-11q4-4 6 1q2-5 6-1q3 7-6 11z" fill="#9bd8ae" transform="rotate(${a} 20 20)"/>`).join('') + line('M21 21q5 6 4 15', 2.200, '#7cc79b'),
    sprout: line('M20 36V20', 2.800, '#7cc79b') + p('M20 21Q6 22 5 9q14-1 15 12z', '#9bd8ae') + p('M20 21q14 1 15-12q-14-1-15 12z', '#b6e5c4'),
    butterfly: p('M20 20Q8 2 4 12q-2 9 16 9Q5 22 8 31q6 6 12-10z', '#c9b5f2') + p('M20 20Q32 2 36 12q2 9-16 9q15 1 12 10q-6 6-12-10z', '#ffb3c6') + line('M20 13v16', 2.800) + line('M20 13q-2-6-5-7M20 13q2-6 5-7', 1.500),
    ladybug: el(20, 23, 13, 12, '#f4657c') + el(20, 12.500, 7.500, 6, INK) + line('M20 13v22', 2) + [[13, 20], [27, 20], [14, 28], [26, 28]].map(a => c(a[0], a[1], 2.400, INK)).join('') + c(17.500, 12, 1.300, '#fff') + c(22.500, 12, 1.300, '#fff'),
    balloon: line('M20 27q-4 5 0 12', 1.600, '#c98a9e') + el(20, 15, 11, 13, '#a9d6f7') + p('M17.500 29.500l2.500-3 2.500 3z', '#7fbdea') + el(15.500, 10, 2.400, 3.600, '#e2f2fd'),
    rainbow: [['#ffb3c6', 16], ['#ffe08a', 12], ['#b6e5c4', 8]].map(a => `<path d="M${20 - a[1]} 28a${a[1]} ${a[1]} 0 0 1 ${a[1] * 2} 0" fill="none" stroke="${a[0]}" stroke-width="4.200"/>`).join('') + [4, 36].map(x => c(x - 2, 29, 4, '#fff') + c(x + 3 - (x > 20 ? 4 : 0), 28, 4.600, '#fff')).join(''),
    cloud: p('M10 30q-8-1-7-8q2-6 8-5q2-9 11-8q8 1 9 8q7 0 7 7q-1 6-7 6z', '#fff') + smile(20, 21, .9),
    moon: p('M25 5q-15 2-15 16q2 15 19 14q3 0 5-2q-15-2-15-14q0-9 6-14z', '#ffe08a') + smile(16, 22, .7),
    sun: Array.from({ length: 8 }, (_, i) => `<rect x="18.200" y="2" width="3.600" height="7" rx="1.800" fill="#ffc04d" transform="rotate(${i * 45} 20 20)"/>`).join('') + c(20, 20, 9.500, '#ffd966') + smile(20, 19, .8),
    ribbon: p('M20 19Q4 6 4 19q1 13 16 2zM20 19Q36 6 36 19q-1 13-16 2z', '#ff9db6') + p('M18 21l-7 15 6-2 3-11zM22 21l7 15-6-2-3-11z', '#ffb3c6') + c(20, 20, 4.200, '#e8638a'),
    crown: p('M5 32L3 13l10 7 7-13 7 13 10-7-2 19q-15 5-30 0z', '#ffd25e') + c(20, 26, 2.800, '#ff8fa8') + c(10, 26, 2, '#a9d6f7') + c(30, 26, 2, '#a9d6f7'),
    note: line('M14 30V9l17-4v21', 3.200, '#b79df0') + el(10.500, 30, 5, 4, '#b79df0') + el(27.500, 26, 5, 4, '#b79df0'),
    pencil: `<g transform="rotate(40 20 20)">` + p('M15 8h10v20l-5 8-5-8z', '#ffd98f') + p('M15 28h10l-5 8z', '#fff0d9') + p('M18.300 33h3.400l-1.700 3z', INK) + p('M15 4q5-3 10 0v5h-10z', '#ff9db6') + '</g>',
    book: p('M20 11q-7-5-16-3v22q9-2 16 3q7-5 16-3V8q-9-2-16 3z', '#a9d6f7') + p('M20 13q-6-4-13-3v17q7-1 13 3q6-4 13-3V10q-7-1-13 3z', '#fff') + line('M20 13v17M10 15q4 0 7 2M10 20q4 0 7 2M30 15q-4 0-7 2M30 20q-4 0-7 2', 1.300, '#c9d9e8'),
    gift: p('M6 17h28v18h-28z', '#c9b5f2') + p('M4 12h32v7h-32z', '#d9cbf8') + p('M17 12h6v23h-6z', '#ffe08a') + p('M20 12Q8 10 11 4q6-2 9 8zM20 12Q32 10 29 4q-6-2-9 8z', '#ffd25e'),
    fish: p('M28 20l9-8q2 8 0 16z', '#ffb27a') + p('M3 20q8-12 18-11q9 1 12 11q-3 10-12 11q-10 1-18-11z', '#ffc79c') + c(12, 18, 1.800, INK) + line('M20 14q3 6 0 12M26 15q2 5 0 10', 1.700, '#ffb27a') + c(14, 23, 1.700, '#ff8fa8', 'opacity=".6"'),
    kite: p('M20 3l12 13-12 15L8 16z', '#ffb3c6') + p('M20 3l12 13H20z', '#a9d6f7') + p('M8 16h12v15z', '#ffe08a') + line('M20 31q5 3 1 7', 1.800, '#c98a9e'),
    clock: c(20, 21, 14, '#ffb3c6') + c(20, 21, 10.500, '#fff') + line('M20 14v7l4 3', 2.200) + c(9, 8, 4, '#ffd25e') + c(31, 8, 4, '#ffd25e'),
    umbrella: line('M20 20v13q0 4 4 3', 2.400, '#8a6d7a') + p('M3 21q1-16 17-17q16 1 17 17q-4-3-8 0q-4-3-9 0q-5-3-9 0q-4-3-8 0z', '#b5a0ea') + p('M20 4q-8 6-9 17q5-3 9 0z', '#d9cbf8'),
    bag: p('M8 15h24l2 21H6z', '#a5dcb8') + line('M14 18v-6q6-8 12 0v6', 2.600, '#6cba8b') + smile(20, 25, .9),
    car: p('M5 27v-7q1-2 5-2l4-7h12l5 7q5 1 5 4v5z', '#ffd25e') + p('M15 13h5v5h-8zM22 13h3l4 5h-7z', '#e2f2fd') + c(12, 28, 4, INK) + c(29, 28, 4, INK) + c(12, 28, 1.600, '#fff') + c(29, 28, 1.600, '#fff'),
    dumpling: Art.rawBun(20, 32, .54),
    lantern: line('M20 2v5M20 31v7', 2, '#ffc04d') + el(20, 19, 14, 12, '#ff8fa8') + el(20, 19, 7, 12, '#ffb3c6') + `<rect x="14" y="5" width="12" height="4" rx="2" fill="#ffd25e"/><rect x="14" y="29" width="12" height="4" rx="2" fill="#ffd25e"/>`,
    paw: `<g fill="#ffb3c6" transform="translate(2 2) scale(.9)"><ellipse cx="20" cy="26" rx="10" ry="8"/><ellipse cx="8" cy="17" rx="4" ry="5.400"/><ellipse cx="16" cy="10" rx="4" ry="5.600"/><ellipse cx="25" cy="10" rx="4" ry="5.600"/><ellipse cx="33" cy="17" rx="4" ry="5.400"/></g>`,
    shine: p('M20 3q2 15 17 17q-15 2-17 17q-2-15-17-17q15-2 17-17z', '#ffe08a'),
  };
  const inner = (k) => M[k], one = (k, cls = '') => Art.svg(M[k], '0 0 40 40', 'mo ' + cls);
  const at = (k, x, y, s = 1, r = 0, cls = '') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="${cls}"><g transform="translate(-20 -20)">${M[k]}</g></g></g>`;
  const uri = (body, w, h) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}")`;
  /* stickers and wallpaper become CSS variables, so any card can wear one */
  function paint() {
    const r = document.documentElement.style; for (const k in M) r.setProperty('--m-' + k, uri(M[k], 40, 40));
    const wall = [['star', 60, 50, 12], ['flower', 262, 84, 0], ['heart', 158, 176, 14], ['cloud', 352, 206, 0], ['paw', 56, 292, 18], ['berry', 236, 320, -14], ['shine', 368, 372, 0]];
    r.setProperty('--wall', uri(`<g opacity=".2">${wall.map(w => at(w[0], w[1], w[2], .62, w[3])).join('')}</g>`, 410, 420));
  }
  const pal = (k, x, y, s, m = '', anim = 'hop') => `<g class="pal" role="button" tabindex="0" data-act="pal" data-arg="${k}" aria-label="Nghe tên bé thú" transform="translate(${x} ${y}) scale(${s})"><g class="hop"><rect width="120" height="150" fill="#fff" opacity="0"/><g class="${anim}" style="--w:${((x * 7 + y * 3) % 17) / 6}s">${Art.rawBuddy(k, m)}</g></g></g>`;
  const { cloud, blossom, lantern, steamer } = Art;
  const tree = (x, y, s, a = '#ffc2d1', b = '#ff9db6') => `<g transform="translate(${x} ${y}) scale(${s})">` + line('M0 0q-4-50 2-86M0-46q-14-10-22-26M1-56q12-6 18-22', 10, '#b98a86') + [[0, -120, 38], [-34, -96, 29], [34, -98, 30], [-16, -78, 24], [18, -76, 25]].map(t => c(t[0], t[1], t[2], a)).join('') + [[-30, -108], [4, -136], [32, -106], [-8, -92], [20, -84], [-44, -86]].map((t, i) => blossom(t[0], t[1], i % 2 ? .8 : 1, b)).join('') + '</g>';
  const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">` + p('M-5-14h10v16h-10z', '#b98a6a') + p('M0-96q26 26 20 34q14 14 10 24q-30 16-60 0q-4-10 10-24q-6-8 20-34z', '#8fcfa6') + [[-10, -46, '#ffd25e'], [10, -58, '#ff9db6'], [6, -34, '#a9d6f7'], [-4, -72, '#fff']].map(a => c(a[0], a[1], 3.600, a[2])).join('') + '</g>';
  const house = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">` + p('M-24-30h48v30q-24 6-48 0z', '#fff4e4') + p('M-44-26q2-46 44-48q42 2 44 48q-44 14-88 0z', '#ff8b9d') + [[-24, -44, 7], [2, -56, 8], [26, -42, 7], [-2, -36, 5]].map(a => c(a[0], a[1], a[2], '#fff')).join('') + p('M-8 1v-15q8-10 16 0v15z', '#c98f63') + c(4, -6, 1.500, '#ffd25e') + c(-17, -12, 4.500, '#a9d6f7') + c(17, -12, 4.500, '#a9d6f7') + '</g>';
  const hot = (x, y, s, who) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="floaty">` + p('M-50-62q0-54 50-56q50 2 50 56q-4 36-34 54h-32q-30-18-34-54z', '#ffb3c6') + p('M-20-115q-14 40 4 107h-0q-30-18-34-54q0-40 30-53zM20-115q14 40-4 107q30-18 34-54q0-40-30-53z', '#ffd9e2') + line('M-15-8l-7 26M15-8l7 26', 2.400, '#c98a9e') + who.map((k, i) => `<g transform="translate(${i * 24 - 38} ${-14}) scale(.42)">${Art.raw(k, 'joy')}</g>`).join('') + p('M-26 18h52l-5 26q-21 6-42 0z', '#ecc48f') + line('M-22 28h44M-20 38h40', 2.400, '#d9a869') + '</g></g>';
  const pond = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">` + el(0, 0, 112, 27, '#fff', 'opacity=".55"') + el(0, 1, 104, 23, '#bfe3fa') + line('M-60-4q8-5 16 0q8 5 16 0M20 8q8-5 16 0q8 5 16 0', 2.600, '#fff') + el(66, -4, 16, 6, '#9bd8ae') + blossom(70, -8, .8, '#ffb3c6') + '</g>';
  const defs = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9e4"/><stop offset=".6" stop-color="#ffeadf"/><stop offset="1" stop-color="#fff3dc"/></linearGradient></defs>`;
  const bow = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".8">` + [['#ffb3c6', 150], ['#ffd9a8', 136], ['#fff0ae', 122], ['#c4ecd4', 108], ['#c5e3f9', 94], ['#dccff8', 80]].map(a => `<path d="M${-a[1]} 0a${a[1]} ${a[1]} 0 0 1 ${a[1] * 2} 0" fill="none" stroke="${a[0]}" stroke-width="14.500"/>`).join('') + '</g>';
  const scatter = (list) => list.map(a => at(...a)).join('');
  /* wide picture for computers and tablets */
  const wide = () => `<svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" class="scene wide">${defs}<rect y="-300" width="1200" height="700" fill="url(#sky)"/>
    ${bow(862, 262, 1)}${cloud(706, 86, .8, .9)}${cloud(1062, 74, .95, .95)}${cloud(478, 60, .6, .8)}${cloud(330, 210, .5, .7)}
    ${at('sun', 610, 52, 1.5, 0, 'spinny')}${at('star', 1150, 42, .7, 14, 'twink')}${at('shine', 930, 60, .6, 0, 'twink')}${at('shine', 540, 128, .5, 0, 'twink')}${at('kite', 792, 60, 1.1, 12, 'floaty')}${line('M790 82q10 60 -36 132', 1.6, '#c98a9e')}
    ${hot(998, 158, .84, ['chick'])}
    ${p('M0 268q180-76 400-28t420-14t380 6v190h-1200z', '#f9cfdd')}${pine(640, 252, .55)}${pine(676, 256, .42)}${pine(1128, 246, .6)}${pine(1168, 252, .44)}
    ${p('M0 304q240-62 520-20t680-22v160h-1200z', '#d3f0df')}
    ${tree(1090, 306, .78)}${tree(430, 292, .5, '#ffd0dc')}${house(566, 306, .9)}${house(936, 296, .72)}
    ${pal('giraffe', 690, 224, .5)}${pal('unicorn', 838, 216, .48, 'joy')}
    ${p('M0 350q300-40 640-10t560-18v90h-1200z', '#b7e2c8')}
    ${pond(1034, 356, .92)}
    ${pal('duck', 1036, 298, .4)}
    ${steamer(690, 384, .46)}
    ${pal('panda', 606, 302, .56)}${pal('rabbit', 742, 304, .54, 'joy')}${pal('cat', 812, 316, .5)}${pal('penguin', 878, 322, .46)}${pal('fox', 318, 312, .5)}${pal('sheep', 104, 314, .5)}${pal('dino', 1140, 314, .46)}
    ${pal('bee', 770, 190, .26, '', 'floaty')}
    ${scatter([['butterfly', 716, 206, .7, -14, 'floaty'], ['daisy', 74, 390, .5], ['flower', 232, 392, .5], ['shroom', 444, 388, .6], ['daisy', 560, 394, .5], ['berry', 782, 392, .55], ['flower', 930, 392, .55], ['daisy', 1180, 392, .5]])}
  </svg>`;
  /* tall picture for phones: words go in the upper part */
  const tall = () => `<svg viewBox="0 -40 390 510" preserveAspectRatio="xMidYMax slice" class="scene tall">${defs}<rect y="-300" width="390" height="770" fill="url(#sky)"/>
    ${bow(196, 356, .92)}${cloud(40, 262, .44, .9)}${cloud(350, 252, .5, .95)}${at('shine', 290, 226, .5, 0, 'twink')}${at('star', 366, 40, .6, 12, 'twink')}
    ${hot(320, 290, .56, ['chick'])}${at('kite', 88, 246, .8, 10, 'floaty')}
    ${p('M0 344q90-34 190-10t200-12v150h-390z', '#f9cfdd')}${pine(24, 346, .46)}${pine(372, 336, .46)}
    ${p('M0 376q110-30 210-8t180-12v120h-390z', '#d3f0df')}${tree(60, 378, .5)}${house(250, 376, .66)}
    ${pal('giraffe', 178, 304, .4)}
    ${p('M0 418q100-22 200-6t190-10v70h-390z', '#b7e2c8')}${steamer(194, 448, .34)}
    ${pal('panda', 128, 386, .42)}${pal('rabbit', 220, 386, .42, 'joy')}${pal('cat', 272, 396, .38)}${pal('hedgehog', 46, 402, .34)}${pal('frog', 348, 408, .3)}
    ${pal('bee', 226, 268, .2, '', 'floaty')}
    ${scatter([['daisy', 78, 463, .4], ['berry', 172, 462, .4], ['flower', 306, 462, .42]])}
  </svg>`;
  const scene = () => wide() + tall();

  /* one friend beside the main animal and one floating sticker; study pages show the main animal alone (css) */
  const WITH = { rabbit: 'hedgehog squirrel', chick: 'bee snail', cat: 'hamster raccoon', bear: 'koala capybara', owl: 'deer redpanda', fox: 'dino hamster', penguin: 'seal whale', pig: 'capybara unicorn', sheep: 'giraffe turtle', frog: 'turtle snail', duck: 'otter frog', mouse: 'hamster squirrel', panda: 'redpanda koala', dog: 'raccoon cat', cow: 'sheep giraffe', monkey: 'squirrel octopus', elephant: 'hippo giraffe', lion: 'deer hedgehog', tiger: 'capybara crab', dragon: 'dino unicorn' };
  const STICK = { rabbit: 'clover flower balloon', chick: 'note star cloud', cat: 'pencil book star', bear: 'berry boba cupcake', owl: 'book moon star', fox: 'lolly balloon gift', penguin: 'crown star ribbon', pig: 'heart paw rainbow', sheep: 'cloud sun daisy', frog: 'umbrella clover note', duck: 'fish note cloud', mouse: 'cherry star note', panda: 'sprout heart dumpling', dog: 'paw heart star', cow: 'clock daisy sun', monkey: 'tanghulu berry donut', elephant: 'umbrella cloud sun', lion: 'crown sun flower', tiger: 'car star balloon', dragon: 'lantern rainbow star' };
  const trio = (k) => { const [a] = (WITH[k] || 'hamster').split(' '), s = (STICK[k] || 'star').split(' ')[0]; return `<div class="trio" aria-hidden="true">${one(s, 'k0')}${Art.buddy(a, 'lil')}${Art.buddy(k, 'mid', 'joy')}</div>`; };

  /* a short parade at the foot of the play pages: a different line of friends every time */
  const mix = (a) => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const parade = () => { const who = mix(Art.keys).slice(0, 5), it = mix(['flower', 'daisy', 'shroom', 'sprout', 'berry', 'clover', 'balloon', 'butterfly', 'ladybug', 'tanghulu', 'lolly', 'candy']); return `<div class="parade" role="group" aria-label="Các bé thú, bấm để nghe tên">${who.map((k, i) => `<button class="pal" data-act="pal" data-arg="${k}" aria-label="Nghe tên bé thú">${Art.buddy(k, 'walk', i % 3 ? '' : 'joy')}</button>${one(it[i], i % 3 === 1 ? 'fl' : '')}`).join('')}</div>`; };
  const corner = () => `<div class="navpic" aria-hidden="true">${one('cloud', 'c1')}<i class="hill"></i>${Art.buddy('hamster', '', 'joy')}${one('daisy', 'c4')}</div>`;
  const some = (n = 1) => mix(Art.keys).slice(0, n);
  return { keys: Object.keys(M), one, inner, paint, scene, trio, parade, corner, some, mix };
})();
