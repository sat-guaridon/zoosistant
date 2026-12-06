import { html, $ } from '../core/dom.js';
import { icon, CORGI_SVG } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { esc, buzz } from '../core/utils.js';
import { refresh } from '../core/router.js';
import { Audio2 } from '../core/audio.js';
import { burst } from '../ui/confetti.js';
import { openSheet } from '../ui/sheet.js';
import { addFeed, notify } from '../core/events.js';
import { slider } from '../ui/controls.js';

const step = () => S.ui.onbStep ?? 0;
const setStep = (n) => { S.ui.onbStep = n; refresh(); };
let timers = [];
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

function welcome() {
  return html`
    <div class="stagger" style="padding-top:12px">
      <div class="center" style="padding:8px 0 16px">
        <div style="width:120px;height:120px;margin:0 auto;position:relative">${CORGI_SVG}</div>
        <h1 class="h1 mt12">Он не просто наблюдает —<br>он помогает</h1>
        <p class="sm mut mt8">Zoosistant сам замечает тревогу и успокаивает собаку, пока вы на работе</p>
      </div>
      ${[
        ['pulse', 'brand', 'Слышит тревогу раньше вас', 'Пульс с ошейника + видео и звук со станции'],
        ['mic', 'violet', 'Ваш голос — даже когда вас нет', 'Записанные команды и лакомство как поощрение'],
        ['shield', 'blue', 'Камера, которая ничего не отправляет в интернет', 'Edge AI: видео обрабатывается на станции']
      ].map(([ic, tone, title, sub]) => html`
        <div class="card feature">
          <span class="lico" style="background:var(--${tone}-soft);color:var(--${tone === 'brand' ? 'brand-deep' : tone + '-deep'})">${icon(ic, 20)}</span>
          <div class="f1"><div class="b sm">${title}</div><div class="xs mut mt4">${sub}</div></div>
        </div>`)}
      <button class="btn primary block mt12" data-act="onbStep" data-arg="1">Подключить станцию</button>
      <button class="btn secondary block mt8" data-act="skipOnboarding">Пропустить настройку</button>
    </div>`;
}

function pairing() {
  return html`
    <div class="stagger" style="padding-top:12px">
      <h1 class="h1">Подключение</h1>
      <div class="radar"><i></i><i></i><i></i><div class="core">${icon('station', 40)}</div></div>
      <div id="pair-status" class="sm mut center">Ищем устройства рядом…</div>
      <div id="pair-box"></div>
    </div>`;
}

function profileForm() {
  const breeds = ['Корги', 'Лабрадор', 'Овчарка', 'Такса', 'Метис', 'Другая'];
  const triggers = ['Одиночество', 'Громкие звуки', 'Скука', 'Салюты'];
  const chosen = S.ui.breed || 'Корги';
  const selected = S.ui.triggers || ['Одиночество', 'Громкие звуки'];
  return html`
    <div class="stagger">
      <h1 class="h1">Расскажите о собаке</h1>
      <p class="sm mut mb12">ИИ настроится под неё за первую неделю</p>
      <div class="card">
        <div class="b sm mb8">Кличка</div>
        <input class="field" id="dog-name" value="${esc(S.dog.name)}" maxlength="24">
        <div class="b sm mt16 mb8">Порода</div>
        <div class="row g6 wrap">
          ${breeds.map((b) => html`<button class="chip ${chosen === b ? 'on' : ''}" data-act="pickBreed" data-arg="${b}">${b}</button>`)}
        </div>
        <div class="bt sm mt16"><span>Возраст</span>
          <span class="stepper">
            <button data-act="dogAge" data-arg="-1">${icon('minus', 15)}</button>
            <b class="num">${S.dog.age} г.</b>
            <button data-act="dogAge" data-arg="1">${icon('plus', 15)}</button>
          </span>
        </div>
        <div class="bt sm mt16"><span>Вес</span><b class="num" data-out="dog.weight">${S.dog.weight} кг</b></div>
        ${slider('dog.weight', S.dog.weight, 2, 45, 0.2)}
        <div class="b sm mt16 mb8">Что пугает собаку</div>
        <div class="row g6 wrap">
          ${triggers.map((t) => html`<button class="chip ${selected.includes(t) ? 'on' : ''}" data-act="pickTrigger" data-arg="${t}">${t}</button>`)}
        </div>
      </div>
      <button class="btn primary block" data-act="onbStep" data-arg="3">Продолжить</button>
    </div>`;
}

function ready() {
  return html`
    <div class="stagger center" style="padding-top:20px">
      <div style="width:120px;height:120px;margin:0 auto;position:relative">${CORGI_SVG}</div>
      <h1 class="h1 mt12">${esc(S.dog.name)}, привет!</h1>
      <div class="card brand mt16" style="text-align:left">
        <div class="row g8">${icon('spark', 22)}
          <div class="f1 sm"><b>Режим обучения — первая неделя.</b> ИИ наблюдает, но не вмешивается сам: вы подтверждаете эпизоды, и точность растёт.</div>
        </div>
      </div>
      <div class="card" style="text-align:left">
        <div class="row g8">${icon('shield', 22)}<div class="f1 sm">Видео не покидает квартиру. В облако — только обезличенная статистика.</div></div>
      </div>
      <button class="btn primary block" data-act="finishOnboarding">Начать</button>
    </div>`;
}

export default {
  id: 'onboarding',
  title: '',
  bare: true,
  view() {
    const s = step();
    if (s === 1) return pairing();
    if (s === 2) return profileForm();
    if (s === 3) return ready();
    return welcome();
  },
  mount() {
    if (step() !== 1) return () => clearTimers();
    const messages = ['Ищем устройства рядом…', 'Найдена Zoosistant Station ZS-01', 'Ошейник ZC-02 обнаружен', 'Калибровка датчиков…'];
    messages.forEach((text, i) => {
      timers.push(setTimeout(() => {
        const el = $('#pair-status');
        if (!el) return;
        el.textContent = text;
        el.className = i > 0 ? 'sm b center' : 'sm mut center';
        Audio2.tap();
      }, i * 800));
    });
    timers.push(setTimeout(() => {
      const box = $('#pair-box');
      if (!box) return;
      box.innerHTML = html`
        <div class="card mt16">
          <div class="b sm mb8">Выберите Wi-Fi</div>
          ${['Anna_WIFI', 'HomeNet_5G', 'TP-LINK_2F4C'].map((w) => html`
            <button class="lrow" data-act="pickWifi" data-arg="${w}">
              <span class="lico" style="background:var(--blue-soft);color:var(--blue-deep)">${icon('wifi', 18)}</span>
              <span class="f1 sm b">${w}</span>${icon('lock', 15)}
            </button>`)}
        </div>`;
    }, 3400));
    return () => clearTimers();
  },
  actions: {
    onbStep(n) {
      const target = Number(n);
      if (target === 3) {
        const input = $('#dog-name');
        if (input) S.dog.name = input.value.trim() || 'Бублик';
        S.dog.breed = (S.ui.breed === 'Корги' || !S.ui.breed) ? 'Вельш-корги' : S.ui.breed;
        save();
      }
      buzz(10);
      setStep(target);
    },
    pickBreed(b) { S.ui.breed = b; refresh(); },
    pickTrigger(t) {
      const list = S.ui.triggers || ['Одиночество', 'Громкие звуки'];
      S.ui.triggers = list.includes(t) ? list.filter((x) => x !== t) : [...list, t];
      refresh();
    },
    dogAge(delta) {
      S.dog.age = Math.max(0, Math.min(18, S.dog.age + Number(delta)));
      save();
      refresh();
    },
    pickWifi(network) {
      openSheet({
        title: `Пароль · ${network}`,
        body: html`
          <input class="field" id="wifi-pass" type="password" placeholder="Пароль сети">
          <button class="btn primary block mt12" id="wifi-connect">Подключить</button>`,
        onMount(panel) {
          const btn = panel.querySelector('#wifi-connect');
          btn.addEventListener('click', () => {
            btn.textContent = 'Подключение…';
            btn.disabled = true;
            setTimeout(() => {
              S.devices.station.wifi = network;
              save();
              const box = $('#pair-box');
              if (box) {
                box.innerHTML = html`
                  <div class="card mt16">
                    <div class="b sm mb8">Настройка станции</div>
                    ${['Подключение к Wi-Fi', 'Регистрация устройства', 'Ошейник найден', 'Калибровка датчиков'].map((x) => html`
                      <div class="row g8" style="padding:6px 0"><span style="color:var(--brand)">${icon('check', 18)}</span><span class="sm">${x}</span></div>`)}
                    <button class="btn primary block mt12" data-act="onbStep" data-arg="2">Готово</button>
                  </div>`;
              }
              const sheetRoot = document.querySelector('#sheets');
              if (sheetRoot) {
                const closeBtn = sheetRoot.querySelector('[data-act="closeSheet"]');
                if (closeBtn) closeBtn.click();
              }
              burst();
              Audio2.success();
            }, 1300);
          });
        }
      });
    },
    skipOnboarding() {
      S.onboarded = true;
      save();
      burst();
      Audio2.success();
      location.hash = '#/home';
    },
    finishOnboarding() {
      S.onboarded = true;
      save();
      burst();
      Audio2.success();
      addFeed({ icon: 'spark', tone: 'violet', title: 'Станция подключена', text: `Начинаем наблюдать за ${S.dog.name}` });
      notify({ type: 'device', icon: 'station', tone: 'brand', title: 'Zoosistant готов к работе', text: 'Станция и ошейник подключены', link: 'home' });
      location.hash = '#/home';
    }
  }
};