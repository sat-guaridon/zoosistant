import { S, save, wipe } from './store.js';
import { go, back, refresh } from './router.js';
import { Audio2 } from './audio.js';
import { toast } from '../ui/toast.js';
import { openSheet, closeSheet } from '../ui/sheet.js';
import { closeDialog, openDialog } from '../ui/dialog.js';
import { html, $ } from './dom.js';
import { icon } from './icons.js';
import { esc, copyText, buzz } from './utils.js';
import { DEMO_TRIGGERS, triggerAnxiety, setState, calmNow, giveTreat, playVoice, bindScene } from './sim.js';
import { notify } from './events.js';
import { unlock, nextLocked } from './achievements.js';
import { PLAYLIST } from '../data/scenarios.js';
import { renderQr } from './qr.js';
import { appUrl } from './share.js';
import { toggle as togglePath } from './store.js';

let liveScene = null;
export const registerScene = (s) => { liveScene = s; bindScene(s); };

export const globalActions = {
  go(arg) { go(arg); },
  back() { back(); },
  closeSheet() { closeSheet(); },
  closeDialog() { closeDialog(); },

  toggle(path) {
    const next = togglePath(path);
    buzz(8);
    Audio2.tap();
    if (path === 'sound') { Audio2.syncVolume(); }
    if (path === 'webinarReminder' && next) {
      notify({ type: 'device', icon: 'calendar', tone: 'violet', title: 'Напоминание о вебинаре', text: 'Четверг 19:00 · Елена Соколова', link: 'academy' });
    }
    return { refresh: true, value: next };
  },

  sound() {
    S.sound = !S.sound;
    save();
    Audio2.syncVolume();
    toast(S.sound ? 'Звук включён' : 'Звук выключен', { icon: S.sound ? 'volume' : 'mute' });
    refresh();
  },

  treat() {
    if (giveTreat(false)) {
      toast(`${S.dog.name} получил лакомство 🍖`, { icon: 'treat', tone: 'amber' });
      refresh();
    }
  },

  playCmd(id) {
    const cmd = S.commands.find((c) => c.id === id);
    if (!cmd) return;
    playVoice(cmd.name);
    toast(`Воспроизведено: «${cmd.name}»`, { icon: 'play', tone: 'violet' });
    closeSheet();
    refresh();
  },

  voiceSheet() {
    openSheet({
      title: 'Голос хозяина',
      body: html`
        <p class="sm mut mb12">Выберите запись — станция воспроизведёт её для ${esc(S.dog.name)}</p>
        <div class="row g6 wrap">
          ${S.commands.map((c) => html`<button class="chip" data-act="playCmd" data-arg="${c.id}">${icon('play', 13)} ${esc(c.name)}</button>`)}
        </div>
        <button class="btn secondary block mt16" data-act="go" data-arg="voice">${icon('mic', 18)} Записать новую команду</button>`
    });
  },

  musicSheet() {
    openSheet({
      title: 'Успокаивающая музыка',
      body: html`
        <p class="sm mut mb8">Подобрано зоопсихологами · играет на станции</p>
        ${PLAYLIST.map((name, i) => html`
          <div class="lrow">
            <span class="lico" style="background:var(--blue-soft);color:var(--blue-deep)">${icon('music', 18)}</span>
            <span class="f1 sm b">${esc(name)}</span>
            <button class="btn sm ${S.music.playing && S.music.track === i ? 'soft' : 'secondary'}" data-act="music" data-arg="${i}">
              ${S.music.playing && S.music.track === i ? 'Стоп' : 'Играть'}
            </button>
          </div>`)}
        <p class="xs mut mt12">Звук синтезируется в браузере — ничего не скачивается.</p>`
    });
  },

  music(index) {
    const i = Number(index);
    if (S.music.playing && S.music.track === i) {
      S.music.playing = false;
      Audio2.stopMusic();
      toast('Музыка выключена', { icon: 'music' });
    } else {
      S.music.playing = true;
      S.music.track = i;
      Audio2.init();
      Audio2.startMusic();
      if (liveScene) liveScene.playNotes();
      toast('Играет на станции', { icon: 'music', tone: 'blue' });
    }
    save();
    closeSheet();
    refresh();
  },

  demo() {
    openSheet({
      title: 'Пульт ведущего',
      body: html`
        <p class="sm mut mb12">Мгновенные события для демонстрации на сцене</p>
        <div class="grid2">
          ${DEMO_TRIGGERS.map((t) => html`<button class="btn secondary sm" style="height:44px" data-act="trigger" data-arg="${t.id}">${t.label}</button>`)}
        </div>
        <div class="bt sm mt16"><span>Автономные события</span>
          <button class="toggle ${S.sim.auto ? 'on' : ''}" data-act="toggle" data-arg="sim.auto"></button></div>
        <div class="bt sm mt12"><span>Скорость симуляции</span><b class="num">×${S.sim.speed}</b></div>
        <input class="slider" type="range" data-set="sim.speed" value="${S.sim.speed}" min="0.5" max="3" step="0.5">
        <button class="btn danger block mt16" data-act="resetDemo">Сбросить демо</button>
        <p class="xs mut mt8 center">Горячие клавиши на ноутбуке: 1–9</p>`
    });
  },

  trigger(id) {
    closeSheet();
    Audio2.init();
    switch (id) {
      case 'anxiety':
        triggerAnxiety();
        toast('Демо: тревога запущена', { icon: 'bolt', tone: 'amber' });
        go('live');
        return;
      case 'bark':
        setState('anxious', 25);
        for (let i = 0; i < 4; i++) {
          setTimeout(() => { if (liveScene) liveScene.bark(); Audio2.bark(); S.today.barks += 1; }, i * 400);
        }
        toast('Демо: лай', { icon: 'bolt', tone: 'amber' });
        break;
      case 'sleep': setState('sleep', 80); toast(`${S.dog.name} уснул`, { icon: 'moon' }); break;
      case 'play': setState('play', 40); toast(`${S.dog.name} играет`, { icon: 'paw' }); break;
      case 'calm': calmNow(); toast(`${S.dog.name} спокоен`, { icon: 'heart' }); break;
      case 'battery':
        S.devices.collar.battery = 15;
        notify({ type: 'device', icon: 'battery', tone: 'amber', title: 'Ошейник разряжен', text: '15% — зарядите в течение суток', link: 'device-collar' });
        break;
      case 'empty':
        S.devices.dispenser.treats = 0;
        notify({ type: 'device', icon: 'dispenser', tone: 'amber', title: 'Дозатор пуст', text: 'Закажите лакомства', link: 'shop' });
        break;
      case 'notification':
        notify({ type: 'device', icon: 'bell', tone: 'brand', title: 'Тестовое уведомление', text: 'Так выглядит оповещение Zoosistant' });
        break;
      case 'learning':
        S.learning.active = !S.learning.active;
        S.learning.day = S.learning.active ? 3 : 7;
        toast(S.learning.active ? 'Режим обучения включён' : 'Обучение завершено', { icon: 'spark', tone: 'violet' });
        go('scenarios');
        save();
        return;
      case 'achievement': {
        const a = nextLocked();
        if (a) unlock(a.id);
        else toast('Все достижения уже открыты', { icon: 'trophy', tone: 'amber' });
        break;
      }
      default: break;
    }
    save();
    refresh();
  },

  async copy(text) {
    const ok = await copyText(text);
    toast(ok ? 'Скопировано' : 'Не удалось скопировать', { icon: ok ? 'copy' : 'warn', tone: ok ? 'brand' : 'amber' });
  },

  shareApp() {
    const url = appUrl();
    openSheet({
      title: 'Поделиться приложением',
      body: html`
        <div class="center">
          <div class="qr-box"><canvas id="share-qr" width="216" height="216"></canvas></div>
          <p class="sm mut mt12">Наведите камеру телефона — установка не нужна</p>
          <p class="xs b break mt8">${esc(url)}</p>
          <button class="btn secondary block mt12" data-act="copy" data-arg="${esc(url)}">${icon('copy', 18)} Скопировать ссылку</button>
        </div>`,
      onMount(panel) {
        const canvas = panel.querySelector('#share-qr');
        let ok = false;
        try { ok = renderQr(canvas, url); } catch (e) { ok = false; }
        if (!ok) {
          canvas.parentElement.innerHTML = '<div class="empty">Ссылка слишком длинная для QR — скопируйте её кнопкой ниже</div>';
        }
      }
    });
  },

  resetDemo() {
    closeSheet();
    openDialog({
      title: 'Сбросить демо?',
      text: 'Приложение вернётся к первому запуску с онбордингом.',
      ok: 'Сбросить',
      danger: true,
      onOk() {
        wipe();
        location.hash = '#/onboarding';
        setTimeout(() => location.reload(), 150);
      }
    });
  }
};