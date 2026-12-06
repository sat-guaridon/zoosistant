import { isSheetOpen, closeSheet } from '../ui/sheet.js';
import { isDialogOpen, closeDialog } from '../ui/dialog.js';

let routes = {};
let current = { name: 'home', arg: '' };
let changeHandler = null;
let refreshImpl = null;

export function registerRoutes(map) { routes = map; }
export function setHandlers({ change, refresh }) { changeHandler = change; refreshImpl = refresh; }
export const currentRoute = () => current;
export const routeKey = () => `${current.name}/${current.arg}`;

export function parseHash() {
  const raw = (location.hash || '#/home').replace(/^#\/?/, '');
  const [name, arg] = raw.split('/');
  return { name: name || 'home', arg: arg || '' };
}

export function resolve() {
  const parsed = parseHash();
  current = routes[parsed.name] ? parsed : { name: 'home', arg: '' };
  return current;
}

export function go(name, arg) {
  const target = `#/${name}${arg ? '/' + arg : ''}`;
  if (location.hash === target) refresh();
  else location.hash = target;
}

export function back() { history.back(); }
export function refresh() { if (refreshImpl) refreshImpl(); }

export function startRouter() {
  window.addEventListener('hashchange', () => {
    if (isSheetOpen()) return;
    if (changeHandler) changeHandler();
  });
  window.addEventListener('popstate', () => {
    if (isDialogOpen()) { closeDialog(); return; }
    if (isSheetOpen()) { closeSheet(true); return; }
    if (changeHandler) changeHandler();
  });
  if (changeHandler) changeHandler();
}