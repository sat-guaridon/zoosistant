import { mulberry32, clamp } from './utils.js';

function build() {
  const rand = mulberry32(20261205);
  const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
  const days = [];

  for (let i = 29; i >= 0; i--) {
    const t = midnight.getTime() - i * 86400000;
    const calm = clamp(Math.round(68 + (29 - i) * 0.82 + rand() * 7), 60, 97);
    const episodes = Math.max(0, Math.round(3.4 - (29 - i) * 0.07 + (rand() - 0.5) * 2.4));
    const hours = [];
    for (let h = 0; h < 24; h++) {
      const night = h < 7 || h > 21;
      const bark = Math.round(night ? rand() * 4 : (h >= 13 && h <= 16 ? rand() * 22 : rand() * 9));
      hours.push({ bark, quiet: 60 - bark });
    }
    const eps = [];
    for (let k = 0; k < episodes; k++) {
      const hour = 13 + Math.floor(rand() * 4);
      const minute = Math.floor(rand() * 60);
      const dur = 2 + Math.floor(rand() * 10);
      eps.push({
        t: t + hour * 3600000 + minute * 60000,
        dur,
        pulse: 118 + Math.floor(rand() * 26),
        help: ['Голос хозяина', 'Успокаивающие звуки', 'Лакомство'][Math.floor(rand() * 3)],
        severity: dur > 7 ? 'high' : dur > 4 ? 'mid' : 'low'
      });
    }
    days.push({ t, calm, episodes, hours, eps, quietMinutes: Math.round(400 + rand() * 160) });
  }

  const pulse = [];
  for (let i = 0; i < 96; i++) {
    const h = i / 4;
    const base = h < 7 ? 64 : h < 9 ? 82 : h < 12 ? 86 : h < 14 ? 92 : h < 17 ? 112 : h < 20 ? 88 : 72;
    pulse.push(Math.round(base + (rand() - 0.5) * 14));
  }

  return {
    days,
    pulse,
    efficiency: [
      { name: 'Звуки', value: 62, color: '#3E8BFF' },
      { name: 'Голос', value: 84, color: '#7C5CFF' },
      { name: 'Лакомство', value: 91, color: '#FF9F1C' }
    ]
  };
}

export const HISTORY = build();
export const todayData = () => HISTORY.days[HISTORY.days.length - 1];
export const rangeDays = (period) => HISTORY.days.slice(period === 0 ? -1 : period === 1 ? -7 : -28);
export const allEpisodes = (period) => rangeDays(period).flatMap((d) => d.eps).sort((a, b) => b.t - a.t);
export const avgCalm = (period) => {
  const d = rangeDays(period);
  return Math.round(d.reduce((s, x) => s + x.calm, 0) / d.length);
};