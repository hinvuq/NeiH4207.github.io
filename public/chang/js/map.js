// A small vector map drawn on canvas: land, borders, roads, rivers, towns, then the trip on top.
// Data: Natural Earth (public domain) and GeoNames (CC BY 4.0).

const U = 65536; // map units across the world
const mx = lng => (lng + 180) / 360 * U;
const my = lat => { const r = Math.max(-85, Math.min(85, lat)) * Math.PI / 180; return (.5 - Math.log(Math.tan(Math.PI / 4 + r / 2)) / (2 * Math.PI)) * U; };
const unLng = x => x / U * 360 - 180, unLat = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / U))) * 180 / Math.PI;
const hit = (b, v) => b[0] < v[2] && b[2] > v[0] && b[1] < v[3] && b[3] > v[1];

const LIGHT = { sea: '#a6dbe2', land: '#fcfbf3', edge: '#6fb4bf', border: '#b5ab93', town: '#f0e6cf', road: '#f3b72f', road2: '#e6cf94', road3: '#e8e1cc', river: '#8ccbd6', text: '#33474d', halo: '#fffef8', line: '#fff', ink: '#10282f' };
const DARK = { sea: '#0a2831', land: '#17383f', edge: '#2f6a76', border: '#48707a', town: '#20474f', road: '#a87f22', road2: '#5f5a36', road3: '#2b4b50', river: '#1d5563', text: '#c9dcdd', halo: '#122f36', line: '#0c2229', ink: '#10282f' };

function readTopo(t) {
  const { scale: [sx, sy], translate: [tx, ty] } = t.transform, use = new Uint8Array(t.arcs.length);
  const arcs = t.arcs.map(a => { let x = 0, y = 0; const o = new Float64Array(a.length * 2); a.forEach((p, i) => { x += p[0]; y += p[1]; o[i * 2] = mx(x * sx + tx); o[i * 2 + 1] = my(y * sy + ty); }); return o; });
  const polys = [];
  for (const g of t.objects.countries.geometries) for (const poly of g.type === 'Polygon' ? [g.arcs] : g.arcs || []) {
    const b = [1e9, 1e9, -1e9, -1e9];
    for (const ring of poly) for (const k of ring) { const i = k < 0 ? ~k : k, a = arcs[i]; use[i]++; for (let j = 0; j < a.length; j += 2) { if (a[j] < b[0]) b[0] = a[j]; if (a[j] > b[2]) b[2] = a[j]; if (a[j + 1] < b[1]) b[1] = a[j + 1]; if (a[j + 1] > b[3]) b[3] = a[j + 1]; } }
    polys.push({ poly, b, path: null });
  }
  const borders = new Path2D();
  arcs.forEach((a, i) => { if (use[i] > 1) { borders.moveTo(a[0], a[1]); for (let j = 2; j < a.length; j += 2) borders.lineTo(a[j], a[j + 1]); } });
  const path = p => p.path ||= (() => { const q = new Path2D(); for (const ring of p.poly) { let first = true; for (const k of ring) { const a = arcs[k < 0 ? ~k : k], n = a.length / 2; for (let j = 0; j < n; j++) { const i = k < 0 ? n - 1 - j : j; if (first) { q.moveTo(a[i * 2], a[i * 2 + 1]); first = false; } else if (j) q.lineTo(a[i * 2], a[i * 2 + 1]); } } q.closePath(); } return q; })();
  return { polys, borders, path };
}

function readCell(c) {
  const out = { town: new Path2D(), lake: new Path2D(), river: [new Path2D(), new Path2D()], road: [new Path2D(), new Path2D(), new Path2D()] };
  const trace = (q, r, close) => { let x = r[1], y = r[2]; q.moveTo(mx(x / 1000), my(y / 1000)); for (let i = 3; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; q.lineTo(mx(x / 1000), my(y / 1000)); } if (close) q.closePath(); };
  c.u.forEach(r => trace(out.town, r, true)); c.l.forEach(r => trace(out.lake, r, true));
  c.w.forEach(r => trace(out.river[r[0] <= 6 ? 0 : 1], r)); c.r.forEach(r => trace(out.road[r[0] - 1], r));
  return out;
}

export class MapView {
  constructor(el, { onPin, onTap, onReady }) {
    this.el = el; this.cv = el.querySelector('canvas'); this.g = this.cv.getContext('2d'); this.base = document.createElement('canvas'); this.bg = this.base.getContext('2d');
    this.on = { onPin, onTap, onReady }; this.v = { x: mx(107), y: my(17), z: 5 }; this.w = this.h = 0; this.cells = {}; this.cities = []; this.pins = []; this.lines = []; this.c = LIGHT;
    this.still = matchMedia('(prefers-reduced-motion:reduce)');
    this.pointers(); this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el); this.size();
    this.load();
  }
  async get(url, as = 'json') { const r = await fetch(url); if (!r.ok) throw new Error(url); return r[as](); }
  async load() {
    try { this.index = new Set(await this.get('data/cells/index.json')); } catch { this.index = new Set(); }
    try { this.topo = readTopo(await this.get('data/world-50m.json')); this.on.onReady?.(true); this.redraw(); } catch { this.on.onReady?.(false); }
    try {
      const t = await this.get('data/cities.csv', 'text');
      this.cities = t.split('\n').slice(1).filter(Boolean).map(l => { const m = l.match(/^(?:"((?:[^"]|"")*)"|([^,]*)),(\w\w),([-\d.]+),([-\d.]+),(\d+)/); return m && { name: (m[1] ?? m[2]).replace(/""/g, '"').replace(/Ð/g, 'Đ'), cc: m[3], lat: +m[4], lng: +m[5], pop: +m[6], x: mx(+m[5]), y: my(+m[4]) }; }).filter(Boolean);
      this.redraw();
    } catch { /* labels are optional */ }
  }
  detail() { // finer coast and roads, fetched only once the map is close enough to show them
    const b = this.box();
    if (this.v.z >= 5.6 && !this.fine) { this.fine = true; this.get('data/world-10m.json').then(t => { this.topo10 = readTopo(t); this.redraw(); }).catch(() => { this.fine = false; }); }
    if (this.v.z >= 5) { const w = unLng(b[0]) - 2, e = unLng(b[2]) + 2, n = unLat(b[1]) + 2, s = unLat(b[3]) - 2;
      for (let i = Math.floor((w + 180) / 20); i <= (e + 180) / 20; i++) for (let j = Math.floor((s + 90) / 20); j <= (n + 90) / 20; j++) { const k = i + '_' + j; if (this.index?.has(k) && !this.cells[k]) { this.cells[k] = {}; this.get(`data/cells/${k}.json`).then(c => { this.cells[k] = readCell(c); this.redraw(); }).catch(() => { delete this.cells[k]; }); } } }
  }
  get S() { return 256 * 2 ** this.v.z / U; } // pixels per map unit
  box(v = this.v) { const s = 256 * 2 ** v.z / U; return [v.x - this.w / 2 / s, v.y - this.h / 2 / s, v.x + this.w / 2 / s, v.y + this.h / 2 / s]; }
  px(p) { const s = this.S; return [(mx(p.lng) - this.v.x) * s + this.w / 2, (my(p.lat) - this.v.y) * s + this.h / 2]; }
  at(x, y) { const s = this.S; return { lat: +unLat((y - this.h / 2) / s + this.v.y).toFixed(5), lng: +unLng((x - this.w / 2) / s + this.v.x).toFixed(5) }; }
  size() {
    const r = this.el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width || !r.height) return;
    const first = !this.w; this.w = r.width; this.h = r.height; this.d = d;
    for (const c of [this.cv, this.base]) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); }
    if (this.want) { const f = this.want; this.want = null; this.fit(...f, true); } else if (!first && this.lastFit && !this.moved) this.fit(...this.lastFit, true);
    this.redraw();
  }
  theme(dark) { this.c = dark ? DARK : LIGHT; this.redraw(); }
  set(pins, lines) { this.pins = pins; this.lines = lines; this.frame(); }
  redraw() { clearTimeout(this.t); this.t = setTimeout(() => { this.detail(); this.drawBase(); this.frame(); }, 30); }
  frame() { this.raf ||= requestAnimationFrame(() => { this.raf = 0; this.draw(); }); }
  clampView() { const v = this.v; v.z = Math.max(1.2, Math.min(15.5, v.z)); v.x = Math.max(0, Math.min(U, v.x)); v.y = Math.max(U * .08, Math.min(U * .82, v.y)); }
  fit(pts, pad = 54, now) {
    if (!pts.length) return; this.lastFit = [pts, pad]; this.moved = false;
    if (!this.w) { this.want = [pts, pad]; return; }
    const X = pts.map(p => mx(p.lng)), Y = pts.map(p => my(p.lat)), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y);
    const s = Math.min((this.w - pad * 2) / (b - a || 1e-9), Math.max(40, this.h - pad * 2 - 34) / (d - c || 1e-9)), z = Math.min(pts.length > 1 ? 14 : 12.5, Math.log2(Math.max(s, 1e-6) * U / 256));
    this.go({ x: (a + b) / 2, y: (c + d) / 2 - 26 / (256 * 2 ** z / U), z }, now);
  }
  go(to, now) {
    cancelAnimationFrame(this.fly); const from = { ...this.v };
    if (now || this.still.matches || !this.bv) { this.v = to; this.clampView(); this.redraw(); this.frame(); return; }
    const t0 = performance.now(), step = t => { const k = Math.min(1, (t - t0) / 420), e = 1 - (1 - k) ** 3; this.v = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, z: from.z + (to.z - from.z) * e }; this.draw(); if (k < 1) this.fly = requestAnimationFrame(step); else { this.clampView(); this.redraw(); } };
    this.fly = requestAnimationFrame(step);
  }
  zoom(dz, x = this.w / 2, y = this.h / 2) { const s = this.S, ax = this.v.x + (x - this.w / 2) / s, ay = this.v.y + (y - this.h / 2) / s; this.v.z += dz; this.clampView(); const n = this.S; this.v.x = ax - (x - this.w / 2) / n; this.v.y = ay - (y - this.h / 2) / n; this.moved = true; this.clampView(); this.frame(); this.redraw(); }

  drawBase() {
    if (!this.w) return;
    const { bg: g, d, c, w, h } = this, s = this.S, b = this.box(), z = this.v.z; this.bv = { ...this.v };
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = c.sea; g.fillRect(0, 0, w, h);
    const T = z >= 5.6 && this.topo10 || this.topo; if (!T) return;
    g.setTransform(s * d, 0, 0, s * d, (w / 2 - this.v.x * s) * d, (h / 2 - this.v.y * s) * d); g.lineJoin = g.lineCap = 'round';
    const px = n => n / s, near = T.polys.filter(p => hit(p.b, b));
    g.strokeStyle = c.edge; g.lineWidth = px(z > 4 ? 2.4 : 1.2); for (const p of near) g.stroke(T.path(p));
    g.fillStyle = c.land; for (const p of near) g.fill(T.path(p), 'evenodd');
    if (z >= 5) { const C = Object.values(this.cells).filter(x => x.town);
      g.fillStyle = c.town; C.forEach(x => g.fill(x.town)); g.fillStyle = c.sea; C.forEach(x => g.fill(x.lake));
      g.strokeStyle = c.river; g.lineWidth = px(z > 8 ? 2 : 1.1); C.forEach(x => { g.stroke(x.river[0]); if (z > 6.5) g.stroke(x.river[1]); });
      const road = (n, col, wd) => { g.strokeStyle = col; g.lineWidth = px(wd); C.forEach(x => g.stroke(x.road[n])); }, k = Math.max(0, z - 5) * .32;
      if (z > 7.2) road(2, c.road3, .9 + k); if (z > 6) road(1, c.road2, .9 + k); road(0, c.road, 1 + k);
    }
    g.strokeStyle = c.border; g.lineWidth = px(1); g.setLineDash([px(5), px(3)]); g.stroke(T.borders); g.setLineDash([]);
    this.labels(g, b, s, z);
  }
  labels(g, b, s, z) {
    const { d, c, w, h } = this, min = z < 3.5 ? 5e6 : z < 4.6 ? 2e6 : z < 5.6 ? 6e5 : z < 6.6 ? 2e5 : z < 7.6 ? 8e4 : z < 8.6 ? 3e4 : 0, taken = [[w - 66, 0, w, 160]]; let n = 0;
    g.setTransform(d, 0, 0, d, 0, 0); g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const p of this.cities) {
      if (p.pop < min || n > 34) break; if (p.x < b[0] || p.x > b[2] || p.y < b[1] || p.y > b[3]) continue;
      const x = (p.x - this.v.x) * s + w / 2, y = (p.y - this.v.y) * s + h / 2, big = p.pop > 1e6; g.font = `${big ? 600 : 500} ${big ? 14 : 13}px "Be Vietnam Pro",system-ui,sans-serif`;
      const tw = g.measureText(p.name).width, r = [x - 4, y - 9, x + 9 + tw, y + 9]; if (r[2] > w - 2 || taken.some(t => hit(t, r))) continue;
      taken.push(r); n++; g.fillStyle = c.text; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); g.strokeStyle = c.halo; g.lineWidth = 3.5; g.strokeText(p.name, x + 6, y); g.fillText(p.name, x + 6, y);
    }
  }
  draw() {
    if (!this.w) return; const { g, d, c, w, h } = this, s = this.S;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = c.sea; g.fillRect(0, 0, this.cv.width, this.cv.height);
    if (this.bv) { const o = this.bv, k = 2 ** (this.v.z - o.z), dx = (o.x - this.v.x) * s, dy = (o.y - this.v.y) * s; g.setTransform(d, 0, 0, d, 0, 0); g.drawImage(this.base, w / 2 + dx - w * k / 2, h / 2 + dy - h * k / 2, w * k, h * k); }
    g.setTransform(d, 0, 0, d, 0, 0); g.lineJoin = g.lineCap = 'round';
    for (const casing of [true, false]) for (const l of this.lines) {
      if (casing && l.faint) continue;
      g.beginPath(); l.pts.forEach((p, i) => { const [x, y] = this.px(p); if (!i) return g.moveTo(x, y); const [a, b] = this.px(l.pts[i - 1]), L = Math.hypot(x - a, y - b); if (l.fly?.[i]) g.quadraticCurveTo((a + x) / 2 + (b - y) * .16, (b + y) / 2 + (x - a) * .16, x, y); else if (L) g.lineTo(x, y); });
      g.setLineDash(l.faint ? [2, 6] : []); g.strokeStyle = casing ? c.line : l.color; g.lineWidth = l.faint ? 2 : casing ? 7 : 4; g.stroke();
    }
    g.setLineDash([]);
    for (const p of [...this.pins].sort((a, b) => (a.top - b.top) || b.lat - a.lat)) { const [x, y] = this.px(p); if (x > -30 && x < w + 30 && y > -10 && y < h + 50) this.stone(g, x, y, p); }
    const km = 40075 * Math.cos(unLat(this.v.y) * Math.PI / 180) / (256 * 2 ** this.v.z), nice = [.05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].findLast(n => n / km <= 96) || .05, L = nice / km;
    g.strokeStyle = c.halo; g.lineWidth = 5; const bar = () => { g.beginPath(); g.moveTo(14, h - 20); g.lineTo(14, h - 14); g.lineTo(14 + L, h - 14); g.lineTo(14 + L, h - 20); g.stroke(); }; bar(); g.strokeStyle = c.text; g.lineWidth = 2; bar();
    g.font = '600 13px "Be Vietnam Pro",system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const t = nice < 1 ? nice * 1000 + ' m' : nice + ' km'; g.strokeStyle = c.halo; g.lineWidth = 3.5; g.strokeText(t, 20, h - 21); g.fillStyle = c.text; g.fillText(t, 20, h - 21);
  }
  stone(g, x, y, p) { // a pin shaped like a roadside kilometre stone
    const k = p.top ? 1.28 : p.small ? .7 : 1, W = 24 * k, H = 30 * k, l = x - W / 2, t = y - H, r = W / 2;
    const shape = () => { g.beginPath(); g.moveTo(l, y); g.lineTo(l, t + r); g.arc(x, t + r, r, Math.PI, 0); g.lineTo(l + W, y); g.closePath(); };
    g.fillStyle = 'rgba(8,30,36,.28)'; g.beginPath(); g.ellipse(x + 3, y + 1, W * .55, 3.5 * k, 0, 0, 7); g.fill();
    shape(); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip(); g.fillStyle = p.color; g.fillRect(l, t, W, p.n ? H * .36 : H * .62); g.restore();
    shape(); g.strokeStyle = this.c.ink; g.lineWidth = 1.6; g.stroke();
    if (p.n) { g.fillStyle = '#10282f'; g.font = `700 ${Math.round(16 * k)}px "Barlow Condensed","Arial Narrow",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.n, x, y - H * .29); g.textAlign = 'left'; }
  }
  pinAt(x, y) { let best = null, bd = 26; for (const p of this.pins) { const [a, b] = this.px(p), d = Math.hypot(a - x, b - 15 - y); if (d < bd) { bd = d; best = p; } } return best; }
  pointers() {
    const P = new Map(), el = this.cv; let start, gap, lastTap = 0;
    const xy = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); cancelAnimationFrame(this.fly); P.set(e.pointerId, xy(e)); if (P.size === 1) start = { p: xy(e), t: e.timeStamp, far: false }; gap = null; });
    el.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) { el.style.cursor = this.pinAt(...xy(e)) ? 'pointer' : this.picking ? 'crosshair' : 'grab'; return; }
      const old = P.get(e.pointerId), now = xy(e); P.set(e.pointerId, now);
      if (P.size === 1) { if (Math.hypot(now[0] - start.p[0], now[1] - start.p[1]) > 6) start.far = true; if (!start.far) return; const s = this.S; this.v.x -= (now[0] - old[0]) / s; this.v.y -= (now[1] - old[1]) / s; this.moved = true; this.clampView(); this.frame(); this.redraw(); }
      else if (P.size === 2) { start.far = true; const [a, b] = [...P.values()], g2 = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) this.zoom(Math.log2(g2 / gap), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = g2; }
    });
    const up = e => { if (!P.delete(e.pointerId)) return; gap = null; if (P.size || start.far || e.type !== 'pointerup') { if (P.size) start.far = true; return; }
      const [x, y] = xy(e), pin = !this.picking && this.pinAt(x, y); if (pin) return this.on.onPin(pin.id);
      if (e.timeStamp - lastTap < 320 && !this.picking) { this.zoom(1, x, y); lastTap = 0; } else { lastTap = e.timeStamp; this.on.onTap(this.at(x, y)); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); this.zoom(-e.deltaY * (e.deltaMode ? .05 : e.ctrlKey ? .01 : .0022), ...xy(e)); }, { passive: false });
    el.addEventListener('keydown', e => { const m = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key]; if (m) { e.preventDefault(); this.v.x += m[0] / this.S; this.v.y += m[1] / this.S; this.moved = true; this.clampView(); this.frame(); this.redraw(); } else if (e.key === '+' || e.key === '=') this.zoom(.7); else if (e.key === '-') this.zoom(-.7); });
  }
}
