import { S } from './store.js';
import { tick } from './sim.js';
import { drawConfetti } from '../ui/confetti.js';
import { advanceIdle } from '../ui/ecg.js';

const hooks = new Set();
let last = performance.now();
let acc = 0;
let running = false;
let onTick = null;

export const addFrame = (fn) => { hooks.add(fn); return () => hooks.delete(fn); };
export const setTickHandler = (fn) => { onTick = fn; };

function loop(now) {
  const dt = Math.min(0.06, (now - last) / 1000);
  last = now;
  if (!document.hidden) {
    acc += dt * (S.sim.speed || 1);
    let guard = 0;
    while (acc >= 1 && guard < 4) {
      acc -= 1; guard += 1;
      tick();
      if (onTick) onTick();
    }
    hooks.forEach((fn) => { try { fn(dt); } catch (e) { /* keep loop alive */ } });
    advanceIdle(dt);
    drawConfetti(dt);
  }
  requestAnimationFrame(loop);
}

export function startTicker() {
  if (running) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(loop);
}