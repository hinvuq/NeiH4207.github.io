// Pure trip logic: dates, distance, route order, money, exports. No DOM here.

const DAY = 864e5;
export const utc = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const isoOf = t => new Date(t).toISOString().slice(0, 10); // t comes from utc(), so this is zone-safe
export const addDays = (s, n) => isoOf(utc(s) + n * DAY);
export const dayCount = (a, b) => Math.round((utc(b) - utc(a)) / DAY) + 1;
export const today = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
export const fmtDate = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' }).format(utc(s)).replace(',', '');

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
  walk: { name: 'Walk', detour: 1.25, near: 4.5, far: 4.5, g: 'walking' },
  moto: { name: 'Motorbike', detour: 1.35, near: 22, far: 40, g: 'two-wheeler' },
  car: { name: 'Car', detour: 1.35, near: 24, far: 58, g: 'driving' },
  rail: { name: 'Train or bus', detour: 1.3, near: 20, far: 52, extra: 15, g: 'transit' },
  fly: { name: 'Flight', detour: 1, near: 700, far: 700, extra: 150, g: 'transit' },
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
export const fmtKm = d => d < 1 ? `${Math.max(50, Math.round(d * 20) * 50)} m` : d < 10 ? `${d.toFixed(1)} km` : `${Math.round(d).toLocaleString('en')} km`;
export function fmtMins(m) {
  m = m < 60 ? Math.max(1, Math.round(m)) : Math.round(m / 5) * 5;
  const h = Math.floor(m / 60), r = m % 60;
  return h ? (r ? `${h} h ${r} min` : `${h} h`) : `${r} min`;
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
  const x = decimals(c);
  return new Intl.NumberFormat('en', { minimumFractionDigits: Number.isInteger(n) ? 0 : x, maximumFractionDigits: x }).format(n) + ' ' + c;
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
    const more = [b.code && 'Code ' + b.code, b.note].filter(Boolean).join('\n');
    if (validTime(b.time)) { const e = validTime(b.endTime) ? [validDate(b.endDate) ? b.endDate : b.date, b.endTime] : later(b.date, b.time, 60); ev(b.id, [`DTSTART:${at(b.date, b.time)}`, `DTEND:${at(...e)}`], b.title, more); }
    else ev(b.id, [`DTSTART;VALUE=DATE:${b.date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${addDays(validDate(b.endDate) ? b.endDate : b.date, 1).replace(/-/g, '')}`], b.title, more);
  }
  L.push('END:VCALENDAR'); return L.map(icsFold).join('\r\n') + '\r\n';
}
const q = v => { v = String(v ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
export const toCSV = (trip, stops) => [['Name', 'Latitude', 'Longitude', 'Day', 'Type', 'Time', 'Note'], ...stops.filter(hasPin).map(s => [s.name, s.lat, s.lng, s.day < 0 ? 'Ideas' : `Day ${s.day + 1}`, s.cat, s.time, s.note])].map(r => r.map(q).join(',')).join('\n') + '\n';
export function toText(trip, stops, books) {
  const n = dayCount(trip.start, trip.end), out = [`${trip.name}`, `${fmtDate(trip.start)} to ${fmtDate(trip.end)}`];
  for (let i = 0; i < n; i++) {
    const d = addDays(trip.start, i), S = stops.filter(s => s.day === i), B = books.filter(b => b.date === d);
    out.push('', `Day ${i + 1}, ${fmtDate(d)}`);
    B.forEach(b => out.push(`  [${b.title}${b.time ? ', ' + b.time : ''}${b.code ? ', code ' + b.code : ''}]`));
    S.forEach((s, k) => out.push(`  ${k + 1}. ${s.time ? s.time + ' ' : ''}${s.name}${s.note ? ' (' + s.note + ')' : ''}`));
    if (!S.length && !B.length) out.push('  Nothing planned yet');
  }
  return out.join('\n');
}
export function dirLink(stops, mode) {
  const p = stops.filter(hasPin).map(s => `${s.lat},${s.lng}`); if (p.length < 2) return '';
  const u = new URLSearchParams({ api: '1', origin: p[0], destination: p.at(-1), travelmode: MODES[mode]?.g || 'driving' });
  if (p.length > 2) u.set('waypoints', p.slice(1, -1).slice(0, 9).join('|'));
  return 'https://www.google.com/maps/dir/?' + u;
}
