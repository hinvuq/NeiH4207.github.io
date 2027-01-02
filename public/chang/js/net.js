// Dữ liệu sống từ các dịch vụ mở, không cần khóa. Mọi kết quả đều được lưu tạm; mất mạng thì app vẫn chạy.
// Thời tiết: Open-Meteo. Địa điểm: Photon (OpenStreetMap). Ảnh: Wikimedia. Tỷ giá: ExchangeRate-API.
import { km, fold, PER_USD } from './logic.js';
import { places } from './guide.js';
import { PHOTOS } from './photos.js';
import { openOn } from './schedule.js';

export const online = () => !window.claude?.use || !!window.claude.phone; // bản trong Claude không gọi được trang khác
const mem = (() => { try { return JSON.parse(localStorage.getItem('chang:net')) || {}; } catch { return {}; } })();
let t; const keep = () => { clearTimeout(t); t = setTimeout(() => { try { const k = Object.entries(mem).sort((a, b) => b[1].t - a[1].t).slice(0, 400); localStorage.setItem('chang:net', JSON.stringify(Object.fromEntries(k))); } catch { /* đầy bộ nhớ */ } }, 400); };
const busy = new Map();
async function cached(key, hours, load) {
  const hit = mem[key]; if (hit && Date.now() - hit.t < hours * 36e5) return hit.v;
  if (!online()) return hit?.v ?? null;
  if (busy.has(key)) return busy.get(key);
  const p = load().then(v => { mem[key] = { t: Date.now(), v }; keep(); return v; }, () => hit?.v ?? null).finally(() => busy.delete(key)); busy.set(key, p); return p;
}
async function json(url, ms = 9000) { const c = new AbortController(), x = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(x); } }

// ---------- thời tiết ----------
const WMO = [[0, 'Trời quang', 'sun'], [2, 'Ít mây', 'part'], [3, 'Nhiều mây', 'cloud'], [48, 'Sương mù', 'cloud'], [57, 'Mưa phùn', 'rain'], [67, 'Mưa', 'rain'], [77, 'Tuyết', 'snow'], [82, 'Mưa rào', 'rain'], [86, 'Tuyết', 'snow'], [99, 'Dông', 'storm']];
export async function weather(p) {
  const la = (Math.round(p.lat * 5) / 5).toFixed(1), ln = (Math.round(p.lng * 5) / 5).toFixed(1);
  return cached(`w:${la},${ln}`, 3, async () => { const j = (await json(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${ln}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunset&timezone=auto&forecast_days=16`)).daily;
    return Object.fromEntries(j.time.map((d, i) => { const c = WMO.find(w => j.weather_code[i] <= w[0]) || WMO[2]; return [d, { icon: c[2], text: c[1], max: Math.round(j.temperature_2m_max[i]), min: Math.round(j.temperature_2m_min[i]), rain: j.precipitation_probability_max[i] ?? 0, sunset: String(j.sunset[i]).slice(11, 16) }]; })); });
}

// ---------- tìm địa điểm ----------
const KIND = { restaurant: 'food', fast_food: 'food', food_court: 'food', marketplace: 'shop', cafe: 'cafe', bar: 'food', pub: 'food', museum: 'culture', gallery: 'culture', place_of_worship: 'culture', monument: 'sight', attraction: 'sight', viewpoint: 'sight', beach: 'beach', park: 'nature', waterfall: 'nature', peak: 'nature', hotel: 'stay', guest_house: 'stay', hostel: 'stay', mall: 'shop', supermarket: 'shop', aerodrome: 'other', station: 'other' };
export async function findPlaces(q, near, limit = 6) {
  if (!online()) return [];
  return await cached(`p:${fold(q)}:${near ? near.lat.toFixed(1) + ',' + near.lng.toFixed(1) : ''}:${limit}`, 24 * 14, async () => {
    const j = await json(`https://photon.komoot.io/api/?limit=${limit}&lang=en&q=${encodeURIComponent(q)}${near ? `&lat=${near.lat.toFixed(3)}&lon=${near.lng.toFixed(3)}` : ''}`);
    return j.features.filter(f => f.properties.name).map(f => { const p = f.properties, [lng, lat] = f.geometry.coordinates; return { name: p.name, lat: +lat.toFixed(5), lng: +lng.toFixed(5), cat: KIND[p.osm_value] || (p.osm_key === 'place' ? 'town' : 'sight'), mins: 60, sub: [p.street, p.district, p.city, p.country].filter((x, i, a) => x && x !== p.name && a.indexOf(x) === i).slice(0, 3).join(', ') || 'Trên bản đồ' }; }); }) || [];
}
const words = s => fold(s).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !['the', 'wat', 'chua', 'cho', 'nha', 'hang', 'quan', 'of', 'market', 'temple', 'museum', 'bao', 'tang', 'restaurant', 'cafe', 'phnom', 'penh'].includes(w));
const same = (a, b) => { const x = words(a), y = words(b); if (!x.length || !y.length) { const A = fold(a), B = fold(b); return A === B || (x.length === y.length && Math.min(A.length, B.length) > 6 && (A.includes(B) || B.includes(A))); } const n = x.filter(w => y.some(v => v === w || (w.length > 4 && (v.startsWith(w) || w.startsWith(v))))).length; return n / Math.min(x.length, y.length) >= .6; };
export const alike = (a, b) => !!a && !!b && same(a, b);
// Tên tìm được phải chứa phần lớn chữ trong tên người dùng gõ; hai khách sạn có chung một chữ vẫn là hai nơi khác nhau.
export const named = (hit, q) => { const w = words(q), h = words(hit); return w.length ? w.filter(x => h.includes(x)).length / w.length > .7 : fold(hit).includes(fold(q)); };
export const guideMatch = s => places.find(p => (fold(p.name) === fold(s.name) || fold(p.en) === fold(s.name))) || places.find(p => Number.isFinite(s.lat) && km(p, s) < 2 && (same(p.name, s.name) || same(p.en, s.name)));
// Ghim do AI đưa ra có thể lệch, nên đối chiếu với danh sách có sẵn rồi tới OpenStreetMap.
export async function checkPin(s) {
  const g = guideMatch(s); if (g) return { ...s, lat: g.lat, lng: g.lng, pin: 'ok' };
  if (!Number.isFinite(s.lat)) { const r = await findPlaces(s.name, s.near); const h = r.find(x => same(x.name, s.name)); return h ? { ...s, lat: h.lat, lng: h.lng, pin: 'ok' } : { ...s, pin: 'none' }; }
  const r = await findPlaces(s.name, s, 5), h = r.filter(x => same(x.name, s.name) && km(x, s) < 6).sort((a, b) => km(a, s) - km(b, s))[0];
  return h ? { ...s, lat: h.lat, lng: h.lng, pin: 'ok' } : { ...s, pin: 'est' };
}

// ---------- giờ mở cửa ----------
const hKey = s => `h:${fold(s.name)}:${s.lat?.toFixed(2)},${s.lng?.toFixed(2)}`;
// Thứ tự tin cậy: người dùng tự nhập, danh sách có sẵn, OpenStreetMap, rồi tới phỏng đoán của AI (có dấu ~).
export const hoursOf = s => s.hours && s.hours[0] !== '~' ? s.hours : guideMatch(s)?.hours || mem[hKey(s)]?.v || s.hours || '';
export async function loadHours(list) { // hỏi một lần cho nhiều nơi, rồi nhớ hai tuần
  if (!online()) return false; const ask = list.filter(s => Number.isFinite(s.lat) && !['town', 'beach'].includes(s.cat) && !(s.hours && s.hours[0] !== '~') && !guideMatch(s) && !(mem[hKey(s)] && Date.now() - mem[hKey(s)].t < 14 * 864e5)).slice(0, 25); if (!ask.length) return false;
  const q = `[out:json][timeout:12];(${ask.map(s => `nwr(around:160,${s.lat.toFixed(5)},${s.lng.toFixed(5)})[opening_hours][name];`).join('')});out tags center 400;`; let E; const c = new AbortController(), x = setTimeout(() => c.abort(), 14000);
  try { const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: q }), signal: c.signal }); if (!r.ok) return false; E = (await r.json()).elements || []; } catch { return false; } finally { clearTimeout(x); }
  let n = 0; for (const s of ask) { const h = E.map(e => { const p = e.center || e; return { d: km(s, { lat: p.lat, lng: p.lon }), t: e.tags }; }).filter(e => e.d < .25 && [e.t.name, e.t['name:en'], e.t['name:vi']].some(v => v && same(v, s.name)) && openOn(e.t.opening_hours, 1)).sort((a, b) => a.d - b.d)[0]?.t.opening_hours || ''; mem[hKey(s)] = { t: Date.now(), v: h }; if (h) n++; } keep(); return n > 0;
}

// ---------- ảnh ----------
const thumb = (path, w) => { const raw = path[0] === '*', p = (raw ? path.slice(1) : path).split('/').map(encodeURIComponent).join('/'), n = p.split('/').at(-1); return raw ? `https://upload.wikimedia.org/wikipedia/commons/${p}` : `https://upload.wikimedia.org/wikipedia/commons/thumb/${p}/${w}px-${n}`; };
const filePage = path => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(path.split('/').at(-1));
export function photo(key, w = 500) { const p = online() && PHOTOS[key]; return p ? { src: thumb(p[0], w), by: p[1], lic: p[2], page: filePage(p[0]) } : null; }
export const photoOf = (s, w) => { const g = guideMatch(s); return g ? photo(g.key, w) : mem['i:' + fold(s.name)]?.v || null; };
export async function lookPhoto(s) { // chỉ nhận ảnh của bài Wikipedia có tọa độ trùng nơi này
  if (!online() || !Number.isFinite(s.lat) || guideMatch(s)) return null;
  return cached('i:' + fold(s.name), 24 * 30, async () => {
    for (const l of ['en', 'vi']) {
      const j = await json(`https://${l}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrlimit=3&gsrsearch=${encodeURIComponent(s.name)}&prop=pageimages|coordinates&piprop=name|thumbnail&pithumbsize=500`);
      const p = (j.query?.pages || []).find(x => x.pageimage && x.thumbnail && x.coordinates && km(s, { lat: x.coordinates[0].lat, lng: x.coordinates[0].lon }) < 1.2 && same(x.title, s.name)); if (!p) continue;
      const c = await json(`https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=imageinfo&iiprop=extmetadata&iiextmetadatafilter=Artist|LicenseShortName&titles=${encodeURIComponent('File:' + p.pageimage)}`), m = c.query?.pages?.[0]?.imageinfo?.[0]?.extmetadata; if (!m?.LicenseShortName) continue;
      const by = new DOMParser().parseFromString(m.Artist?.value || '', 'text/html').body.textContent.trim().replace(/\s+/g, ' ').slice(0, 50); const src = p.thumbnail.source.split('?')[0]; if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(src)) continue;
      return { src, by: by || 'Wikimedia', lic: m.LicenseShortName.value, page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(p.pageimage) };
    }
    return null;
  });
}

// ---------- tỷ giá ----------
export let liveRates = null;
export async function loadRates() { const r = await cached('fx', 20, async () => { const j = await json('https://open.er-api.com/v6/latest/USD'); if (j.result !== 'success') throw 0; return Object.fromEntries(Object.keys(PER_USD).map(c => [c, j.rates[c]])); }); if (r) { for (const c in PER_USD) if (r[c] > 0) PER_USD[c] = r[c]; liveRates = true; } return !!r; }
