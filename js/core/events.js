import { S, save, unreadCount } from './store.js';
import { uid } from './utils.js';
import { toast } from '../ui/toast.js';
import { Audio2 } from './audio.js';

const listeners = new Set();
export const onFeedChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach((fn) => { try { fn(); } catch (e) { /* noop */ } });

export function addFeed(entry) {
  S.feed.unshift({ id: uid(), t: Date.now(), ...entry });
  S.feed = S.feed.slice(0, 40);
  save();
  emit();
}

export function notify(entry) {
  const prefs = { alarm: 'alarm', scenario: 'scenario', device: 'device', achievement: 'achievement' };
  const prefKey = prefs[entry.type];
  S.notifications.unshift({ id: uid(), t: Date.now(), read: false, ...entry });
  S.notifications = S.notifications.slice(0, 40);
  save();
  if (!prefKey || S.notifPrefs[prefKey]) {
    toast(entry.title, { icon: entry.icon || 'bell', tone: entry.tone || 'brand' });
    Audio2.chime();
  }
  emit();
}

export function markAllRead() {
  S.notifications.forEach((n) => { n.read = true; });
  save();
  emit();
}

export { unreadCount };