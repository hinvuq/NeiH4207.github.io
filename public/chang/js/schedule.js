// Xếp lịch theo giờ bắt đầu, giờ mở cửa và đường đi. Chạy ngay trên máy, không cần AI hay mạng.
import { leg, pickMode, hasPin, km, bestOrder, pathKm, toMin, toTime, validTime, fmtMins, fmtKm, utc, addDays } from './logic.js';

// ---------- giờ mở cửa, theo cách viết của OpenStreetMap ----------
const DOW = ['su', 'mo', 'tu', 'we', 'th', 'fr', 'sa'], TEN = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
export const dowOf = date => new Date(utc(date)).getUTCDay();
const memo = new Map();
// Trả về [[mở, đóng], ...] tính bằng phút; [] là nghỉ hôm đó; null là không biết.
export function openOn(h, dow) { const k = h + '|' + dow; if (!memo.has(k)) memo.set(k, h ? parse(String(h), dow) : null); return memo.get(k); }
function parse(h, dow) {
  const s = h.replace(/^~/, '').toLowerCase().replace(/[–—]/g, '-').trim(); if (/^24\/7$/.test(s)) return [[0, 1440]]; let out = null, any = false;
  for (const rule of s.split(';').map(x => x.trim()).filter(Boolean)) {
    const at = rule.search(/\d{1,2}:\d{2}|\boff\b|\bclosed\b/); if (at < 0) return null; const sel = rule.slice(0, at).replace(/[:"]/g, '').trim(), body = rule.slice(at);
    if (/\d|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|week|easter|sunrise|sunset/.test(sel)) { if (/off|closed/.test(body)) continue; return null; } if (/sunrise|sunset|am|pm/.test(body)) return null;
    let hit = !sel; const parts = sel.split(/[\s,]+/).filter(Boolean); for (const p of parts) { if (/^(ph|sh)$/.test(p)) continue; const [a, b] = p.split('-').map(x => DOW.indexOf(x.slice(0, 2))); if (a < 0 || b === -1) return null; if (b == null ? a === dow : a <= b ? dow >= a && dow <= b : dow >= a || dow <= b) hit = true; }
    if (parts.length && parts.every(p => /^(ph|sh)$/.test(p))) continue; any = true; if (!hit) continue;
    out = /off|closed/.test(body) ? [] : body.split(',').map(x => x.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/)).filter(Boolean).map(m => { const a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4]; return [a, b <= a ? b + 1440 : b]; }).sort((a, b) => a[0] - b[0]);
  }
  return any ? out || [] : null;
}
const hm = m => `${Math.floor(m / 60) % 24 || (m >= 1440 ? 24 : 0)}:${String(m % 60).padStart(2, '0')}`, span = w => w.map(([a, b]) => `${hm(a)} đến ${hm(b)}`).join(' và ');
export function hoursText(h, dow) { const w = openOn(h, dow); return !w ? '' : !w.length ? `Nghỉ ${TEN[dow]}` : w[0][0] === 0 && w[0][1] === 1440 ? 'Mở cả ngày' : `${h[0] === '~' ? 'Thường mở khoảng' : 'Mở'} ${span(w)}`; }
// Nơi không rõ giờ: dùng khung giờ rộng theo loại, chỉ để không xếp bảo tàng lúc nửa đêm. Không hiện cho người dùng.
const LOOSE = { culture: [450, 1080], nature: [360, 1110], beach: [330, 1110], shop: [480, 1260], cafe: [420, 1320], food: [390, 1350] };
const windows = (s, dow) => openOn(s.hours, dow) || [LOOSE[s.cat] || [360, 1410]];
const stayOf = s => s.mins > 0 ? s.mins : 45, need = s => Math.min(stayOf(s), Math.max(30, Math.round(stayOf(s) * .6)));
// Tới lúc `t` thì bắt đầu thăm được lúc mấy giờ; null là không kịp.
function enter(s, t, dow) { for (const [a, b] of windows(s, dow)) { const x = Math.max(t, a); if (x + need(s) <= b) return [x, Math.min(stayOf(s), b - x)]; } return null; }
export const fits = (s, min, dow) => { const w = openOn(s.hours, dow); return !w || w.some(([a, b]) => min >= a - 5 && min + need(s) <= b + 5); };

// Vé và đặt chỗ là mốc cố định. Không biết chỗ thì chừa 25 phút để tới, 20 phút để rời đi.
const slack = (a, b) => (b.fixed && !hasPin(b) ? 25 : 0) + (a?.fixed && !hasPin(a) ? 20 : 0), real = l => l.filter(s => !s.fixed);
// ---------- đi thử một ngày theo thứ tự cho trước ----------
const HOT = ['nature', 'beach', 'town', 'sight'], EAT = ['food', 'cafe'];
function run(list, c) {
  let t = c.from, prev = c.at || null, cost = 0, ate = c.from >= 810; const at = [], bad = [];
  if (!c.today && list[0]?.lock && validTime(list[0].time)) t = Math.min(t, toMin(list[0].time) - (c.at && hasPin(c.at) && hasPin(list[0]) ? leg(c.at, list[0], c.mode(c.at, list[0])).mins : 0)); // giờ đã khóa sớm hơn giờ bắt đầu thì đi sớm hơn
  if (c.home && !c.at && hasPin(c.home) && hasPin(list[0]) && km(c.home, list[0]) > 25) cost += leg(c.home, list[0], c.mode(c.home, list[0])).mins * 1.1; // sáng nay còn ở nơi của tối qua
  for (const [i, s] of list.entries()) {
    const g = prev && hasPin(prev) && hasPin(s) ? leg(prev, s, c.mode(prev, s)) : null; if (g) { t += g.mins; cost += g.mins * 1.1; } t += slack(prev, s); let e = enter(s, t, c.dow);
    if (!ate) { if (EAT.includes(s.cat) && e && e[0] >= 645 && e[0] <= 840) ate = true; else if (e && e[0] - t >= 40 && e[0] > 690) ate = true; else if (t >= 690 && t < 900) { t += 50; ate = true; e = enter(s, t, c.dow); } }
    if (s.lock && validTime(s.time)) { const k = toMin(s.time); if (t > k + (s.fixed ? 2 : 10)) { cost += 3000; if (i) bad.push(i); } e = [Math.max(t, k), stayOf(s)]; }
    if (!e) { bad.push(i); cost += 5000; e = [t, stayOf(s)]; }
    const free = t; let [x, stay] = e; cost += (x - t) * .7 + (stayOf(s) - stay) * .6;
    if (s.best && !s.lock) { const [a, b] = s.best === 'sunset' ? [c.sunset - 50, c.sunset - 10] : s.best.split('-').map(toMin); const eve = a >= 960; if (x < a && (eve || a - x <= 100)) { const y = enter(s, a, c.dow); if (y && y[0] === a) { cost += eve ? Math.min(55, (a - x) * .5) : (a - x) * .7; [x, stay] = y; } } cost += Math.min(150, x < a ? a - x : x > b ? x - b : 0) * .8; }
    if (i && x - free > 120) cost += (x - free - 120) * .25; // trống quá lâu giữa ngày
    if (s.after && list.slice(i + 1).some(y => y.key === s.after)) cost += 30;
    if (HOT.includes(s.cat) && x >= 675 && x < 870) cost += 22; if (x >= 1380) { bad.push(i); cost += 2000; }
    at.push({ min: x, stay }); t = x + stay; prev = s;
  }
  if (c.back && prev && hasPin(prev) && hasPin(c.back)) cost += leg(prev, c.back, c.mode(prev, c.back)).mins * 1.1; // tối còn về nơi ở
  if (t > 1335) cost += (t - 1335) * 4; return { at, bad, cost, end: t };
}
function orders(n) { const out = [], a = [...Array(n).keys()], go = k => { if (k === n) return out.push([...a]); for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; go(k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; go(0); return out; }
const PERM = {};
function best(list, c) { // thứ tự tốt nhất: thử hết khi ít điểm, dời từng điểm khi nhiều
  if (list.length < 2) return { list, ...run(list, c) }; let top = null; const see = l => { const r = run(l, c); if (!top || r.cost < top.cost - .01) { top = { list: l, ...r }; return true; } return false; };
  if (list.length <= 6) { for (const o of PERM[list.length] ||= orders(list.length)) see(o.map(i => list[i])); return top; }
  see(list); if (list.every(hasPin)) see(bestOrder(list).map(i => list[i])); see([...list].sort((a, b) => windows(a, c.dow)[0]?.[1] - windows(b, c.dow)[0]?.[1]));
  for (let go = true, n = 0; go && n < 12; n++) { go = false; for (let i = 0; i < list.length; i++) for (let j = 0; j < list.length; j++) { if (i === j) continue; const l = [...top.list], [x] = l.splice(i, 1); l.splice(j, 0, x); if (see(l)) go = true; } } return top;
}
const ctx = c => ({ sunset: 1065, mode: (a, b) => b.mode || pickMode(a, b, c.usual || 'car'), at: null, ...c, from: Math.round(c.from) });
// Xếp một ngày. `out` là những nơi không kịp giờ mở cửa.
export function planDay(list, c) {
  c = ctx(c); let keep = [...list, ...(c.fixed || [])]; const out = []; let r = best(keep, c);
  while (r.bad.length && keep.length) { let pick = null; for (const s of keep) { if (s.lock) continue; const k = best(keep.filter(x => x !== s), c); if (!pick || k.bad.length < pick.r.bad.length || (k.bad.length === pick.r.bad.length && k.cost < pick.r.cost)) pick = { s, r: k }; } if (!pick) break; out.push(pick.s); keep = keep.filter(x => x !== pick.s); r = pick.r; }
  return { list: real(r.list.map((s, i) => s.lock && validTime(s.time) ? s : { ...s, time: toTime(r.at[i].min) })), out, cost: r.cost, end: r.end };
}
// Giữ nguyên thứ tự người dùng chọn, chỉ tính lại giờ tới.
// Xen các mốc cố định vào một thứ tự cho trước, ở chỗ ít vướng nhất.
export function weave(list, c) { const k = ctx(c); let l = [...list], from = 0; for (const f of [...(c.fixed || [])].sort((a, b) => a.time < b.time ? -1 : 1)) { let top = null; for (let i = from; i <= l.length; i++) { const x = [...l.slice(0, i), f, ...l.slice(i)], cost = run(x, k).cost; if (!top || cost < top.cost - .01) top = { x, i, cost }; } l = top.x; from = top.i + 1; } return l; }
export function retime(list, c) { list = weave(list, c); const r = run(list, ctx(c)); return real(list.map((s, i) => s.lock && validTime(s.time) ? s : { ...s, time: toTime(r.at[i].min) })); }
// Thêm một nơi vào chỗ hợp lý nhất trong ngày, cố giữ thứ tự các nơi khác; null là không còn chỗ hợp giờ.
export function insert(list, s, c) {
  const k = ctx(c); let top = null; for (let i = 0; i <= list.length; i++) { const l = [...list.slice(0, i), s, ...list.slice(i)], r = run(weave(l, c), k); if (!r.bad.length && r.end <= 1395 && (!top || r.cost < top.cost)) top = { l, cost: r.cost }; }
  if (top) return retime(top.l, c); const p = planDay([...list, s], c); return p.out.length || p.end > 1395 ? null : p.list; // không chen vào được thì thử xếp lại cả ngày
}
// Nơi chỉ mở lúc sáng sớm (như chợ nổi): ngày đó phải đi sớm hơn thường lệ.
const dawn = (s, c) => { const w = openOn(s.hours, c.dow); return c.flex && w?.length && w.every(x => x[1] <= 600) && w[0][1] - need(s) < c.from ? toMin(s.best ? s.best.split('-')[0] : toTime(w[0][0])) : 0; };
// Giờ gần nhất từ `min` trở đi mà vào được; null là hôm đó không kịp.
export const nextOpen = (s, min, dow, from = 0) => { const w = openOn(s.hours, dow); if (!w) return min; const e = enter(s, min, dow) || enter(s, from, dow); return e ? e[0] : null; };
// Xếp nhiều ngày; nơi không kịp ngày này thì thử sang ngày khác còn mở.
export function fitTrip(days, cs) {
  const starts = {}; cs = cs.map((c, d) => { const k = Math.min(...(days[d] || []).map(s => dawn(s, c)).filter(Boolean), c.early || Infinity); if (k < c.from) { starts[d] = toTime(k); return { ...c, from: k }; } return c; });
  const res = [], left = []; for (const [d, l] of days.entries()) { const home = res.findLast(r => r.list.length)?.list.at(-1); cs[d] = { home, ...cs[d] }; res.push(planDay(l, cs[d])); }
  for (const [d, r] of res.entries()) for (const s of r.out.splice(0)) { let top = null; for (let k = 0; k < days.length; k++) { if (k === d || cs[k].closed || res[k].list.length >= 7 || (hasPin(s) && res[k].list.some(hasPin) && Math.min(...res[k].list.filter(hasPin).map(x => km(x, s))) > 40)) continue; const p = planDay([...res[k].list, s], cs[k]); if (p.out.length || p.end > 1380) continue; const v = p.cost - res[k].cost + res[k].list.length * 10; if (!top || v < top.v) top = { v, k, p }; } if (top) res[top.k] = { ...top.p, out: res[top.k].out }; else left.push(s); }
  return { days: res.map(r => r.list), left, starts };
}
// Chọn nơi hợp sở thích rồi chèn dần vào ngày ít tốn đường và chờ đợi nhất.
export function autoPlan(pool, cs, likes) {
  const n = cs.length, score = (p, i) => 20 - i % 1000 * 20 / pool.length + (likes.includes(p.cat) ? 9 : 0), room = cs.reduce((m, c) => m + Math.max(0, Math.min(6, (1290 - c.from) / 130)), 0), pick = pool.map((p, i) => [score(p, i), p]).sort((a, b) => b[0] - a[0]).slice(0, Math.max(3, Math.round(room * .85))).map(x => x[1]);
  const codes = [...new Set(pool.map(p => p.a))], home = {}; if (codes.length > 1 && n >= codes.length) { const size = codes.map(a => pick.filter(p => p.a === a).length || 1), all = size.reduce((a, b) => a + b, 0); let d = 0; codes.forEach((a, i) => { const k = Math.max(1, Math.min(n - d - (codes.length - 1 - i), i === codes.length - 1 ? n - d : Math.round(size[i] / all * n))); home[a] = [d, d + k]; d += k; }); }
  const first = pick.find(p => cs.some((c, d) => (d || n === 1) && dawn(p, c))); if (first) { const d = n > 1 ? Math.min(n - 1, (home[first.a]?.[0] || 0) + 1) : 0, k = dawn(first, cs[d]); if (k) cs = cs.map((c, i) => i === d ? { ...c, from: k, early: k, flex: false } : c); }
  const C = cs.map(ctx), out = C.map(c => ({ l: [], ...run([], c) }));
  for (const p of pick) { let top = null; const [a, b] = home[p.a] || [0, n]; for (let d = a; d < b; d++) { const L = out[d].l; if (L.length >= 6 || L.reduce((m, x) => m + stayOf(x), stayOf(p)) > 510) continue; for (let i = 0; i <= L.length; i++) { const l = [...L.slice(0, i), p, ...L.slice(i)], r = run(l, C[d]); if (r.bad.length || r.end > 1320) continue; const v = r.cost - out[d].cost + L.length * 16; if (!top || v < top.v) top = { v, d, n: { l, ...r } }; } } if (top) out[top.d] = top.n; }
  for (const [d, o] of out.entries()) { // ngày nào xong sớm thì thêm một nơi hợp buổi tối
    if (o.end >= 1110 || o.l.length >= 6) continue; const used = new Set(out.flatMap(x => x.l)), [a, b] = [home, d]; let top = null;
    for (const p of pool) { if (used.has(p) || !p.best || (p.best !== 'sunset' && toMin(p.best.split('-')[0]) < 990) || (a[p.a] && (b < a[p.a][0] || b >= a[p.a][1]))) continue; if (o.l.length && Math.min(...o.l.map(x => km(x, p))) > 25) continue; const l = [...o.l, p], r = run(l, C[d]); if (!r.bad.length && r.end <= 1335 && (!top || r.cost < top.cost)) top = { l, ...r }; }
    if (top) out[d] = top;
  }
  const f = fitTrip(out.map(o => o.l), cs); cs.forEach((c, d) => { if (c.early) f.starts[d] = toTime(c.early); }); return f;
}

// ---------- giờ tới từng điểm theo lịch đang có ----------
export function timeline(stops, mode, from = '08:30', dow = null, start = null) { // start: nơi ở, nếu biết
  let t = toMin(from), prev = start; return stops.map(s => {
    const g = prev ? leg(prev, s, mode(prev, s)) : null; if (g) t += g.mins; t += slack(prev, s); const free = t, set = validTime(s.time) ? toMin(s.time) : null, late = set != null && prev && !s.done && t - set > 10 ? Math.round(t - set) : 0;
    const e = set == null && dow != null && openOn(s.hours, dow) ? enter(s, t, dow) : null, at = set != null ? Math.max(set, prev && !s.done ? t : 0) : e ? e[0] : t, W = dow != null && !s.fixed && windows(s, dow).find(([a, b]) => at >= a - 5 && at < b), stay = W ? Math.min(s.mins || 0, W[1] - at) : s.mins || 0; t = at + stay; const r = { at: toTime(at), min: at, end: t, cut: W && (s.mins || 0) - stay >= 10 ? { shut: openOn(s.hours, dow) ? hm(W[1]) : '', stay } : null, set: set != null, late, wait: prev ? Math.max(0, at - free) : 0 }; prev = s; return r;
  });
}
const OUT = ['sight', 'nature', 'beach', 'town'];
export function insights({ stops, tl, w, arrive, leave, dow, now, minsNow, home, mode }) {
  const out = [], pins = stops.filter(hasPin), end = tl.at(-1)?.end || 0, visit = stops.reduce((n, s) => n + (s.mins || 0), 0), add = x => out.push({ k: 'clock', fix: true, ...x });
  const first = now ? stops.findIndex(s => !s.done) : -1; if (first >= 0 && minsNow > tl[first].min + 20) add({ t: `Bây giờ là ${hm(minsNow)}, mà ${stops[first].name} xếp lúc ${tl[first].at}.`, go: 'Xếp lại từ bây giờ' });
  const shut = out.length ? -1 : stops.findIndex((s, i) => !s.done && !fits(s, tl[i].min, dow)); if (shut >= 0) { const s = stops[shut], W = openOn(s.hours, dow); add({ t: W.length ? `${s.name} ${s.hours[0] === '~' ? 'thường mở khoảng' : 'mở'} ${span(W)}. Lịch đang xếp lúc ${tl[shut].at}.` : `${s.name} nghỉ ${TEN[dow]}.` }); }
  const early = arrive ? tl.findIndex(x => x.set && x.min < toMin(arrive) + 30) : -1; if (early >= 0) add({ t: `Bạn tới nơi lúc ${arrive}, nhưng ${stops[early].name} đang xếp lúc ${tl[early].at}.` });
  const go = leave ? toMin(leave.time) - (leave.type === 'fly' ? 150 : 60) : 0, over = go ? tl.findIndex(x => x.end > go) : -1; if (over >= 0) out.push({ k: 'clock', t: `${leave.title} đi lúc ${leave.time}. Nên xong mọi việc trước ${toTime(go)}.`, ask: `Xếp lại ngày này để kịp ${leave.title} lúc ${leave.time}` });
  const hit = stops.findIndex((s, i) => s.fixed && !s.done && tl[i].late > 0), late = hit >= 0 ? hit : tl.findIndex(x => x.late > 0); if (late >= 0 && (hit >= 0 || !out.length)) { add({ t: hit >= 0 ? `Lịch này làm bạn trễ ${stops[late].out ? 'giờ trả phòng' : stops[late].name} khoảng ${fmtMins(tl[late].late)}.` : `Tới ${stops[late].name} có thể trễ khoảng ${fmtMins(tl[late].late)}.` }); if (hit >= 0) out.unshift(out.pop()); }
  if (w) { const o = stops.filter(s => OUT.includes(s.cat)); if (w.rain >= 55 && o.length) out.push({ k: 'rain', t: `Khả năng mưa ${w.rain}%, có ${o.length} điểm ngoài trời.`, ask: 'Đổi lịch ngày này sang các điểm trong nhà vì trời có thể mưa' });
    const hot = stops.filter((s, i) => OUT.includes(s.cat) && tl[i].min >= 660 && tl[i].min < 900); if (w.max >= 34 && hot.length) out.push({ k: 'sun', t: `Nóng ${w.max}°C. ${hot[0].name} rơi vào giữa trưa.`, ask: `Dời ${hot[0].name} sang sáng sớm hoặc chiều mát` });
    const sun = stops.findIndex(s => s.best === 'sunset'); if (sun >= 0 && tl[sun].min > toMin(w.sunset) - 5) out.push({ k: 'sun', t: `Mặt trời lặn lúc ${w.sunset}. Nên tới ${stops[sun].name} trước đó khoảng 30 phút.`, ask: `Dời ${stops[sun].name} để kịp hoàng hôn lúc ${w.sunset}` }); }
  if (!out.length && pins.length > 3 && pins.length === stops.length && !stops.some(s => s.time)) { const a = pathKm(pins), b = pathKm(pins, bestOrder(pins)); if (a - b > 1.5 && b < a * .8) out.push({ k: 'pin', fix: true, t: `Đổi thứ tự sẽ bớt khoảng ${fmtKm(a - b)} đường đi.` }); }
  if (stops.length > 3 && (visit > 600 || end > 1380)) out.push({ k: 'clock', t: `Ngày này khá dày, xong khoảng ${toTime(Math.min(end, 1435))}.`, ask: 'Giảm bớt điểm cho ngày này đỡ mệt' });
  if (stops.length > 3 && !stops.some(s => EAT.includes(s.cat))) out.push({ k: 'food', t: 'Chưa có chỗ ăn trong ngày.', ask: 'Gợi ý chỗ ăn gần các điểm trong ngày này' });
  if (home && hasPin(home) && hasPin(stops[0]) && km(home, stops[0]) > 25) { const g = leg(home, stops[0], mode(home, stops[0])); out.push({ k: 'car', t: `Từ ${home.name} tới điểm đầu khoảng ${fmtKm(g.km)}, ${fmtMins(g.mins)}. Nhớ đi sớm hơn, hoặc đi từ tối hôm trước.` }); }
  return out.slice(0, 2);
}
