import { $ } from '../core/dom.js';
import { rnd, ri } from '../core/utils.js';

const COLORS = ['#0FB5A6', '#5EEAD4', '#FF9F1C', '#7C5CFF', '#FF5A5F', '#3E8BFF'];
let particles = [];
let canvas = null;
let ctx = null;

export function initConfetti() {
  canvas = $('#fx');
  ctx = canvas.getContext('2d');
}

export function burst() {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, rect.width);
  canvas.height = Math.max(1, rect.height);
  for (let i = 0; i < 90; i++) {
    particles.push({
      x: rect.width / 2, y: rect.height * 0.42,
      vx: rnd(-260, 260), vy: rnd(-470, -130), g: rnd(520, 900),
      size: rnd(4, 9), color: COLORS[ri(0, COLORS.length - 1)],
      rot: rnd(0, 6), vr: rnd(-8, 8), life: 1.6
    });
  }
}

export function drawConfetti(dt) {
  if (!canvas || !particles.length) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => {
    p.life -= dt;
    if (p.life <= 0) return false;
    p.vy += p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
    ctx.restore();
    return true;
  });
  if (!particles.length) ctx.clearRect(0, 0, canvas.width, canvas.height);
}