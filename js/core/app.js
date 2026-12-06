import { $, $$ } from './dom.js';
import { S } from './store.js';
import screens from '../screens/index.js';
import { registerRoutes, setHandlers, resolve, routeKey, startRouter, currentRoute } from './router.js';
import { buildTabbar, renderHeader, renderTabbar } from '../ui/shell.js';
import { globalActions } from './actions.js';
import { startTicker, setTickHandler } from './ticker.js';
import { initConfetti } from '../ui/confetti.js';
import { Audio2 } from './audio.js';
import { setPath, getPath, buzz } from './utils.js';
import { toast } from '../ui/toast.js';
import { isSheetOpen } from '../ui/sheet.js';
import { save } from './store.js';

let destroyFn = null;
let lastKey = '';
let rendered = false;
let currentScreen = null;

const LIVE_LABELS = {
  pulse: () => Math.round(S.sim.pulse),
  activity: () => `${S.sim.activity}%`,
  noise: () => `${S.sim.noise} дБ`,
  barks: () => S.today.barks,
  episodes: () => S.today.episodes,
  calm: () => `${Math.floor(S.today.calmMinutes / 60)}ч`,
  treats: () => S.today.treats,
  scenarios: () => S.today.scenarios,
  battery: () => `${S.devices.collar.battery}%`,
  treatsLeft: () => S.devices.dispenser.treats
};

function updateLive() {
  $$('[data-live]').forEach((el) => {
    const fn = LIVE_LABELS[el.dataset.live];
    if (!fn) return;
    const value = String(fn());
    if (el.textContent !== value) el.textContent = value;
  });
  const hero = $('#hero-card');
  if (hero) hero.className = `hero-card ${S.sim.state}`;
  renderHeader(currentScreen || screens.home);
}

function render(force = false) {
  const route = resolve();
  if (!S.onboarded && route.name !== 'onboarding') {
    location.hash = '#/onboarding';
    return;
  }
  const key = routeKey();
  if (!force && rendered && key === lastKey) return;

  const sameScreen = key === lastKey;
  const view = $('#view');
  const scrollY = view.scrollTop;

  if (destroyFn) { try { destroyFn(); } catch (e) { /* noop */ } destroyFn = null; }

  const screen = screens[route.name] || screens.home;
  currentScreen = screen;
  view.innerHTML = screen.view({ arg: route.arg });
  renderHeader(screen);
  renderTabbar(screen.tab);

  view.classList.remove('enter');
  void view.offsetWidth;
  view.classList.add('enter');

  if (screen.mount) {
    try { destroyFn = screen.mount({ arg: route.arg, root: view }) || null; } catch (e) { destroyFn = null; }
  }

  view.scrollTop = sameScreen ? scrollY : 0;
  lastKey = key;
  rendered = true;
  updateLive();
}

function resolveAction(name) {
  const screen = currentScreen;
  if (screen && screen.actions && screen.actions[name]) return screen.actions[name];
  if (globalActions[name]) return globalActions[name];
  return null;
}

function bindEvents() {
  const app = $('#app');

  app.addEventListener('click', (event) => {
    const target = event.target.closest('[data-act]');
    if (!target || !app.contains(target)) return;
    const name = target.dataset.act;
    const handler = resolveAction(name);
    if (!handler) return;
    event.preventDefault();
    Audio2.init();
    const result = handler(target.dataset.arg, target, event);
    if (result && result.refresh) {
      if (currentScreen && currentScreen.softRefresh) updateLive();
      else render(true);
    }
  });

  app.addEventListener('input', (event) => {
    const target = event.target.closest('[data-set]');
    if (!target) return;
    const path = target.dataset.set;
    const raw = target.value;
    const value = target.type === 'range' || target.type === 'number' ? parseFloat(raw) : raw;
    setPath(S, path, value);
    save();

    const out = app.querySelector(`[data-out="${path}"]`);
    if (out) {
      if (path === 'sim.speed') out.textContent = `×${value}`;
      else if (path.endsWith('volume') || path === 'view.light' || path === 'view.grain') out.textContent = `${Math.round(value)}%`;
      else if (path === 'view.zoom') out.textContent = `${value.toFixed(1)}×`;
      else out.textContent = String(value);
    }
    if (path === 'devices.station.volume') Audio2.syncVolume();
    if (path === 'dog.weight' || path === 'sensitivity') {
      const label = app.querySelector(`[data-out="${path}"]`);
      if (label) label.textContent = String(value);
    }
  });

  $('#view').addEventListener('scroll', () => {
    $('#header').classList.toggle('scrolled', $('#view').scrollTop > 4);
  }, { passive: true });

  document.addEventListener('keydown', (event) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (event.key === 'Escape') {
      if (isSheetOpen()) globalActions.closeSheet();
      else globalActions.closeDialog();
      return;
    }
    const map = { 1: 'anxiety', 2: 'bark', 3: 'sleep', 4: 'play', 5: 'calm', 6: 'battery', 7: 'empty', 8: 'notification', 9: 'achievement' };
    if (map[event.key]) globalActions.trigger(map[event.key]);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) Audio2.stopMusic();
    else if (S.music.playing) Audio2.startMusic();
  });

  window.addEventListener('pointerdown', () => Audio2.init(), { once: true });
}

export function startApp() {
  buildTabbar();
  initConfetti();
  registerRoutes(screens);
  setHandlers({ change: () => render(false), refresh: () => render(true) });
  setTickHandler(updateLive);
  bindEvents();
  startRouter();
  startTicker();

  setTimeout(() => {
    const splash = $('#splash');
    if (splash) splash.classList.add('off');
  }, 1000);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => { /* offline mode unavailable */ });
    });
  }
}

export { render as rerender };