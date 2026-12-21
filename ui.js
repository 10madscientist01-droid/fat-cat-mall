// 界面。规则都在 core.js，这里只管画和手势
{
const D = window.CD, C = window.CC, G = window.GS, $ = q => document.getElementById(q), KEY = 'fat-cat-mall-v2', now = () => Date.now();
const KS = C.KS, MS = C.MS, app = $('app'), im = (n, c = '') => `<img src="img/${n}.webp" alt="" class="${c}">`, coin = '<i class="c"></i>';
const fmt = n => n >= 1e6 ? (n / 1e4).toFixed(0) + '万' : n.toLocaleString('zh-CN');
let s, sel = -1, look = -1, swap = 0, drag = null, tab = '', open = 0, kick = 0, known = {};
const fx = {}; let bk = { C: 0, M: 0, L: 0, b: [] }; // bk 进货单
try { s = JSON.parse(localStorage.getItem(KEY)) } catch (e) { }
const old = !!s; s = s ? C.revive(s, now()) : C.fresh(now());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) { } };
const snd = (k, ...a) => { try { G[k] && G[k](...a) } catch (e) { } };
const put = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h } };

// 小提示、飘字、弹窗
let tt; const toast = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2300) };
const at = (el, dx = .5, dy = .3) => { const r = el.getBoundingClientRect(), a = app.getBoundingClientRect(); return [r.left - a.left + r.width * dx, r.top - a.top + r.height * dy] };
const add = (cls, html, x, y, ms) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.left = x + 'px'; e.style.top = y + 'px'; app.append(e); if (ms) setTimeout(() => e.remove(), ms); return e };
const fly = (el, t) => { const [x, y] = at(el); add('fly', t, Math.max(8, Math.min(app.offsetWidth - 80, x - 24)), y, 1100) };
const modal = (html, cb) => { const e = document.createElement('div'); e.className = 'big'; e.innerHTML = `<div>${html}</div>`; app.append(e); e.addEventListener('click', v => { v.stopPropagation(); const b = v.target.closest('button'); if (b) { e.remove(); cb && cb(b.dataset.v); draw() } }); return e };

const isMat = C.isMat, icon = it => isMat(it) ? 'i_m' + it.k : 'i_' + C.id(it), name = it => isMat(it) ? D.MAT[it.k][0] : D.ITEM[C.id(it)][0], brand = it => D.BRANDS ? D.ITEM[C.id(it)][3] : '', full = it => (it.b ? brand(it) : '') + name(it), logo = it => D.BRANDS ? `<span class="bd2">${brand(it)}</span>` : '', tag = it => it.b ? logo(it) || '<span class="bd2">正品</span>' : '', pill = (t, on) => `<span class="t${on ? ' on' : ''}">${D.TAGS[t]}</span>`;
const slots = [...document.querySelectorAll('.slot')], ords = [...document.querySelectorAll('.ord')];
const catHTML = (cat, w, face) => `<div class="bob">${im('c_' + cat)}${w.P ? im(C.id(w.P)) : ''}${w.T ? im(C.id(w.T)) : ''}${im('f_' + face, 'fc')}${w.H ? im(C.id(w.H)) : ''}${w.B ? im(C.id(w.B)) : ''}</div>`;

const dia = '<svg class="dia" viewBox="0 0 24 22" aria-hidden="true"><path d="M6 1.5h12l5 7L12 21 1 8.5z" fill="#93d3e2" stroke="#3d6f86" stroke-width="2" stroke-linejoin="round"/><path d="M2.5 8.5h19M6.5 2.500l2.500 6 3 11 3-11 2.500-6M9 8.500l3-6 3 6" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.1"/></svg>';
function drawTop() {
  if (!$('gem')) { const b = document.createElement('button'); b.id = 'gem'; b.dataset.gem = 'p'; b.setAttribute('aria-label', '钻石充值'); $('coin').before(b) }
  put($('gem'), `${dia}${fmt(s.gem)}<i>+</i>`);
  const l = C.lv(s), a = D.REP[l - 1], b = D.REP[l], q = C.goal(s);
  put($('lv'), `口碑 <b>${l} 级</b><div class="bar"><i style="width:${b ? (s.rep - a) / (b - a) * 100 : 100}%"></i></div>`); put($('coin'), coin + fmt(s.coin)); $('coin').className = C.tight(s) ? 'low' : '';
  put($('goal'), q ? `<span>${q.t}</span>${q.done ? `<b class="go">领 ${q.r}</b>` : `<em>${q.n > 1 ? q.p + '/' + q.n + ' · ' : ''}奖 ${q.r}</em>`}` : '<span>目标都完成了，随便开着玩吧</span>');
}
function drawShop() {
  const d = s.decor;
  put($('bg'), [d > 0 ? 's_new' : 's_old', d > 5 ? 's_win' : 's_oldwin', d > 1 ? 's_mirror' : 's_oldmirror', d > 4 ? 's_shelf' : '', d > 2 ? 's_lamp' : 's_oldlamp', d > 3 ? 's_rug' : '', 's_g' + s.sign].filter(Boolean).map(n => im(n)).join(''));
  $('sign').textContent = C.sign(s)[4]; $('sign').className = 'g' + s.sign;
}
const fits = C.fits;
const knows = it => s.seen[C.id(it)] || s.cust.some(c => c && c.items && c.items.some(t => t.k === it.k && t.l === it.l)); // 没见过也没人要的货不剧透
// 店里的墙和店员：每类挂一件做过的最好的；上班的店员站后排，煤球睡着时点他就醒
let gladBy = {}; const LAY = (cat, f) => cat.map(n => im(n[0] === 'f' && f ? f : n)).join('');
function drawCrew() {
  if (!$('crew')) { for (const [t, id] of [['div', 'wall'], ['div', 'crew'], ['button', 'hot'], ['button', 'bulk']]) { const e = document.createElement(t); e.id = id; if (t === 'button') { e.dataset[id === 'hot' ? 'hot' : 'tab'] = id; $('shop').append(e) } else $('cats').before(e) } }
  const best = KS.map(k => [8, 7, 6, 5, 4, 3, 2].find(l => s.mk[k + l]) || 0);
  put($('wall'), KS.map((k, i) => best[i] ? im('i_' + k + best[i]) : '').join('')); $('wall').hidden = !best.some(Boolean);
  $('crew').className = 'n' + C.slots(s);
  put($('crew'), D.STF.filter(k => s.staff[k].lv && s.staff[k].on).map(k => { const nap = k === 'mei' && s.staff.mei.nap; return `<button data-crew="${k}" class="${k}" aria-label="${D.STAFF[k].name}"><div class="cat"><div class="bob">${LAY(D.STAFF[k].cat, nap ? 'f_blink' : gladBy[k] > now() ? 'f_happy' : 'f_n')}</div></div>${nap ? '<i>z Z</i>' : ''}</button>` }).join(''));
  $('hot').hidden = !s.hot; if (s.hot) put($('hot'), `今日流行<b>${D.TAGS[s.hot]}</b>`);
  const b = s.bulk && s.bulk.acc ? s.bulk : 0; $('bulk').hidden = !b; if (b) { const h = C.bulkHave(s); put($('bulk'), `同行订货<b>${b.done}/${b.n}</b>${h ? `<i>能交 ${Math.min(h, b.n - b.done)}</i>` : ''}`) }
}
// 猫老板：头像和店里是同一只
const bossHTML = f => im('c_' + s.boss.cat) + im('b_apron') + im('f_' + f, 'fc') + [...(s.boss.acc || '')].map(k => im('b_' + k)).join('');
let glad = 0; const cheer = () => { glad = now() + 1200 };
// 时钟跟着来客走，显示时慢慢追上去，不会跳
let clk = -1; const hm = m => Math.floor(m / 60) + ':' + String(Math.floor(m % 60)).padStart(2, '0');
const tickClock = () => { const t = C.clock(s); clk = clk < 0 || clk > t ? t : Math.min(t, clk + Math.max(1, Math.ceil((t - clk) / 12))) };
function drawBoss() {
  if (clk < 0) tickClock();
  put($('av'), bossHTML('n')); if (!$('boss').firstChild) $('boss').innerHTML = '<div class="cat"><div class="bob"></div></div>'; put($('boss').querySelector('.bob'), bossHTML(glad > now() ? 'happy' : 'n'));
  put($('day'), `<b>第 ${s.day} 天</b><span class="clk">${hm(clk)}</span><div class="bar"><i style="width:${(clk / 60 - D.HOURS[0]) / (D.HOURS[1] - D.HOURS[0]) * 100}%"></i></div>${s.debt ? `<em>欠 ${fmt(s.debt)}</em>` : '<small>看账本</small>'}`);
}
function drawCust() {
  const n = C.slots(s), it = drag ? drag.it : s.board[sel]; $('cats').className = $('desk').className = 'n' + n;
  slots.forEach((el, i) => {
    const c = s.cust[i], o = ords[i]; el.style.display = o.style.display = i < n ? '' : 'none'; if (i >= n) return;
    o.className = 'ord' + (c ? look === i ? ' look' : '' : ' no');
    if (!c) { put(el, ''); el._id = 0; el.classList.remove('can'); put(o, s.tin >= s.quo ? '没有客人了' : '等客人…'); return }
    const worn = Object.keys(c.wear).length, r = C.look(s, c), wow = fx['wow' + i] > now(), face = wow ? 'wow' : !worn || c.items && !r.all ? 'n' : r.mood === 'full' ? 'happy' : r.mood === 'ok' ? 'n' : 'bad';
    if (el._id !== c.id) { el._id = c.id; el.innerHTML = '<div class="cat in"></div>' }
    put(el.firstChild, catHTML(c.cat, c.wear, face)); el.classList.toggle('can', !!it && (c.items ? fits(c, it) : c.want.includes(it.k)));
    if (c.items) { put(o, customCard(c, i, r)); return }
    put(o, `<div class="tags">${c.min || c.max ? `<span class="t${r.lv ? ' on' : ''}">${c.min || c.max} 级${c.min ? '以上' : '以下'}</span>` : ''}${c.tags.map(t => pill(t, r.hit.includes(t))).join('')}</div><div class="want${c.want.length > 3 ? ' w4' : ''}">${c.want.map(k => { const t = c.want.length > 2 || n > 3 && c.want.length > 1 ? D.KIND[k][k === 'T' ? 1 : 0] : D.KIND[k]; return c.wear[k] ? `<b>${t}${c.want.length > 3 ? '' : '✓'}</b>` : `<span>${t}</span>` }).join('')}</div>` +
      (worn ? `<button class="deal ${r.mood === 'full' ? 'full' : ''}" data-deal="${i}">成交 ${fmt(r.pay)}</button>` : `<div>预算 ${coin} <strong>${fmt(c.budget)}</strong></div>`));
  });
}
// 点已接单客人的头像才弹出来：退定金，换一位。swap 记的是客人的 id
function drawSwap() {
  if (!$('swap')) { const d = document.createElement('div'); d.id = 'swap'; $('shop').append(d) } // 浏览器缓存了旧的 index.html 时补上
  const el = $('swap'), c = s.cust[look], on = c && c.acc && c.id === swap && !drag; el.hidden = !on; if (!on) return;
  const end = s.tin >= s.quo, short = s.coin < c.dep, poor = short && !end, sl = slots[look], W = $('shop').clientWidth, H = $('shop').clientHeight;
  put(el, `<button class="btn r" data-quit="${look}" ${poor ? 'disabled' : ''}>退定金 ${fmt(c.dep)}，${end ? '请回吧' : '换客人'}</button><small>${poor ? `钱不够退，还差 ${fmt(c.dep - s.coin)}` : end ? short ? `钱不够，差的 ${fmt(c.dep - s.coin)} 先记账` : '今天的客人来齐了，没人补位' : '新客人占今天一个名额'}</small>`);
  const x = sl.offsetLeft + sl.offsetWidth / 2, l = Math.max(5, Math.min(W - el.offsetWidth - 5, x - el.offsetWidth / 2));
  el.style.left = l + 'px'; el.style.bottom = Math.min(sl.offsetHeight - 6, H - el.offsetHeight - 4) + 'px'; el.style.setProperty('--x', x - l + 'px');
}
function customCard(c, i, r) {
  const it = c.items, pics = it.map(t => `<span class="pic${c.wear[t.k] ? ' got' : ''}">${im('i_' + C.id(t))}</span>`).join('');
  return `${c.br ? `<div class="mk br">${D.BRANDS ? brand(it[0]) : '要正品'}</div>` : '<div class="mk">定制</div>'}<div class="pics">${pics}</div>` + (!c.acc ? `<small class="tot">总价 ${fmt(c.budget)}</small><button class="deal take" data-take="${i}">接单 <small>定金</small>${fmt(c.dep)}</button>`
    : r.all ? `<button class="deal full" data-deal="${i}">交货 ${fmt(r.pay)}</button>` : `<div>尾款 ${coin} <strong>${fmt(r.pay)}</strong></div>`);
}
// 缝纫机占货架左下角，点一下选中（look = -2）；仓库占右下角，点一下打开
let mn = 0; // 正在看第几台缝纫机，和 look = -2 一起用
function machCell(i, g, on) {
  const n = C.machAt(s, i), w = C.ms(s)[n], busy = w.q.length, m = D.SEW[s.sew.lv], up = !n && m && C.can(s, m[4]), gk = g && !g.done ? g.k : '', ready = !busy && C.ready(s, n), lack = !busy && MS.some(k => w.in[k]) && C.sewLack(s, n)[0], it = w.q[0] || w;
  return `<div class="cell mach${look === -2 && mn === n ? ' sel' : on ? ' mg' : ''}${busy ? ' run' : ''}${gk === 'sew2' && up ? ' hint' : ''}" data-i="${i}">${im('i_sew')}<b>${im('i_' + it.k + it.l)}</b>${busy ? '<em><i></i></em>' : ''}${ready ? '<s class="lk go">可开工</s>' : lack ? `<s class="lk">缺${D.MAT[lack][0]}</s>` : up ? '<s class="up">↑</s>' : ''}</div>`;
}
function whCell(i, g, on) {
  const n = C.whN(s), full = n >= C.whCap(s), gk = g && !g.done ? g.k : '';
  return `<div class="cell whc${on ? ' mg' : ''}${gk === 'wh2' && C.can(s, D.WH[s.wh.lv][3]) ? ' hint' : ''}" data-i="${i}">${im('i_wh')}${full ? '<s>满了</s>' : ''}${n ? `<u>${n}</u>` : ''}</div>`;
}
const kinds = k => KS.filter(x => C.open(s, x) && D.RECIPE[x][k]).map(x => D.KIND[x]).join('、');
const where = m => s.board.some(b => b && b.k === m) ? `把${D.MAT[m][0]}拖过来` : s.mat[m] ? `${D.MAT[m][0]}在仓库里，去拿` : s.truck && s.truck.mat[m] ? `${D.MAT[m][0]}在路上了` : `${D.MAT[m][0]}没了，去进货`;
function machInfo() {
  const w = C.ms(s)[mn], o = C.need(w.k, w.l), busy = w.q.length, lack = C.sewLack(s, mn), it = w.q[0] || w, used = MS.filter(m => o[m] || w.in[m]), any = MS.some(m => w.in[m]);
  const tip = busy ? lack.length ? w.q[0].by ? '线团正在缝。想自己用，先把料备齐' : '正在缝，缝完这件就停' : `正在缝，下一件「${name(w)}」的料备好了` : lack.length ? where(lack[0]) : '材料齐了，可以开工';
  return `${im(icon(it), 'mi')}<div class="mc"><b>${name(it)}</b> ${it.l} 级<small>${tip}</small><p>${used.map(m => `<em class="${w.in[m] < (o[m] || 0) ? 'up' : ''}">${im('i_m' + m)}${w.in[m]}/${o[m] || 0}</em>`).join('')}</p></div>${any ? '<button class="btn q" data-unload="1">取出</button>' : ''}${!busy && !lack.length ? '<button class="btn go" data-start="1">缝一件</button>' : '<button class="btn" data-tab="sew">换样子</button>'}`;
}
const load = (i, n = C.which(s, s.board[i] && s.board[i].k)) => {
  const it = s.board[i], r = C.load(s, i, n), w = C.ms(s)[n]; look = -2; mn = n; sel = -1;
  if (r.err) { snd('no'); toast(r.err === 'full' ? `这一件的${name(it)}够了，${C.sewLack(s, n).length ? '还缺' + C.sewLack(s, n).map(m => D.MAT[m][0]).join('和') : w.q.length ? '等手上这件缝完' : '点「缝一件」开工'}` : '缝好的货不用再放进机器'); return }
  snd('put'); const e = $('board').querySelector(`[data-i="${C.mach(s) + n}"]`); if (e) fly(e, `${D.MAT[it.k][0]} +${r.n}`);
  if (r.turn) toast(`${D.MAT[it.k][0]}用来缝${D.KIND[w.k]}，换好样子了`); else if (r.lack.length) toast(`还缺${r.lack.map(m => D.MAT[m][0]).join('和')}`);
};
function drawBoard() {
  const N = C.cells(s), H = C.whc(s), src = drag ? drag.i : sel, it0 = s.board[src], lc = look >= 0 && s.cust[look], g = C.goal(s), gk = g && !g.done ? g.k : '', hint = gk === 'merge', kp = C.keep(s); let h = '';
  for (let i = 0; i < N; i++) {
    if (C.machAt(s, i) >= 0) { h += machCell(i, g, isMat(it0)); continue }
    if (i === H) { h += whCell(H, g, !!(drag && drag.on)); continue }
    const it = s.board[i], c = ['cell'], mt = isMat(it);
    if (it) {
      if (mt) c.push('mat');
      if (i === sel) c.push('sel'); else if (it0 && (C.canMerge(s, src, i) || C.canStack(s, src, i))) c.push('mg'); else if (!it0 && lc && fits(lc, it) && !lc.wear[it.k]) c.push('fit'); else if (!it0 && look === -2 && mt && C.sewLack(s, mn).includes(it.k)) c.push('fit');
      if (drag && drag.on && drag.i === i) c.push('lift'); if (fx['b' + i] > now()) c.push(fx['k' + i]); if (hint && it.l === 1 || gk === 'sew' && it.k === 'C' && !s.sew.q.length && !C.ready(s)) c.push('hint');
    }
    h += `<div class="${c.join(' ')}" data-i="${i}">${it ? im(icon(it)) + `<u${mt ? '' : ' class="lv"'}>${mt ? '×' + it.n : it.l}</u>${kp.has(i) ? '<s>定</s>' : it.b ? '<s class="b">牌</s>' : ''}${C.isHot(s, it) ? '<s class="ho">热</s>' : ''}` : ''}</div>`;
  }
  put($('board'), h); C.ms(s).forEach((w, n) => { const b = w.q.length && $('board').querySelector(`[data-i="${C.mach(s) + n}"] em i`); if (b) b.style.width = Math.max(0, Math.min(100, 100 - (w.end - now()) / C.sewTime(s, w.q[0].l) * 100)) + '%' });
}
// 车在路上：动画只在发车时建一次，按剩下的时间接着跑
let trip = {}; function drive() {
  const t = s.truck, all = t.end - t.t0; if (trip.t !== t.t0) trip = { t: t.t0, h: `<div class="road">${im('i_v_' + s.cart)}<style>.road img{animation-duration:${all}ms;animation-delay:${t.t0 - now()}ms}</style></div><div class="rt">${C.cart(s).name}拉着 ${t.box} 箱货<small>正在回来的路上</small></div>` };
  return trip.h;
}
const last = () => s.cust.filter(Boolean);
const say = c => c.br ? c.say.replace('@', full(c.items[0])) : c.say;
function drawInfo() {
  const it = s.board[sel], c = s.cust[look]; let h;
  if (isMat(it)) h = `<div><b>${name(it)}</b> ${it.n} ${D.MAT[it.k][1]}<small>能缝${kinds(it.k)}</small><small>拖到左下角的缝纫机上，放一件的量</small></div><button class="btn" data-load="1">放进<br>机器</button>`;
  else if (it) { const nx = !it.b && it.l < D.LMAX && { k: it.k, l: it.l + 1 }; h = `<div>${tag(it)}<b>${name(it)}</b><small>${C.tags(it).map(t => D.TAGS[t]).join('、')} · 值 ${fmt(C.val(it))}${C.isHot(s, it) ? ' · <span class="up">今日流行</span>' : ''}</small><small>${nx ? `两件合成${knows(nx) ? '「' + full(nx) + '」' : '更好的款式'}` : it.b ? '品牌正品，留给点名要它的客人' : '最高级了，镇店之宝'}</small></div><button class="btn q" data-dump="1">清仓<br>${C.dumpVal(it)}</button>` }
  else if (c && c.items) {
    const left = c.items.filter(t => !c.wear[t.k]), here = t => s.board.some(b => C.eq(b, t)), inWh = t => s.wh.m[C.key(t)];
    const need = left.map(t => { const n = C.lack(s, t); return `${full(t)}（${t.l} 级）：${here(t) ? '有货，拖过去' : inWh(t) ? '在仓库里，去拿出来' : c.br ? '去品牌店进一件' : C.ms(s).some(w => w.q.some(q => q.k === t.k && q.l === t.l)) ? '正在缝' : t.l <= C.sewTop(s) ? '缝一件就行' : n ? `机器直接缝不了，还差 ${n} 件${name({ k: t.k, l: 1 })}来合` : '料够了，两件两件合起来'}` });
    const buy = c.br && !here(c.items[0]) && !inWh(c.items[0]) && left.length, sew = !c.br && c.acc && C.todo(s).find(x => left.some(t => C.eq(t, x.t)));
    const p = c.br && C.offer(s, c.items[0]), money = `总价 ${fmt(c.budget)}${p ? `，进价 ${fmt(p)}，能赚 ${fmt(c.budget - p)}` : c.acc ? '' : `：定金 ${fmt(c.dep)}，尾款 ${fmt(c.budget - c.dep)}`}`;
    h = `<div>「${say(c)}」<small>${!c.acc || buy && p ? money : need.join('<br>') || '齐了，点「交货」'}</small></div>${!c.acc ? `<button class="btn q" data-bye="${look}">${s.tin >= s.quo ? '请回吧' : '婉拒'}</button>` : buy ? `<button class="btn" data-want="${look}">去买</button>` : sew ? `<button class="btn" data-pat="${sew.t.k}">去缝</button>` : ''}`;
  } else if (c) { const w = Object.keys(c.wear).length; h = `<div>「${say(c)}」<small>${w ? (C.look(s, c).hot ? `<span class="up">流行款多付 ${fmt(C.look(s, c).hot)}</span>。` : '') + '再点一下这只猫，把衣服脱回来' : '绿框里的货合心意，拖到猫身上试试'}</small></div>${w ? '' : `<button class="btn q" data-bye="${look}">${s.tin >= s.quo ? '请回吧' : '换一位'}</button>`}` }
  else if (look === -2) h = machInfo();
  else if (!s.shut && s.tin >= s.quo && last().length) h = `<div>今天的客人来齐了，招呼完店里这 ${last().length} 位就打烊<small>不想接的，点客人再点「请回吧」；接了做不出的，点客人头像退定金</small></div>`;
  else if (s.truck) h = drive();
  else if (s.inbox.length) h = `<div>门口还堆着 ${s.inbox.length} 件货<small>货架腾出空格就会搬进来</small></div>`;
  else if (C.ms(s).some(w => w.q.length)) h = `<div>缝纫机正在缝${C.ms(s).filter(w => w.q.length).map(w => `「${name(w.q[0])}」`).join('和')}<small>${C.ms(s).some(w => w.q.length && w.q[0].by) ? '线团在帮忙。你把料备齐的机器，他会让给你' : '缝完这件就停，可以先把下一件的材料放进去'}</small></div>`;
  else if (!s.prog.sew) h = '<div>把布料拖到左下角的缝纫机上，再点「缝一件」<small>点一下顾客，听听想要什么</small></div>';
  else if (s.staff.mei.nap) h = '<div>煤球躲在纸箱里睡着了<small>不叫醒的话，要睡好一会儿</small></div><button class="btn" data-wake="1">叫醒煤球</button>';
  else h = '<div>点一下顾客，听听想要什么<small>两件一样的货拖到一起，也能改成更好的款式</small></div>';
  put($('info'), h);
}
// 底栏按钮只建一次，之后只改角标，免得刷新时吃掉点击
$('nav').innerHTML = [['sup', 'i_v_1', '进货'], ['staff', 'i_staff', '店员'], ['decor', 'i_decor', '店铺'], ['dex', 'i_dex', '图鉴']].map(([k, i, n]) => `<button data-tab="${k}">${im(i)}${n}<i></i></button>`).join('');
const navs = Object.fromEntries([...$('nav').children].map(b => [b.dataset.tab, b]));
function drawNav() {
  const v = navs.sup.firstChild, vs = `img/i_v_${s.cart}.webp`; if (v.getAttribute('src') !== vs) v.src = vs;
  const nc = D.CARTS[s.cart], t = s.truck, g = C.goal(s), deco = D.DECOR[s.decor], left = t ? Math.max(1, Math.ceil((t.end - now()) / 1000)) : 0, w = g && !g.done ? g.k : '';
  const set = (k, b, hot) => { const e = navs[k].lastChild; if (e.textContent !== b) e.textContent = b; navs[k].classList.toggle('hint', !!hot) };
  set('sup', t ? left + ' 秒' : MS.some(k => C.canOwn(s, k)) ? '可买厂' : nc && C.can(s, nc[3]) ? '可换车' : '', (w === 'mat' || w === 'brand' && C.shopOpen(s, 'a') || /^cart/.test(w) && C.can(s, nc[3])) && !t);
  set('staff', s.staff.mei.nap ? '睡着了' : '', !!D.STAFF[w] && C.can(s, D.STAFF[w].cost));
  const ns = D.SIGNS[s.sign]; set('decor', deco && C.can(s, deco[1]) || ns && C.can(s, ns[1]) || !s.home && C.can(s, D.DAY.home) ? '可买' : '', w === 'decor' && C.can(s, deco[1]) || /^sign/.test(w) && C.can(s, ns[1]) || w === 'home' && C.can(s, D.DAY.home)); set('dex', '');
}
function draw() {
  if (sel >= 0 && !s.board[sel]) sel = -1; if (look >= 0 && !s.cust[look]) look = -1; s.held = drag ? drag.i : sel;
  drawTop(); drawShop(); drawCrew(); drawBoss(); drawCust(); drawSwap(); drawBoard(); drawInfo(); drawNav(); if (tab) drawSheet();
}

// 弹出页
const hearts = k => `<span class="ht">${[1, 2, 3].map(i => im(C.hearts(s, k) >= i ? 'i_heart' : 'i_heart0')).join('')}</span>`;
const face = (u, x = 'pcat') => `<div class="${x}">${LAY(u.cat)}</div>`;
// 进货单：先整理一遍，去掉装不下、买不到的。品牌货记成 [店, 第几样, 认货的记号]：店里换过货就按记号重新找，找不到就去掉，免得买成别的
const gid = g => g.k + g.l + '/' + g.p;
function basket() { for (const k of MS) bk[k] = Math.max(0, Math.min(bk[k], C.maxMat(s, k))); const cnt = {}; bk.b = bk.b.map(([i, j, g]) => { const a = C.shopOpen(s, i) && s.shop[i] || []; if (!a[j] || gid(a[j]) !== g) j = a.findIndex(x => gid(x) === g); return [i, j, g] }).filter(([i, j]) => j >= 0 && (cnt[i + j] = (cnt[i + j] || 0) + 1) <= s.shop[i][j].n); const g = {}; let r = C.gMax(s); for (const x in bk.g || {}) { const y = Math.min(bk.g[x], r, s.mill && s.mill.st[x] || 0); if (y > 0) { g[x] = y; r -= y } } bk.g = g; return { n: C.boxes(bk), c: C.cost(s, bk) } }
function goCard() {
  const { n, c } = basket(), cap = C.cap(s), v = C.cart(s);
  return `<div class="sup go2"><div class="row z">${im('i_v_' + s.cart, 'nv')}<span class="sp"><b>${n}/${cap} 箱</b> · ${v.secs} 秒<br>${n ? c ? `一共 ${coin} ${fmt(c)}` : '自己厂里的，不要钱' : s.mill ? '一箱：4 份材料、4 件自产成衣或 1 件品牌' : '一箱装 4 份材料或 1 件品牌货'}</span>${n ? '<button class="btn q" data-clear="1">清空</button>' : '<button class="btn q" data-help="1">帮我配</button>'}<button class="btn" data-go="1" ${n && !s.truck && n <= cap && s.coin >= c ? '' : 'disabled'}>${s.truck ? '车在路上' : n && s.coin < c ? '钱不够' : '出发'}</button></div></div>`;
}
const stepper = (k, n) => `<button class="st" data-q="${k}-" aria-label="少一箱">−</button><span class="num">${n}</span><button class="st" data-q="${k}+" aria-label="多一箱">+</button>`;
function supCard(k) {
  const u = D.SUP[k], f = s.fac[k], x = s.sup[k], turn = Math.floor(s.pt / 75000), [mn, un] = D.MAT[k], have = `${im('i_m' + k, 'mt')}<b>${mn}</b> 有 ${C.matN(s, k)}/${C.matCap(s)} ${un}`;
  if (f) {
    const d = D.FAC[f.lv], nx = D.FAC[f.lv + 1], cost = C.facCost(k, f.lv + 1);
    return `<div class="sup"><div class="h">${im('i_fac')}<div><h3>${u.factory}</h3><div>${f.lv} 级 · 每 ${d.t} 秒出一${un}${mn}<br>每天电费 ${d.power}</div><p class="say">${u.who}：${u.boss[turn % u.boss.length]}</p></div></div>
    <div class="row"><span class="sp">${have}<br><span class="dn">厂里存着 ${f.n}/${d.max}，不要钱</span><br><small>不够的从外面补，${C.price(s, k)} 一${un}</small></span>${stepper(k, bk[k])}</div>
    <div class="row"><span class="sp">${f.sell ? `正在批发，每${un}赚 ${C.facPay(k, f.lv)}，今天卖出 ${f.sold || 0}/${d.whole}` : `用不完的可以批发，每${un}赚 ${C.facPay(k, f.lv)}`}</span><button class="btn q" data-sell="${k}">${f.sell ? '改成自己用' : '改成批发'}</button></div>
    ${nx ? `<div class="own"><span>升到 ${f.lv + 1} 级：每 ${nx.t} 秒出一${un}，能存 ${nx.max}<br>批发每${un}赚 ${C.facPay(k, f.lv + 1)}，一天最多 ${fmt(nx.whole)} ${un}<br>每天电费 ${d.power} → ${nx.power}</span><button class="btn r" data-facup="${k}" ${C.can(s, cost) ? '' : 'disabled'}>${coin} ${fmt(cost)}</button></div>` : ''}</div>`;
  }
  const p = C.price(s, k), q = x.f, ls = q < 1 ? u.low : q > 1 ? u.high : u.mid, h = C.hearts(s, k);
  return `<div class="sup"><div class="h">${face(u)}<div><h3>${u.shop}</h3>${hearts(k)}<p class="say">${x.n ? ls[turn % ls.length] : u.hi}</p></div></div>
  <div class="row"><span class="sp">${have}<br><span class="${q < 1 ? 'dn' : q > 1 ? 'up' : ''}">${coin} ${p} 一${un}${q < 1 ? '，便宜' : q > 1 ? '，涨价' : ''}</span></span>${stepper(k, bk[k])}</div>
  <div class="own"><span>${h < 3 ? `再进 ${u.need[2] - x.n} ${un}混到三颗心，才肯卖厂` : `${u.who}愿意把厂卖给你了`}</span><button class="btn r" data-own="${k}" ${C.canOwn(s, k) ? '' : 'disabled'}>买断 ${fmt(u.buy)}</button></div></div>`;
}
const wantB = g => (s.cust.find(c => c && c.br && c.acc && !c.wear[g.k] && C.eq(c.items[0], { ...g, b: 1 }) && !s.board.some(b => C.eq(b, c.items[0]))) || {}).budget || 0;
function shopCard(i) {
  const u = D.SHOPS[i]; if (!C.shopOpen(s, i)) return `<div class="sup"><div class="h">${face(u, 'pcat gray')}<div><h3>${u.shop}</h3><p class="say">口碑到 ${u.lv} 级，才愿意给你供货。</p></div></div></div>`;
  return `<div class="sup"><div class="h">${face(u)}<div><h3>${u.shop}</h3><p class="say">${u.who}：${s.prog.brand ? u.say[Math.floor(s.pc / 2) % u.say.length] : u.hi1}</p></div></div>
  <div class="goods">${(s.shop[i] || []).map((g, j) => { const on = bk.b.filter(x => x[0] === i && x[1] === j).length; return `<button data-pick="${i}${j}" class="${on ? 'on' : ''}" ${g.n ? '' : 'disabled'}>${wantB(g) ? `<s>有人付 ${fmt(wantB(g))}</s>` : ''}${im('i_' + g.k + g.l)}${logo(g)}<span>${name(g)}</span><em>${g.n ? `${coin} ${fmt(g.p)}` : '卖完了'}</em><u>${g.l}</u></button>` }).join('')}</div></div>`;
}
// 缝纫机
// 仓库里的材料，点一下拿一叠到货架
const matRow = () => `<div class="mats">${MS.map(k => `<button data-fetchm="${k}" ${s.mat[k] ? '' : 'disabled'}>${im('i_m' + k)}<span>${D.MAT[k][0]}<br><b>${s.mat[k]}</b></span></button>`).join('')}</div>`;
// 缝纫机的大窗口：每类一张卡，左右翻级别；view 是正翻到几级，点「缝这个」才算数
let view = {};
const vlv = k => view[k] || (k === C.ms(s)[mn].k ? C.ms(s)[mn].l : C.patLv(s, k, mn));
function sewCard(k) {
  if (!C.open(s, k)) return `<div class="sup pc no"><h3>${D.KIND[k]}</h3><p>口碑到 ${D.KLV[k]} 级，<br>客人才会要。</p></div>`;
  const w = C.ms(s)[mn], lv = s.sew.lv, top = C.sewTop(s), l = vlv(k), lock = l > top, it = { k, l }, o = C.need(k, l), on = w.k === k && w.l === l, td = C.todo(s).find(x => x.t.k === k);
  return `<div class="sup pc${on ? ' on' : ''}">${td ? `<s>定制要 ${td.t.l} 级</s>` : ''}<div class="pv"><button data-lv="${k}-" ${l > 1 ? '' : 'disabled'} aria-label="低一级">‹</button>${lock && !knows(it) ? '<i>?</i>' : im(icon(it), lock ? 'gray' : '')}<button data-lv="${k}+" ${l <= top && l < D.LMAX ? '' : 'disabled'} aria-label="高一级">›</button></div>
  <h3>${lock && !knows(it) ? '新款' + D.KIND[k] : name(it)}</h3><p>${l} 级 · 值 ${fmt(C.val(it))}${lock ? '' : ` · ${Math.round(C.sewTime(s, l) / 100) / 10} 秒`}</p>
  <p class="nd">${MS.filter(x => o[x]).map(x => `<em class="${C.matN(s, x) < o[x] ? 'up' : ''}">${im('i_m' + x)}${o[x]}</em>`).join('')}</p>
  ${lock ? `<button class="btn q" disabled>${l <= D.SEW[lv - 1][3] ? '先扩仓库' : `要换${D.SEW[lv] ? D.SEW[lv][0] : '机器'}`}</button>` : on && C.ready(s, mn) ? `<button class="btn go" data-start="1" ${w.q.length ? 'disabled' : ''}>${w.q.length ? '等手上这件' : '缝一件'}</button>` : `<button class="btn${on ? ' q' : ''}" data-pat="${k}${l}">${on ? '放材料' : '选这个'}</button>`}</div>`;
}
function sewSheet() {
  const w = C.ms(s)[mn], lv = s.sew.lv, m = D.SEW[lv - 1], n = D.SEW[lv], any = MS.some(k => w.in[k]), two = !!s.sew2;
  return `${debtCard()}${two ? `<div class="seg">${['左边这台', '右边这台'].map((t, i) => `<button data-mn="${i}" class="${mn === i ? 'on' : ''}">${t}${C.ms(s)[i].q.length ? '（在缝）' : ''}</button>`).join('')}</div>` : ''}<p class="hint2">选好样子，把材料拖到缝纫机上，再点「缝一件」</p><div class="pcs">${KS.map(sewCard).join('')}</div>
  <div class="sup"><div class="h">${im('i_sew')}<div><h3>${m[0]}${two ? ' ×2' : ''}</h3>${m[1]} 秒一件 · 直接缝到 ${m[3]} 级<p class="say">${m[5]}</p></div></div>
  ${any ? `<div class="row"><span class="sp">机器里：${MS.filter(k => w.in[k]).map(k => `${D.MAT[k][0]} ${w.in[k]}`).join('、')}</span><button class="btn q" data-unload="1">取出材料</button></div>` : ''}
  ${two ? '' : `<div class="own"><span><b>再买一台</b><br>两台一起缝，占货架一格</span><button class="btn r" data-sewbuy="1" ${C.can(s, D.SEW2) ? '' : 'disabled'}>${coin} ${fmt(D.SEW2)}</button></div>`}
  ${n ? `<div class="own"><span>${two ? '两台都' : ''}换成<b>${n[0]}</b><br>${n[1]} 秒一件，直接缝到 ${n[3]} 级</span><button class="btn r" data-sewup="1" ${C.can(s, n[4]) ? '' : 'disabled'}>${coin} ${fmt(n[4])}</button></div>` : ''}</div>`;
}
function whSheet() {
  const w = D.WH[s.wh.lv - 1], n = D.WH[s.wh.lv], N = C.whN(s), ks = Object.keys(s.wh.m).sort((a, b) => KS.indexOf(a[0]) - KS.indexOf(b[0]) || a[1] - b[1] || a.length - b.length);
  return `${debtCard()}<div class="sup"><div class="h">${im('i_wh')}<div><h3>${w[0]}</h3>放了 <b>${N}/${w[1]}</b> 件货<br>每种材料最多放 ${w[2]} 份<p class="say">把货或材料拖到右下角的仓库，就能收进来。</p></div></div>${matRow()}
  ${n ? `<div class="own"><span>扩建成<b>${n[0]}</b><br>放 ${n[1]} 件货、${n[2]} 份材料</span><button class="btn r" data-whup="1" ${C.can(s, n[3]) ? '' : 'disabled'}>${coin} ${fmt(n[3])}</button></div>` : '<div class="own"><span>这间店的仓库已经到顶了，再大就得开分店了。</span></div>'}</div>
  <div class="sup"><div class="row z"><span class="sp">${N ? '点一下，拿一件到货架上' : '还是空的'}</span><button class="btn q" data-tidy="1">收起用不上的</button></div>${N ? `<div class="goods">${ks.map(x => { const it = C.unkey(x); return `<button data-fetch="${x}">${im('i_' + it.k + it.l)}${tag(it)}<span>${name(it)}</span><em>×${s.wh.m[x]}</em><u>${it.l}</u></button>` }).join('')}</div>` : ''}</div>`;
}
function cartCard() {
  const c = C.cart(s), n = D.CARTS[s.cart];
  return `<div class="sup"><div class="h">${im('i_v_' + s.cart)}<div><h3>${c.name}</h3>一趟 <b>${C.cap(s)}</b> 箱 · ${c.secs} 秒<p class="say">${c.say}</p></div></div>
  ${n ? `<div class="own">${im('i_v_' + (s.cart + 1), 'nv')}<span>换成<b>${n[0]}</b><br>多拉 ${n[1] - c.cap} 箱，快 ${c.secs - n[2]} 秒</span><button class="btn r" data-cart="1" ${C.can(s, n[3]) && !s.truck ? '' : 'disabled'}>${s.truck ? '车在路上' : coin + ' ' + fmt(n[3])}</button></div>` : ''}</div>`;
}
const debtCard = () => s.debt ? `<div class="sup owe"><div class="row z"><span class="sp"><h3>还欠 ${fmt(s.debt)}</h3>还清以前，装修、换车、换机器、扩仓库、雇人、买厂、买房产都先停着。</span><button class="btn r" data-repay="1" ${s.coin ? '' : 'disabled'}>还 ${fmt(Math.min(s.debt, s.coin))}</button></div></div>` : '';
function signCard() {
  const c = C.sign(s), n = D.SIGNS[s.sign];
  return `<div class="sup"><h3>门头：${c[0]}</h3>${c[5]}。现在平均每天来 <b>${C.quota(s)}</b> 位客人${C.quota(s) > s.qm ? '（明天起）' : ''}，有时多几位，有时少几位。
  ${n ? `<div class="own"><span>换成<b>${n[0]}</b><br>每天多来 ${n[2] - c[2]} 位，进店也更快${n[6] ? '<br><b>能同时多接待 1 位</b>' : ''}</span><button class="btn r" data-sign="1" ${C.can(s, n[1]) ? '' : 'disabled'}>${coin} ${fmt(n[1])}</button></div>` : ''}</div>`;
}
function areaCard() {
  const n = C.slots(s), t = [s.decor < 3 && '挂两盏暖灯', s.sign < 3 && '红雨棚', s.sign < 5 && '金字大门头'].filter(Boolean);
  return `<div class="sup"><h3>店面 ${D.AREA[0]} 平米</h3>现在能同时接待 <b>${n}</b> 位，站满是 ${C.SEATS} 位。<div class="seat">${Array.from({ length: C.SEATS }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>${t.length ? `店还有点破，客人不爱挤进来。${t.map(x => `「${x}」`).join('、')}各能多接待 1 位。` : '已经站满啦，想接待更多，得等开分店。'}</div>`;
}
const homeCard = () => `<div class="sup"><div class="row z"><span class="sp"><h3>店铺房产</h3>${s.home ? '房产证上是你的爪印，再也不用交房租。' : `现在是租的，每天房租 ${D.DAY.rent}。买下来就不用再交了。`}</span>${s.home ? '<b class="dn">是你的了</b>' : `<button class="btn r" data-home="1" ${C.can(s, D.DAY.home) ? '' : 'disabled'}>${coin} ${fmt(D.DAY.home)}</button>`}</div></div>`;
// 账本
const line = (n, v, c = '') => v ? `<div class="ln ${c}"><span>${n}</span><b>${v > 0 ? '+' : '−'}${fmt(Math.abs(v))}</b></div>` : '';
const inLines = L => line('卖成衣', L.sale) + line('定制工钱', L.made) + line('同行订货', L.bulk) + line('退定金', -(L.back || 0)) + line('接扣子小费', L.tip) + line('工厂批发', L.whole) + line('清仓', L.dump) + line('目标奖励', L.gift) + line('钻石兑换', L.gem) + line('进货', -(L.buy || 0)) + line('装修和添置', -(L.inv || 0));
const costLines = c => line('房租', -c.rent) + line('电费', -c.power) + line('奶油的工资', -c.nai) + line('煤球的工资', -c.mei) + line('线团的工资', -c.cai);
const sumOf = L => ['sale', 'made', 'bulk', 'tip', 'whole', 'dump', 'gift', 'gem'].reduce((a, k) => a + (L[k] || 0), 0) - (L.buy || 0) - (L.inv || 0) - (L.back || 0);
let night = 0; function settle() {
  if (night || !s.bill) return; night = 1; const b = s.bill, L = b.led, net = sumOf(L) - b.cost.sum, back = (L.debt || 0) + Math.max(0, Math.min(b.old, b.pay - b.cost.sum)); shut();
  modal(`<h2>第 ${b.day} 天打烊</h2><p>来了 ${b.n} 位客人，${L.full || 0} 位满意得不得了</p><div class="lns">${inLines(L)}${costLines(b.cost)}<div class="ln all"><span>今天${net >= 0 ? '赚了' : '亏了'}</span><b>${fmt(Math.abs(net))}</b></div>${line('另外还了旧账', -back)}</div>${s.hot2 ? `<p class="hotp">明天流行 ${pill(s.hot2, 1)}<br>带这个的成衣多卖三成</p>` : ''}${b.debt ? `<p class="say">${s.home ? '' : '房东：'}还差 ${fmt(b.debt)}，先记着，明天一起还。${s.coin > 0 ? `手里的 ${fmt(s.coin)} 块留给你进货。` : ''}</p>` : ''}<button class="btn">开始第 ${b.day + 1} 天</button>`, () => { night = 0; C.nextDay(s, now()); save(); snd('ready') });
  snd(net >= 0 ? 'win' : 'no');
}
// 大型纺织机：选样子、选件数、开工；做好的点一下装上车
let mp = { k: 'T', l: 1, n: 0 };
const millQs = d => [d[3] / 4, d[3] / 2, d[3]];
function millPage() {
  const w = s.mill, n = D.MILL[(w ? w.lv : 0) + 1], c = C.millCost(s), about = d => `一批最多 ${d[3]} 件，${d[2]} 秒一件<br>能做到 ${d[1]} 级，比缝纫机省料 ${d[8] * 100}%<br>每天电费 ${d[6]}`;
  if (!w) return `<div class="sup"><div class="h">${im('i_mill')}<div><h3>${n[0]}</h3>${about(n)}<p class="say">${n[7]}</p></div></div><div class="own"><span>装在自己的布料厂里，一次做一大批成衣，再拉回店里卖，或者交给来订货的同行。</span><button class="btn r" data-mup="1" ${C.can(s, c) ? '' : 'disabled'}>${coin} ${fmt(c)}</button></div></div>`;
  const d = D.MILL[w.lv], q = w.q, N = C.millN(s), room = d[4] - N, b = s.bulk && s.bulk.acc ? s.bulk : 0, bl = b ? b.n - b.done - C.bulkHave(s) - (q && C.eq(q, b) ? q.n - q.done : 0) : 0; let h;
  if (!C.open(s, mp.k)) mp.k = 'T'; mp.l = Math.max(1, Math.min(d[1], mp.l)); if (!mp.fit && !millQs(d).includes(mp.n)) mp.n = d[3] / 2;
  if (q) { const left = Math.max(1, Math.ceil(((q.n - q.done) * C.millTime(s, q.l) - (now() - w.t)) / 1000)); h = `<div class="row">${im('i_' + C.id(q), 'nv')}<span class="sp">正在织<b>${name(q)}</b> ${q.done}/${q.n}<div class="bar"><i style="width:${q.done / q.n * 100}%"></i></div>还要 ${left > 60 ? Math.ceil(left / 60) + ' 分钟' : left + ' 秒'}</span></div>` }
  else {
    const it = { k: mp.k, l: mp.l }, o = C.millNeed(s, mp.k, mp.l, mp.n), pay = C.millPay(s, mp.k, mp.l, mp.n);
    h = `${bl > 0 && b.l <= d[1] && room > 0 ? `<button class="btn fit" data-mfit="1">按同行的单子来：${name(b)} ${Math.min(bl, d[3], room)} 件</button>` : ''}<div class="seg k4">${KS.filter(k => C.open(s, k)).map(k => `<button data-mk="${k}" class="${mp.k === k ? 'on' : ''}">${D.KIND[k]}</button>`).join('')}</div>
    <div class="row z">${im('i_' + C.id(it), 'nv')}<span class="sp"><b>${name(it)}</b><br>${mp.l} 级 · 值 ${fmt(C.val(it))}</span><button class="st" data-ml="-" ${mp.l > 1 ? '' : 'disabled'} aria-label="低一级">−</button><button class="st" data-ml="+" ${mp.l < d[1] ? '' : 'disabled'} aria-label="高一级">+</button></div>
    <div class="seg k4 mt9">${mp.fit ? `<button class="on">${mp.n} 件</button>` : ''}${millQs(d).map(x => `<button data-mq="${x}" class="${!mp.fit && mp.n === x ? 'on' : ''}">${x} 件</button>`).join('')}</div>
    <div class="row z"><span class="sp">用料 ${MS.filter(m => o[m]).map(m => `${im('i_m' + m, 'mt')}${fmt(o[m])}`).join(' ')}<br>${pay ? `厂里的料不够，外面补要 ${coin} ${fmt(pay)}` : '料都是自己厂里的，不要钱'}</span><button class="btn" data-mgo="1" ${mp.n <= room && s.coin >= pay ? '' : 'disabled'}>${mp.n > room ? '成衣库满了' : s.coin < pay ? '钱不够' : '开工'}</button></div>`;
  }
  const ks = Object.keys(w.st).sort((x, y) => KS.indexOf(x[0]) - KS.indexOf(y[0]) || x[1] - y[1]);
  return `<div class="sup"><div class="h">${im('i_mill')}<div><h3>${d[0]}</h3>${about(d)}<p class="say">${d[7]}</p></div></div>${h}</div>
  <div class="sup"><h3>厂里的成衣 ${N}/${d[4]}</h3>${N ? `点一下装一箱，车会拉回店里的仓库（还放得下 ${C.gMax(s)} 件）<div class="goods">${ks.map(x => { const it = C.unkey(x), on = bk.g && bk.g[x]; return `<button data-gar="${x}" class="${on ? 'on' : ''}">${im('i_' + x)}<span>${name(it)}</span><em>${on ? `装 ${on}/` : '×'}${w.st[x]}</em><u>${it.l}</u></button>` }).join('')}</div>` : '还没有，先开工吧'}</div>
  ${n ? `<div class="sup"><div class="row z"><span class="sp"><h3>${n[0]}</h3>${about(n)}</span><button class="btn r" data-mup="1" ${C.can(s, c) ? '' : 'disabled'}>${coin} ${fmt(c)}</button></div></div>` : ''}`;
}
// 同行批量订货
const bulkSum = b => `${im('i_' + C.id(b))}<h2>${name(b)} × ${b.n}</h2><p>${b.l} 级 · 每件 ${coin} ${fmt(b.price)}（平时值 ${fmt(C.val(b))}）<br>一共 ${coin} ${fmt(b.price * b.n)}，交齐再给 ${fmt(b.gift)} 红包</p>`;
function bulkPage() {
  const b = s.bulk, p = D.PEER[b.p], h = Math.min(C.bulkHave(s), b.n - b.done), left = b.n - b.done, m = s.mill && b.l <= D.MILL[s.mill.lv][1], cai = C.caiOn(s) && b.l <= C.caiMax(s);
  return `<div class="sup"><div class="h">${face(p)}<div><h3>${p.shop}</h3><p class="say">${p.who}：${b.done ? '不急不急，我先喝口茶。' : p.say}</p></div></div>
  <div class="row">${im('i_' + C.id(b), 'nv')}<span class="sp"><b>${name(b)}</b>，${b.l} 级<div class="bar"><i style="width:${b.done / b.n * 100}%"></i></div>交了 ${b.done}/${b.n} 件，每件 ${coin} ${fmt(b.price)}</span></div>
  <div class="row"><span class="sp">${h ? `手上有 ${h} 件能交${h === left ? `，交齐另有 ${fmt(b.gift)} 红包` : ''}` : '手上没有能交的'}<br><small>货架、仓库${s.mill ? '、厂里' : ''}的都算</small></span><button class="btn" data-give="1" ${h ? '' : 'disabled'}>${h ? `交 ${h} 件` : '交货'}</button></div></div>
  <div class="sup"><h3>怎么做得快</h3>${s.mill ? m ? '布料厂的纺织机一次能做一大批。' : `纺织机现在只能做到 ${D.MILL[s.mill.lv][1]} 级，这批用缝纫机做。` : `用缝纫机一件件缝就行。${s.fac.C ? '布料厂里可以装大型纺织机，一次做一大批，在「进货」里买。' : '以后有了自己的布料厂，可以装大型纺织机。'}`}${cai ? '<br>线团备完自己的单子，也会帮忙缝。' : ''}
  <div class="row">${m ? '<button class="btn" data-tomill="1">去纺织机</button>' : ''}<button class="btn${m ? ' q' : ''}" data-tosew="1">去缝纫机</button><span class="sp"></span><button class="btn q" data-nobulk="1">不做了</button></div></div><p class="hint2">没有期限，做好多少交多少。不占每天的客人名额。</p>`;
}
const askBulk = () => { const b = s.bulk, p = D.PEER[b.p]; snd('ready'); const e = modal(`${face(p, 'bigcat')}<p class="say">${p.who}（${p.shop}）：${p.say}</p>${bulkSum(b)}<p>不限时间，做好多少交多少</p><div class="two"><button class="btn q">这次算了</button><button class="btn" data-v="1">接下</button></div>`, v => { if (s.bulk !== b) return; if (v) { b.acc = 1; snd('coin'); toast('接下了，点店里的「同行订货」牌子交货') } else { s.bulk = null; snd('tap') } save() }); e.classList.add('ask') };
let part = 'f', gp = 'p';
const SHEET = {
  gem: () => ['钻石小铺', `<div class="gm"><span>${dia}<b>${fmt(s.gem)}</b></span><span>${coin}<b>${fmt(s.coin)}</b></span></div><div class="seg">${[['p', '充值'], ['x', '换猫币']].map(([k, n]) => `<button data-gem="${k}" class="${gp === k ? 'on' : ''}">${n}</button>`).join('')}</div>` + (gp === 'p'
    ? `<div class="pays">${D.PAY.map((p, i) => `<button data-order="${i}">${p[3] ? `<u>${p[3]}</u>` : ''}<span class="pile">${dia.repeat([1, 2, 3, 5][i])}</span><b>${fmt(p[2])} 钻石</b><small>${p[0]}</small><em>¥${p[1]}</em></button>`).join('')}</div>${s.saved ? `<p class="say">老佛爷已经帮你付了 ¥${fmt(s.saved)}</p>` : ''}`
    : D.EX.map(([g, c], i) => `<div class="sup"><div class="row z"><span class="sp exr">${coin}<b>${fmt(c)}</b> 猫币</span><button class="btn${s.gem >= g ? '' : ' q'}" data-ex="${i}">${dia} ${fmt(g)}</button></div></div>`).join(''))],
  bill: () => { const c = C.costs(s); return [`第 ${s.day} 天账本`, `${debtCard()}<div class="sup"><h3>到现在为止</h3>${inLines(s.led) || '还没开张呢'}</div><div class="sup"><h3>今晚打烊要交</h3>${costLines(c)}<div class="ln all"><span>一共</span><b>${fmt(c.sum)}</b></div>${s.debt ? line('加上欠的', -s.debt) : ''}${C.tight(s) ? `<div class="ln lack"><span>现在的钱还差</span><b>${fmt(C.due(s) - s.coin)}</b></div>` : ''}</div>${s.hot ? `<div class="sup">今天流行 ${pill(s.hot, 1)}，带这个的成衣，每件多卖三成。定制和指定品牌的不算。</div>` : ''}<div class="sup">今天来过 ${s.tin}/${s.quo} 位客人。平均每天 ${C.quota(s)} 位，有多有少，门头越好，来的客人越多。</div>${homeCard()}`] },
  sup: () => ['进货', debtCard() + goCard() + `<div class="seg">${[['f', '材料工厂'], ...s.fac.C ? [['m', '纺织机']] : [], ['b', '品牌店'], ['c', '换车']].map(([k, n]) => `<button data-part="${k}" class="${part === k ? 'on' : ''}">${n}</button>`).join('')}</div>` + (part === 'm' && s.fac.C ? millPage() : part === 'f' || part === 'm' ? MS.map(supCard).join('') : part === 'b' ? Object.keys(D.SHOPS).map(shopCard).join('') : cartCard())],
  sew: () => ['缝纫', sewSheet()],
  bulk: () => ['同行订货', bulkPage()],
  wh: () => ['仓库', whSheet()],
  staff: () => ['店员', debtCard() + D.STF.map(k => { const d = D.STAFF[k], p = s.staff[k], c = p.lv ? d.up : d.cost; return `<div class="sup"><div class="h">${face(d)}<div><h3>${d.name} · ${d.job}${p.lv > 1 ? '（熟手）' : ''}</h3>日薪 ${coin} ${D.DAY.wage[k][p.lv || 1]}<p class="say">${d.desc}</p></div></div><div class="row"><span class="sp" ${p.lv === 1 ? 'style="flex-basis:100%"' : ''}>${p.lv === 1 ? `培训：${d.up2}，日薪涨到 ${D.DAY.wage[k][2]}` : p.lv > 1 ? '已经是熟手了' : ''}</span>${p.lv ? `<button class="btn q" data-on="${k}">${p.on ? '先歇着' : '去干活'}</button>` : ''}${p.lv < 2 ? `<button class="btn r" data-hire="${k}" ${C.can(s, c) ? '' : 'disabled'}>${p.lv ? '培训' : '雇'} ${coin} ${fmt(c)}</button>` : ''}</div>${k === 'cai' && p.lv ? caiList() : ''}</div>` }).join('')],
  decor: () => ['店铺', debtCard() + areaCard() + signCard() + homeCard() + D.DECOR.map(([n, c, e], i) => `<div class="sup"><div class="row z"><span class="sp"><h3>${i <= s.decor ? n : '装完上一步再说'}</h3>${i <= s.decor ? e : ''}</span>${i < s.decor ? '<b class="dn">装好了</b>' : i === s.decor ? `<button class="btn r" data-deco="1" ${C.can(s, c) ? '' : 'disabled'}>${coin} ${fmt(c)}</button>` : ''}</div></div>`).join('')],
  dex: () => ['图鉴', KS.map(k => `<h3 class="dh">${D.KIND[k]}</h3><div class="dex">${[1, 2, 3, 4, 5, 6, 7, 8].map(l => s.seen[k + l] ? `<div>${im('i_' + k + l)}${logo({ k, l })}<b>${name({ k, l })}</b><br>${C.tags({ k, l }).map(x => D.TAGS[x]).join(' ')}</div>` : '<div class="un">?</div>').join('')}</div>`).join('')],
  menu: () => ['菜单', `<div class="sup"><h3>我的猫老板</h3><div class="furs">${D.CATS.map(c => `<button data-fur="${c}" class="${s.boss.cat === c ? 'me' : ''}" aria-label="换毛色">${im('c_' + c)}${im('f_n')}</button>`).join('')}</div><div class="row">${[['g', '眼镜'], ['f', '小花'], ['t', '领结'], ['', '都不戴']].map(([k, n]) => `<button class="btn ${(k ? (s.boss.acc || '').includes(k) : !s.boss.acc) ? '' : 'q'}" data-acc="${k}">${n}</button>`).join('')}</div></div><div class="sup"><h3>声音</h3>${[['vm', '背景音乐'], ['vs', '音效']].map(([k, n]) => `<div class="vol"><span>${n}</span><input type="range" min="0" max="100" step="5" data-vol="${k}" value="${s[k]}" style="--v:${s[k]}%" aria-label="${n}音量"><b>${s[k] || '关'}</b></div>`).join('')}${G.canLoud ? `<div class="row"><span class="sp">手机调成静音时也出声</span><button class="sw" role="switch" aria-checked="${s.loud ? 'true' : 'false'}" aria-label="手机调成静音时也出声" data-loud="1"></button></div>` : ''}</div><div class="sup"><div class="row z"><span class="sp"><h3>存档备份</h3>换手机、删图标以前，先存一份</span><button class="btn" data-backup="1">备份 / 恢复</button></div></div>`]
};
let press = 0; $('sheet').addEventListener('pointerdown', () => { press = 1 }); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => setTimeout(() => { press = 0 }, 60));
function drawSheet() {
  if (tab === 'bulk' && !(s.bulk && s.bulk.acc)) return shut();
  const el = $('sheet'), [t, h] = SHEET[tab]();
  if (el._tab !== tab) { el._tab = tab; el.innerHTML = '<div class="pan"><h2><span></span><button data-x="1">关闭</button></h2><div class="bd"></div></div>' }
  el.hidden = false; put(el.querySelector('h2 span'), t); if (!press) put(el.querySelector('.bd'), h); // 手指还按着时不重画，免得吃掉点击
}
// 线团的备货单
function caiList() {
  const p = s.staff.cai, m = C.caiMax(s), t = C.caiPlan(s), busy = C.ms(s).some(w => w.q.length && w.q[0].by);
  return `<div class="own cl"><span><b>备货单</b>，每样备 ${C.caiKeep(s)} 件<br>${!p.on ? '线团在歇着' : busy ? '线团正在缝' : { mat: '<em class="up">材料不够，去进货吧</em>', space: '<em class="up">货架太满，先腾几格</em>', done: '单子上的都备齐了' }[t.why] || '马上开工'}</span></div><div class="cais">${KS.filter(k => C.open(s, k)).map(k => { const l = Math.min(m, p.ls[k] || 0); return `<div>${im('i_' + k + (l || 1), l ? '' : 'gray')}<span>${l ? l + ' 级' : '不备'}</span><button class="st" data-ls="${k}-" ${l ? '' : 'disabled'} aria-label="低一级">−</button><button class="st" data-ls="${k}+" ${l < m ? '' : 'disabled'} aria-label="高一级">+</button></div>` }).join('')}</div>`;
}
const shut = () => { tab = ''; $('sheet')._tab = ''; $('sheet').hidden = true };

// 合成、穿衣、成交
const flash = (i, k) => { fx['b' + i] = now() + 420; fx['k' + i] = k };
// 第一次亲手做出的款（合成、直接缝、店员做的都算）：等手上没事、没开窗口时再庆祝
const news = [], fresh = it => { if (it.l >= 3) news.push(it) };
const showNew = () => { if (!news.length || drag || tab || app.querySelector('.big')) return; const it = news.shift(); snd('win'); modal(`<h2>新款式！</h2>${im('i_' + C.id(it))}<h2>${name(it)}</h2>${C.tags(it).map(t => pill(t, t === s.hot)).join(' ')}<p>${D.ITEM[C.id(it)][2]}</p><button class="btn">挂到店里</button>`) };
const merged = (r, i) => { flash(i, 'pop'); snd('merge', r.merge.l); if (r.isNew) { fresh(r.merge); setTimeout(showNew, 300) } };
function walkOff(i, cat, wear, f) {
  const el = slots[i], [l, t] = at(el, 0, 0), H = el.offsetHeight, e = add('bye', `<div class="cat">${catHTML(cat, wear, f)}</div>`, l + (el.offsetWidth - H * 240 / 290) / 2, t, 1900);
  e.style.height = H + 'px'; return [el, l, t];
}
function bye(i, cat, wear, x, quiet) {
  const [el, l, t] = walkOff(i, cat, wear, x.mood === 'bad' ? 'bad' : x.mood === 'ok' ? 'n' : 'happy'); fly(el, '+' + fmt(x.pay));
  if (!quiet) { const say = x.custom ? D.THANKS : x.mood === 'full' ? D.HAPPY : x.mood === 'ok' ? D.OKAY : D.BAD, b = add('bub', say[Math.floor(Math.random() * say.length)], 0, 0, 2100); b.style.left = Math.max(6, Math.min(app.offsetWidth - b.offsetWidth - 6, l - 10)) + 'px'; b.style.top = t - 16 + 'px' }
  snd('sell', x.mood === 'full'); if (x.mood === 'full') cheer();
  if (x.up) { const k = KS.find(k => D.KLV[k] === x.up && x.up > 1), h = Object.values(D.SHOPS).find(h => h.lv === x.up), u = k || h; setTimeout(() => { snd('up'); toast(`口碑升到 ${x.up} 级！` + (u ? [k && `客人开始要${D.KIND[k]}了`, h && `${h.shop}愿意供货了`].filter(Boolean).join('，') : '客人会要更高级的货了')) }, 700) }
}
function deal(i) { const c = s.cust[i], r = C.deal(s, i, now()); if (r) { bye(i, c.cat, c.wear, r); look = -1; save() } draw() }
// 上衣拿下来，扣子就缝回去：没接的收走，接到的退钱
const btns = []; const sewn = (ci, back) => { const o = btns[ci]; if (o && o.p.off) { o.b.remove(); btns[ci] = 0 } if (back) { fly($('coin'), '−' + back); toast(`扣子缝回去了，扣回 ${back} 块`) } };
function dress(ci, p) {
  const c = s.cust[ci]; if (!c) return draw(); if (isMat(s.board[p])) { snd('no'); toast('这是材料，拖到缝纫机上缝成衣服再给客人'); return draw() } const r = C.dress(s, ci, p);
  if (r.err) { snd('no'); toast(r.err === 'exact' ? c.br ? `这位只要${brand(c.items[0])}的正品「${name(c.items[0])}」` : `这位定的是${c.items.map(t => '「' + name(t) + '」').join('和')}，要亲手缝的` : `这位只想要${c.want.map(k => D.KIND[k]).join('和')}`); return draw() }
  if (r.dep) fly(slots[ci], '+' + r.dep);
  sel = -1; look = ci; snd('put');
  sewn(ci, r.back);
  if (r.pop) {
    fx['wow' + ci] = now() + 1300; const [x, y] = at(slots[ci], .5, .55), tx = 20 + Math.random() * (app.offsetWidth - 100), ty = at($('board'), 0, .15 + Math.random() * .5)[1], b = add('btnfly', im('i_btn'), tx, ty);
    b.style.setProperty('--dx', x - tx - 30 + 'px'); b.style.setProperty('--dy', y - ty - 30 + 'px'); toast('嘣！扣子崩飞了，快接住它');
    b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); const n = C.grab(s, r.pop); if (n) { fly(b, '+' + n); snd('coin'); save() } b.remove(); draw() }, { once: true }); setTimeout(() => b.remove(), 4500); btns[ci] = { b, p: r.pop };
  }
  save(); draw();
}

// 手势：移动超过 7px 才算拖，否则算点
const under = (x, y) => { const e = document.elementFromPoint(x, y); if (!e) return { cell: -1, cat: -1 }; const c = e.closest('.cell'), t = e.closest('.slot'), o = e.closest('.ord'); return { cell: c ? +c.dataset.i : -1, cat: t ? slots.indexOf(t) : o ? ords.indexOf(o) : -1 } };
$('board').addEventListener('pointerdown', e => {
  const c = e.target.closest('.cell'); if (!c || drag) return; const i = +c.dataset.i; const it = s.board[i]; e.preventDefault(); if (!open) return;
  const mi = C.machAt(s, i); if (mi >= 0) { if (isMat(s.board[sel])) { load(sel, mi); save(); return draw() } drag = { i, fix: 'sew', n: mi, pid: e.pointerId }; return }
  if (i === C.whc(s)) { drag = { i, fix: 'wh', pid: e.pointerId }; return }
  if (!it) { if (sel >= 0) C.move(s, sel, i); sel = look = -1; return draw() }
  drag = { i, it, x: e.clientX, y: e.clientY, on: 0, pid: e.pointerId };
});
addEventListener('pointermove', e => {
  if (!drag || drag.fix || e.pointerId !== drag.pid) return;
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) { drag.on = 1; sel = -1; const g = drag.g = document.createElement('div'); g.id = 'ghost'; g.innerHTML = im(icon(drag.it)); document.body.append(g); snd('tap'); draw() }
  if (drag.on) { drag.g.style.transform = `translate(${e.clientX - 37}px,${e.clientY - 52}px)`; const u = under(e.clientX, e.clientY); slots.forEach((el, i) => el.classList.toggle('over', u.cat === i)) }
});
const store = i => { if (C.store(s, i)) { snd('put'); fly($('board').querySelector('.whc'), '入库') } else { snd('no'); toast('仓库满了，去扩建一下吧') } };
let tabT = 0; const drop = e => {
  if (!drag || e.pointerId !== drag.pid) return; const d = drag; drag = null; if (d.fix) { if (e.type === 'pointerup' && under(e.clientX, e.clientY).cell === d.i) { tab = d.fix; tabT = now(); view = {}; sel = -1; if (tab === 'sew') { look = -2; mn = d.n } else look = -1; snd('tap') } return draw() }
  slots.forEach(el => el.classList.remove('over')); if (d.g) d.g.remove();
  if (s.board[d.i] !== d.it || e.type === 'pointercancel') return draw();
  if (!d.on) { if (sel >= 0 && C.canMerge(s, sel, d.i)) { const r = C.move(s, sel, d.i); sel = -1; merged(r, d.i) } else if (sel >= 0 && C.canStack(s, sel, d.i)) { C.move(s, sel, d.i); sel = -1; snd('put') } else { sel = sel === d.i ? -1 : d.i; look = -1; snd('tap') } save(); return draw() }
  const u = under(e.clientX, e.clientY); if (u.cat >= 0) return dress(u.cat, d.i); if (u.cell === C.whc(s)) { store(d.i); save(); return draw() } const mi = C.machAt(s, u.cell); if (mi >= 0) { load(d.i, mi); save(); return draw() }
  if (u.cell >= 0) { const r = C.move(s, d.i, u.cell); if (r && r.merge) merged(r, u.cell); else if (r) snd('put') } save(); draw();
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
const tapCat = (i, pic) => { // pic=1：点的是客人本身，不是下面的单子
  const c = s.cust[i]; if (!c) return; if (sel >= 0) return dress(i, sel); const w = Object.keys(c.wear);
  const same = look === i; swap = pic && c.acc && !(same && swap === c.id && !w.length) ? c.id : 0;
  if (same && w.length) { const k = w[w.length - 1], r = C.undress(s, i, k); if (r) { snd('put'); if (k === 'T') sewn(i, r.back); save() } else toast('货架满了，脱下来没地方放') } else { look = i; snd('tap') } draw();
};
slots.forEach((el, i) => el.addEventListener('click', () => tapCat(i, 1)));

// 存档备份：一段文字，开头 FCM1，中间是 base64，最后是校验
const b64 = { en: s => btoa(unescape(encodeURIComponent(s))), de: s => decodeURIComponent(escape(atob(s))) }, hash = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36) };
const pack = o => { const b = b64.en(JSON.stringify(o)); return `FCM1.${b}.${hash(b)}` };
const clean = o => typeof o === 'string' ? !/[<>"'&`]/.test(o) : !o || typeof o !== 'object' || Object.entries(o).every(([k, v]) => clean(k) && clean(v)); // 存档里的字会直接画到界面上，不许带网页代码
function unpack(t) {
  const [, b, h] = /^FCM1\.([\w+/=]+)\.(\w+)$/.exec(t.replace(/\s+/g, '')) || []; if (!b || hash(b) !== h) return null;
  try { const o = JSON.parse(b64.de(b)); if (!clean(o) || !Array.isArray(o.board) || !Array.isArray(o.cust) || !(o.day > 0) || !Number.isFinite(o.coin)) return null; const r = C.revive(o, now()); C.goal(r); C.costs(r); r.cust.forEach(c => c && C.look(r, c)); return r } catch (e) { return null }
}
function backup() {
  const own = pack(s), e = document.createElement('div'); let got = null; e.className = 'big';
  e.innerHTML = `<div><h2>存档备份</h2><p>点「复制」，把这段字贴到备忘录里存好。换手机时，把它贴回这个框，再点「恢复」。</p><textarea spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="存档文字"></textarea><p class="msg" role="status"></p><div class="three"><button class="btn" data-b="c">复制</button><button class="btn r" data-b="r">恢复</button><button class="btn q" data-b="x">关闭</button></div></div>`;
  app.append(e); const t = e.querySelector('textarea'), m = e.querySelector('.msg'); t.value = own; t.oninput = () => { got = null; m.textContent = '' };
  e.addEventListener('click', async v => {
    v.stopPropagation(); const b = v.target.closest('button'), k = b && b.dataset.b; if (!k) return; if (k === 'x') return e.remove();
    if (k === 'c') { t.value = own; got = null; let ok = 1; try { await navigator.clipboard.writeText(own) } catch (x) { t.focus(); t.select(); try { ok = document.execCommand('copy') } catch (y) { ok = 0 } } m.textContent = ok ? '复制好了，去备忘录粘贴吧' : '没复制成，长按框里的字，全选再拷贝'; return snd(ok ? 'done' : 'no') }
    if (!got) { got = unpack(t.value); if (!got) { snd('no'); m.textContent = '这段字不完整，回备忘录整段再复制一次'; return } m.textContent = `这份存档：第 ${got.day} 天，${fmt(got.coin)} 猫币。会盖掉现在的进度（第 ${s.day} 天，${fmt(s.coin)} 猫币）。确定的话，再点一次「恢复」`; return snd('tap') }
    s = got; sel = look = -1; swap = 0; drag = null; night = 0; clk = -1; news.length = 0; known = {}; bk = { C: 0, M: 0, L: 0, b: [] }; slots.forEach(x => { x._id = 0; x._h = '' }); tune(); save(); e.remove(); shut(); draw(); snd('win'); toast('存档恢复好了'); if (s.shut) settle();
  });
}
const tune = () => { if (!G.music) return; G.volume(s.vs); G.music(s.vm); G.loud(s.loud); G.bgm(open && s.vm > 0 && !document.hidden) };
tune();
// 拖音量：边拖边变，松手存档；调音效时响一下合成的声音
$('sheet').addEventListener('input', e => { const k = e.target.dataset.vol; if (!k) return; s[k] = +e.target.value; e.target.style.setProperty('--v', s[k] + '%'); e.target.nextElementSibling.textContent = s[k] || '关'; tune() });
$('sheet').addEventListener('change', e => { const k = e.target.dataset.vol; if (!k) return; if (k === 'vs') snd('merge', 3); save() });

const ACT = {
  crew: k => { if (k === 'mei' && s.staff.mei.nap) ACT.wake(); else { tab = 'staff'; snd('tap') } },
  hot: () => { toast(`今天流行「${D.TAGS[s.hot]}」：带这个的成衣，每件多卖三成`); snd('tap') },
  ls: v => { const p = s.staff.cai.ls, k = v[0]; p[k] = Math.max(0, Math.min(C.caiMax(s), Math.min(C.caiMax(s), p[k] || 0) + (v[1] === '+' ? 1 : -1))); snd('tap') },
  loud: () => { s.loud = s.loud ? 0 : 1; tune(); G.wake(); snd('merge', 3) }, backup: () => { shut(); backup() },
  tab: v => { tab = v; view = {}; snd('tap') }, x: shut, part: v => { part = v; const b = $('sheet').querySelector('.bd'); if (b) b.scrollTop = 0; snd('tap') },
  q: v => { const k = v[0]; bk[k] += v[1] === '+' ? D.BOX : -D.BOX; bk[k] = Math.max(0, Math.min(Math.ceil(bk[k] / D.BOX) * D.BOX, C.maxMat(s, k))); if (C.boxes(bk) > C.cap(s)) { bk[k] = Math.max(0, bk[k] - D.BOX); toast('车装满了') } else if (v[1] === '+' && bk[k] === C.maxMat(s, k)) toast('仓库放不下更多材料了'); snd('tap') },
  help: () => { bk = C.suggest(s, 0); if (!C.boxes(bk)) toast('钱不够，或者材料都满了'); snd('tap') }, clear: () => { bk = { C: 0, M: 0, L: 0, b: [] }; snd('tap') },
  pick: v => { const i = v[0], j = +v[1], n = bk.b.filter(x => x[0] === i && x[1] === j).length; if (n >= s.shop[i][j].n) bk.b = bk.b.filter(x => x[0] !== i || x[1] !== j); else { bk.b.push([i, j, gid(s.shop[i][j])]); if (C.boxes(bk) > C.cap(s)) { bk.b.pop(); toast('车装满了') } } snd('tap') },
  go: () => { basket(); const er = C.buy(s, bk, now()); if (er) { snd('no'); toast({ poor: '钱不够', busy: '车还在路上', full: '仓库放不下这么多材料', cap: '车装不下', gone: '有一件刚被买走了', whfull: '店里的仓库放不下这么多成衣' }[er] || '先挑点东西') } else { bk = { C: 0, M: 0, L: 0, b: [] }; snd('out'); shut(); toast(`${C.cart(s).name}出发，${C.cart(s).secs} 秒后到`) } },
  want: v => { const t = s.cust[+v].items[0]; bk = { C: 0, M: 0, L: 0, b: [] }; for (const i in s.shop) { const j = s.shop[i].findIndex(g => g.n && C.eq({ ...g, b: 1 }, t)); if (j >= 0) { bk.b.push([i, j, gid(s.shop[i][j])]); break } } if (!bk.b.length) toast('刚好卖完了，等品牌店补货吧'); else if (!s.truck) toast('已经帮你放上车了，点「出发」'); tab = 'sup'; part = 'b' },
  lv: v => { const k = v[0]; view[k] = vlv(k) + (v[1] === '+' ? 1 : -1); snd('tap') },
  mn: v => { mn = +v; view = {}; snd('tap') },
  pat: v => { if (!v[1]) mn = C.which(s); const k = v[0], l = +v[1] || C.patLv(s, k, mn); C.pat(s, k, l, mn); look = -2; sel = -1; snd('put'); shut() },
  sewbuy: () => { const e = C.sewBuy(s); if (e) { snd('no'); toast(e === 'full' ? '货架满了，先腾一格出来' : '钱不够') } else { snd('win'); shut(); mn = 1; look = -2; sel = -1; flash(C.mach(s) + 1, 'new'); toast('第二台缝纫机搬进来了，就在第一台右边') } },
  sewup: () => { if (C.sewUp(s)) { snd('win'); toast(`换上${D.SEW[s.sew.lv - 1][0]}了！`) } },
  load: () => load(sel), start: () => { if (C.start(s, now(), mn)) { snd('put'); look = -2; sel = -1; shut() } else snd('no') }, unload: () => { C.unload(s, 1, mn); snd('put'); toast('材料拿回货架了') },
  fetchm: k => { const i = C.fetchMat(s, k); if (i < 0) { snd('no'); toast(s.mat[k] ? '货架满了' : `仓库里没有${D.MAT[k][0]}了`) } else { flash(i, 'new'); snd('put') } },
  fetch: x => { const i = C.fetch(s, x); if (i < 0) { snd('no'); toast('货架满了') } else { flash(i, 'new'); snd('put') } },
  tidy: () => { const n = C.tidy(s); toast(n ? `收起了 ${n} 件` : C.whN(s) >= C.whCap(s) ? '仓库满了' : '货架上的都用得着'); if (n) snd('put') },
  whup: () => { if (C.whUp(s)) { snd('win'); toast(`扩建成${D.WH[s.wh.lv - 1][0]}了！`) } },
  own: k => { const u = D.SUP[k]; modal(`<h2>买断${u.shop}？</h2><p>花 ${fmt(u.buy)}，还剩 ${fmt(s.coin - u.buy)}。以后这家厂自动出${D.MAT[k][0]}，拿货不要钱，也不会再涨价，用不完的还能批发。</p><p>每天要多交 ${D.FAC[1].power} 电费，升级后更多。</p><button class="btn q" data-v="">再想想</button> <button class="btn r" data-v="1">买！</button>`, v => { if (v && C.own(s, k, now())) { shut(); save(); snd('win'); modal(`${face(u, 'bigcat')}<p class="say">${u.who}：${u.sold}</p>${im('i_fac')}<h2>${u.factory}</h2><p>从今天起，${u.who}给你打工。</p><button class="btn">去厂里看看</button>`, () => { tab = 'sup' }) } }) },
  cart: () => { if (C.cartUp(s)) { snd('win'); shut(); const c = C.cart(s); modal(`<h2>换上${c.name}了！</h2>${im('i_v_' + s.cart)}<p>${c.say}<br>现在一趟能拉 ${C.cap(s)} 箱，${c.secs} 秒就到。</p><button class="btn">出发</button>`) } },
  mup: () => { if (C.millUp(s, now())) { mp.fit = 0; mp.n = 0; snd('up'); toast(s.mill.lv > 1 ? `换上${D.MILL[s.mill.lv][0]}了！` : '大型纺织机装好了，选个样子开工吧') } },
  mk: k => { mp.k = k; if (mp.fit) mp.fit = mp.n = 0; snd('tap') }, ml: v => { mp.l += v === '+' ? 1 : -1; if (mp.fit) mp.fit = mp.n = 0; snd('tap') }, mq: v => { mp.n = +v; mp.fit = 0; snd('tap') },
  mfit: () => { const b = s.bulk, d = D.MILL[s.mill.lv]; if (!b) return; mp = { k: b.k, l: b.l, n: Math.min(b.n - b.done - C.bulkHave(s), d[3], d[4] - C.millN(s)), fit: 1 }; snd('tap') },
  mgo: () => { const r = C.millGo(s, mp.k, mp.l, mp.n, now()); if (r) { snd('no'); toast(r === 'poor' ? '钱不够' : '先等一等') } else { mp.fit = 0; mp.n = 0; snd('work', 'S'); toast('轰隆隆，开工了！') } },
  gar: x => { const g = bk.g = bk.g || {}, have = s.mill.st[x] || 0, was = g[x] || 0, t = Math.min(have, was + D.GBOX, was + C.gMax(s) - C.gN(bk)); g[x] = was >= have || t <= was ? 0 : t; if (C.boxes(bk) > C.cap(s)) { g[x] = 0; toast('车装满了') } else if (t <= was && was < have) toast('店里的仓库只放得下这么多'); if (!g[x]) delete g[x]; snd('tap') },
  give: () => { const b = s.bulk, r = C.bulkGive(s); if (!r) return snd('no'); fly($('coin'), '+' + fmt(r.pay)); snd('sell', r.end); if (r.end) { const p = D.PEER[b.p]; shut(); cheer(); modal(`${face(p, 'bigcat')}<h2>大单交齐了！</h2><p class="say">${p.who}：痛快！下回还找你。</p><p>${name(b)} × ${b.n}<br>一共赚到 ${coin} <b>${fmt(b.price * b.n + b.gift)}</b></p><button class="btn">慢走啊</button>`) } else toast(`交了 ${r.n} 件，还差 ${b.n - b.done} 件`) },
  nobulk: () => modal(`<h2>不做这单了？</h2><p>已经交的 ${s.bulk.done} 件，钱照拿，不扣口碑。做好没交的货，可以在店里卖。</p><div class="two"><button class="btn q">再想想</button><button class="btn r" data-v="1">不做了</button></div>`, v => { if (v) { s.bulk = null; shut(); snd('tap'); save() } }),
  tomill: () => { tab = 'sup'; part = 'm'; if (s.mill && !s.mill.q) ACT.mfit(); snd('tap') }, tosew: () => { const b = s.bulk; shut(); mn = C.which(s); C.pat(s, b.k, b.l, mn); look = -2; sel = -1; snd('put') },
  sell: k => { const f = s.fac[k]; f.sell = f.sell ? 0 : 1; f.t = now(); snd('tap') },
  facup: k => { if (C.facUp(s, k)) { snd('up'); toast('工厂换上新机器了') } },
  on: k => { s.staff[k].on = s.staff[k].on ? 0 : 1; s.staff[k].t = now(); snd('tap') },
  hire: k => { if (C.hire(s, k, now())) { snd('win'); toast(s.staff[k].lv > 1 ? '培训结业！' : D.STAFF[k].name + '来上班了') } },
  deco: () => { const n = D.DECOR[s.decor]; if (C.decorate(s)) { snd('up'); shut(); toast(n[0] + '，完工！') } },
  sign: () => { if (C.signUp(s)) { snd('up'); shut(); cheer(); toast(`${C.sign(s)[0]}挂好了，${C.sign(s)[6] ? '能多接待一位，' : ''}明天会来更多客人！`) } },
  home: () => { if (C.buyHome(s)) { snd('win'); shut(); cheer(); toast('店铺买下来了！从今晚起不用交房租') } },
  repay: () => { const n = C.repay(s); if (n) { fly($('coin'), '−' + n); snd('coin') } },
  fur: k => { s.boss.cat = k; snd('tap') }, acc: k => { const a = s.boss.acc || ''; s.boss.acc = !k ? '' : a.includes(k) ? a.replace(k, '') : a + k; snd('tap') },
  dump: () => { const v = C.dump(s, sel); if (v) { fly($('info'), '+' + v); snd('coin'); sel = -1 } },
  wake: () => { C.wake(s, now()); snd('done'); toast('煤球：我没睡！我在数箱子！') },
  deal: i => deal(+i),
  take: i => { const d = C.accept(s, +i); if (d) { fly(slots[+i], '+' + d); snd('coin'); look = +i; sel = -1 } },
  gem: v => { tab = 'gem'; gp = v; snd('tap') },
  order: i => {
    const p = D.PAY[+i]; snd('tap');
    modal(`<h2>确认订单</h2><div class="lns"><div class="ln"><span>商品</span><b>${p[0]}</b></div><div class="ln"><span>钻石</span><b>${fmt(p[2])}</b></div><div class="ln all"><span>应付</span><b>¥${p[1]}.00</b></div></div><div class="two"><button class="btn q">返回</button><button class="btn" data-v="1">去支付 ¥${p[1]}</button></div>`, v => {
      if (!v) return; C.pay(s, +i); save(); // 先到账，中途关掉也不会少
      const e = modal(`<div class="bigcat hop">${bossHTML('n')}</div><h2>正在跳转支付…</h2><p>猫老板正往收银台跑</p>`);
      setTimeout(() => { e.remove(); snd('win'); modal(`<div class="bigcat">${['c_san', 'T8', 'f_happy', 'H7'].map(n => im(n)).join('')}</div><h2>不用付啦</h2><p>老佛爷已经付过了，钻石直接拿走</p><div class="lns"><div class="ln"><span>应付</span><b><s>¥${p[1]}.00</s></b></div><div class="ln all"><span>实付</span><b>¥0.00</b></div></div><button class="btn">收下 ${dia} ${fmt(p[2])}</button>`, () => snd('coin')) }, 1500);
    });
  },
  ex: i => {
    const [g, c] = D.EX[+i]; if (s.gem < g) { snd('no'); gp = 'p'; return toast('钻石不够，先充一点') } snd('tap');
    modal(`<h2>换 ${fmt(c)} 猫币？</h2><div class="lns"><div class="ln"><span>花费</span><b>${dia} ${fmt(g)}</b></div><div class="ln all"><span>换完还剩</span><b>${dia} ${fmt(s.gem - g)}</b></div></div><div class="two"><button class="btn q">再想想</button><button class="btn" data-v="1">确定兑换</button></div>`, v => { const n = v && C.gemCoin(s, +i); if (n) { snd('coin'); toast(`到手 ${fmt(n)} 猫币`); save() } });
  },
  quit: i => {
    const c = s.cust[+i], r = C.quit(s, +i, now()); if (r.err) { snd('no'); if (r.err === 'full') toast('货架满了，客人身上的衣服没地方放'); return }
    walkOff(+i, c.cat, {}, 'n'); sewn(+i, r.back); fly($('coin'), '−' + fmt(r.dep)); toast(s.tin < s.quo ? '定金退了，下一位客人马上来' : '定金退了，今天的客人都来过了'); snd('tap'); look = -1; swap = 0
  },
  bye: i => { if (C.refuse(s, +i, now())) { snd('tap'); look = -1 } }
};
app.addEventListener('click', e => {
  press = 0;
  if (!open || now() - tabT < 350) return; if (e.target.id === 'sheet') return shut();
  const b = e.target.closest('button'); if (b) { if (b.disabled) return; const k = Object.keys(b.dataset)[0]; if (ACT[k]) { ACT[k](b.dataset[k]); save(); draw() } return }
  const o = e.target.closest('.ord'); if (o) tapCat(ords.indexOf(o)); else if (swap && !e.target.closest('.slot,#swap')) { swap = 0; draw() }
});
$('me').onclick = () => { tab = 'menu'; draw() };
$('coin').onclick = () => { if (open) { tab = 'gem'; gp = 'x'; draw() } };
$('day').onclick = () => { if (open) { tab = 'bill'; draw() } };
const HELP = { sew: '把布料拖到左下角的缝纫机上，再点「缝一件」；点一下机器可以选缝什么', mat: '点下面的「进货」，配好材料点「出发」', sew2: '攒够钱，点左下角的缝纫机，在窗口最下面换机器', brand: '口碑到 2 级，在「进货」的品牌店里挑', br: '接下要正品的客人，去品牌店买来给他', store: '把货拖到右下角的仓库', wh2: '攒够钱，点右下角的仓库扩建', heart: '多向灰师傅进布料，就能混熟', own: '混到三颗心，再攒够钱', bulk: '每七天会有一位同行来订货，接下以后点店里的牌子交货', mill: '在「进货」的「纺织机」里买', mill3: '在「进货」的「纺织机」里升级', fac2: '在「进货」里给自己的厂升级', fac4: '在「进货」里给自己的厂升级', fac5: '在「进货」里给自己的厂升级', own3: '和三家厂都混到三颗心', cai: '攒够钱，点下面的「店员」', own2: '再和一家厂混到三颗心', lv5: '两件 4 级的再合一次', lv8: '一路合上去，或者先换台好机器', home: '攒够钱，点下面的「店铺」，在「店铺房产」里买', day: '傍晚六点打烊，点「第几天」可以看账本', sign2: '点下面的「店铺」，上面是门头', sign3: '点下面的「店铺」，上面是门头', cart2: '攒够钱，在「进货」的「换车」里换', cart3: '攒够钱，在「进货」的「换车」里换', take: '等一位要定制的客人，点「接单」', made: '点一下定制的客人，再点「去缝」，按提示放材料，做好拖给他', merge: '把一件背心拖到另一件上面', deal: '来买成衣的客人只说感觉，挑一件拖过去，再点「成交」', happy: '要求全变绿、想要的都穿上，就是完全满意', decor: '点下面的「店铺」', nai: '攒够钱，点下面的「店员」', mei: '攒够钱，点下面的「店员」', lv3: '两件 2 级的再合一次' };
$('goal').onclick = () => {
  const q = C.goal(s); if (!q) return; if (!q.done) return toast(HELP[q.k] || '慢慢来，不着急');
  fly($('goal'), '+' + C.claim(s)); snd('coin'); save(); draw();
  if (!C.goal(s)) setTimeout(() => { snd('win'); modal(`<h2>你已经是大老板了</h2><div class="bigcat">${bossHTML('happy')}</div><p>三家五级工厂，一间漂亮的店。试玩版的目标到这里就结束了，之后可以继续随便玩。</p><button class="btn">继续营业</button>`) }, 500);
};
for (const t of ['pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(t, () => G.wake(), { capture: true, passive: true }); // iPhone 要抬手（touchend）那一下才准出声
document.addEventListener('contextmenu', e => { if (e.target.tagName !== 'TEXTAREA') e.preventDefault() });
let touched = 0; addEventListener('pointerdown', () => { touched = now() }, true);

// 每 0.25 秒走一次
let hi = 0;
function loop() {
  if (!open) return; const t = now();
  if (t - s.last > 90000) { const c = C.away(s, t); if (c > 0) modal(`${im('i_fac')}<h2>你不在的时候</h2><p>工厂批发赚了 <b>${fmt(c)}</b></p><button class="btn">收下</button>`) }
  if (C.rescue(s, t)) modal(`${face(D.SUP.C, 'bigcat')}<p class="say">灰师傅：没钱了？……拿八卷布去缝背心吧。别说是我给的。</p><button class="btn">谢谢灰师傅</button>`);
  for (const e of C.tick(s, t, t - touched < 12000 ? look : -1)) {
    if (e.e === 'truck') { snd('box'); fly(navs.sup, '到货'); if (e.g) toast(`${e.g} 件成衣进了仓库`) } if (e.e === 'mill') { if (e.isNew) fresh(e.it); if (e.end) { snd('done'); toast(`纺织机做好了 ${e.n} 件${name(e.it)}`) } } if (e.e === 'sew') { snd('done'); if (e.i >= 0) flash(e.i, 'new'); if (e.by) gladBy.cai = t + 1200; if (e.isNew) fresh(e.it) } if (e.e === 'unpack') s.board.forEach((it, i) => { if (it && !known[i]) flash(i, 'new') });
    if (e.e === 'mei' && e.merge) { flash(e.to, 'pop'); if (e.isNew) fresh(e.merge) } if (e.e === 'nai') { gladBy.nai = t + 1500; bye(e.i, e.cat, e.wear, e, 1) } if (e.e === 'nap') toast('煤球偷偷睡着了'); if (e.e === 'whole') fly($('coin'), '+' + e.c);
    if (e.e === 'last') toast('快六点了，今天最后一位客人进店了'); if (e.e === 'close') setTimeout(settle, 1700);
    if (e.e === 'cust' && t > hi) { hi = t + 25000; const [x, y] = at($('boss'), 0, 0); add('bub', D.HELLO[Math.floor(Math.random() * D.HELLO.length)], Math.max(6, x + 4), Math.max(0, y - 20), 2100) }
    if (e.e === 'hike') { snd('no'); modal(`${face(D.SUP.C, 'bigcat')}<p class="say">灰师傅：听说你生意不错？那我的布料，从今天起涨两成。</p><p>哼。等攒够了钱，把他的厂买下来！</p><button class="btn r">记住了</button>`) }
  }
  tickClock(); known = {}; s.board.forEach((it, i) => { if (it) known[i] = 1 });
  if (Math.random() < .06) { const f = slots[Math.floor(Math.random() * C.slots(s))].querySelector('.fc'); if (f && /f_n\./.test(f.src)) { f.src = 'img/f_blink.webp'; setTimeout(() => { f.src = 'img/f_n.webp' }, 150) } }
  if (++kick % 12 === 0) save(); draw(); showNew();
  if (s.bulk && !s.bulk.acc && !s.shut && !drag && !tab && !app.querySelector('.big')) askBulk();
}
if (old && (s.day > 1 || s.tin || s.made)) { $('start').textContent = '继续营业' }
$('start').onclick = () => { G.wake(); $('title').remove(); open = 1; tune(); try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => { }) } catch (e) { } const t = now(); if (!old) { s.last = s.pt = t; s.next = [t + 400, t + 3500, 0, 0, 0] } loop(); if (s.shut) settle() };
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); G.rest && G.rest(document.hidden); tune() }); addEventListener('pagehide', save);
setInterval(loop, 250); draw();
for (const n of ['f_n', 'f_blink', 'f_happy', 'f_bad', 'f_wow', 's_new']) new Image().src = `img/${n}.webp`;
window.FC = { get s() { return s }, draw, loop, C, D };
}
