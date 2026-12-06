import { html, $, on } from '../core/dom.js';
import { icon, CORGI_SVG } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { esc, buzz } from '../core/utils.js';
import { refresh } from '../core/router.js';
import { Audio2 } from '../core/audio.js';
import { burst } from '../ui/confetti.js';
import { openSheet } from '../ui/sheet.js';
import { addFeed, notify } from '../core/events.js';
import { tag, breedSelect, weightField, mountWeightField } from '../ui/controls.js';
import { findBreed, breedMiddle, sizeOf, normalizeBreed, BREED_COUNT } from '../data/breeds.js';

const step = () => S.ui.onbStep ?? 0;
const setStep = (n) => { S.ui.onbStep = n; refresh(); };

let timers = [];
let weightApi = null;
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

function paintBreedHint() {
  const box = $('#breed-hint');
  if (!box) return;
  const breed = findBreed(S.dog.breed);
  if (!breed) {
    box.innerHTML = html`<div class="xs mut">Порода не выбрана — укажите вес вручную</div>`;
    return;
  }
  const size = sizeOf(S.dog.weight);
  const outside = S.dog.weight < breed.min || S.dog.weight > breed.max;
  box.innerHTML = html`
    <div class="row g6 wrap">
      ${tag(`Типичный вес: ${breed.min}–${breed.max} кг`, 'brand')}
      ${tag(size.label, size.tone)}
      <button class="btn sm soft" data-act="applyBreedWeight">Подставить средний</button>
    </div>
    ${outside ? html`<div class="xs mt8" style="color:var(--amber-deep)">Вес отличается от типичного для породы — это нормально, ИИ учтёт индивидуальные особенности.</div>` : ''}`;
}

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
  const triggers = ['Одиночество', 'Громкие звуки', 'Скука', 'Салюты'];
  const selected = S.ui.triggers || ['Одиночество', 'Громкие звуки'];
  const breed = normalizeBreed(S.dog.breed);

  return html`
    <div class="stagger">
      <h1 class="h1">Расскажите о собаке</h1>
      <p class="sm mut mb12">ИИ настроится под неё за первую неделю</p>

      <div class="card">
        <div class="b sm mb8">Кличка</div>
        <input class="field" id="dog-name" value="${esc(S.dog.name)}" maxlength="24">

        <div class="bt sm mt16 mb8">
          <span>Порода</span>
          <span class="xs mut">${BREED_COUNT} пород</span>
        </div>
        ${breedSelect({ id: 'breed-select', value: breed })}
        <div class="mt8" id="breed-hint"></div>

        <div class="bt sm mt16">
          <span>Возраст</span>
          <span class="stepper">
            <button data-act="dogAge" data-arg="-1" aria-label="Уменьшить возраст">${icon('minus', 15)}</button>
            <b class="num">${S.dog.age} г.</b>
            <button data-act="dogAge" data-arg="1" aria-label="Увеличить возраст">${icon('plus', 15)}</button>
          </span>
        </div>

        ${weightField({ id: 'weight', value: S.dog.weight })}

        <div class="b sm mt16 mb8">Что пугает собаку</div>
        <div class="row g6 wrap">
          ${triggers.map((t) => html`<button class="chip ${selected.includes(t) ? 'on' : ''}" data-act="pickTrigger" data-arg="${t}">${t}</button>`)}
        </div>
      </div>

      <button class="btn primary block" data-act="onbStep" data-arg="3">Продолжить</button>
    </div>`;
}

function ready() {
  const breed = findBreed(S.dog.breed);
  const size = sizeOf(S.dog.weight);
  return html`
    <div class="stagger center" style="padding-top:20px">
      <div style="width:120px;height:120px;margin:0 auto;position:relative">${CORGI_SVG}</div>
      <h1 class="h1 mt12">${esc(S.dog.name)}, привет!</h1>
      <div class="row g6 mt8" style="justify-content:center">
        ${tag(S.dog.breed, 'brand')}
        ${tag(`${S.dog.weight} кг · ${size.label.toLowerCase()}`, size.tone)}
      </div>
      <div class="card brand mt16" style="text-align:left">
        <div class="row g8">${icon('spark', 22)}
          <div class="f1 sm"><b>Режим обучения — первая неделя.</b> ИИ наблюдает, но не вмешивается сам: вы подтверждаете эпизоды, и точность растёт.</div>
        </div>
      </div>
      <div class="card" style="text-align:left">
        <div class="row g8">${icon('pulse', 22)}
          <div class="f1 sm">Пороги пульса и размер порции лакомства подобраны под ${breed ? `породу «${esc(breed.name)}»` : 'вашу собаку'} и вес ${S.dog.weight} кг.</div>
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
    const s = step();

    if (s === 1) {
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
    }

    if (s !== 2) return () => clearTimers();

    const scope = $('#view');
    const select = $('#breed-select', scope);
    const nameInput = $('#dog-name', scope);

    S.dog.breed = normalizeBreed(S.dog.breed);
    if (select) select.value = S.dog.breed;
    save();

    weightApi = mountWeightField(scope, 'weight', S.dog.weight, (value) => {
      S.dog.weight = value;
      save();
      paintBreedHint();
    });

    const onBreed = () => {
      if (!select) return;
      S.dog.breed = select.value;
      const breed = findBreed(select.value);
      if (breed && weightApi) {
        const current = weightApi.get();
        if (current < breed.min || current > breed.max) {
          weightApi.set(breedMiddle(select.value));
        }
      }
      save();
      paintBreedHint();
      buzz(8);
      Audio2.tap();
    };

    const onName = () => {
      if (!nameInput) return;
      const value = nameInput.value.trim();
      if (value) { S.dog.name = value; save(); }
    };

    const offSelect = on(select, 'change', onBreed);
    const offName = on(nameInput, 'change', onName);
    paintBreedHint();

    return () => {
      offSelect();
      offName();
      if (weightApi) { weightApi.destroy(); weightApi = null; }
      clearTimers();
    };
  },

  actions: {
    onbStep(n) {
      const target = Number(n);
      if (target === 3) {
        const input = $('#dog-name');
        if (input && input.value.trim()) S.dog.name = input.value.trim();
        const select = $('#breed-select');
        if (select) S.dog.breed = select.value;
        save();
      }
      buzz(10);
      setStep(target);
    },

    applyBreedWeight() {
      const middle = breedMiddle(S.dog.breed);
      if (middle != null && weightApi) {
        weightApi.set(middle);
        Audio2.tap();
      }
    },

    pickTrigger(t) {
      const list = S.ui.triggers || ['Одиночество', 'Громкие звуки'];
      S.ui.triggers = list.includes(t) ? list.filter((x) => x !== t) : [...list, t];
      refresh();
    },

    dogAge(delta) {
      S.dog.age = Math.max(0, Math.min(20, S.dog.age + Number(delta)));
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
              const closeBtn = document.querySelector('#sheets [data-act="closeSheet"]');
              if (closeBtn) closeBtn.click();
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
      notify({ type: 'device', icon: 'station', tone: 'brand', title: 'Zoosistant готов к работе', text: `${S.dog.breed} · ${S.dog.weight} кг · станция и ошейник подключены`, link: 'home' });
      location.hash = '#/home';
    }
  }
};
