import { S, save } from './store.js';
import { rnd, ri, clamp, lerp, pick } from './utils.js';
import { addFeed, notify } from './events.js';
import { Audio2 } from './audio.js';
import { checkAchievements } from './achievements.js';

export const STATES = {
  sleep: { pulse: [58, 70], label: 'Сладко спит', tone: 'blue' },
  calm: { pulse: [72, 90], label: 'Спокойно отдыхает', tone: 'brand' },
  play: { pulse: [100, 120], label: 'Играет', tone: 'amber' },
  anxious: { pulse: [118, 145], label: 'Нервничает — ИИ рядом', tone: 'coral' },
  soothing: { pulse: [86, 100], label: 'Успокаивается', tone: 'violet' },
  eating: { pulse: [95, 110], label: 'Хрумкает лакомство', tone: 'amber' }
};

let sceneRef = null;
export const bindScene = (scene) => { sceneRef = scene; };

export const stateInfo = () => STATES[S.sim.state] || STATES.calm;

export function setState(state, hold) {
  S.sim.state = state;
  S.sim.hold = hold ?? ri(18, 40);
  if (state !== 'anxious') S.sim.wait = 0;
}

export function reasonLine() {
  return `Пульс ${Math.round(S.sim.pulse)} (порог 110) · лай ${ri(4, 7)}/мин (порог 4) · скуление → уверенность ${ri(82, 94)}%`;
}

export function giveTreat(auto = false) {
  const d = S.devices.dispenser;
  if (d.treats <= 0) {
    Audio2.error();
    notify({ type: 'device', icon: 'warn', tone: 'amber', title: 'Дозатор пуст', text: 'Закажите лакомства — сценарий не может завершиться', link: 'shop' });
    return false;
  }
  d.treats = Math.max(0, d.treats - d.portion);
  S.today.treats += 1;
  S.counters.treats += 1;
  setState('eating', 8);
  Audio2.pop();
  if (sceneRef) sceneRef.tossTreat();
  addFeed({
    icon: 'treat', tone: 'amber',
    title: auto ? 'Сценарий: выдано лакомство' : 'Лакомство отправлено',
    text: `${d.portion} шт · осталось ${d.treats}`
  });
  checkAchievements();
  save();
  return true;
}

export function playVoice(name) {
  Audio2.tone(880, 0.12, 'sine', 0.2);
  setTimeout(() => Audio2.tone(660, 0.18, 'sine', 0.18), 120);
  if (sceneRef) sceneRef.react();
  S.counters.voice += 1;
  addFeed({ icon: 'mic', tone: 'violet', title: `Голос хозяина: «${name}»`, text: 'Станция воспроизвела запись' });
  checkAchievements();
  save();
}

export function startScenario(scenario, reason) {
  const steps = scenario.steps.filter((s) => s.on);
  if (!steps.length) return;
  S.sim.scenario = { id: scenario.id, name: scenario.name, steps, index: 0, elapsed: 0, reason };
  S.today.scenarios += 1;
  addFeed({ icon: 'spark', tone: 'violet', title: `ИИ запустил сценарий «${scenario.name}»`, text: 'Автономное реагирование', reason });
  notify({ type: 'scenario', icon: 'spark', tone: 'violet', title: `Сценарий «${scenario.name}» запущен`, text: reason, link: 'live' });
  save();
}

function finishScenario(success, stepName) {
  const sc = S.sim.scenario;
  S.sim.scenario = null;
  S.music.playing = false;
  Audio2.stopMusic();
  if (success) {
    setState('soothing', 10);
    S.today.calmMinutes += 6;
    addFeed({ icon: 'check', tone: 'brand', title: `${S.dog.name} успокоился`, text: `Помог шаг «${stepName}»`, reason: sc?.reason });
    Audio2.success();
    checkAchievements();
  } else {
    setState('anxious', 30);
    notify({ type: 'alarm', icon: 'warn', tone: 'coral', title: `${S.dog.name} не успокаивается`, text: 'Сценарий не сработал — загляните в эфир', link: 'live' });
    Audio2.error();
  }
  save();
}

function scenarioTick() {
  const sc = S.sim.scenario;
  if (!sc) return;
  sc.elapsed += 1;
  const step = sc.steps[sc.index];
  if (!step) { finishScenario(false, ''); return; }

  if (sc.elapsed === 1) {
    if (step.kind === 'sound') {
      S.music.playing = true;
      Audio2.startMusic();
      if (sceneRef) sceneRef.playNotes();
    } else if (step.kind === 'voice') {
      playVoice(S.commands[0]?.name || 'Тихо');
    } else if (step.kind === 'treat') {
      giveTreat(true);
    }
  }

  if (sc.elapsed >= step.dur) {
    const chance = step.kind === 'treat' ? 0.91 : step.kind === 'voice' ? 0.84 : 0.62;
    const last = sc.index === sc.steps.length - 1;
    if (Math.random() < chance || last) {
      finishScenario(true, step.name);
    } else {
      sc.index += 1;
      sc.elapsed = 0;
    }
  }
}

export function triggerAnxiety(reason) {
  setState('anxious', 60);
  S.today.episodes += 1;
  const line = reason || reasonLine();
  S.sim.lastReason = line;

  if (S.learning.active) {
    S.learning.pending.unshift({ id: Math.random().toString(36).slice(2, 8), t: Date.now(), reason: line });
    notify({ type: 'alarm', icon: 'warn', tone: 'coral', title: `Похоже, ${S.dog.name} тревожится`, text: 'Режим обучения: подтвердите эпизод', link: 'scenarios' });
    save();
    return;
  }
  if (!S.autopilot) {
    notify({ type: 'alarm', icon: 'warn', tone: 'coral', title: `${S.dog.name} нервничает`, text: 'Автопилот выключен — вмешайтесь вручную', link: 'live' });
    save();
    return;
  }
  S.sim.wait = 4;
  save();
}

export function calmNow() {
  S.sim.scenario = null;
  S.music.playing = false;
  Audio2.stopMusic();
  setState('calm', 60);
  save();
}

export function tick() {
  const sim = S.sim;
  const info = stateInfo();
  sim.pulse = clamp(lerp(sim.pulse, rnd(info.pulse[0], info.pulse[1]), 0.25), 50, 165);
  const targetActivity = sim.state === 'sleep' ? 4 : sim.state === 'play' ? 86 : sim.state === 'anxious' ? 78 : sim.state === 'eating' ? 55 : 28;
  sim.activity = Math.round(clamp(lerp(sim.activity, targetActivity, 0.2), 0, 100));
  sim.noise = Math.round(clamp(lerp(sim.noise, sim.state === 'anxious' ? 82 : 36, 0.2), 20, 100));

  if (sim.state === 'anxious' && Math.random() < 0.45) {
    sim.barkToday += 1;
    S.today.barks += 1;
    if (sceneRef) sceneRef.bark();
    Audio2.bark();
  }

  if (sim.scenario) scenarioTick();

  if (sim.wait > 0) {
    sim.wait -= 1;
    if (sim.wait === 0) {
      const sc = S.scenarios.find((x) => x.id === 's1' && x.on && !x.locked) || S.scenarios.find((x) => x.on && !x.locked);
      if (sc) startScenario(sc, sim.lastReason || reasonLine());
    }
  }

  sim.hold -= 1;
  if (sim.hold <= 0 && !sim.scenario) {
    const hour = new Date().getHours();
    const roll = Math.random();
    const threshold = 0.06 + (S.sensitivity / 100) * 0.12;
    if (hour >= 23 || hour < 7) setState('sleep', ri(40, 90));
    else if (sim.state === 'soothing' || sim.state === 'eating') setState('calm', ri(25, 60));
    else if (roll < threshold && sim.auto) triggerAnxiety();
    else if (roll < 0.32) setState('play', ri(15, 30));
    else if (roll < 0.46) setState('sleep', ri(30, 70));
    else setState('calm', ri(25, 60));
  }

  if (sim.state === 'calm' || sim.state === 'sleep') S.today.calmMinutes += 1;

  if (sim.auto && !sim.scenario && Math.random() < 0.012) {
    const ev = pick([
      ['Проснулся и потянулся', 'paw'],
      ['Попил воды', 'paw'],
      ['Подошёл к окну', 'cam'],
      ['Улёгся на ковёр', 'paw']
    ]);
    addFeed({ icon: ev[1], tone: 'blue', title: ev[0], text: 'Обычное поведение' });
  }

  if (Math.random() < 0.02) S.devices.collar.battery = Math.max(0, S.devices.collar.battery - 1);

  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  if (S.devices.dispenser.schedule.includes(hhmm) && sim.lastSchedule !== hhmm) {
    sim.lastSchedule = hhmm;
    giveTreat(true);
  }

  save();
}

export const DEMO_TRIGGERS = [
  { id: 'anxiety', label: '😰 Тревога сейчас' },
  { id: 'bark', label: '🐕 Сильный лай' },
  { id: 'sleep', label: '😴 Усыпить' },
  { id: 'play', label: '🎾 Игра' },
  { id: 'calm', label: '✅ Успокоить' },
  { id: 'battery', label: '🪫 Ошейник 15%' },
  { id: 'empty', label: '🍖 Дозатор пуст' },
  { id: 'notification', label: '🔔 Уведомление' },
  { id: 'learning', label: '🎓 Режим обучения' },
  { id: 'achievement', label: '🏆 Достижение' }
];