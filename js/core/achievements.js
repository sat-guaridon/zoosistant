import { S, save } from './store.js';
import { ACHIEVEMENTS } from '../data/content.js';
import { todayData } from './history.js';
import { notify } from './events.js';
import { burst } from '../ui/confetti.js';
import { Audio2 } from './audio.js';

export function progressOf(a) {
  switch (a.metric) {
    case 'streak': return S.counters.streak;
    case 'voice': return S.counters.voice;
    case 'treats': return S.counters.treats;
    case 'quiet': return S.counters.quiet;
    case 'calm': return todayData().calm;
    case 'articles': return S.readArticles.length;
    case 'nights': return S.counters.nights;
    case 'family': return S.family.length;
    case 'walks': return S.counters.walks;
    case 'days': return S.counters.days;
    default: return 0;
  }
}

export function unlock(id) {
  if (S.unlocked.includes(id)) return false;
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a) return false;
  S.unlocked.push(id);
  save();
  burst();
  Audio2.success();
  notify({ type: 'achievement', icon: 'trophy', tone: 'amber', title: `Достижение: ${a.name}`, text: a.desc, link: 'achievements' });
  return true;
}

export function checkAchievements() {
  ACHIEVEMENTS.forEach((a) => {
    if (S.unlocked.includes(a.id)) return;
    if (progressOf(a) >= a.goal) unlock(a.id);
  });
}

export function nextLocked() {
  return ACHIEVEMENTS.find((a) => !S.unlocked.includes(a.id));
}