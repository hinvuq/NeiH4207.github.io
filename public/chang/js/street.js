// Bản đồ đường phố: MapLibre với dữ liệu OpenStreetMap từ OpenFreeMap, tô lại theo màu của Chặng.
// App luôn mở bằng bản đồ gọn (map.js). Khi bản đồ đường phố sẵn sàng thì thay vào; mất mạng thì giữ bản gọn.
import { MapView } from './map.js';

const PAL = { light: { land: '#fbf9f2', sea: '#a9dde4', park: '#d3e8c4', town: '#f3ecdc', build: '#e9e0cd', big: '#f6c453', mid: '#fbe6ad', small: '#ffffff', edge: '#ddd3bd', text: '#33474d', halo: '#fffdf6' }, dark: { land: '#142b33', sea: '#0a212a', park: '#1b3c35', town: '#183039', build: '#1f3a44', big: '#8d6f2c', mid: '#54543a', small: '#26424c', edge: '#10242b', text: '#c6d8da', halo: '#10242b' } };
function dress(style, c) {
  for (const l of style.layers) {
    const n = (l.id + ' ' + (l['source-layer'] || '')).toLowerCase(), p = l.paint ||= {};
    if (l.type === 'background') p['background-color'] = c.land;
    else if (l.type === 'fill') { p['fill-color'] = /water|ocean|lake|river/.test(n) ? c.sea : /park|wood|grass|forest|green|cemetery|pitch|landcover/.test(n) ? c.park : /building/.test(n) ? c.build : c.town; delete p['fill-pattern']; }
    else if (l.type === 'line') { if (/waterway|river/.test(n)) p['line-color'] = c.sea; else if (/transportation|road|highway|street|bridge|tunnel/.test(n) && !/rail/.test(n)) p['line-color'] = /casing/.test(n) ? c.edge : /motorway|trunk|primary|major/.test(n) ? c.big : /secondary|tertiary/.test(n) ? c.mid : c.small; }
    else if (l.type === 'symbol' && l.layout?.['text-field']) { const ref = JSON.stringify(l.layout['text-field']).includes('ref'); if (!ref) l.layout['text-field'] = ['coalesce', ['get', 'name:vi'], ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']]; p['text-color'] = c.text; p['text-halo-color'] = c.halo; p['text-halo-width'] = 1.3; }
  }
  style.layers = style.layers.filter(l => l.type !== 'raster'); return style;
}
const bend = (a, b) => { const A = [a.lng, a.lat], B = [b.lng, b.lat], m = [(A[0] + B[0]) / 2 - (B[1] - A[1]) * .16, (A[1] + B[1]) / 2 + (B[0] - A[0]) * .16]; return Array.from({ length: 25 }, (_, i) => { const t = i / 24, u = 1 - t; return [0, 1].map(k => u * u * A[k] + 2 * u * t * m[k] + t * t * B[k]); }); };

class Street {
  constructor(el, on, gl, style, dark) {
    this.on = on; this.pins = []; this.marks = []; this.gl = gl; this.el = el;
    this.m = new gl.Map({ container: el, style, center: [105, 15], zoom: 4, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, maxZoom: 18, fadeDuration: 150 });
    this.m.touchZoomRotate.disableRotation(); this.m.addControl(new gl.AttributionControl({ compact: true }), 'bottom-right');
    this.m.on('click', e => this.on.onTap({ lat: +e.lngLat.lat.toFixed(5), lng: +e.lngLat.lng.toFixed(5) })); this.m.on('dragstart', () => { this.moved = true; }); this.m.on('style.load', () => this.lines && this.draw());
    this.ready = new Promise((ok, no) => { const t = setTimeout(no, 15000); this.m.once('load', () => { clearTimeout(t); ok(); }); }); this.ro = new ResizeObserver(() => { this.m.resize(); if (this.want) { const w = this.want; this.want = null; this.fit(w, 54, true); } }); this.ro.observe(el);
  }
  set(pins, lines) {
    this.pins = pins; this.lines = lines; const key = JSON.stringify(pins); if (key !== this.key) { this.key = key; this.marks.forEach(m => m.remove());
      this.marks = [...pins].sort((a, b) => b.lat - a.lat).map(p => { const b = document.createElement('button'); b.className = 'stone pin' + (p.small ? ' tiny' : p.top ? '' : ' s'); b.style.setProperty('--c', p.color); b.textContent = p.n || ''; b.setAttribute('aria-label', p.label || 'Điểm trên bản đồ'); b.onclick = e => { e.stopPropagation(); this.picking ? this.on.onTap({ lat: p.lat, lng: p.lng }) : this.on.onPin(p.id); }; return new this.gl.Marker({ element: b, anchor: 'bottom' }).setLngLat([p.lng, p.lat]).addTo(this.m); }); }
    this.draw();
  }
  draw() {
    const f = (this.lines || []).filter(l => l.pts.length > 1).flatMap(l => l.pts.slice(1).map((p, i) => ({ type: 'Feature', properties: { c: l.color, d: l.faint ? 1 : 0 }, geometry: { type: 'LineString', coordinates: l.fly?.[i + 1] ? bend(l.pts[i], p) : l.road?.[i] || [[l.pts[i].lng, l.pts[i].lat], [p.lng, p.lat]] } }))), data = { type: 'FeatureCollection', features: f }, s = this.m.getSource('trip');
    if (s) return s.setData(data); if (!this.m.isStyleLoaded()) { this.m.once('idle', () => this.draw()); return; }
    this.m.addSource('trip', { type: 'geojson', data }); const round = { 'line-cap': 'round', 'line-join': 'round' };
    this.m.addLayer({ id: 'trip-c', type: 'line', source: 'trip', filter: ['==', ['get', 'd'], 0], layout: round, paint: { 'line-color': '#fff', 'line-width': 8 } }); this.m.addLayer({ id: 'trip-l', type: 'line', source: 'trip', filter: ['==', ['get', 'd'], 0], layout: round, paint: { 'line-color': ['get', 'c'], 'line-width': 4.5 } }); this.m.addLayer({ id: 'trip-d', type: 'line', source: 'trip', filter: ['==', ['get', 'd'], 1], paint: { 'line-color': ['get', 'c'], 'line-width': 2, 'line-dasharray': [1, 2.5] } });
  }
  fit(pts, pad = 54, now) { if (!pts.length) return; this.moved = false; const r = this.el.getBoundingClientRect(); if (!r.width || !r.height) { this.want = pts; return; } this.want = null; this.m.resize(); const b = new this.gl.LngLatBounds(); pts.forEach(p => b.extend([p.lng, p.lat])); const s = Math.min(pad, r.width / 5, r.height / 4), bar = this.el.parentElement.querySelector('#top')?.getBoundingClientRect().bottom - r.top || 0; this.m.fitBounds(b, { padding: { top: Math.min(bar + 58, r.height * .5), bottom: Math.min(64, r.height * .24), left: s, right: s }, maxZoom: pts.length > 1 ? 15.5 : 14, duration: now || matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 650 }); }
  zoom(d) { this.m.zoomTo(this.m.getZoom() + d); }
  style(s) { this.m.setStyle(s); }
  destroy() { this.ro.disconnect(); this.m.remove(); }
}

export class TripMap {
  constructor(el, on, { streets }) {
    this.el = el; this.on = on; this.lite = new MapView(el.querySelector('.lite'), { ...on, onReady: on.onReady }); this.now = this.lite; this.dark = false; this.last = null;
    if (streets) { this.start(); addEventListener('online', () => this.now === this.lite && this.start()); }
  }
  async get(dark) { const r = await fetch('https://tiles.openfreemap.org/styles/' + (dark ? 'dark' : 'positron')); if (!r.ok) throw 0; return dress(await r.json(), PAL[dark ? 'dark' : 'light']); }
  async start() {
    if (this.busy) return; this.busy = true; let s; const was = this.dark;
    try {
      const [gl, style] = await Promise.all([import('../lib/maplibre-gl.mjs'), this.get(this.dark)]); gl.setWorkerUrl(new URL('../lib/maplibre-gl-worker.mjs', import.meta.url).href);
      const box = this.el.querySelector('.street'); box.hidden = false; s = new Street(box, this.on, gl, style); await s.ready; s.picking = this.lite.picking; this.now = s; this.el.classList.add('on'); if (this.args) s.set(...this.args); if (this.last) s.fit(...this.last, true); if (was !== this.dark) s.style(await this.get(this.dark));
    } catch { s?.destroy(); this.el.querySelector('.street').hidden = true; this.el.classList.remove('on'); this.now = this.lite; }
    this.busy = false;
  }
  set(p, l) { this.args = [p, l]; this.now.set(p, l); if (this.now === this.lite) return; }
  fit(p, pad) { this.last = [p, pad]; this.now.fit(p, pad); }
  zoom(d) { this.now.zoom(d); } redraw() { this.lite.redraw(); }
  theme(d) { if (d === this.dark && this.themed) return; this.themed = true; this.dark = d; this.lite.theme(d); if (this.now !== this.lite) this.get(d).then(s => this.now.style(s)).catch(() => {}); }
  get pins() { return this.now.pins; } get moved() { return this.now.moved; } get cities() { return this.lite.cities; }
  get picking() { return this.now.picking; } set picking(v) { this.lite.picking = v; this.now.picking = v; }
}
