// Joins the planner to the phone: file saving, offline copy, lasting storage.
window.claude = { phone: true, use: async n => n === 'downloads' ? { save: async ({ filename, data }) => {
  const type = { ics: 'text/calendar', csv: 'text/csv', json: 'application/json' }[filename.split('.').pop()] || 'text/plain', file = new File([data], filename, { type });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return { status: 'saved' }; } catch (e) { if (e.name === 'AbortError') throw { code: 'declined' }; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return { status: 'saved' };
} } : null };
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active.postMessage('rest')).catch(() => {}));
// In Safari, before it is installed: say how, because trips made in Safari stay in Safari.
addEventListener('DOMContentLoaded', () => {
  const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches, apple = /iPhone|iPad/.test(navigator.userAgent); let hide = false; try { hide = localStorage.tip; } catch { /* private tab */ }
  if (installed || !apple || hide) return;
  const d = document.createElement('div'); d.id = 'tip'; d.innerHTML = '<p><b>Put Chặng on your Home Screen first</b>Tap the Share button, then Add to Home Screen. Trips you make here in Safari do not move across.</p><button aria-label="Hide this tip">Hide</button>';
  d.querySelector('button').onclick = () => { d.remove(); try { localStorage.tip = 1; } catch { /* fine */ } }; document.body.append(d);
});
