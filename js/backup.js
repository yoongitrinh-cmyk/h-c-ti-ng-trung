/* Progress as one small file: save it here, load it on another device or on another copy of this site. Loading only ever adds. */
const Backup = (() => {
  const saver = () => window.claude?.use ? claude.use('downloads') : null; // inside Claude the page asks Claude to save the file
  const num = (v) => typeof v === 'number' && isFinite(v), day = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
  const rec = (...need) => (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(x => num(x) || day(x)) && need.every(k => num(v[k]));
  const keep = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^([a-z0-9-]{1,16}|[\u4e00-\u9fff]{1,8})$/i.test(k) && ok(v)));
  /* only what this site itself writes gets through, so a wrong or damaged file cannot break the saved progress */
  function read(text) {
    let x; try { x = JSON.parse(text); } catch { return null; } const d = x?.data; if (x?.app !== 'banhbao' || d?.v !== 1) return null;
    const o = { ...empty(), epoch: num(d.epoch) ? d.epoch : 0, done: keep(d.done, rec('s', 't')), w: keep(d.w, v => Array.isArray(v) && v.length === 3 && num(v[0]) && day(v[1]) && num(v[2])), fav: keep(d.fav, num), days: keep(d.days, rec()), ex: keep(d.ex, rec('c', 'n', 'k', 't')) };
    for (const f of ['sp', 'li', 're']) { const x = keep(d[f], rec('m', 'k', 't')); if (Object.keys(x).length) o[f] = x; } const wr = keep(d.wr, rec('t')); if (Object.keys(wr).length) o.wr = wr; return o;
  }
  /* when the last file was saved on this device, to know when to remind */
  const KEPT = KEY + 'kept', last = () => { try { return +localStorage.getItem(KEPT) || 0; } catch { return 0; } };
  const when = () => { const t = last(); return t ? `Lần sao lưu gần nhất trên máy này: ${new Date(t).toLocaleDateString('vi-VN')}.` : 'Bạn chưa sao lưu lần nào trên máy này.'; };
  const remind = () => Store.status === 'synced' || !Object.keys(S.done).length || Date.now() - last() < 14 * 864e5 ? '' : `<p class="wnote keepsoon"><span><b>Xoá dữ liệu trình duyệt sẽ mất tiến độ.</b> ${last() ? 'Đã hơn hai tuần bạn chưa sao lưu.' : 'Bạn chưa sao lưu lần nào.'}</span><button class="mini" data-act="keepsave">Sao lưu ngay</button></p>`;
  const say = (animal, b, small) => peek(`${Art.face(animal)}<div><b>${b}</b><small>${small}</small></div>`, 8000);
  const sum = () => `${Object.keys(S.done).length} bài đã học, ${allStars()} ngôi sao`;
  async function save() {
    const name = `tien-do-tieng-trung-${today()}.json`, data = JSON.stringify({ app: 'banhbao', at: new Date().toISOString(), data: S }), done = () => { try { localStorage.setItem(KEPT, Date.now()); } catch { } $('.keepsoon')?.remove(); say('pig', 'Đã tạo tệp sao lưu', `${sum()}. Bạn cất tệp ${name} ở nơi dễ tìm nhé.`); };
    if (window.claude?.use) {
      const d = await saver(); if (!d) return say('pig', 'Ở đây chưa tải tệp về được', 'Bạn mở trang này bằng Safari hoặc Chrome rồi bấm lại nhé.');
      try { await d.save({ filename: name, data }); done(); } catch (e) { if (e?.code !== 'declined') say('pig', 'Chưa lưu được tệp', 'Bạn đợi một chút rồi bấm lại, hoặc mở trang bằng Safari hay Chrome nhé.'); } return;
    }
    const f = new File([data], name, { type: 'application/json' });
    /* opened from the iPad home screen there is no download list, so use the share sheet there */
    if (navigator.standalone && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); done(); } catch { } return; }
    const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); done();
  }
  async function load(f) {
    if (!f) return; const x = f.size < 3e6 ? read(await f.text().catch(() => '')) : null;
    if (!x) return say('pig', 'Tệp này không dùng được', 'Bạn chọn đúng tệp có tên bắt đầu bằng “tien-do-tieng-trung” nhé.');
    const e = Math.max(S.epoch || 0, x.epoch); S = merge({ ...S, epoch: e }, { ...x, epoch: e }); Store.save(); drawStreak(); Main.draw(); say('pig', 'Đã khôi phục tiến độ', `Giờ bạn có ${sum()}.`);
  }
  document.addEventListener('change', e => { if (e.target.id === 'keepfile') { load(e.target.files[0]); e.target.value = ''; } });
  const box = () => { saver(); return `<div class="row keepbox"><button class="btn soft" data-act="keepsave">Sao lưu tiến độ</button><label class="btn soft">Khôi phục tiến độ<input class="vh" type="file" id="keepfile" accept=".json,application/json"></label></div>`; };
  return { box, when, remind, read, act: { keepsave: save } };
})();
