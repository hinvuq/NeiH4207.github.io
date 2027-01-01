// Tranh phong cảnh vẽ riêng cho Chặng: núi đá vôi, mặt nước, con đường và cột cây số. Màu trời đổi theo giờ.
const SKY = { dawn: ['#f9c9a8', '#fde8cf', '#8fc3c9', '#5d9ba6', '#35707e', '#1d4b59', '#f7a873', '#fff2dd'], day: ['#8fd3e8', '#dff3f2', '#8ec9c6', '#549f9f', '#2f7a7c', '#1b5358', '#62b8c9', '#ffffff'], dusk: ['#e8735a', '#fbc98a', '#a9748a', '#7a4d73', '#4d3359', '#2c2340', '#d8657a', '#ffe3a6'], night: ['#0b1f33', '#1f4357', '#1d3d4f', '#16303f', '#0f2431', '#091822', '#16384b', '#f2f4e4'] };
export const phase = h => h < 5 || h >= 19 ? 'night' : h < 8 ? 'dawn' : h < 16.5 ? 'day' : 'dusk';
let uid = 0;
function karst(seed, base, tall, n) { // dãy núi đá vôi: nhiều đỉnh tròn, sườn dựng đứng
  let s = seed; const r = () => (s = s * 16807 % 2147483647) / 2147483647; let d = `M-20 ${base}`, x = -20; const w = 480 / n;
  for (let i = 0; i < n; i++) { const W = w * (.7 + r() * .6), H = tall * (.35 + r() * .65), x2 = x + W; d += ` C${x + W * .06} ${base - H * .55} ${x + W * .16} ${base - H} ${x + W * .46} ${base - H} S${x2 - W * .08} ${base - H * .5} ${x2} ${base - H * .08}`; x = x2 - W * .12; }
  return d + ` L460 ${base} L460 420 L-20 420Z`;
}
const two = s => String(s).length > 8 && /\s/.test(s), size = s => Math.min(17, 106 / Math.max(5, s.length)).toFixed(1);
function name(s) { // tên dài thì chia hai dòng cho dễ đọc
  if (!two(s)) return `<text x="34" y="59" font-size="${size(s)}">${s}</text>`; const w = s.split(/\s+/); let k = 1, best = 99; for (let i = 1; i < w.length; i++) { const m = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (m < best) { best = m; k = i; } }
  const a = w.slice(0, k).join(' '), b = w.slice(k).join(' '), f = Math.min(size(a), size(b), 15); return `<text x="34" y="53" font-size="${f}">${a}</text><text x="34" y="68" font-size="${f}">${b}</text>`;
}
export function scene(h, { stone = '', km = '', seed = 11, tall = 1 } = {}) {
  const p = phase(h), [a, b, m1, m2, m3, m4, sea, sun] = SKY[p], id = 'a' + uid++, sy = { dawn: 176, day: 74, dusk: 168, night: 78 }[p], sx = { dawn: 92, day: 306, dusk: 280, night: 312 }[p], safe = s => String(s).replace(/[&<>"]/g, '');
  return `<svg viewBox="0 0 400 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".72" stop-color="${b}"/></linearGradient><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${b}"/><stop offset=".5" stop-color="${sea}"/></linearGradient></defs>
<rect width="400" height="360" fill="url(#${id}s)"/>${p === 'night' ? Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 73) % 400}" cy="${(i * 47) % 150 + 6}" r="${i % 4 ? .8 : 1.4}" fill="#fff" opacity=".8"/>`).join('') : ''}
<circle cx="${sx}" cy="${sy}" r="${p === 'day' ? 24 : 30}" fill="${sun}"/>${p === 'night' ? `<circle cx="${sx - 11}" cy="${sy - 6}" r="26" fill="${a}"/>` : ''}
${p !== 'night' ? `<g fill="#fff" opacity=".7"><path d="M40 84h74a11 11 0 0 0-12-15 20 20 0 0 0-37-3 14 14 0 0 0-25 18z"/><path d="M212 48h54a8 8 0 0 0-9-11 15 15 0 0 0-27-2 11 11 0 0 0-18 13z"/></g>` : ''}
<path d="${karst(seed, 236, 92 * tall, 6)}" fill="${m1}"/><path d="${karst(seed * 7 + 3, 246, 112 * tall, 5)}" fill="${m2}"/>
<rect y="244" width="400" height="120" fill="url(#${id}w)"/><path d="M${sx - 26} 250h52M${sx - 16} 258h40M${sx - 30} 267h34M${sx - 6} 276h30" stroke="${sun}" stroke-width="3" stroke-linecap="round" opacity=".75"/>
<g transform="translate(150 262)"><path d="M0 8c10 8 40 8 52 0l-5 9H7z" fill="${m4}"/><path d="M27 9V-16c12 6 16 15 16 22z" fill="#cf1f2b"/><path d="M25 9V-12C16-6 13 2 12 7z" fill="#fff" opacity=".9"/></g>
<path d="${karst(seed * 13 + 5, 262, 128 * tall, 3).replace('M-20 262', 'M-20 262').replace(/L460 262 L460 420/, 'L460 300 L460 420')}" fill="${m3}" opacity="0"/>
<path d="M-10 300C60 272 110 292 190 290s150-22 220-6v90H-10z" fill="${m3}"/><path d="M-10 326C90 298 180 322 410 306v60H-10z" fill="${m4}"/>
<path d="M122 362C168 330 246 326 268 312c12-8-14-12-34-13 34-1 62 4 54 15-12 17-64 24-74 48z" fill="#33474d"/><path d="M178 356c20-15 60-22 84-37" stroke="#ffc72e" stroke-width="2.600" stroke-dasharray="9 8" fill="none"/>
${stone ? `<g transform="translate(292 206)"><ellipse cx="36" cy="98" rx="42" ry="6" fill="#000" opacity=".22"/><path d="M0 98V34a34 34 0 0 1 68 0v64z" fill="#fff" stroke="#10282f" stroke-width="3"/><path d="M1.500 38V34a32.500 32.500 0 0 1 65 0v4z" fill="#cf1f2b"/><g font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" text-anchor="middle" fill="#10282f">${name(safe(stone))}<text x="34" y="${two(stone) ? 90 : 84}" font-size="${Math.min(22, 150 / Math.max(4, safe(km).length)).toFixed(1)}">${safe(km)}</text></g></g>` : ''}</svg>`;
}
