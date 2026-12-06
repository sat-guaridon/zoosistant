import { createSeed } from './seed.js';
import { getPath, setPath } from './utils.js';

const KEY = 'zoosistant_state_v3';

function load() {
  const base = createSeed();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    if (!saved || saved.version !== base.version) return base;
    const merged = { ...base, ...saved };
    merged.devices = { ...base.devices, ...(saved.devices || {}) };
    merged.devices.station = { ...base.devices.station, ...(saved.devices?.station || {}) };
    merged.devices.collar = { ...base.devices.collar, ...(saved.devices?.collar || {}) };
    merged.devices.dispenser = { ...base.devices.dispenser, ...(saved.devices?.dispenser || {}) };
    merged.sim = { ...base.sim, ...(saved.sim || {}), wait: 0 };
    merged.view = { ...base.view, ...(saved.view || {}) };
    merged.learning = { ...base.learning, ...(saved.learning || {}) };
    merged.today = { ...base.today, ...(saved.today || {}) };
    merged.counters = { ...base.counters, ...(saved.counters || {}) };
    merged.music = { ...base.music, ...(saved.music || {}), playing: false };
    merged.ui = {};
    if (merged.sim.state === 'anxious') merged.sim.state = 'calm';
    return merged;
  } catch (e) {
    return base;
  }
}

export const S = load();

let timer = null;
export function save() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ }
  }, 250);
}

export const get = (path) => getPath(S, path);

export function set(path, value) {
  setPath(S, path, value);
  save();
  return value;
}

export function toggle(path) {
  const next = !getPath(S, path);
  setPath(S, path, next);
  save();
  return next;
}

export function wipe() {
  try { localStorage.removeItem(KEY); } catch (e) { /* noop */ }
}

export const isPremium = () => S.premium && S.trialEnd > Date.now();
export const treatsLeft = () => S.devices.dispenser.treats;
export const unreadCount = () => S.notifications.filter((n) => !n.read).length;