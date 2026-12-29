/* Weekly test: a new paper every Monday. 40 questions like HSK 1 (20 listening, 20 reading), and, for all four skills,
   20 more: 10 speaking in the manner of HSKK and 10 writing. A paper is made from 20 lessons, each giving one question to each third.
   With more lessons than that, the four on sounds always stay and the others are drawn by lot, so a paper keeps its 60 questions. */
const Exam = (() => {
  const EV = 7, DRAFT = KEY + 'thi'; // raise EV whenever the papers change, so half-done ones are dropped
  /* ---------- picture and answer tables ---------- */
  const PW = { 老师: 'laoshi', 水: 'shui', 茶: 'cha', 朋友: 'pengyou', 高兴: 'gaoxing', 学生: 'xuesheng', 医生: 'yisheng', 二: 'n2', 三: 'n3', 四: 'n4', 五: 'n5', 六: 'n6', 七: 'n7', 八: 'n8', 九: 'n9', 十: 'n10', 家: 'jia', 猫: 'mao', 狗: 'gou', 爱: 'ai', 生日: 'cake3', 晚上: 'wanshang', 睡觉: 'shuijiao', 米饭: 'mifan', 面条: 'miantiao', 水果: 'shuiguo', 苹果: 'pingguo', 奶茶: 'naicha', 杯子: 'beizi', 钱: 'qian', 商店: 'shangdian', 衣服: 'yifu', 桌子: 'zhuozi', 椅子: 'yizi', 学校: 'xuexiao', 医院: 'yiyuan', 书: 'shu', 冷: 'leng', 热: 're', 下雨: 'xiayu', 下雪: 'xiaxue', 伞: 'san', 手机: 'shouji', 电视: 'dianshi', 电脑: 'diannao', 打电话: 'dianhua', 音乐: 'yinyue', 飞机: 'feiji', 出租车: 'chuzuche', 地铁: 'ditie', 礼物: 'liwu', 包子: 'baozi', 饺子: 'jiaozi', 面包: 'mianbao', 鸡蛋: 'jidan', 牛奶: 'niunai', 生病: 'shengbing', 休息: 'xiuxi', 雨: 'xiayu', 雪: 'xiaxue', 上课: 'shangke', 读书: 'dushu' };
  /* pictures of one kind make harder wrong answers; those listed in TWIN could both be right, so they never meet */
  const KIND = ['shui cha naicha beizi niunai', 'mifan miantiao pingguo shuiguo baozi jiaozi mianbao jidan', 'jia shangdian xuexiao yiyuan', 'zhuozi yizi', 'xiayu xiaxue san re leng', 'shouji dianshi diannao yinyue dianhua', 'feiji chuzuche ditie', 'laoshi yisheng xuesheng pengyou gaoxing shengbing shangke dushu', 'mao gou', 'wanshang shuijiao xiuxi', 'shu qian yifu liwu cake3 ai'].map(x => x.split(' '));
  const TWIN = [['beizi', 'shui', 'cha', 'naicha', 'niunai'], ['pingguo', 'shuiguo'], ['shouji', 'dianhua'], ['xiayu', 'san'], ['gaoxing', 'pengyou', 'ai'], ['leng', 'xiaxue'], ['wanshang', 'shuijiao', 'xiuxi', 'shengbing'], ['jia', 'xiuxi'], ['shengbing', 'leng'], ['shengbing', 'yisheng', 'yiyuan'], ['mao', 'gou', 'pengyou'], ['shu', 'xuesheng'], ['xuexiao', 'xuesheng', 'laoshi'], ['yiyuan', 'yisheng'], ['cha', 'naicha'], ['shangke', 'dushu', 'laoshi', 'xuesheng', 'xuexiao', 'shu'], ['dushu', 'xiuxi']];
  /* sentence, its picture, and fixed wrong pictures where only near ones make sense */
  const PS = [['老师好！', 'laoshi'], ['老师再见！', 'laoshi'], ['你喝水吗？', 'shui', 'cha mifan'], ['请喝茶。', 'cha', 'shui miantiao'], ['请喝水。', 'shui', 'naicha shu'], ['她是我的朋友。', 'pengyou'], ['认识你很高兴。', 'gaoxing'], ['我是学生。', 'xuesheng', 'yisheng gou'], ['不是，他是医生。', 'yisheng', 'laoshi mao'], ['我六岁。', 'cake6', 'cake2 cake9'], ['她三岁。', 'cake3', 'cake7 cake5'],
    ['没有。我有猫和狗！', 'maogou', 'mao gou'], ['我爱我家。', 'jia'], ['生日快乐！', 'cake5', 'shu feiji'], ['明天是我的生日。', 'cake4', 'yifu xiayu'], ['上午九点', '9h0', '8h0 12h30'], ['下午三点二十分', '3h20', '3h50 6h20'], ['现在十二点十分。', '12h10', '10h10 12h30'], ['十二点半。', '12h30', '12h0 2h30'], ['我六点半起床。', '6h30', '6h0 7h30'], ['我晚上十一点睡觉。', 'shuijiao', 'mifan shu'],
    ['我想吃面条。', 'miantiao'], ['我想喝一杯奶茶。', 'naicha', 'shui pingguo'], ['喜欢，我喜欢吃苹果。', 'pingguo', 'miantiao mifan'], ['我喜欢猫。', 'mao', 'gou shuiguo'], ['他喜欢喝茶。', 'cha', 'shui naicha'], ['你喜欢吃水果吗？', 'shuiguo', 'mifan miantiao'],
    ['这件衣服很大。', 'yifu'], ['那个商店很小。', 'shangdian'], ['苹果多少钱？', 'pingguo', 'mifan yifu'], ['这个杯子很漂亮！', 'beizi', 'yifu shu'], ['我想买一些水果。', 'shuiguo', 'yifu beizi'],
    ['猫在桌子上。', 'cat-on-zhuozi', 'cat-under-zhuozi dog-on-zhuozi'], ['狗在椅子下面。', 'dog-under-yizi', 'dog-on-yizi cat-under-yizi'], ['狗在桌子下。', 'dog-under-zhuozi', 'dog-on-zhuozi dog-under-yizi'], ['她在医院工作。', 'yiyuan', 'xuexiao shangdian'], ['老师在学校。', 'xuexiao', 'yiyuan jia'], ['杯子里有水。', 'shui', 'zhuozi yizi'],
    ['我喜欢学习汉语。', 'shu', 'mifan feiji'], ['这本书怎么样？', 'shu', 'dianshi yinyue'], ['读“书”。', 'shu', 'shouji yifu'], ['明天会下雨。', 'xiayu', 'xiaxue re'], ['北京今天下雪。', 'xiaxue', 'xiayu re'], ['明天会很热。', 're', 'leng xiayu'], ['你有伞吗？', 'san', 'yifu shouji'],
    ['我在看电视呢。', 'dianshi', 'diannao shu'], ['她在打电话。', 'dianhua', 'dianshi yinyue'], ['它在睡觉呢。', 'shuijiao', 'mifan yinyue'], ['我在听音乐。', 'yinyue', 'dianshi shu'], ['我有电脑。', 'diannao', 'dianshi shouji'], ['没有，他在玩手机。', 'shouji', 'dianshi shu'],
    ['我坐飞机去。', 'feiji', 'ditie chuzuche'], ['我坐地铁来。你呢？', 'ditie', 'feiji chuzuche'], ['我们坐出租车去吧。', 'chuzuche', 'feiji ditie'], ['我吃了两个苹果。', 'pingguo', 'naicha miantiao'], ['他回家了。', 'jia', 'yiyuan xuexiao'], ['我和朋友去商店了。', 'shangdian', 'yiyuan jia'], ['你看见我的小猫了吗？', 'mao', 'gou liwu'],
    ['你好，这里有医院吗？', 'yiyuan', 'xuexiao shangdian'], ['坐地铁去吧。', 'ditie', 'feiji chuzuche'], ['这些书很有意思。', 'shu', 'shouji yifu'], ['老师们都在学校。', 'xuexiao', 'yiyuan shangdian'], ['它们是我的猫。', 'mao', 'gou shuiguo'], ['你的手机在这儿。', 'shouji', 'shu yifu'],
    ['我要两个包子。', 'baozi', 'mianbao jidan'], ['还要一杯牛奶。多少钱？', 'niunai', 'cha shui'], ['谢谢！我要一个鸡蛋。', 'jidan', 'jiaozi pingguo'], ['再吃一些面包吧。', 'mianbao', 'jiaozi mifan'], ['晚饭我做了一些饺子。', 'jiaozi', 'baozi mianbao'], ['他还在睡觉。', 'shuijiao', 'mianbao shu'], ['我想再喝一杯茶。', 'cha', 'niunai mifan'], ['不要喝冷水。', 'shui', 'niunai miantiao'],
    ['老师，我生病了。', 'shengbing', 'gaoxing shuiguo'], ['没事，你休息两天吧。', 'xiuxi', 'feiji yifu'], ['没事。你看，雪真大！', 'xiaxue', 'xiayu re'], ['今天雨很大。', 'xiayu', 'xiaxue re'], ['我可以喝奶茶吗？', 'naicha', 'mianbao shuiguo'], ['这件衣服有点儿大。', 'yifu', 'beizi shu'], ['你睡了吗？', 'shuijiao', 'dianshi mifan'], ['这里不可以打电话。', 'dianhua', 'dianshi yinyue'], ['他病了三天。', 'shengbing', 'gaoxing shu'],
    ['桌子上有三个苹果。', 'pingguo', 'beizi shu'], ['学校前面是商店。', 'shangdian', 'yiyuan jia'], ['我去商店买东西。', 'shangdian', 'yiyuan feiji'], ['天气冷了。', 'leng', 're xiayu'],
    ['我们八点上课。', 'shangke', 'xiuxi dianshi'], ['我下午上中文课。', 'shangke', 'yinyue mifan'], ['明天你去不去学校？', 'xuexiao', 'yiyuan jia'], ['请问，医院在哪儿？', 'yiyuan', 'xuexiao shangdian'], ['今天冷不冷？', 'leng', 're xiayu'], ['我们一起去吃午饭，好不好？', 'mifan', 'yifu yinyue']];
  /* question, answer, topics: a wrong answer never shares a topic with the question */
  const QA = [['你好吗？', '我很好。', 'khoe'], ['您好吗？', '我很好。', 'khoe'], ['你们好！', '老师好！', 'chao'], ['对不起！', '没关系。', 'lich'], ['谢谢你！', '不客气。', 'lich'], ['你喝水吗？', '我不喝，谢谢。', 'an'], ['你叫什么名字？', '我叫王明。', 'ten'], ['她是谁？', '她是我的朋友。', 'ten'], ['她叫什么名字？', '她叫安娜。', 'ten'], ['你是哪国人？', '我是越南人。', 'nuoc'], ['你是中国人吗？', '是，我是北京人。', 'nuoc'], ['王先生是老师吗？', '不是，他是医生。', 'ten'],
    ['你几岁？', '我六岁。', 'tuoi'], ['你今年多大？', '我二十三岁。', 'tuoi'], ['你家有几口人？', '我家有四口人。', 'nha'], ['王先生有儿子吗？', '没有，他有两个女儿。', 'nha'], ['他女儿几岁？', '一个五岁，一个八岁。', 'tuoi'], ['今天几月几号？', '今天八月十五号。', 'gio'], ['今天星期几？', '今天星期三。', 'gio'], ['你的生日是什么时候？', '明天是我的生日。', 'gio'], ['现在几点？', '现在十二点十分。', 'gio'], ['你早上几点起床？', '我六点半起床。', 'gio'], ['你晚上几点睡觉？', '我晚上十一点睡觉。', 'gio'],
    ['你想吃什么？', '我想吃米饭和中国菜。', 'an'], ['你想喝什么？', '我想喝一杯奶茶。', 'an'], ['你喜欢吃水果吗？', '喜欢，我喜欢吃苹果。', 'an'], ['这件衣服多少钱？', '八十块。', 'tien'], ['你想买什么东西？', '我想买一些水果。', 'an'], ['我的猫在哪儿？', '猫在桌子上。', 'dau'], ['你妈妈在哪儿工作？', '她在医院工作。', 'dau'], ['医院在哪儿？', '在学校后面。', 'dau'], ['你会说汉语吗？', '会，我会说一点儿。', 'biet'], ['你会写汉字吗？', '我会读，不会写。', 'biet'],
    ['明天天气怎么样？', '明天会下雨。', 'troi'], ['河内冷吗？', '不冷，河内太热了！', 'troi'], ['喂，你在做什么呢？', '我在看电视呢。', 'dau'], ['你妈妈呢？', '她在打电话。', 'dau'], ['小猫呢？', '它在睡觉呢。', 'dau'], ['你去哪儿？', '我去北京。', 'dau'], ['你怎么去？', '我坐飞机去。', 'xe'], ['你怎么来学校？', '我坐地铁来。你呢？', 'xe'], ['昨天你去哪儿了？', '我和朋友去商店了。', 'dau'], ['你买了什么？', '我买了一本书和一些礼物。', 'an'], ['你看见我的小猫了吗？', '我没看见。', 'dau'], ['你觉得学汉语怎么样？', '很有意思！', 'thay'],
    ['你喜欢哪个？', '我喜欢这个。你呢？', 'an'], ['你好，这里有医院吗？', '这里没有，医院在那边。', 'dau'], ['我怎么去那里？', '坐地铁去吧。', 'xe'], ['那些人是谁？', '他们是我的同学。', 'ten'], ['你家在哪里？', '我住在河内。', 'dau'],
    ['你好，你要什么？', '我要两个包子。', 'an'], ['喂，你吃晚饭了吗？', '还没吃，我在做饭呢。', 'an dau'], ['你做什么菜？', '我做饺子，还有一些水果。', 'an dau'], ['再吃一些面包吧。', '不要了，我吃了两个包子。', 'an'], ['还要什么？', '还要一杯牛奶。多少钱？', 'an tien'],
    ['你怎么了？', '我非常冷，也有点儿累。', 'om khoe troi'], ['你去看病了吗？', '还没去。我可以回家休息吗？', 'om dau'], ['我可以喝奶茶吗？', '不可以，喝热水！', 'an'], ['你睡了吗？', '还没睡。你有事吗？', 'om dau'],
    ['请问，您是不是中文老师？', '是，你有什么问题？', 'ten nuoc hoc'], ['明天你去不去学校？', '去，我上午有中文课。', 'dau hoc gio xe'], ['下午有没有课？', '没有，我中午下课。', 'hoc gio nha om dau'], ['你弟弟是大学生吗？', '不是，他还是中学生。', 'ten nuoc tuoi hoc'], ['他喜欢上学吗？', '喜欢，他也在学中文。', 'hoc an thay'], ['他会不会写汉字？', '会，他会写很多汉字！', 'biet hoc troi']];
  const SPELL = [['Số 6 viết pinyin thế nào cho đúng?', 'liù', 'lìu', 'líu'], ['“hao” mang thanh 3 viết thế nào?', 'hǎo', 'haǒ', 'hào'], ['Viết là nǐ hǎo, còn đọc thành gì?', 'ní hǎo', 'nǐ háo', 'nì hǎo'], ['不是 (không phải) đọc thế nào?', 'bú shì', 'bù shì', 'bǔ shì'], ['一个 (một cái) đọc thế nào?', 'yí gè', 'yī gè', 'yì gè'], ['一天 (một ngày) đọc thế nào?', 'yì tiān', 'yī tiān', 'yí tiān'], ['学 (học) viết pinyin thế nào cho đúng?', 'xué', 'xüé', 'xúe'], ['女 (con gái) viết pinyin thế nào cho đúng?', 'nǚ', 'nǔ', 'nù'], ['不喝 (không uống) đọc thế nào?', 'bù hē', 'bú hē', 'bǔ hē'], ['五 (số 5) viết pinyin thế nào cho đúng?', 'wǔ', 'uǔ', 'wù'], ['水 (nước) viết pinyin thế nào cho đúng?', 'shuǐ', 'shǔi', 'shuì'], ['狗 (chó) viết pinyin thế nào cho đúng?', 'gǒu', 'goǔ', 'gòu'], ['一本 (một quyển) đọc thế nào?', 'yì běn', 'yí běn', 'yī běn'], ['谢 (cảm ơn) viết pinyin thế nào cho đúng?', 'xiè', 'xìe', 'xiē']];
  const PART = {
    n1: ['Nghe', 'Nghe âm, chọn đáp án đúng'], n2: ['Nghe', 'Nghe từ, xem tranh đúng hay sai'], n3: ['Nghe', 'Nghe câu, chọn tranh đúng'], n4: ['Nghe', 'Nghe câu hỏi, chọn câu trả lời'], n5: ['Nghe', 'Nghe câu, chọn nghĩa đúng'],
    d1: ['Đọc', 'Chọn pinyin đúng'], d2: ['Đọc', 'Đọc từ, xem tranh đúng hay sai'], d3: ['Đọc', 'Đọc câu, chọn tranh đúng'], d4: ['Đọc', 'Đọc câu hỏi, chọn câu trả lời'], d5: ['Đọc', 'Chọn từ điền vào chỗ trống'],
    m1: ['Nói', 'Nghe rồi nhắc lại y như vậy'], m2: ['Nói', 'Đọc thật to'], m3: ['Nói', 'Nghe câu hỏi, nói câu trả lời đúng'],
    v1: ['Viết', 'Viết chữ còn thiếu, không có khung mờ'], v2: ['Viết', 'Xếp từ thành câu'],
  };
  const SEC = ['Nghe', 'Đọc', 'Nói', 'Viết'];
  /* sentences that can be said in another order too, besides moving the time word around the subject */
  const ALSO = { '认识你很高兴。': '很高兴认识你', '老师和学生都很高兴。': '学生和老师都很高兴', '你的生日是什么时候？': '什么时候是你的生日', '明天是我的生日。': '我的生日是明天', '我想吃米饭和中国菜。': '我想吃中国菜和米饭', '我和朋友去商店了。': '朋友和我去商店了', '我喜欢这个杯子。': '这个杯子我喜欢', '我住在河内。': '我在河内住', '我觉得那个很漂亮。': '那个我觉得很漂亮', '你想买哪个？': '哪个你想买', '那些人是谁？': '谁是那些人', '你午饭想吃什么？': '午饭你想吃什么', '我还没吃早饭。': '早饭我还没吃', '晚饭我做了一些饺子。': '我晚饭做了一些饺子', '你去看病了吗？': '你看病去了吗', '我可以喝奶茶吗？': '奶茶我可以喝吗', '我可以坐这儿吗？': '这儿我可以坐吗', '今天雨很大。': '雨今天很大', '今天天气真好！': '天气今天真好' };
  const WHEN = new Set(['今天', '明天', '昨天', '现在', '今年', '早上', '晚上', '中午', '上午', '下午']), WHO = new Set(['我', '你', '他', '她', '它', '我们', '北京', '河内']);
  const orders = (s) => {
    const k = s.t.split(' ').filter(t => !isPun(t)), o = [k.join('')]; if (ALSO[flat(s)]) o.push(ALSO[flat(s)]);
    if (WHO.has(k[0])) { let m = 1; while (WHEN.has(k[m]) || /^[一二三四五六七八九十几]+$/.test(k[m] || '') || k[m] === '点' || (k[m] === '半' && k[m - 1] === '点')) m++; if (m > 1 && (WHEN.has(k[m - 1]) || /[点半]/.test(k[m - 1]))) o.push([...k.slice(1, m), k[0], ...k.slice(m)].join('')); if (WHEN.has(k[1])) o.push([k[1], k[0], ...k.slice(2)].join('')); }
    if (WHEN.has(k[0]) && WHO.has(k[1])) o.push([k[1], k[0], ...k.slice(2)].join('')); return o;
  };

  /* ---------- building a paper ---------- */
  /* the same seed always gives the same paper: Math.random is swapped for a seeded one while f runs */
  function seeded(seed, f) { const old = Math.random; let a = seed >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = old; } }
  const one = (a) => a[Math.floor(Math.random() * a.length)];
  const flat = (s) => s.t.replace(/ /g, '');
  let bySent = null; const find = (t) => { bySent ||= C.sent.reduce((m, s) => { (m[flat(s)] ||= s); return m; }, {}); return bySent[t]; };
  /* a sentence as plain text with pinyin on top; hole = index of the word left out */
  const text = (d, hole = -1) => inLine(d, (t, i) => i === hole ? '<span class="tok"><span class="p">&nbsp;</span><span class="hole">?</span></span>' : `<span class="tok"><span class="p">${pyHTML(d.o?.[i] || W(t).p)}</span>${zh(t)}</span>`, 'flat');
  const word = (w, cls = 'mid') => `<span class="wq">${pyHTML(W(w).p)}${zh(w, cls)}</span>`;
  const kin = (k) => KIND.find(g => g.includes(k)) || [];
  const clash = (a, b) => a === b || TWIN.some(g => g.includes(a) && g.includes(b));
  const wrongPics = (k, n) => { const near = shuffle(kin(k)).filter(x => !clash(x, k)), far = shuffle(KIND.flat()).filter(x => !clash(x, k)), o = []; for (const x of [near[0], ...far]) if (x && !o.some(y => clash(y, x))) { o.push(x); if (o.length === n) break; } return o; };
  const picName = (k) => { const w = Object.keys(PW).find(x => PW[x] === k); return w ? W(w).v : ''; };
  const tf = (w) => { const k = PW[w], num = /^n(\d+)$/.exec(k), yes = Math.random() < .5; const other = num ? 'n' + one([2, 3, 4, 5, 6, 7, 8, 9, 10].filter(x => x !== +num[1])) : wrongPics(k, 1)[0]; const show = yes ? k : other; return { pic: Pics.svg(show), grid: 'tf', options: [{ html: `${Art.icon.check}<span>Đúng</span>`, ok: yes }, { html: `${Art.icon.close}<span>Sai</span>`, ok: !yes }], explain: `${zh(w)} ${pyHTML(W(w).p)}: ${esc(W(w).v)}.${yes ? '' : ` Tranh lại vẽ ${esc(num ? W(Object.keys(PW).find(x => PW[x] === other)).v + ' cái bánh bao' : picName(other))}.`}`, id: 'w' + w }; };
  const withPics = ([t, k, bad], s) => ({ grid: 'pics', options: shuffle([k, ...(bad ? bad.split(' ') : wrongPics(k, 2))]).map((x, i) => ({ html: Pics.svg(x), ok: x === k, label: 'Tranh ' + 'ABC'[i] })), explain: `${text(s)}<span class="ev">${esc(s.v)}</span>`, id: 's' + t });
  const reply = ([q, a, g]) => { const used = new Set([a]), o = [a]; for (const x of shuffle(QA)) { if (x[2].split(' ').some(k => g.split(' ').includes(k)) || used.has(x[1]) || Math.abs(x[1].length - a.length) > 6) continue; used.add(x[1]); o.push(x[1]); if (o.length === 3) break; } return { grid: 'long', options: shuffle(o).map(x => ({ html: text(find(x)), ok: x === a, line: find(x) })), explain: `${text(find(q))}<span class="ev">${esc(find(q).v)}</span>${text(find(a))}<span class="ev">${esc(find(a).v)}</span>`, id: 'q' + q }; };
  const bag = (v) => new Set(v.toLowerCase().replace(/[.,?!“”:/]/g, ' ').split(/\s+/).filter(Boolean));
  const alike = (a, b) => { const x = bag(a), y = bag(b), n = [...x].filter(k => y.has(k)).length; return n / (x.size + y.size - n); };
  const cut = (b) => b.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(.+)$/).slice(1).map(x => x || '');
  const NEAR_I = [['b', 'p'], ['d', 't', 'n', 'l'], ['g', 'k', 'h'], ['j', 'q', 'x'], ['zh', 'ch', 'sh', 'r', 'z', 'c', 's'], ['m', 'n'], ['f', 'h']];
  const sylPy = (k) => `<span class="bigpy">${pyHTML(k)}</span>`;
  const readSyl = ([, , p, z, v], swap) => {
    const [ini, fin] = cut(p.slice(0, -1)), t = p.slice(-1); let c = swap === 'i' ? [...NEAR_I.filter(g => g.includes(ini)).flat(), ...shuffle(['b', 'd', 'g', 'h', 'l', 'm', 't', 'k'])].map(x => x + fin) : shuffle(Object.keys(C.syl).filter(b => cut(b)[0] === ini)).sort((a, b) => (cut(b)[1][0] === fin[0]) - (cut(a)[1][0] === fin[0]));
    c = [...new Set(c)].filter(b => b !== p.slice(0, -1) && C.syl[b]?.includes(t)); if (swap === 'i') c = shuffle(c.slice(0, 4)); if (c.length < 2) return null;
    return { ask: `<span class="q">Chữ này đọc là gì?</span>${zh(z, 'huge')}<span class="ev">${esc(v)}</span>`, options: shuffle([p.slice(0, -1), ...c.slice(0, 2)]).map(b => ({ html: sylPy(b + t), ok: b + t === p })), explain: `${zh(z)} ${pyHTML(p)}: ${esc(v)}`, id: 'r' + z, say: 's' + p };
  };
  const inLesson = (n, a) => a.filter(x => find(x[0])?.b === n);
  const MAKE = {
    n1: (n) => { const q = n === 1 ? Pin.toneQ() : n === 2 ? Pin.iniQ() : n === 3 ? Pin.finQ() : Pin.wordPyQ(['你好', '谢谢', '老师', '再见', '中国', '北京', '朋友', '高兴', '学生', '名字', '今天', '明天', '喜欢', '漂亮', '苹果']); return { ...q, options: q.options.map(o => ({ html: o.html, ok: o.ok })), ask: n === 4 ? 'Bạn nghe thấy từ nào?' : q.ask, grid: q.grid || (q.options.length % 2 ? '' : 'two'), id: 'a' + q.audio }; },
    n2: (n) => { const w = one(Object.keys(PW).filter(x => W(x).b === n)); return { ...tf(w), ask: '', audio: 'w' + w }; },
    n3: (n) => { const x = one(inLesson(n, PS)), s = find(x[0]); return { ...withPics(x, s), ask: '', audio: 't' + s.i }; },
    n4: (n) => { const x = one(inLesson(n, QA)); return { ...reply(x), ask: '', audio: 't' + find(x[0]).i }; },
    n5: (n) => { const l = C.sent.filter(s => s.b === n && /[。？！]/.test(s.t)), s = one(l), o = [s]; for (const x of [...shuffle(l), ...shuffle(C.sent.filter(y => y.b < n))]) { if (o.every(y => alike(x.v, y.v) <= .5)) o.push(x); if (o.length === 3) break; } return { ask: '', audio: 't' + s.i, grid: 'long', options: shuffle(o).map(x => ({ html: `<span>${esc(x.v)}</span>`, ok: x === s })), explain: `${text(s)}<span class="ev">${esc(s.v)}</span>`, id: 's' + flat(s) }; },
    d1: (n) => {
      if (n === 1) { const b = one(['ma', 'ba', 'shu', 'yi', 'tang', 'fei', 'qing', 'guo', 'hao', 'tian', 'hua', 'mai']), t = 1 + Math.floor(Math.random() * 4), T = C.tones.find(x => x.n === t); return { ask: `<span>Âm nào mang <b>${T.name.toLowerCase()}</b> (${T.short})?</span>`, grid: 'four', options: shuffle([1, 2, 3, 4]).map(k => ({ html: sylPy(b + k), ok: k === t })), explain: `${T.name}: ${pyHTML(b + t)}`, id: 'tn' + b + t, say: 's' + b + t }; }
      if (n === 2) return readSyl(one(C.initials), 'i'); if (n === 3) return readSyl(one(C.finals.filter(x => x[1] !== 'ueng')), 'f');
      const [ask, ...o] = one(SPELL); return { ask: '<span>' + ask.replace(/[\u4e00-\u9fff]+/g, m => zh(m, 'mid')) + '</span>', options: shuffle(o).map(x => ({ html: `<span class="bigpy py">${x}</span>`, ok: x === o[0] })), explain: `Đáp án: <span class="py">${o[0]}</span>`, id: 'sp' + ask };
    },
    d2: (n) => { const w = one(Object.keys(PW).filter(x => W(x).b === n)); return { ...tf(w), ask: word(w, 'big') }; },
    d3: (n) => { const x = one(inLesson(n, PS)), s = find(x[0]); return { ...withPics(x, s), ask: text(s) }; },
    d4: (n) => { const x = one(inLesson(n, QA)); return { ...reply(x), ask: text(find(x[0])) }; },
    d5: (n) => {
      const l = C.sent.filter(s => s.b === n && /[。？！]/.test(s.t) && !s.t.includes('、')).flatMap(s => { const k = s.t.split(' '); return k.length < 4 || k.length > 10 ? [] : k.map((w, i) => [s, w, i]).filter(([, w]) => W(w)?.b === n && k.filter(y => y === w).length === 1); });
      if (!l.length) return null; const [s, w, i] = one(l), x = W(w), o = [w];
      for (const y of [...shuffle(C.order.filter(z => W(z).b && W(z).c === x.c)), ...shuffle(C.order.filter(z => W(z).b && W(z).b <= Math.max(n, 7)))]) { if (o.length === 3) break; if (s.t.split(' ').includes(y) || o.some(z => [...z].some(ch => y.includes(ch)) || alike(W(z).v, W(y).v) > 0)) continue; o.push(y); }
      return { ask: `${text(s, i)}<span class="ev">${esc(s.v)}</span>`, options: shuffle(o).map(y => ({ html: word(y), ok: y === w })), explain: `${text(s)}<span class="ev">${zh(w)} là ${esc(x.v)}</span>`, id: 's' + flat(s), line: s.i };
    },
    m1: (n) => { const it = n < 5 ? Speak.word(one(Speak.EASY[n])) : Speak.line(one(Speak.lines(n))); return { ask: '', audio: it.clip, speak: { p: it.p, z: it.z, kind: 't' }, explain: it.s ? `${text(it.s)}<span class="ev">${esc(it.vi)}</span>` : `${zh(it.z)} ${pyHTML(it.p)}: ${esc(it.vi)}`, id: it.s ? 's' + flat(it.s) : 'e' + it.z }; },
    m2: (n) => {
      if (n > 4) { const s = one(Speak.lines(n)), it = Speak.line(s); return { ask: `${text(s)}<span class="ev">${esc(s.v)}</span>`, say: it.clip, speak: { p: it.p, z: it.z, kind: 't' }, explain: `${text(s)}<span class="ev">${esc(s.v)}</span>`, id: 's' + flat(s) }; }
      const it = n === 1 ? Speak.syl('', one(Speak.FAM) + (1 + Math.floor(Math.random() * 4))) : n === 4 ? Speak.word(one(Speak.EASY[4])) : (x => Speak.syl(x[0], x.slice(1)))(one(Speak.SYL[n].split(' ')));
      return { ask: it.z ? `${zh(it.z, 'huge')}<span class="bigpy">${pyHTML(it.p)}</span>` : sylPy(it.p), say: it.clip, speak: { p: it.p, z: it.z, kind: it.kind }, explain: `${it.z ? zh(it.z) + ' ' : ''}${pyHTML(it.p)}${it.vi ? ': ' + esc(it.vi) : ''}`, id: 'e' + it.z + it.p };
    },
    m3: (n) => { const l = inLesson(n, QA).filter(x => Speak.okLine(find(x[1]))); if (!l.length) return null; const x = one(l), r = reply(x); return { ask: '', audio: 't' + find(x[0]).i, says: r.options.map(o => o.html), speak: { kind: 't', opts: r.options.map(o => { const it = Speak.line(o.line); return { p: it.p, z: it.z }; }), right: r.options.findIndex(o => o.ok) }, explain: r.explain, id: r.id }; },
    /* a character on its own, or the missing one of a word */
    v1: (n) => {
      const c = one(C.lessons[n - 1].chars).c, w = W(c) ? c : C.order.filter(x => x.includes(c) && W(x).b && C.clips['w' + x]).sort((a, b) => Math.abs(W(a).b - n) - Math.abs(W(b).b - n))[0], x = W(w);
      return { char: c, audio: 'w' + w, ask: `<span class="wq">${pyHTML(x.p)}<span class="miss">${[...w].map(k => k === c ? '<i class="hole">?</i>' : zh(k, 'big')).join('')}</span></span><span class="ev">${esc(x.v)}</span>`, explain: `${zh(w)} ${pyHTML(x.p)}: ${esc(x.v)}`, id: 'v' + c };
    },
    v2: (n) => {
      const l = C.sent.filter(s => { const k = s.t.split(' ').filter(t => !isPun(t)).length; return s.b === n && k >= 4 && k <= 7 && !/[，、]|[。？！] ./.test(s.t) && /[。？！]$/.test(s.t); }); /* one sentence only: two short ones could be put in either order */ if (!l.length) return null;
      const s = one(l), k = s.t.split(' ').filter(t => !isPun(t)), good = orders(s); let toks = shuffle(k); for (let g = 0; g < 9 && good.includes(toks.join('')); g++) toks = shuffle(k);
      return { ask: `<span class="bigvi">${esc(s.v)}</span>`, toks, good, line: s.i, explain: `${text(s)}<span class="ev">${esc(s.v)}</span>`, id: 's' + flat(s) };
    },
  };
  /* lessons in, questions out; each lesson gives r listening and r reading questions, and r of speaking or writing when all four skills are asked */
  const times = (n) => n === 1 ? 5 : n <= 3 ? 3 : n <= 7 ? 2 : 1;
  const count = (ls, four) => ls.length * times(ls.length) * (four ? 3 : 2);
  /* lessons 1 to 4 teach sounds only, so they give speaking; the others even it out with writing */
  const talk = (ls) => { const r = times(ls.length), s = ls.filter(n => n < 5).length * r, b = ls.length * r - s; return [s, Math.max(0, Math.round((b - s) / 2)), b]; };
  const tally = (ls, four) => { const n = ls.length * times(ls.length), [s, k] = talk(ls); return { Nghe: n, Đọc: n, ...(four ? { Nói: s + k, Viết: n - s - k } : {}) }; };
  const build = (seed, ls, four) => seeded(seed, () => {
    const r = times(ls.length), used = new Set(), out = [], big = shuffle(ls.filter(n => n > 4)), turn = 1 + Math.floor(Math.random() * 3);
    /* a lesson without a word that can be drawn gets a question about meaning in place of the picture one */
    const drawn = new Set(Object.keys(PW).map(w => W(w).b)), slots = [];
    for (const sec of ['n', 'd']) for (let j = 0; j < r; j++) { ls.filter(n => n < 5).forEach(n => slots.push([sec + 1, n])); big.forEach((n, i) => slots.push([sec + (2 + (Math.floor(i * 4 / big.length) * (big.length > 3) + (big.length > 3 ? 0 : i) + j + (sec === 'd' ? turn : 0)) % 4), n])); }
    for (const s of slots) if (/^[nd]2$/.test(s[0]) && !drawn.has(s[1])) s[0] = s[0][0] + '5';
    const fill = (slots) => { for (const part of Object.keys(PART)) for (const [, n] of slots.filter(s => s[0] === part)) {
      let q = null; for (let g = 0; g < 60; g++) { const x = MAKE[part](n); if (x && (!q || !used.has(x.id))) { q = x; if (!used.has(x.id)) break; } }
      used.add(q.id); out.push({ ...q, part, b: n });
    } };
    fill(slots);
    if (four) {
      const more = [], [, k] = talk(ls), rest = Array.from({ length: r }, () => shuffle(big)).flat();
      for (const n of ls.filter(n => n < 5)) for (let j = 0; j < r; j++) more.push([n === 1 || n === 4 ? 'm' + (1 + j % 2) : 'm2', n]);
      rest.forEach((n, i) => more.push([i < k ? 'm' + (1 + i % 3) : 'v' + (1 + (i - k) % 2), n])); fill(more);
    }
    return out;
  });

  /* ---------- weeks ---------- */
  const DAY = 864e5, BASE = Date.UTC(2026, 11, 21); // Monday of week 1
  const dayNo = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const weekNow = () => Math.max(1, Math.floor((dayNo() - BASE) / (7 * DAY)) + 1);
  const dm = (ms) => { const d = new Date(ms); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1); };
  const range = (w) => { const a = BASE + (w - 1) * 7 * DAY; return [dm(a), dm(a + 6 * DAY)]; };
  const FULL = 20, all = () => C.lessons.map(l => l.id), known = () => all().filter(isDone);
  /* the lessons a paper is made from: every one asked for, or 20 of them */
  const draw = (seed, ls) => ls.length <= FULL ? ls : seeded(seed ^ 0x5bd1, () => { const base = ls.filter(n => n < 5); return [...base, ...pick(ls.filter(n => n > 4), FULL - base.length)].sort((a, b) => a - b); });
  const best = (k) => S.ex?.[k], starsOf = (k) => { const x = best(k); return x ? Fx.stars(x.c, x.n) : 0; };
  /* the plain keys hold listening and reading papers, as before; n marks the ones with all four skills */
  const keyOf = (w, sc, four) => 'w' + w + (sc === 'hoc' ? 'h' : '') + (four ? 'n' : ''), starsIn = (w) => Math.max(...['all', 'hoc'].flatMap(s => [starsOf(keyOf(w, s)), starsOf(keyOf(w, s, true))])), isFour = () => UI.get('exk', '4') === '4';
  const seedOf = (w, sc) => w * 7919 + (sc === 'hoc' ? 104729 : 17);

  /* ---------- the paper being written: kept in this browser so a closed tab loses nothing ---------- */
  let D = null, Q = null, live = false, timer = 0;
  const load = () => { if (D) return D; try { const x = JSON.parse(localStorage.getItem(DRAFT)); if (x?.ev === EV) D = x; } catch { } return D; };
  const keep = () => { try { localStorage.setItem(DRAFT, JSON.stringify(D)); } catch { } };
  const off = (i) => !!(D.nomic && Q[i]?.speak), blank = (i) => D.a[i] === null || (!!Q[i].toks && D.a[i].length < Q[i].toks.length);
  const right = (i) => { const q = Q[i], v = D.a[i]; return blank(i) ? false : q.speak ? v.p >= Speak.PASS && (q.speak.right === undefined || v.k === q.speak.right) : q.char ? (v.p === undefined ? v.m <= v.max : v.p >= Write.PASS) : q.toks ? q.good.includes(v.map(k => q.toks[k]).join('')) : q.options[v].ok; };
  const total = () => Q.filter((_, i) => !off(i)).length, left = () => Q.filter((_, i) => !off(i) && blank(i)).length;
  const time = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  /* ---------- pages ---------- */
  const page = () => {
    load(); const now = weekNow(), pick = UI.get('exw'), w = pick?.[1] === now ? Math.min(pick[0], now) : now, // an older week stays chosen only until the next paper opens
      ln = known(), sc = UI.get('exs', 'all') === 'hoc' && ln.length ? 'hoc' : 'all', four = isFour(), k = keyOf(w, sc, four), x = best(k), d = D?.k === k ? D : null, going = d && !d.done && d.a.some(v => v !== null), [a, b] = range(w), ALL = all(), full = draw(1, ALL), hoc = draw(1, ln), T = tally(sc === 'hoc' ? hoc : full, four), IC = { Nghe: 'sound', Đọc: 'book', Nói: 'mic', Viết: 'pen' };
    const open1 = !d && D && !D.done && D.a.some(v => v !== null);
    const weeks = []; for (let i = Math.max(1, now - 11); i <= now + 3; i++) weeks.push(i);
    return hero('sky', 'penguin', 'Thi tuần', 'Đề mô phỏng để tự luyện, không phải đề HSK thật. Mỗi thứ Hai có một đề mới.') + `<div class="wrap">${open1 ? `<section class="half">${Art.face('penguin')}<div><b>Bạn còn bài làm dở</b><small>${D.title}${D.k.includes('h') ? ' (bài đã học)' : ''}, câu ${D.i + 1}/${D.a.length}. Vào đề khác thì bài này không giữ nữa.</small></div><button class="btn" data-act="exgo">Làm tiếp</button></section>` : ''}
      <section class="ticket"><div class="tk1"><h2>${w === now ? 'Đề tuần này' : 'Đề tuần ' + w}</h2><p class="lead">Tuần ${w}, từ ${a} đến ${b}</p><p class="mock"><b>Đề mô phỏng.</b> Câu hỏi do trang tự soạn từ ${ALL.length} bài học, không lấy từ đề HSK thật.</p>
        <div class="seg" role="group" aria-label="Phạm vi đề"><button data-act="exscope" data-arg="all" aria-pressed="${sc === 'all'}"><b>Cả ${ALL.length} bài</b><small>${count(full, four)} câu</small></button><button data-act="exscope" data-arg="hoc" aria-pressed="${sc === 'hoc'}" ${ln.length ? '' : 'disabled'}><b>Bài đã học</b><small>${ln.length ? `${count(hoc, four)} câu từ ${ln.length} bài` : 'Học xong bài 1 là mở'}</small></button></div>
        ${ln.length && ln.length < ALL.length && sc === 'all' ? `<p class="tk1n">Chưa học hết ${ALL.length} bài? Chọn “Bài đã học” cho vừa sức nhé.</p>` : ''}<div class="seg" role="group" aria-label="Kĩ năng"><button data-act="exskill" data-arg="4" aria-pressed="${four}"><b>Đủ 4 kĩ năng</b><small>Nghe, nói, đọc, viết</small></button><button data-act="exskill" data-arg="2" aria-pressed="${!four}"><b>Chỉ nghe và đọc</b><small>Theo dạng HSK\u00a01</small></button></div>
        <ul class="facts">${Object.entries(T).filter(x => x[1]).map(([s, c]) => `<li>${Art.icon[IC[s]]} ${c} câu ${s.toLowerCase()}</li>`).join('')}<li>${Art.icon.clock} Không giới hạn giờ</li></ul>${four && !T.Viết ? '<p class="tk1n">Câu viết chữ có từ bài 5 trở đi.</p>' : ''}
        <div class="row">${going ? `<button class="btn big" data-act="exgo">Làm tiếp câu ${d.i + 1}/${d.a.length}</button><button class="btn soft" data-act="exnew" data-arg="${k}">Làm lại từ đầu</button>` : `<button class="btn big" data-act="exnew" data-arg="${k}">${x ? 'Thi lại' : 'Vào thi'}</button>${d?.done ? '<button class="btn soft" data-act="exsee">Xem lại bài làm</button>' : ''}`}</div></div>
        <div class="tk2">${Fx.star3(starsOf(k))}<div class="duo">${Art.buddy('penguin', '', 'joy')}</div><p>${x ? `<b>Cao nhất ${Fx.pct(x.c, x.n)}%</b>đúng ${x.c}/${x.n} câu` : 'Ba ngôi sao đang chờ bạn'}</p></div></section>
      <section class="goal card"><h2>Mốc sao</h2><div class="wtrack goalbar"><div class="wbar"><i style="width:${x ? Fx.pct(x.c, x.n) : 0}%"></i><u style="left:60%"></u><u style="left:80%"></u></div><div class="wmarks"><span style="left:0">Làm xong<small>1 sao</small></span><span style="left:60%">60%<small>2 sao</small></span><span style="left:80%">80%<small>3 sao</small></span></div></div></section>
      <h2>Các tuần</h2><div class="weeks">${weeks.map(i => { const an = Art.keys[(i * 7 + 8) % 40], ok = i <= now, s = starsIn(i); return ok ? `<button class="wk ${i === w ? 'cur' : ''}" data-act="exweek" data-arg="${i}" ${i === w ? 'aria-current="true"' : ''}>${Art.face(an)}<b>Tuần ${i}</b>${Quiz.starRow(s)}</button>` : `<div class="wk off">${Art.face(an)}<b>Tuần ${i}</b><small>Mở ngày ${range(i)[0]}</small></div>`; }).join('')}
        <button class="wk more" data-act="exrand">${Art.face('fox')}<b>Đề luyện thêm</b><small>${count(full, four)} câu, mỗi lần một khác</small></button></div>
      <p class="note">Câu nghe do máy đọc. HSK 1 thật chỉ có nghe và đọc. Phần nói làm theo kiểu HSKK (kỳ thi nói riêng), phần viết là trang thêm để bạn luyện đủ 4 kĩ năng.</p></div>`;
  };

  const begin = (k, seed, from, title, four) => { const ls = draw(seed, from); D = { ev: EV, k, seed, ls, four, title, a: Array(count(ls, four)).fill(null), i: 0, s: 0, done: false }; keep(); open(); };
  function open() { Q = build(D.seed, D.ls, D.four); live = true; hidePeek(); UI.set('exlive', true); clearInterval(timer); timer = setInterval(() => { if (document.hidden || !live) return; D.s++; const c = $('.exclock b'); if (c) c.textContent = time(D.s); if (D.s % 10 === 0) keep(); }, 1000); const box = $('#noi-dung'); box.className = 'pg-exam calm'; box.innerHTML = '<section class="exam wrap" id="exam"></section>'; prev = 0; if (D.four) Speak.warm(); show(); }
  let prev = 0;
  const CLS = { Nghe: 'pn', Đọc: 'pd', Nói: 'pm', Viết: 'pv' };
  /* the answering part below the question: choices, a microphone, a writing square, or loose words */
  const answer = (q, v) => {
    if (q.speak) return off(D.i) ? `<div class="spoff"><h3>Đang bỏ qua phần nói</h3><p>Các câu nói không tính vào điểm của bài này.</p><div class="row center"><button class="btn soft" data-act="exmic">Bật lại phần nói</button></div></div>` : `${q.says ? `<div class="says">${q.says.map((h, i) => `<div><em>${'ABCD'[i]}</em>${h}</div>`).join('')}</div>` : ''}<div class="booth" id="booth"></div>`;
    if (q.char) return '<div class="expad" id="expad"></div>';
    if (q.toks) return `<div class="built" aria-label="Câu của bạn"></div><div class="bank">${q.toks.map((t, k) => `<button class="chip" data-act="extok" data-arg="${k}">${word(t)}</button>`).join('')}</div>`;
    const isTF = q.grid === 'tf';
    return `<div class="opts ${q.grid || 'three'}">${q.options.map((o, i) => `<button class="opt ${v === i ? 'sel' : ''}" data-act="exopt" data-arg="${i}" aria-pressed="${v === i}" ${o.label ? `aria-label="${o.label}"` : ''} style="--i:${i}">${isTF ? '' : `<em>${'ABCD'[i]}</em>`}${o.html}</button>`).join('')}</div>`;
  };
  function show(dir = 1) {
    Speak.cut(); const q = Q[D.i], n = Q.length, [sec, how] = PART[q.part], done = total() - left(), to = done / total() * 100, was = !blank(D.i), v = D.a[D.i];
    $('#exam').innerHTML = `<div class="extop"><button class="snd" data-act="exquit" aria-label="Tạm dừng và thoát">${Art.icon.close}</button>${Fx.trail('penguin', prev, to)}<span class="exclock">${Art.icon.clock}<b>${time(D.s)}</b></span>${Fx.btn()}</div>
      <section class="card exq ${dir < 0 ? 'rev' : ''}" aria-live="polite"><p class="expart"><span class="${CLS[sec]}">${sec}</span> ${how}<b>Câu ${D.i + 1}/${n}</b></p>
        <div class="ask">${q.audio ? `<button class="play" data-act="explay" aria-label="Nghe lại">${Art.icon.sound}</button>` : ''}${q.pic ? `<div class="askpic">${q.pic}</div>` : ''}${q.ask ? `<div class="asktext">${q.ask}</div>` : ''}</div>
        ${answer(q, v)}</section>
      <div class="exnav"><button class="btn soft" data-act="exmove" data-arg="-1" ${D.i ? '' : 'disabled'}>Câu trước</button>${D.i < n - 1 ? `<button class="btn ${was ? 'ready' : ''}" data-act="exmove" data-arg="1">Câu tiếp</button>` : `<button class="btn ${was ? 'ready' : ''}" data-act="exend">Nộp bài</button>`}</div>
      <details class="exmap" ${UI.get('exmap') ? 'open' : ''}><summary>Bảng câu hỏi, còn ${left()} câu chưa làm</summary>${SEC.filter(s => Q.some(x => PART[x.part][0] === s)).map(s => `<h3>${s}</h3><div>${Q.map((x, i) => PART[x.part][0] !== s ? '' : `<button data-act="exjump" data-arg="${i}" class="${blank(i) ? '' : 'did'} ${off(i) ? 'off' : ''}" ${i === D.i ? 'aria-current="true"' : ''} aria-label="Câu ${i + 1}">${i + 1}</button>`).join('')}</div>`).join('')}${D.i < n - 1 ? '<button class="btn soft" data-act="exend">Nộp bài luôn</button>' : ''}</details>`;
    prev = to; $('.exmap').addEventListener('toggle', e => UI.set('exmap', e.target.open)); const at = D.i;
    if (q.speak && !off(at)) Speak.booth($('#booth'), q.speak, { exam: true, saved: v, tries: v?.n || 0, done: (r, k) => { if (D.i !== at) return; D.a[at] = { p: r.pct, k: r.pick, n: k, syl: r.syl.map(({ like, ...x }) => x) }; answered(); } });
    if (q.char) Write.exam($('#expad'), q.char, { saved: v, done: (r) => { if (D.i !== at || !live) return; D.a[at] = r; answered(); } });
    if (q.toks) laid();
    for (const x of Q.slice(D.i, D.i + 3)) if (x.audio) Sound.pack(C.packs[C.clips[x.audio][0]]).catch(() => { });
    if (q.audio) Sound.play(q.audio, false, '', q.audio[0] === 't' ? .92 : 1); else Sound.stop();
  }
  /* the words already put in line */
  function laid() {
    const q = Q[D.i], v = D.a[D.i] || []; $('.built').innerHTML = v.map(k => `<button class="chip" data-act="extok" data-arg="${k}">${word(q.toks[k])}</button>`).join('') || '<p>Bấm từng từ theo đúng thứ tự</p>';
    $$('.bank .chip').forEach((b, k) => { b.classList.toggle('used', v.includes(k)); b.disabled = v.includes(k); });
  }
  /* bring the bar, the map and the button up to date after an answer */
  function answered() {
    keep(); const to = (total() - left()) / total() * 100, did = !blank(D.i); $('.trail').style.setProperty('--p', to); prev = to; $('.exnav .btn:last-child').classList.toggle('ready', did); $('.exmap summary').textContent = `Bảng câu hỏi, còn ${left()} câu chưa làm`; $(`.exmap [data-arg="${D.i}"]`).classList.toggle('did', did);
    if (did) $('.exnav').scrollIntoView({ block: 'nearest', behavior: Fx.calm() ? 'auto' : 'smooth' });
  }
  const stop = () => { if (!live) return; live = false; UI.set('exlive', false); clearInterval(timer); Speak.cut(); keep(); };
  /* allowing the microphone reloads the page: go straight back to the same question */
  const mount = () => { if (live || !UI.get('exlive') || !$('.ticket')) return; load(); if (D && !D.done) open(); else UI.set('exlive', false); };

  /* right answers in one skill, and how many questions counted */
  const part = (s) => { const l = Q.map((_, i) => i).filter(i => !off(i) && PART[Q[i].part][0] === s); return [l.filter(right).length, l.length]; };
  const voice = () => { const l = Q.map((q, i) => i).filter(i => Q[i].speak && !off(i)); return l.length ? Math.round(l.reduce((a, i) => a + (D.a[i]?.p || 0), 0) / l.length) : null; };
  function finish() {
    const n = total(), ok = Q.filter((_, i) => !off(i) && right(i)).length, old = best(D.k), met = guests().length; stop(); D.done = true; D.ok = ok; keep();
    if (D.k !== 'x') { const better = !old || ok * old.n > old.c * n; S.ex = { ...S.ex, [D.k]: { c: better ? ok : old.c, n: better ? n : old.n, k: (old?.k || 0) + 1, t: Date.now() } }; }
    mark('x'); result();
    const s = Fx.stars(ok, n), rec = D.k !== 'x' && old && ok * old.n > old.c * n;
    Fx.win({ ok, total: n, animal: s === 3 ? 'penguin' : s === 2 ? 'panda' : 'bear', text: rec ? 'Kỷ lục mới của bạn!' : s === 3 ? `Bạn đã chinh phục ${D.title.toLowerCase()}!` : s === 2 ? `Chỉ cần thêm ${Math.ceil(n * .8) - ok} câu đúng nữa là được 3 sao.` : 'Xem lại câu sai rồi thi lại, điểm sẽ lên nhanh lắm.', chips: [...SEC.map(x => [x, ...part(x)]).filter(x => x[2]).map(x => `${x[0]} ${x[1]}/${x[2]}`), `Thời gian ${time(D.s)}`, ...newcomers(met)], buttons: `<button class="btn soft" data-act="exnew" data-arg="${D.k}">Thi lại</button><button class="btn" data-act="winclose">Xem lại bài làm</button>`, say: () => sayWord(s > 1 ? '高兴' : '加油') });
  }
  function result() {
    const n = total(), ok = D.ok, all = UI.get('exall', false), cnt = Q.map((_, i) => i).filter(i => !off(i)), bad = cnt.filter(i => !right(i)), les = [...new Set(bad.map(i => Q[i].b))].sort((a, b) => a - b), full = D.ls.length === 20, vo = voice();
    const row = (s) => { const [c, m] = part(s), some = Q.some(q => PART[q.part][0] === s); return !some ? '' : `<div class="sc"><b>Phần ${s.toLowerCase()}</b><div class="bar"><i style="width:${m ? c / m * 100 : 0}%"></i></div><span>${m ? `${c}/${m} <small>${Fx.pct(c, m)}%</small>` : '<small>Bỏ qua</small>'}</span></div>`; };
    const said = (q, v) => { if (!v) return 'Bạn chưa làm câu này.'; const wrong = q.speak.right !== undefined && v.k !== q.speak.right; return wrong ? `Bạn nói câu ${'ABCD'[v.k]}. Đáp án đúng là <b>${'ABCD'[q.speak.right]}</b>.` : `Phát âm đúng <b>${v.p}%</b>, ${v.p >= Speak.GOOD ? 'tốt lắm' : v.p >= Speak.PASS ? 'đạt' : `chưa tới mốc ${Speak.PASS}%`}.`; };
    const told = (q, i) => {
      const v = D.a[i], L = (k) => q.grid === 'tf' ? ['Đúng', 'Sai'][k] : 'ABCD'[k];
      if (q.speak) return `<p class="rva">${said(q, v)}</p>${v && (q.speak.right === undefined || v.k === q.speak.right) ? Speak.chips(v, false) + Speak.notes(v) : ''}`;
      if (q.char && v?.p !== undefined) return `${Write.review(q.char, v)}<p class="rva"><button class="mini" data-act="write" data-arg="${q.char}">Tập viết ${zh(q.char)}</button></p>`;
      if (q.char) return `<p class="rva">${!v ? 'Bạn chưa viết xong chữ này.' : right(i) ? (v.m ? `Viết đúng, chỉ lỡ ${v.m} lần.` : 'Viết đúng, không sai nét nào.') : `Bạn viết sai ${v.m} lần, được phép ${v.max}.`} <button class="mini" data-act="write" data-arg="${q.char}">Tập viết ${zh(q.char)}</button></p>`;
      if (q.toks) return `<p class="rva">${blank(i) ? 'Bạn chưa xếp xong câu này.' : right(i) ? 'Bạn xếp đúng rồi.' : `Bạn xếp: ${zh(v.map(k => q.toks[k]).join(''))}`}</p>`;
      const r = q.options.findIndex(o => o.ok); return `<p class="rva">${right(i) ? `Bạn chọn ${L(v)}, đúng rồi.` : `${v === null ? 'Bạn chưa làm câu này.' : `Bạn chọn ${L(v)}.`} Đáp án đúng là <b>${L(r)}</b>.`}</p>`;
    };
    const item = (i) => { const q = Q[i], say = q.audio || q.say || (q.line !== undefined ? 't' + q.line : ''); return `<article class="card rv ${right(i) ? 'good' : 'bad'}"><header><b>Câu ${i + 1}</b><span>${PART[q.part][0]}: ${PART[q.part][1].toLowerCase()}</span><a href="#bai-${q.b}">Bài ${q.b}</a></header><div class="rvb">${say ? `<button class="snd" data-act="exsay" data-arg="${say}" aria-label="Nghe">${Art.icon.sound}</button>` : ''}${q.pic ? `<div class="askpic">${q.pic}</div>` : ''}<div>${q.ask && !q.audio && !q.speak ? `<div class="rvq">${q.ask}</div>` : ''}${told(q, i)}<div class="rvx">${q.explain}</div></div>${q.grid === 'pics' ? `<div class="askpic">${q.options.find(o => o.ok).html}</div>` : ''}</div></article>`; };
    const [h] = part('Nghe'), [r] = part('Đọc'), est = [full ? `Nghe và đọc: khoảng ${(h + r) * 5}/200 điểm nếu quy theo thang HSK 1 (đề thật cần 120 để đậu).` : '', vo !== null ? `Nói: phát âm trung bình ${vo}/100. Kỳ thi nói HSKK đậu từ 60.` : ''].filter(Boolean);
    const weak = Skill.ALL.filter(x => { const [c, m] = part(x.t); return m && c < m * .8; });
    const box = $('#noi-dung'); box.className = 'pg-exam calm'; box.innerHTML = `<div class="wrap exres"><section class="card center fin">${Fx.star3(Fx.stars(ok, n))}<h1>${D.title}: đúng ${ok}/${n} câu</h1><p class="lead">${Fx.pct(ok, n)}% trong ${time(D.s)}.</p><div class="scs">${SEC.map(row).join('')}</div>${est.length ? `<p class="est">${est.join('<br>')}<br><b>Đây là ước lượng từ đề mô phỏng, không phải điểm HSK thật.</b></p>` : ''}<div class="row center"><button class="btn soft" data-act="exback">Về trang Thi tuần</button><button class="btn" data-act="exnew" data-arg="${D.k}">Thi lại</button></div></section>
      ${weak.length ? `<h2>Kĩ năng nên luyện thêm</h2><div class="chips">${weak.map(x => `<a class="chip" href="#${x.id}">${Art.face(x.a)}Luyện ${x.t.toLowerCase()}</a>`).join('')}</div>` : ''}
      ${les.length ? `<h2>Bài nên ôn lại</h2><div class="chips">${les.map(b => `<a class="chip" href="#bai-${b}">${Art.face(C.lessons[b - 1].a)}Bài ${b}: ${C.lessons[b - 1].t}</a>`).join('')}</div>` : ''}
      <div class="rvh"><h2>Xem lại bài làm</h2><div class="tabs"><button data-act="exall" data-arg="0" aria-selected="${!all}">Câu sai (${bad.length})</button><button data-act="exall" data-arg="1" aria-selected="${all}">Tất cả (${n})</button></div></div>
      <div class="rvs">${(all ? cnt : bad).map(item).join('') || `<div class="emptybox">${Art.buddy('penguin')}<p>Không sai câu nào, quá đỉnh!</p></div>`}</div></div>`;
  }

  const go = (k, w, hoc, four) => { begin(k, seedOf(w, hoc ? 'hoc' : 'all'), hoc ? known() : all(), 'Đề tuần ' + w, four); scrollTo(0, 0); };
  const act = {
    exscope: (s) => { UI.set('exs', s); Main.draw(); }, exskill: (s) => { UI.set('exk', s); Main.draw(); }, exweek: (w) => { UI.set('exw', [+w, weekNow()]); Main.draw(); $('.ticket').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
    exnew: (k) => { Fx.close(); if (k === 'x') { act.exrand(); return; } go(k, parseInt(k.slice(1)), k.includes('h'), k.endsWith('n')); },
    exrand: () => { begin('x', Math.floor(Math.random() * 2 ** 31), all(), 'Đề luyện thêm', isFour()); scrollTo(0, 0); },
    exgo: () => { load(); open(); scrollTo(0, 0); }, exsee: () => { load(); Q = build(D.seed, D.ls, D.four); result(); scrollTo(0, 0); },
    exquit: () => { Write.flush(); Sound.stop(); stop(); Main.draw(); scrollTo(0, 0); peek(`${Art.face('penguin')}<div><b>Đã giữ bài thi cho bạn</b><small>Bấm “Làm tiếp” khi nào sẵn sàng.</small></div>`); }, exback: () => { Main.draw(); scrollTo(0, 0); },
    explay: () => { const a = Q[D.i].audio; Sound.play(a, false, '', a[0] === 't' ? .92 : 1); },
    exopt: (i, b) => {
      if (!live) return; D.a[D.i] = +i; Fx.snd.tap(); Fx.burstAt(b, 8, 60, ['star', 'dot']);
      $$('.exq .opt').forEach((x, j) => { x.classList.toggle('sel', j === +i); x.setAttribute('aria-pressed', j === +i); }); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); answered();
    },
    extok: (k) => { if (!live) return; const v = [...(D.a[D.i] || [])], at = v.indexOf(+k); if (at >= 0) v.splice(at, 1); else v.push(+k); D.a[D.i] = v.length ? v : null; Fx.snd.tap(); laid(); answered(); },
    /* no microphone here: the speaking questions leave the paper and its total */
    exnomic: () => { if (!live) return; D.nomic = true; const i = Q.findIndex((q, k) => k > D.i && !q.speak); D.i = i < 0 ? D.i : i; keep(); show(); scrollTo(0, 0); }, exmic: () => { if (!live) return; D.nomic = false; keep(); show(); },
    exmove: (n) => { Write.flush(); let i = D.i + +n; while (off(i) && Q[i + +n]) i += +n; D.i = Math.max(0, Math.min(Q.length - 1, i)); keep(); show(+n); const t = $('#exam').getBoundingClientRect().top; if (t < 0) scrollTo(0, 0); $('.exnav .btn:last-child').focus({ preventScroll: true }); },
    exjump: (i) => { Write.flush(); const d = +i - D.i; D.i = +i; keep(); show(d); scrollTo({ top: 0, behavior: 'smooth' }); },
    exend: () => { Speak.cut(); Write.flush(); const n = left(); if (!n) { finish(); return; } Dlg.open(`<div class="center">${Art.buddy('penguin')}<h2>Còn ${n} câu chưa làm</h2><p>Câu bỏ trống tính là sai. Bạn muốn nộp luôn không?</p><div class="row center"><button class="btn soft" data-act="exlack">Làm nốt</button><button class="btn" data-act="exsure">Nộp bài</button></div></div>`); },
    exlack: () => { Dlg.close(); D.i = Q.findIndex((_, i) => !off(i) && blank(i)); show(); scrollTo(0, 0); }, exsure: () => { Dlg.close(); finish(); },
    exall: (v) => { UI.set('exall', v === '1'); const y = scrollY; result(); scrollTo(0, y); }, exsay: (k) => Sound.play(k, false, '', k[0] === 't' ? .92 : 1),
  };
  const band = () => { const w = weekNow(), s = starsIn(w), d = load(), going = d && !d.done && d.a.some(v => v !== null); return `<section class="band">${Art.buddy('penguin')}<div><h2>Đề mô phỏng tuần ${w}</h2><p>${going ? `Bạn đang làm dở ${d.title[0].toLowerCase() + d.title.slice(1)}, câu ${d.i + 1}/${d.a.length}.` : s === 3 ? 'Đủ 3 sao rồi! Thứ Hai tới có đề mới.' : s ? 'Thi lại để lấy đủ 3 sao nào.' : '60 câu đủ nghe, nói, đọc, viết. Đúng từ 80% là được 3 sao.'}</p></div>${Fx.star3(s)}<a class="btn" href="#thi-tuan">${going ? 'Làm tiếp' : s ? 'Xem đề' : 'Xem đề thi'}</a></section>`; };
  return { page, band, alike, act, stop, mount, active: () => live, build, count, tally, orders, all, draw, weekNow, D: () => D, Q: () => Q };
})();
