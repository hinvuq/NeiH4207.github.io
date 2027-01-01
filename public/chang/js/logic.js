// Pure trip logic: dates, distance, route order, money, exports. No DOM here.

const DAY = 864e5;
export const utc = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const isoOf = t => new Date(t).toISOString().slice(0, 10); // t comes from utc(), so this is zone-safe
export const addDays = (s, n) => isoOf(utc(s) + n * DAY);
export const dayCount = (a, b) => Math.round((utc(b) - utc(a)) / DAY) + 1;
export const today = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const WD = ['CN', 'Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7'], WL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
export const weekday = (s, long) => (long ? WL : WD)[new Date(utc(s)).getUTCDay()];
export const fmtDate = (s, how = 'day') => { const [y, m, d] = s.split('-').map(Number); return how === 'dm' ? `${d}/${m}` : how === 'dmy' ? `${d}/${m}/${y}` : `${weekday(s, how === 'long')}, ${d}/${m}`; };

export const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐðÐ]/g, 'd').toLowerCase().trim();

// ---------- distance and travel time ----------
export function km(a, b) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
export const hasPin = p => Number.isFinite(p?.lat) && Number.isFinite(p?.lng);

// Roads are longer than straight lines, so each mode has a detour factor and typical speeds.
export const MODES = {
  walk: { name: 'Đi bộ', detour: 1.25, near: 4.5, far: 4.5, g: 'walking' },
  moto: { name: 'Xe máy', detour: 1.35, near: 22, far: 40, g: 'two-wheeler' },
  car: { name: 'Ô tô', detour: 1.35, near: 24, far: 58, g: 'driving' },
  rail: { name: 'Tàu xe', detour: 1.3, near: 20, far: 52, extra: 15, g: 'transit' },
  fly: { name: 'Máy bay', detour: 1, near: 700, far: 700, extra: 150, g: 'transit' },
};
export function leg(a, b, mode) {
  if (!hasPin(a) || !hasPin(b)) return null;
  const m = MODES[mode] || MODES.car, d = km(a, b) * m.detour;
  const nearKm = Math.min(d, 15), mins = (nearKm / m.near + (d - nearKm) / m.far) * 60 + (m.extra || 0);
  return { km: d, mins };
}
// Walk when it is close; otherwise use the trip's usual way of getting around, and fly the very long legs.
export function pickMode(a, b, usual) {
  if (!hasPin(a) || !hasPin(b)) return usual;
  const d = km(a, b);
  return d < 1.3 ? 'walk' : d > 450 ? 'fly' : usual;
}
export const fmtKm = d => d < 1 ? `${Math.max(50, Math.round(d * 20) * 50)} m` : d < 10 ? `${d.toFixed(1).replace('.', ',')} km` : `${Math.round(d).toLocaleString('vi-VN')} km`;
export function fmtMins(m) {
  m = m < 60 ? Math.max(1, Math.round(m)) : Math.round(m / 5) * 5;
  const h = Math.floor(m / 60), r = m % 60;
  return h ? (r ? `${h} giờ ${r} phút` : `${h} giờ`) : `${r} phút`;
}

// ---------- best order: first stop stays first ----------
export function bestOrder(pts) {
  const n = pts.length;
  if (n < 3) return pts.map((_, i) => i);
  const d = pts.map(a => pts.map(b => km(a, b)));
  if (n <= 12) { // exact (Held-Karp)
    const full = 1 << (n - 1), cost = Array.from({ length: full }, () => new Float64Array(n - 1).fill(Infinity)), from = Array.from({ length: full }, () => new Int8Array(n - 1).fill(-1));
    for (let j = 0; j < n - 1; j++) cost[1 << j][j] = d[0][j + 1];
    for (let s = 1; s < full; s++) for (let j = 0; j < n - 1; j++) {
      const c = cost[s][j]; if (c === Infinity) continue;
      for (let k = 0; k < n - 1; k++) if (!(s >> k & 1)) { const t = s | 1 << k, v = c + d[j + 1][k + 1]; if (v < cost[t][k]) { cost[t][k] = v; from[t][k] = j; } }
    }
    let s = full - 1, j = 0; for (let k = 1; k < n - 1; k++) if (cost[s][k] < cost[s][j]) j = k;
    const out = []; while (j >= 0) { out.unshift(j + 1); const p = from[s][j]; s ^= 1 << j; j = p; }
    return [0, ...out];
  }
  const left = new Set(pts.keys()), o = [0]; left.delete(0); // nearest neighbour, then 2-opt
  while (left.size) { const a = o.at(-1); let b = -1; for (const k of left) if (b < 0 || d[a][k] < d[a][b]) b = k; o.push(b); left.delete(b); }
  for (let go = true; go;) { go = false; for (let i = 1; i < n - 1; i++) for (let k = i + 1; k < n; k++) {
    const before = d[o[i - 1]][o[i]] + (k + 1 < n ? d[o[k]][o[k + 1]] : 0), after = d[o[i - 1]][o[k]] + (k + 1 < n ? d[o[i]][o[k + 1]] : 0);
    if (after < before - 1e-9) { o.splice(i, k - i + 1, ...o.slice(i, k + 1).reverse()); go = true; }
  } }
  return o;
}
export const pathKm = (pts, o = pts.map((_, i) => i)) => o.slice(1).reduce((s, k, i) => s + km(pts[o[i]], pts[k]), 0);

// Spread unplaced ideas over the days: each goes to the day whose stops are nearest and that still has room.
export function spread(ideas, days, max = 5) {
  const d = days.map(x => [...x]), out = [];
  for (const p of ideas.filter(hasPin)) {
    let best = -1, score = Infinity;
    d.forEach((stops, i) => {
      if (stops.length >= max) return;
      const pins = stops.filter(hasPin), near = pins.length ? Math.min(...pins.map(s => km(s, p))) : 12;
      const v = near + stops.length * 1.5;
      if (v < score) { score = v; best = i; }
    });
    if (best >= 0) { d[best].push(p); out.push([p, best]); }
  }
  return out;
}

// ---------- money ----------
// Rough starting values per 1 US dollar. People set the real rate in the trip.
export const PER_USD = { VND: 26000, USD: 1, KHR: 4010, EUR: .86, GBP: .75, JPY: 155, KRW: 1450, THB: 32, SGD: 1.3, MYR: 4.1, IDR: 16600, CNY: 7.1, TWD: 31, AUD: 1.5 };
export const decimals = c => ['VND', 'KHR', 'JPY', 'KRW', 'IDR', 'TWD'].includes(c) ? 0 : 2;
export const roughRate = (from, to) => +(PER_USD[to] / PER_USD[from]).toPrecision(4);
export const rateOf = (trip, cur) => !cur || cur === trip.cur ? 1 : trip.rates?.[cur] > 0 ? trip.rates[cur] : roughRate(cur, trip.cur);
export function money(n, c) {
  const x = decimals(c), t = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: Number.isInteger(n) ? 0 : x, maximumFractionDigits: x }).format(n);
  return c === 'VND' ? t + ' đ' : c === 'USD' ? '$' + t : t + ' ' + c;
}
// Hiểu cách người Việt viết số tiền: 50k, 2tr5, 1,5 triệu, 2.400.000
export function parseMoney(s) {
  let t = fold(s).replace(/\s+/g, '').replace(/(vnd|dong|usd|\$|d)$/, ''); if (!t) return 0;
  const m = t.match(/^(\d+(?:[.,]\d+)?)(k|nghin|ngan|tr|trieu|m)(\d{0,3})$/);
  if (m) { const u = /^(k|n)/.test(m[2]) ? 1e3 : 1e6; return Math.round((+m[1].replace(',', '.') + (m[3] ? +('0.' + m[3]) : 0)) * u); }
  if (/^\d{1,3}([.,]\d{3})+$/.test(t)) return +t.replace(/[.,]/g, '');
  t = t.replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) ? +t : NaN;
}
// Everything is added up in whole minor units, so shares always sum to the bill exactly.
export function ledger(costs, trip) {
  const k = 10 ** decimals(trip.cur), ids = trip.mates.map(m => m.id), paid = {}, owed = {}, cats = {}; let total = 0;
  ids.forEach(i => paid[i] = owed[i] = 0);
  for (const c of costs) {
    const v = Math.round(c.amount * rateOf(trip, c.cur) * k);
    if (!Number.isFinite(v) || !v) continue;
    total += v; cats[c.cat] = (cats[c.cat] || 0) + v;
    const payer = ids.includes(c.payer) ? c.payer : ids[0];
    let who = (c.split || []).filter(i => ids.includes(i)); if (!who.length) who = ids;
    paid[payer] += v;
    const each = Math.trunc(v / who.length), rest = v - each * who.length;
    who.forEach((i, n) => owed[i] += each + (n < Math.abs(rest) ? Math.sign(rest) : 0));
  }
  const net = Object.fromEntries(ids.map(i => [i, paid[i] - owed[i]]));
  const get = ids.filter(i => net[i] > 0).map(i => [i, net[i]]), give = ids.filter(i => net[i] < 0).map(i => [i, -net[i]]), pay = [];
  get.sort((a, b) => b[1] - a[1]); give.sort((a, b) => b[1] - a[1]);
  for (let g = 0, r = 0; g < give.length && r < get.length;) {
    const v = Math.min(give[g][1], get[r][1]); pay.push({ from: give[g][0], to: get[r][0], amount: v / k });
    give[g][1] -= v; get[r][1] -= v; if (!give[g][1]) g++; if (!get[r][1]) r++;
  }
  const un = o => Object.fromEntries(Object.entries(o).map(([a, b]) => [a, b / k]));
  return { total: total / k, paid: un(paid), owed: un(owed), net: un(net), cats: un(cats), pay };
}

// ---------- reading what people paste ----------
export function parsePoint(s) {
  const t = String(s), m = t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || t.match(/[?&](?:q|query|ll|destination)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i) || t.match(/^\s*(-?\d{1,2}\.\d+)\s*[,; ]\s*(-?\d{1,3}\.\d+)\s*$/);
  if (!m) return null;
  const lat = +m[1], lng = +m[2]; if (Math.abs(lat) > 85 || Math.abs(lng) > 180) return null;
  const n = t.match(/\/place\/([^/@]+)/); let name = '';
  if (n) try { name = decodeURIComponent(n[1].replace(/\+/g, ' ')); } catch { /* keep blank */ }
  return { name, lat, lng };
}
export const validDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && isoOf(utc(s)) === s;
export const validTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s || '');

// ---------- exports ----------
const icsText = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const icsFold = l => { const out = []; let cur = '', n = 0; for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } out.push(cur); return out.join('\r\n'); };
export function toICS(trip, stops, books, stamp = new Date()) {
  const st = stamp.toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chang//Trip planner//EN', 'CALSCALE:GREGORIAN'];
  const at = (d, t) => d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
  const later = (d, t, mins) => { const x = new Date(utc(d) + (+t.slice(0, 2) * 60 + +t.slice(3) + mins) * 6e4).toISOString(); return [x.slice(0, 10), x.slice(11, 16)]; };
  const ev = (uid, when, title, more, geo) => { L.push('BEGIN:VEVENT', `UID:${uid}@chang`, `DTSTAMP:${st}`, ...when, `SUMMARY:${icsText(title)}`); if (more) L.push(`DESCRIPTION:${icsText(more)}`); if (geo) L.push(`GEO:${geo.lat};${geo.lng}`); L.push('END:VEVENT'); };
  for (const s of stops) if (s.day >= 0 && validTime(s.time)) { const d = addDays(trip.start, s.day); ev(s.id, [`DTSTART:${at(d, s.time)}`, `DTEND:${at(...later(d, s.time, s.mins || 60))}`], s.name, s.note, hasPin(s) && s); }
  for (const b of books) if (validDate(b.date)) {
    const more = [b.code && 'Mã ' + b.code, b.note].filter(Boolean).join('\n');
    if (validTime(b.time)) { const e = validTime(b.endTime) ? [validDate(b.endDate) ? b.endDate : b.date, b.endTime] : later(b.date, b.time, 60); ev(b.id, [`DTSTART:${at(b.date, b.time)}`, `DTEND:${at(...e)}`], b.title, more); }
    else ev(b.id, [`DTSTART;VALUE=DATE:${b.date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${addDays(validDate(b.endDate) ? b.endDate : b.date, 1).replace(/-/g, '')}`], b.title, more);
  }
  L.push('END:VCALENDAR'); return L.map(icsFold).join('\r\n') + '\r\n';
}
const q = v => { v = String(v ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
export const toCSV = (trip, stops) => [['Tên', 'Latitude', 'Longitude', 'Ngày', 'Loại', 'Giờ', 'Ghi chú'], ...stops.filter(hasPin).map(s => [s.name, s.lat, s.lng, s.day < 0 ? 'Ý tưởng' : `Ngày ${s.day + 1}`, s.cat, s.time, s.note])].map(r => r.map(q).join(',')).join('\n') + '\n';
export function toText(trip, stops, books) {
  const n = dayCount(trip.start, trip.end), out = [`${trip.name}`, `${fmtDate(trip.start)} đến ${fmtDate(trip.end)}`];
  for (let i = 0; i < n; i++) {
    const d = addDays(trip.start, i), S = stops.filter(s => s.day === i), B = books.filter(b => b.date === d);
    out.push('', `Ngày ${i + 1}, ${fmtDate(d)}`);
    B.forEach(b => out.push(`  [${b.title}${b.time ? ', ' + b.time : ''}${b.code ? ', mã ' + b.code : ''}]`));
    S.forEach((s, k) => out.push(`  ${k + 1}. ${s.time ? s.time + ' ' : ''}${s.name}${s.note ? ' (' + s.note + ')' : ''}`));
    if (!S.length && !B.length) out.push('  Chưa có gì');
  }
  return out.join('\n');
}
export function dirLink(stops, mode) {
  const p = stops.filter(hasPin).map(s => `${s.lat},${s.lng}`); if (p.length < 2) return '';
  const u = new URLSearchParams({ api: '1', origin: p[0], destination: p.at(-1), travelmode: MODES[mode]?.g || 'driving' });
  if (p.length > 2) u.set('waypoints', p.slice(1, -1).slice(0, 9).join('|'));
  return 'https://www.google.com/maps/dir/?' + u;
}

// ---------- phần thông minh chạy ngay trên máy ----------
const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3), toTime = m => { m = Math.max(0, Math.round(m / 5) * 5); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
// Ước lượng giờ tới từng điểm. Giờ người dùng đặt là mốc; `late` là số phút trễ so với mốc.
export function timeline(stops, mode, from = '08:30') {
  let t = toMin(from), prev = null; return stops.map(s => {
    const g = prev ? leg(prev, s, mode(prev, s)) : null; if (g) t += g.mins; const set = validTime(s.time) ? toMin(s.time) : null, late = set != null && prev && t - set > 10 ? Math.round(t - set) : 0;
    const at = set != null ? Math.max(set, prev ? t : 0) : t; t = at + (s.mins || 0); prev = s; return { at: toTime(at), min: at, end: t, set: set != null, late };
  });
}
// Một điểm có giờ mở cửa: đúng nếu tới trong khung giờ và còn ít nhất 30 phút trước khi đóng.
export const isOpen = (hours, min) => !hours || hours.some(([a, b]) => min >= toMin(a) - 5 && min <= toMin(b) - 30);
const OUT = ['sight', 'nature', 'beach', 'town'];
export function insights({ stops, tl, w, arrive, leave }) {
  const out = [], pins = stops.filter(hasPin), end = tl.at(-1)?.end || 0, visit = stops.reduce((n, s) => n + (s.mins || 0), 0);
  const early = arrive ? tl.findIndex(x => x.set && x.min < toMin(arrive) + 30) : -1; if (early >= 0) out.push({ k: 'clock', t: `Bạn tới nơi lúc ${arrive}, nhưng ${stops[early].name} đang xếp lúc ${tl[early].at}.`, ask: `Xếp lại ngày này vì ${arrive} mình mới tới nơi` });
  const go = leave ? toMin(leave.time) - (leave.type === 'fly' ? 150 : 60) : 0, over = go ? tl.findIndex(x => x.end > go) : -1; if (over >= 0) out.push({ k: 'clock', t: `${leave.title} đi lúc ${leave.time}. Nên xong mọi việc trước ${toTime(go)}.`, ask: `Xếp lại ngày này để kịp ${leave.title} lúc ${leave.time}` });
  const late = tl.findIndex(x => x.late > 0); if (late > 0) out.push({ k: 'clock', t: `Tới ${stops[late].name} có thể trễ khoảng ${fmtMins(tl[late].late)}.`, ask: `Xếp lại giờ cho kịp ${stops[late].name}` });
  const shut = stops.findIndex((s, i) => s.hours && !isOpen(s.hours, tl[i].min)); if (shut >= 0) out.push({ k: 'clock', t: `${stops[shut].name} thường mở ${stops[shut].hours.map(h => h.join(' đến ')).join(' và ')}. Lịch đang xếp lúc ${tl[shut].at}.`, ask: `Dời ${stops[shut].name} vào giờ mở cửa` });
  if (w) { const o = stops.filter(s => OUT.includes(s.cat)); if (w.rain >= 55 && o.length) out.push({ k: 'rain', t: `Khả năng mưa ${w.rain}%, có ${o.length} điểm ngoài trời.`, ask: 'Đổi lịch ngày này sang các điểm trong nhà vì trời có thể mưa' });
    const hot = stops.filter((s, i) => OUT.includes(s.cat) && tl[i].min >= 660 && tl[i].min < 900); if (w.max >= 34 && hot.length) out.push({ k: 'sun', t: `Nóng ${w.max}°C. ${hot[0].name} rơi vào giữa trưa.`, ask: `Dời ${hot[0].name} sang sáng sớm hoặc chiều mát` });
    const sun = stops.findIndex(s => /hoàng hôn/i.test(s.name + ' ' + (s.note || ''))); if (sun >= 0 && tl[sun].min > toMin(w.sunset) - 5) out.push({ k: 'sun', t: `Mặt trời lặn lúc ${w.sunset}. Nên tới ${stops[sun].name} trước đó khoảng 30 phút.`, ask: `Dời ${stops[sun].name} để kịp hoàng hôn lúc ${w.sunset}` }); }
  if (pins.length > 3 && pins.length === stops.length && !stops.some(s => s.time)) { const a = pathKm(pins), b = pathKm(pins, bestOrder(pins)); if (a - b > 1.5 && b < a * .8) out.push({ k: 'pin', t: `Đổi thứ tự sẽ bớt khoảng ${fmtKm(a - b)} đường đi.`, best: true }); }
  if (stops.length > 3 && (visit > 600 || end > 1350)) out.push({ k: 'clock', t: `Ngày này khá dày, xong khoảng ${toTime(Math.min(end, 1439))}.`, ask: 'Giảm bớt điểm cho ngày này đỡ mệt' });
  if (stops.length > 3 && !stops.some(s => ['food', 'cafe'].includes(s.cat))) out.push({ k: 'food', t: 'Chưa có chỗ ăn trong ngày.', ask: 'Gợi ý chỗ ăn gần các điểm trong ngày này' });
  return out.slice(0, 2);
}
// Đọc một câu như "Phnom Penh 3 ngày, 2 người, thích chợ, 10 triệu, từ 5/1"
const LIKE = { food: 'an|am thuc|food|hai san|quan', cafe: 'ca phe|cafe|coffee', beach: 'bien|beach|tam', nature: 'nui|rung|thien nhien|trek|thac|ho', culture: 'chua|den|bao tang|lich su|van hoa', shop: 'cho|mua sam|shopping', sight: 'check in|chup anh|ngam' };
export function parseAsk(text, areas, cities, now = today()) {
  const f = ' ' + fold(text).replace(/\s+/g, ' ') + ' ', o = { days: 0, people: 0, budget: 0, start: '', likes: [], place: null, area: null };
  let m = f.match(/(\d+)\s*(?:ngay|days?|n)(?=\d|\W)/); if (m) o.days = Math.min(30, +m[1]); else if ((m = f.match(/(\d+)\s*(?:tuan|weeks?)\b/))) o.days = Math.min(30, m[1] * 7); else if (/cuoi tuan/.test(f)) o.days = 2;
  m = f.match(/(\d+)\s*(?:nguoi|ban|khach|people)/); if (m) o.people = Math.min(20, +m[1]); else if (/vo chong|cap doi|nguoi yeu/.test(f)) o.people = 2; else if (/mot minh|solo/.test(f)) o.people = 1;
  m = f.match(/(\d+(?:[.,]\d+)?)\s*(tr|trieu|m)\b/); if (m) o.budget = Math.round(+m[1].replace(',', '.') * 1e6);
  if (/hom nay|today|toi nay|chieu nay/.test(f)) o.start = now; else if (/ngay mai|\bmai\b|tomorrow/.test(f)) o.start = addDays(now, 1); else if (/cuoi tuan/.test(f)) o.start = addDays(now, (6 - new Date(utc(now)).getUTCDay() + 7) % 7); else if ((m = f.match(/\b(\d{1,2})[\/](\d{1,2})(?:[\/](\d{4}))?\b/))) { const y = +now.slice(0, 4), mk = yy => `${yy}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; let d = mk(m[3] || y); if (!m[3] && validDate(d) && d < now) d = mk(y + 1); if (validDate(d)) o.start = d; }
  for (const [c, r] of Object.entries(LIKE)) if (new RegExp(`\\b(${r})\\b`).test(f)) o.likes.push(c);
  const alias = { sg: ['sai gon', 'hcm', 'tphcm', 'ho chi minh'], hl: ['ha long', 'cat ba'], pp: ['phnom penh', 'nam vang', 'phnompenh', 'pnompenh'], sp: ['sapa', 'sa pa'], pq: ['phu quoc'] };
  const hit = areas.filter(a => [fold(a.name), ...(alias[a.a] || [])].some(n => f.includes(' ' + n + ' ') || f.includes(' ' + n + ',') || f.includes(' ' + n + '.'))); if (hit.length) { o.area = hit.map(a => a.a); o.place = hit[0]; }
  else { let best = null; for (const c of cities) { const n = fold(c.name); if (n.length > 3 && (!best || n.length > best.n) && (f.includes(' ' + n + ' ') || f.includes(' ' + n + ','))) best = { c, n: n.length }; } o.place = best?.c || null; }
  return o;
}
// Lên lịch không cần AI: chọn điểm hợp sở thích, gom theo đường đi, chia đều các ngày rồi xếp giờ.
export function autoPlan(pool, days, likes, usual, now = 0) { // now: phút hiện tại nếu ngày đầu là hôm nay
  const late = Math.max(0, Math.ceil((now + 30) / 15) * 15 - 510) * (now ? 1 : 0);
  const score = (p, i) => 20 - i + (likes.includes(p.cat) ? 9 : 0), pick = pool.map((p, i) => [score(p, i), p]).sort((a, b) => b[0] - a[0]).slice(0, Math.max(3, days * 5 - Math.round(Math.min(late, 660) / 110))).map(x => x[1]); if (!pick.length) return [];
  const night = p => /đêm|buổi tối|dạo tối|18:00|18 giờ|lên đèn/i.test(p.name + p.tip), dusk = p => /hoàng hôn/i.test(p.name + p.tip), day = pick.filter(p => !night(p) && !dusk(p)), eve = pick.filter(night), sun = pick.filter(dusk), o = day.length ? bestOrder(day).map(i => day[i]) : [], out = Array.from({ length: days }, () => []), room = i => Math.max(1, Math.ceil((o.length - done) / Math.max(1, days - i - (i ? 0 : Math.min(1, late / 540))))); let d = 0, used = late, done = 0;
  for (const p of o) { if ((out[d].length || (!d && late)) && (out[d].length >= room(d) || used + p.mins > (!d && late ? 540 : 470)) && d < days - 1) { done += out[d].length; d++; used = 0; } out[d].push(p); used += p.mins + 25; }
  const close = (p, max) => { const c = out.map((x, i) => [x.length ? Math.min(...x.map(y => km(y, p))) : 8, i]).filter(x => !max[x[1]]).sort((a, b) => a[0] - b[0])[0]; return c ? c[1] : -1; }; const hs = now > 1005 ? { 0: 1 } : {}, hn = now > 1260 ? { 0: 1 } : {};
  for (const p of sun) { const i = close(p, hs); if (i >= 0) { hs[i] = 1; out[i].push({ ...p, time: '17:00' }); } } for (const p of eve) { const i = close(p, hn); if (i >= 0) { hn[i] = 1; out[i].push({ ...p, time: i ? '18:30' : toTime(Math.max(1110, now ? now + 30 : 0)) }); } }
  const tm = x => timeline(x, (a, b) => pickMode(a, b, usual), x === out[0] || x.first ? toTime(510 + late) : undefined), wrong = x => tm(x).filter((t, i) => !isOpen(x[i].hours, t.min)).length;
  return out.map((x, di) => { if (!di) x = x.filter(p => !late || (p.time ? toMin(p.time) > now : !p.time)); x.first = !di; // dời điểm bị xếp ngoài giờ mở cửa tới vị trí hợp lý đầu tiên trong ngày
    for (let n = 0; n < 4 && wrong(x); n++) { const i = tm(x).findIndex((t, k) => !isOpen(x[k].hours, t.min)), rest = x.filter((_, k) => k !== i), c = Array.from({ length: rest.length + 1 }, (_, k) => [...rest.slice(0, k), x[i], ...rest.slice(k)]).map(c => (c.first = !di, c)).sort((a, b) => wrong(a) - wrong(b) || pathKm(a) - pathKm(b))[0]; if (wrong(c) >= wrong(x)) break; x = c; }
    const tl = tm(x); return x.map((p, i) => ({ ...p, time: p.time || (tl[i].min < 1000 ? tl[i].at : '') })); });
}
