// Nối app với điện thoại: lưu tệp, bản dùng khi mất mạng, báo có bản mới.
window.claude = { phone: true, use: async n => n === 'downloads' ? { save: async ({ filename, data }) => {
  const type = { ics: 'text/calendar', csv: 'text/csv', json: 'application/json' }[filename.split('.').pop()] || 'text/plain', file = new File([data], filename, { type });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return { status: 'saved' }; } catch (e) { if (e.name === 'AbortError') throw { code: 'declined' }; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return { status: 'saved' };
} } : null };
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) { const had = !!navigator.serviceWorker.controller; if (had) navigator.serviceWorker.addEventListener('controllerchange', () => dispatchEvent(new Event('chang:update')));
  addEventListener('DOMContentLoaded', () => navigator.serviceWorker.register('sw.js').then(r => { document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); return navigator.serviceWorker.ready; }).then(r => r.active.postMessage('rest')).catch(() => {})); }
// Trong Safari, trước khi cài: nói cách cài, vì chuyến tạo trong Safari ở lại Safari.
addEventListener('DOMContentLoaded', () => {
  const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches, apple = /iPhone|iPad/.test(navigator.userAgent); let hide = false; try { hide = localStorage.tip; } catch { /* tab riêng tư */ }
  if (installed || !apple || hide) return;
  const d = document.createElement('div'); d.id = 'tip'; d.innerHTML = '<p><b>Đưa Chặng ra Màn hình chính trước</b>Chạm nút Chia sẻ, rồi chọn Thêm vào MH chính. Chuyến tạo trong Safari sẽ không tự chuyển sang.</p><button aria-label="Ẩn hướng dẫn">Ẩn</button>';
  d.querySelector('button').onclick = () => { d.remove(); try { localStorage.tip = 1; } catch { /* không sao */ } }; document.body.append(d);
});
