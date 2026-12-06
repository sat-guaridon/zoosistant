import { fitCanvas } from '../core/dom.js';
import { S } from '../core/store.js';

export function createEcg(canvas) {
  const buffer = new Array(170).fill(0);
  let phase = 0;
  return {
    buffer,
    draw(dt) {
      const { ctx, w, h } = fitCanvas(canvas);
      if (w < 2) return;
      phase += dt * (S.sim.pulse / 60);
      const p = phase % 1;
      let v = 0;
      if (p < 0.08) v = Math.sin((p / 0.08) * Math.PI) * 0.12;
      else if (p < 0.14) v = -0.18;
      else if (p < 0.2) v = 1;
      else if (p < 0.26) v = -0.35;
      else if (p < 0.45) v = Math.sin(((p - 0.26) / 0.19) * Math.PI) * 0.28;
      else v = Math.sin(p * 6) * 0.02;
      buffer.push(v + (Math.random() - 0.5) * 0.03);
      buffer.shift();

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(94,234,212,.10)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(0, (h / 5) * i); ctx.lineTo(w, (h / 5) * i); ctx.stroke();
      }
      const alert = S.sim.state === 'anxious';
      const color = alert ? '#FF5A5F' : '#5EEAD4';
      ctx.beginPath();
      buffer.forEach((val, i) => {
        const x = (i / (buffer.length - 1)) * w;
        const y = h * 0.64 - val * h * 0.44;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      });
      ctx.strokeStyle = color; ctx.lineWidth = 2;
      ctx.shadowColor = color; ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.font = '700 11px -apple-system, Segoe UI, Roboto, sans-serif';
      ctx.fillText(`${Math.round(S.sim.pulse)} уд/мин`, 8, 16);
    }
  };
}

export const idleBuffer = new Array(170).fill(0);
export function advanceIdle(dt) {
  const p = (performance.now() / 1000 * (S.sim.pulse / 60)) % 1;
  let v = 0;
  if (p < 0.08) v = Math.sin((p / 0.08) * Math.PI) * 0.12;
  else if (p < 0.14) v = -0.18;
  else if (p < 0.2) v = 1;
  else if (p < 0.26) v = -0.35;
  else if (p < 0.45) v = Math.sin(((p - 0.26) / 0.19) * Math.PI) * 0.28;
  idleBuffer.push(v);
  idleBuffer.shift();
}