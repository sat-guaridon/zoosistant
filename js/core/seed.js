import { DEFAULT_SCENARIOS } from '../data/scenarios.js';
import { uid } from './utils.js';

export function createSeed() {
  const now = Date.now();
  return {
    version: 3,
    onboarded: false,
    owner: 'Анна',
    dog: { name: 'Бублик', breed: 'Вельш-корги', age: 2, weight: 12.4 },
    premium: false,
    trialEnd: 0,
    sound: true,
    autopilot: true,
    sensitivity: 55,
    quietHours: ['23:00', '07:00'],
    sim: { state: 'calm', pulse: 78, activity: 34, barkToday: 0, noise: 38, speed: 1, auto: true, hold: 22, wait: 0, lastReason: '', lastSchedule: '' },
    view: { zoom: 1, light: 78, grain: 22, ai: true, night: false },
    devices: {
      station: { online: true, firmware: '2.4.1', led: true, volume: 70, eco: false, wifi: 'Anna_WIFI' },
      collar: { battery: 86, rate: 0, size: 'M', vibro: true },
      dispenser: { treats: 42, capacity: 62, portion: 1, schedule: ['08:00', '13:00', '18:00'] }
    },
    learning: { active: false, day: 7, accuracy: 94, pending: [] },
    scenarios: JSON.parse(JSON.stringify(DEFAULT_SCENARIOS)),
    commands: [
      { id: 'c1', name: 'Тихо', dur: 3 },
      { id: 'c2', name: 'Место', dur: 4 },
      { id: 'c3', name: 'Хорошо', dur: 2 },
      { id: 'c4', name: 'Ко мне', dur: 5 }
    ],
    family: [],
    cart: [],
    orders: [],
    promo: false,
    unlocked: ['a1', 'a2', 'a3', 'a4'],
    counters: { streak: 12, voice: 12, treats: 156, quiet: 214, nights: 3, walks: 6, days: 9 },
    readArticles: ['ar1', 'ar3'],
    webinarReminder: false,
    consult: null,
    chat: [],
    music: { playing: false, track: 0 },
    notifPrefs: { alarm: true, scenario: true, device: true, achievement: true },
    privacy: { retention: 0, training: true, partners: false },
    integrations: { homeAssistant: false },
    today: { episodes: 2, calmMinutes: 520, treats: 3, scenarios: 4, barks: 7 },
    feed: [
      { id: uid(), t: now - 9 * 60000, icon: 'check', tone: 'brand', title: 'Бублик успокоился', text: 'Помог шаг «Голос хозяина» · 40 сек', reason: 'Пульс 128 (порог 110) · лай 6/мин (порог 4) · скуление → уверенность 87% → сценарий «Тревога разлуки»' },
      { id: uid(), t: now - 11 * 60000, icon: 'spark', tone: 'violet', title: 'ИИ запустил сценарий «Тревога разлуки»', text: 'Автономное реагирование', reason: 'Пульс 128 (порог 110) · лай 6/мин (порог 4) → уверенность 87%' },
      { id: uid(), t: now - 52 * 60000, icon: 'treat', tone: 'amber', title: 'Выдача по расписанию', text: '13:00 · 1 лакомство' },
      { id: uid(), t: now - 96 * 60000, icon: 'paw', tone: 'blue', title: 'Бублик проснулся и потянулся', text: 'Обычное поведение' },
      { id: uid(), t: now - 140 * 60000, icon: 'music', tone: 'blue', title: 'Включены успокаивающие звуки', text: 'Плейлист «Тихий дом» · 45 сек' },
      { id: uid(), t: now - 190 * 60000, icon: 'station', tone: 'brand', title: 'Станция в сети', text: 'Wi-Fi −42 dBm · Edge AI активен' }
    ],
    notifications: [
      { id: uid(), t: now - 9 * 60000, type: 'scenario', icon: 'spark', tone: 'violet', title: 'Сценарий выполнен', text: 'Бублик успокоился за 40 секунд', read: false, link: 'reports' },
      { id: uid(), t: now - 11 * 60000, type: 'alarm', icon: 'warn', tone: 'coral', title: 'Обнаружена тревога', text: 'Пульс 128 · лай 6/мин · ИИ вмешался', read: false, link: 'live' },
      { id: uid(), t: now - 3 * 3600000, type: 'device', icon: 'battery', tone: 'amber', title: 'Ошейник: 30% заряда', text: 'Зарядите в ближайшие сутки', read: false, link: 'device-collar' },
      { id: uid(), t: now - 5 * 3600000, type: 'device', icon: 'dispenser', tone: 'amber', title: 'Дозатор: осталось 25%', text: 'Пора заказать лакомства', read: true, link: 'shop' },
      { id: uid(), t: now - 26 * 3600000, type: 'achievement', icon: 'trophy', tone: 'amber', title: 'Достижение: Неделя спокойствия', text: '7 дней подряд без сильной тревоги', read: true, link: 'achievements' },
      { id: uid(), t: now - 30 * 3600000, type: 'device', icon: 'station', tone: 'brand', title: 'Доступно обновление ZS OS 2.5.0', text: 'Улучшено распознавание скуления', read: true, link: 'device-station' }
    ],
    ui: {}
  };
}