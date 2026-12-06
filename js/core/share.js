import { S } from './store.js';
import { HISTORY, todayData } from './history.js';
import { dd, tm, hrs, money } from './format.js';
import { download, downloadDataUrl } from './utils.js';
import { roundRect } from './dom.js';
import { toast } from '../ui/toast.js';
import { burst } from '../ui/confetti.js';

export function exportCsv() {
  let csv = 'date,calm_index,episodes,quiet_minutes,bark_minutes\n';
  HISTORY.days.forEach((d) => {
    csv += `${new Date(d.t).toISOString().slice(0, 10)},${d.calm},${d.episodes},${d.quietMinutes},${d.hours.reduce((s, h) => s + h.bark, 0)}\n`;
  });
  download('zoosistant-report.csv', csv, 'text/csv;charset=utf-8');
  toast('CSV выгружен', { icon: 'download' });
}

export function exportJson() {
  download('zoosistant-data.json', JSON.stringify(S, null, 2), 'application/json');
  toast('Данные выгружены', { icon: 'download' });
}

export function printVetReport() {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;left:-9999px;width:820px;height:1100px';
  document.body.appendChild(frame);
  const doc = frame.contentWindow.document;
  const rows = HISTORY.days.flatMap((d) => d.eps).slice(-24).map((e) =>
    `<tr><td>${dd(e.t)}</td><td>${tm(e.t)}</td><td>${e.dur} мин</td><td>${e.pulse}</td><td>${e.help}</td></tr>`).join('');
  const avg = Math.round(HISTORY.days.reduce((s, d) => s + d.calm, 0) / HISTORY.days.length);
  const eps = HISTORY.days.reduce((s, d) => s + d.episodes, 0);
  const quiet = Math.round(HISTORY.days.reduce((s, d) => s + d.quietMinutes, 0) / 60);
  doc.open();
  doc.write(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Отчёт Zoosistant</title>
<style>body{font:14px -apple-system,Segoe UI,Arial,sans-serif;padding:34px;color:#14202B}
h1{font-size:23px;margin:0 0 10px}table{width:100%;border-collapse:collapse;margin-top:14px}
td,th{border-bottom:1px solid #dde4e9;padding:6px;text-align:left;font-size:12px}
.k{color:#0A8F84;font-weight:700}.m{color:#75838F;font-size:11px;margin-top:22px}</style></head><body>
<h1>Zoosistant · Отчёт для специалиста</h1>
<p><b>Пациент:</b> ${S.dog.name}, ${S.dog.breed}, ${S.dog.age} года, ${S.dog.weight} кг<br>
<b>Владелец:</b> ${S.owner}, Минск<br><b>Период:</b> ${dd(HISTORY.days[0].t)} — ${dd(todayData().t)}</p>
<p class="k">Средний индекс спокойствия: ${avg}/100 · Эпизодов: ${eps} · Тишины: ${quiet} ч</p>
<p><b>Эффективность шагов:</b> звуки 62%, голос хозяина 84%, лакомство 91%</p>
<table><tr><th>Дата</th><th>Время</th><th>Длительность</th><th>Пульс</th><th>Что помогло</th></tr>${rows}</table>
<p style="margin-top:18px"><b>Рекомендации системы:</b> увеличить утреннюю прогулку; пик тревоги 14:00–16:00; закрепить команду «Тихо» с подкреплением.</p>
<p class="m">Сформировано Zoosistant · демонстрационные данные</p></body></html>`);
  doc.close();
  setTimeout(() => {
    try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (e) { /* noop */ }
    setTimeout(() => frame.remove(), 1500);
  }, 350);
  toast('Отчёт отправлен на печать / PDF', { icon: 'download' });
}

export function shareQuietCard() {
  const cv = document.createElement('canvas');
  cv.width = 1080; cv.height = 1350;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 1080, 1350);
  g.addColorStop(0, '#12C2B0'); g.addColorStop(0.55, '#5EEAD4'); g.addColorStop(1, '#FFD79A');
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1350);
  c.fillStyle = 'rgba(255,255,255,.95)';
  roundRect(c, 70, 210, 940, 930, 48); c.fill();
  c.fillStyle = '#065F58'; c.font = '800 38px -apple-system, Segoe UI, Arial';
  c.fillText('Zoosistant · Отчёт о тишине', 118, 152);
  c.fillStyle = '#14202B'; c.font = '800 74px -apple-system, Segoe UI, Arial';
  c.fillText(S.dog.name, 118, 330);
  c.fillStyle = '#75838F'; c.font = '400 32px -apple-system, Segoe UI, Arial';
  c.fillText(`${S.dog.breed} · ${dd(Date.now())}`, 118, 382);
  c.fillStyle = '#0FB5A6'; c.font = '800 148px -apple-system, Segoe UI, Arial';
  c.fillText(String(todayData().calm), 118, 560);
  c.fillStyle = '#75838F'; c.font = '600 32px -apple-system, Segoe UI, Arial';
  c.fillText('индекс спокойствия из 100', 118, 608);
  c.fillStyle = '#14202B'; c.font = '700 44px -apple-system, Segoe UI, Arial';
  c.fillText(`${hrs(S.today.calmMinutes)} тишины`, 118, 710);
  c.fillStyle = '#75838F'; c.font = '400 30px -apple-system, Segoe UI, Arial';
  c.fillText(`${S.today.episodes} эпизода тревоги · ${S.today.scenarios} сценария ИИ`, 118, 762);
  todayData().hours.forEach((h, i) => {
    const x = 118 + i * 35;
    c.fillStyle = '#FF5A5F'; c.fillRect(x, 1000 - h.bark * 4, 26, h.bark * 4);
    c.fillStyle = 'rgba(15,181,166,.42)'; c.fillRect(x, 1000, 26, h.quiet * 1.6);
  });
  c.fillStyle = '#065F58'; c.font = '700 34px -apple-system, Segoe UI, Arial';
  c.fillText('Спокойная собака — тихие соседи', 118, 1190);
  c.fillStyle = '#ffffff'; c.font = '600 28px -apple-system, Segoe UI, Arial';
  c.fillText(location.host || 'zoosistant', 118, 1268);
  downloadDataUrl('zoosistant-quiet-report.png', cv.toDataURL('image/png'));
  burst();
  toast('Карточка отчёта сохранена', { icon: 'share' });
}

export function snapshot(canvas) {
  if (!canvas) return;
  downloadDataUrl('zoosistant-snapshot.png', canvas.toDataURL('image/png'));
  toast('Снимок сохранён', { icon: 'cam' });
}

export const appUrl = () => location.href.split('#')[0];
export { money };