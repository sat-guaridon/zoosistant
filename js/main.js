import { startApp } from './core/app.js';
import { initViewport } from './core/viewport.js';
import { initPwa } from './core/pwa.js';

function fail(message) {
  const splash = document.getElementById('splash');
  if (!splash) return;
  const text = String(message || 'Неизвестная ошибка').replace(/[<>&]/g, '');
  splash.classList.remove('off');
  splash.innerHTML = `<div style="padding:24px;text-align:center;max-width:340px;font:600 13px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;color:#D93B40">
    <div style="font-size:15px;font-weight:800;margin-bottom:8px">Ошибка запуска</div>
    <div style="word-break:break-word">${text}</div>
    <div style="margin-top:12px;color:#75838F;font-weight:500">Подробности — в консоли. Ctrl+Shift+R</div></div>`;
}

window.addEventListener('unhandledrejection', (e) => fail(e.reason && e.reason.message ? e.reason.message : e.reason));

function boot() {
  try {
    initPwa();
    initViewport();
    startApp();
  } catch (e) {
    fail(e && e.message);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
