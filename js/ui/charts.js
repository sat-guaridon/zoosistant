import { html, fitCanvas } from '../core/dom.js';
import { esc } from '../core/utils.js';
import { dd } from '../core/format.js';

export function areaChart(values, { height = 110, night = true } = {}) {
  const w = 320;
  const max = Math.max(...values) * 1.12;
  const min = Math.min(...values) * 0.85;
  const px = (i) => (i / (values.length - 1)) * w;
  const py = (v) => height - ((v - min) / (max - min || 1)) * height;
  let line = '';
  values.forEach((v, i) => { line += `${i ? 'L' : 'M'}${px(i).toFixed(1)} ${py(v).toFixed(1)} `; });
  const fill = `${line}L${w} ${height} L0 ${height} Z`;
  const id = 'ar' + Math.random().toString(36).slice(2, 7);
  return html`
    <svg class="chart" viewBox="0 0 ${w} ${height}" preserveAspectRatio="none" style="height:${height}px" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0FB5A6" stop-opacity=".4"/><stop offset="1" stop-color="#0FB5A6" stop-opacity="0"/>
      </linearGradient></defs>
      ${night ? html`<rect x="0" y="0" width="${w * 0.29}" height="${height}" fill="#3E8BFF" opacity=".07"/>
      <rect x="${w * 0.875}" y="0" width="${w * 0.125}" height="${height}" fill="#3E8BFF" opacity=".07"/>` : ''}
      <path d="${fill}" fill="url(#${id})"/>
      <path d="${line}" fill="none" stroke="#0FB5A6" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"
        style="stroke-dasharray:2400;stroke-dashoffset:2400;animation:drawLine 1.4s var(--ease) forwards"/>
    </svg>`;
}

export function hourBars(hours) {
  const max = Math.max(...hours.map((h) => h.bark + h.quiet)) || 1;
  return html`
    <div class="bars">
      ${hours.map((h, i) => html`<div title="${i}:00 — лай ${h.bark} мин">
        <span style="height:${(h.bark / max) * 100}%;background:var(--coral)"></span>
        <span style="height:${(h.quiet / max) * 100}%;background:var(--brand);opacity:.32;border-radius:0 0 3px 3px"></span>
      </div>`)}
    </div>
    <div class="bt xs mut mt8">
      <span>00:00</span>
      <span class="legend"><span><i style="background:var(--coral)"></i>лай</span><span><i style="background:var(--brand);opacity:.4"></i>тишина</span></span>
      <span>23:00</span>
    </div>`;
}

export function donut(parts) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = 52, c = 2 * Math.PI * r;
  let offset = 0;
  const arcs = parts.map((p) => {
    const len = (p.value / total) * c;
    const arc = html`<circle cx="65" cy="65" r="${r}" fill="none" stroke="${p.color}" stroke-width="16"
      stroke-dasharray="${Math.max(0, len - 3)} ${c - Math.max(0, len - 3)}" stroke-dashoffset="${-offset}" stroke-linecap="round"/>`;
    offset += len;
    return arc;
  });
  return html`
    <div class="row g12">
      <svg width="126" height="126" viewBox="0 0 130 130" style="transform:rotate(-90deg);flex:0 0 auto" aria-hidden="true">${arcs}</svg>
      <div class="f1 col g8">
        ${parts.map((p) => html`<div class="bt sm"><span class="row g6"><i style="width:10px;height:10px;border-radius:3px;background:${p.color};display:block"></i>${esc(p.name)}</span><b class="num">${p.value}%</b></div>`)}
      </div>
    </div>`;
}

export function heatmap(days) {
  return html`
    <div class="heat">
      ${days.map((d) => {
        const t = (d.calm - 60) / 37;
        return html`<button style="background:rgba(15,181,166,${(0.14 + t * 0.8).toFixed(2)})" data-act="dayInfo" data-arg="${d.t}" aria-label="${dd(d.t)}: индекс ${d.calm}"></button>`;
      })}
    </div>
    <div class="bt xs mut mt8"><span>4 недели назад</span><span>сегодня</span></div>`;
}

export function waveform(seed, color = '#7C5CFF') {
  const bars = Array.from({ length: 40 }, (_, i) => {
    const h = Math.abs(Math.sin(i * 0.7 + seed)) * 13 + 1.5;
    return `<rect x="${i * 2.5}" y="${8 - h / 2}" width="1.4" height="${h}" rx="1" fill="${color}" opacity=".55"/>`;
  }).join('');
  return `<svg width="100%" height="16" viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`;
}

export function drawSparkline(canvas, buffer, alert) {
  const { ctx, w, h } = fitCanvas(canvas);
  if (w < 2) return;
  const data = buffer.slice(-60);
  ctx.clearRect(0, 0, w, h);
  const max = 1.25, min = -0.45;
  ctx.beginPath();
  data.forEach((p, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((p - min) / (max - min)) * h;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  });
  ctx.strokeStyle = alert ? '#FF5A5F' : '#0FB5A6';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  ctx.fillStyle = alert ? 'rgba(255,90,95,.13)' : 'rgba(15,181,166,.13)';
  ctx.fill();
}