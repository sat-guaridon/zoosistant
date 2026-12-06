import { fitCanvas, roundRect } from '../core/dom.js';
import { S } from '../core/store.js';
import { rnd } from '../core/utils.js';

export function createScene(canvas) {
  const dust = Array.from({ length: 26 }, () => ({ x: rnd(40, 210), y: rnd(20, 190), r: rnd(0.6, 1.8), v: rnd(3, 10) }));
  const rings = [];
  const notes = [];
  const treats = [];
  let t = 0;
  let react = 0;
  let dogX = 200;

  const api = {
    bark() { rings.push({ r: 6, a: 1 }); },
    playNotes() { for (let i = 0; i < 5; i++) notes.push({ x: rnd(150, 250), y: 180, t: rnd(0, 1.6) }); },
    react() { react = 1.3; },
    tossTreat() { treats.push({ p: 0 }); },
    draw(dt) {
      const { ctx, w, h } = fitCanvas(canvas);
      if (w < 2) return;
      t += dt;
      const v = S.view;
      const scale = w / 400;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.scale(scale, scale);
      ctx.translate(200, 125); ctx.scale(v.zoom, v.zoom); ctx.translate(-200, -125);

      const night = v.night;
      const light = v.light / 100;
      const wall = ctx.createLinearGradient(0, 0, 0, 250);
      if (night) { wall.addColorStop(0, '#2A3A4E'); wall.addColorStop(1, '#16222E'); }
      else {
        wall.addColorStop(0, `rgb(${Math.round(214 + light * 32)},${Math.round(206 + light * 30)},${Math.round(192 + light * 28)})`);
        wall.addColorStop(1, `rgb(${Math.round(200 + light * 30)},${Math.round(188 + light * 28)},${Math.round(172 + light * 26)})`);
      }
      ctx.fillStyle = wall;
      ctx.fillRect(-140, -140, 700, 560);

      // window
      ctx.fillStyle = night ? '#101B26' : '#CFE8F5';
      roundRect(ctx, 26, 26, 110, 90, 10); ctx.fill();
      ctx.strokeStyle = night ? '#3A4A5E' : '#fff'; ctx.lineWidth = 5;
      roundRect(ctx, 26, 26, 110, 90, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(81, 26); ctx.lineTo(81, 116); ctx.moveTo(26, 71); ctx.lineTo(136, 71); ctx.stroke();
      if (night) { ctx.fillStyle = '#F5F0C8'; ctx.beginPath(); ctx.arc(112, 48, 9, 0, 7); ctx.fill(); }

      if (!night && light > 0.15) {
        ctx.save();
        ctx.globalAlpha = 0.34 * light;
        const beam = ctx.createLinearGradient(60, 60, 240, 220);
        beam.addColorStop(0, 'rgba(255,240,200,.95)');
        beam.addColorStop(1, 'rgba(255,240,200,0)');
        ctx.fillStyle = beam;
        ctx.beginPath(); ctx.moveTo(30, 30); ctx.lineTo(136, 30); ctx.lineTo(280, 230); ctx.lineTo(120, 230); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        dust.forEach((d) => {
          d.y -= d.v * dt;
          if (d.y < 20) d.y = 200;
          ctx.beginPath(); ctx.arc(d.x + Math.sin(t + d.x) * 4, d.y, d.r, 0, 7); ctx.fill();
        });
      }

      // floor + rug
      ctx.fillStyle = night ? '#243040' : '#E3D3BE';
      ctx.fillRect(-140, 190, 700, 240);
      ctx.fillStyle = night ? '#2C3949' : '#D9C6AE';
      for (let i = -2; i < 11; i++) ctx.fillRect(i * 52, 190, 2, 240);
      ctx.fillStyle = night ? '#33465C' : '#BFE6DF';
      ctx.beginPath(); ctx.ellipse(200, 215, 120, 26, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = night ? '#3E5570' : '#9FD6CC'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(200, 215, 104, 20, 0, 0, 7); ctx.stroke();

      // sofa
      ctx.fillStyle = night ? '#3B4A5E' : '#C9D6E2';
      roundRect(ctx, -30, 120, 120, 66, 14); ctx.fill();
      ctx.fillStyle = night ? '#46586E' : '#DCE7F0';
      roundRect(ctx, -30, 110, 120, 26, 12); ctx.fill();

      // plant
      ctx.fillStyle = night ? '#3E5570' : '#C8A882';
      roundRect(ctx, 366, 160, 26, 32, 6); ctx.fill();
      ctx.strokeStyle = night ? '#2F6B58' : '#4E9E7E'; ctx.lineWidth = 4;
      for (let i = -2; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(379, 160);
        ctx.quadraticCurveTo(379 + i * 14, 130 + Math.sin(t * 0.8 + i) * 3, 379 + i * 20, 112);
        ctx.stroke();
      }

      // station
      const sx = 330;
      ctx.fillStyle = night ? '#4A5A6E' : '#FFFFFF';
      roundRect(ctx, sx - 16, 132, 32, 58, 14); ctx.fill();
      ctx.fillStyle = night ? '#22303F' : '#2B3A47';
      ctx.beginPath(); ctx.arc(sx, 150, 8, 0, 7); ctx.fill();
      ctx.fillStyle = '#5EEAD4';
      ctx.beginPath(); ctx.arc(sx - 2, 148, 2.4, 0, 7); ctx.fill();
      if (S.devices.station.led && S.devices.station.online) {
        ctx.strokeStyle = `rgba(15,181,166,${(0.45 + Math.sin(t * 2) * 0.3).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, 178, 10, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = night ? '#3A4A5E' : '#E7EDF2';
      roundRect(ctx, sx - 20, 188, 40, 8, 4); ctx.fill();

      // dog
      const state = S.sim.state;
      let lying = false, earsBack = false, dy = 196;
      if (state === 'sleep') { dogX = 170; lying = true; }
      else if (state === 'anxious') { dogX = 200 + Math.sin(t * 2.4) * 66; earsBack = true; }
      else if (state === 'eating') { dogX = 300; }
      else if (state === 'play') { dogX = 205; dy = 196 - Math.abs(Math.sin(t * 4)) * 16; }
      else { dogX += (200 - dogX) * Math.min(1, dt * 2); }

      const breathe = 1 + Math.sin(t * (lying ? 1.4 : 2.6)) * 0.02;
      ctx.save();
      ctx.translate(dogX, dy); ctx.scale(1, breathe);
      ctx.fillStyle = 'rgba(16,28,38,.13)';
      ctx.beginPath(); ctx.ellipse(0, 4, 32, 7, 0, 0, 7); ctx.fill();
      const body = '#F2A94E', white = '#FFF7EE';

      if (lying) {
        ctx.fillStyle = body; roundRect(ctx, -34, -24, 68, 26, 13); ctx.fill();
        ctx.fillStyle = white; roundRect(ctx, -14, -12, 34, 14, 7); ctx.fill();
        ctx.fillStyle = body; ctx.beginPath(); ctx.arc(-34, -24, 15, 0, 7); ctx.fill();
        ctx.fillStyle = white; ctx.beginPath(); ctx.ellipse(-40, -20, 8, 6, 0, 0, 7); ctx.fill();
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.moveTo(-44, -34); ctx.lineTo(-50, -46); ctx.lineTo(-34, -38); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#2B2118'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-42, -26); ctx.lineTo(-36, -26); ctx.stroke();
        ctx.fillStyle = body; ctx.beginPath(); ctx.arc(34, -22, 9, 0, 7); ctx.fill();
      } else {
        const wag = Math.sin(t * (state === 'eating' || state === 'play' ? 16 : 6)) * (state === 'anxious' ? 0.2 : 0.5);
        ctx.fillStyle = body; ctx.beginPath(); ctx.arc(-30, -30, 10, 0, 7); ctx.fill();
        ctx.save(); ctx.translate(-30, -32); ctx.rotate(wag);
        ctx.fillStyle = white; ctx.beginPath(); ctx.arc(-8, -4, 7, 0, 7); ctx.fill(); ctx.restore();
        ctx.fillStyle = body; roundRect(ctx, -30, -40, 52, 34, 16); ctx.fill();
        ctx.fillStyle = white; roundRect(ctx, -14, -26, 30, 20, 10); ctx.fill();
        ctx.fillStyle = body;
        [-22, -8, 8, 16].forEach((x) => { roundRect(ctx, x, -12, 8, 14, 4); ctx.fill(); });
        const hx = 22 + (state === 'eating' ? 6 : 0);
        const hy = -52 + (state === 'eating' ? 26 : 0);
        ctx.fillStyle = body; ctx.beginPath(); ctx.arc(hx, hy, 17, 0, 7); ctx.fill();
        ctx.fillStyle = white; ctx.beginPath(); ctx.ellipse(hx + 6, hy + 6, 10, 8, 0, 0, 7); ctx.fill();
        ctx.fillStyle = body;
        const eo = earsBack ? 6 : 0;
        ctx.beginPath(); ctx.moveTo(hx - 10, hy - 10); ctx.lineTo(hx - 16 + eo, hy - 26 + (earsBack ? 10 : 0)); ctx.lineTo(hx - 2, hy - 16); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(hx + 8, hy - 11); ctx.lineTo(hx + 15 - eo, hy - 26 + (earsBack ? 10 : 0)); ctx.lineTo(hx + 15, hy - 13); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2B2118';
        if (Math.sin(t * 1.3) > 0.97) ctx.fillRect(hx + 1, hy - 3, 5, 1.6);
        else { ctx.beginPath(); ctx.arc(hx + 3, hy - 2, 2.6, 0, 7); ctx.fill(); }
        ctx.beginPath(); ctx.ellipse(hx + 13, hy + 4, 3, 2.4, 0, 0, 7); ctx.fill();
        if (react > 0) {
          react -= dt;
          ctx.strokeStyle = 'rgba(124,92,255,.7)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(hx, hy, 22 + Math.sin(t * 10) * 3, 0, 7); ctx.stroke();
        }
      }
      ctx.restore();

      // effects
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.r += 90 * dt; r.a -= dt * 1.1;
        if (r.a <= 0) { rings.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(255,90,95,${r.a.toFixed(2)})`; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(dogX + 20, 140, r.r, 0, 7); ctx.stroke();
      }
      if (state === 'anxious' && Math.sin(t * 3) > 0.7) {
        ctx.fillStyle = '#FF5A5F'; roundRect(ctx, dogX + 30, 108, 44, 22, 10); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '700 13px -apple-system, Segoe UI, Roboto, sans-serif';
        ctx.fillText('Гав!', dogX + 38, 123);
      }
      if (state === 'sleep') {
        for (let i = 0; i < 3; i++) {
          const p = (t * 0.5 + i * 0.33) % 1;
          ctx.fillStyle = `rgba(62,139,255,${(1 - p).toFixed(2)})`;
          ctx.font = `700 ${10 + p * 8}px -apple-system, sans-serif`;
          ctx.fillText('z', 150 + p * 26, 150 - p * 40);
        }
      }
      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i]; n.t += dt;
        if (n.t > 2.4) { notes.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(124,92,255,${(1 - n.t / 2.4).toFixed(2)})`;
        ctx.font = '700 16px -apple-system, sans-serif';
        ctx.fillText('♪', n.x + Math.sin(n.t * 3) * 8, n.y - n.t * 30);
      }
      for (let i = treats.length - 1; i >= 0; i--) {
        const tr = treats[i]; tr.p += dt * 1.6;
        if (tr.p > 1) { treats.splice(i, 1); continue; }
        const x = 330 + (dogX - 330) * tr.p;
        const y = 150 - Math.sin(tr.p * Math.PI) * 50 + tr.p * 40;
        ctx.fillStyle = '#C97B3C'; roundRect(ctx, x - 5, y - 4, 10, 8, 3); ctx.fill();
      }

      // AI overlay
      if (v.ai) {
        const bx = dogX - 46, by = lying ? 166 : 126, bw = 94, bh = lying ? 42 : 78;
        const color = state === 'anxious' ? '#FF5A5F' : '#0FB5A6';
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
        roundRect(ctx, bx, by, bw, bh, 10); ctx.stroke(); ctx.setLineDash([]);
        const label = state === 'anxious' ? `тревога · 87%` : `${S.dog.name} · ${state === 'sleep' ? 'спит' : 'спокоен'} · 96%`;
        ctx.font = '700 11px -apple-system, Segoe UI, Roboto, sans-serif';
        const tw = ctx.measureText(label).width + 14;
        ctx.fillStyle = color; roundRect(ctx, bx, by - 19, tw, 17, 8); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillText(label, bx + 7, by - 7);
      }
      ctx.restore();

      // grain + vignette
      const grain = v.grain / 100;
      if (grain > 0.02) {
        ctx.save();
        ctx.globalAlpha = grain * 0.16;
        for (let i = 0; i < 90; i++) {
          ctx.fillStyle = i % 2 ? '#fff' : '#000';
          ctx.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
        }
        ctx.restore();
      }
      const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.95);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(16,28,38,.3)');
      ctx.fillStyle = vig; ctx.fillRect(0, 0, w, h);

      if (!S.devices.station.online) {
        ctx.fillStyle = 'rgba(16,28,38,.72)'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
        ctx.font = '700 14px -apple-system, sans-serif';
        ctx.fillText('Переподключение…', w / 2, h / 2);
        ctx.textAlign = 'left';
      }
    }
  };
  return api;
}