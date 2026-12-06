import { html, $, on } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { esc, buzz } from '../core/utils.js';
import { createScene } from '../ui/scene.js';
import { createEcg } from '../ui/ecg.js';
import { addFrame } from '../core/ticker.js';
import { registerScene } from '../core/actions.js';
import { control, toggle, tag } from '../ui/controls.js';
import { stateInfo } from '../core/sim.js';
import { snapshot } from '../core/share.js';
import { toast } from '../ui/toast.js';
import { clock } from '../core/format.js';
import { refresh } from '../core/router.js';
import { addFeed } from '../core/events.js';
import { Audio2 } from '../core/audio.js';
import { triggerAnxiety } from '../core/sim.js';

export default {
  id: 'live',
  title: 'Эфир',
  subtitle: 'Станция · Гостиная',
  tab: 1,
  softRefresh: true,
  view() {
    const info = stateInfo();
    const v = S.view;
    const sc = S.sim.scenario;
    const online = S.devices.station.online;
    return html`
      <div class="stagger">
        <div class="stage">
          <canvas id="scene-canvas"></canvas>
          <div class="hud">
            <div class="tl"><span class="hpill"><i class="rec-dot"></i>REC</span><span class="hpill num" id="live-clock">${clock()}</span></div>
            <div class="tr"><span class="hpill">${icon('wifi', 12)} −42 dBm</span></div>
            <div class="bl">
              <span class="hpill">${icon('shield', 12)} Edge AI · обработка на устройстве</span>
              <span class="hpill">Демо-трансляция</span>
            </div>
          </div>
          <div class="stage-tools">
            <button data-act="toggle" data-arg="view.ai" class="${v.ai ? 'on' : ''}" aria-label="ИИ-оверлей">${icon('spark', 16)}</button>
            <button data-act="toggle" data-arg="view.night" class="${v.night ? 'on' : ''}" aria-label="Ночной режим">${icon(v.night ? 'sun' : 'moon', 16)}</button>
            <button data-act="snapshot" aria-label="Снимок">${icon('cam', 16)}</button>
          </div>
        </div>

        <div class="card mt12">
          <div class="bt mb8"><span class="b sm">Режиссёр эфира</span>${tag('live', 'coral')}</div>
          <div class="control-grid">
            ${control('Зум', `${v.zoom.toFixed(1)}×`, { path: 'view.zoom', value: v.zoom, min: 1, max: 2.4, step: 0.1 })}
            ${control('Свет', `${v.light}%`, { path: 'view.light', value: v.light, min: 10, max: 100 })}
            ${control('Зерно', `${v.grain}%`, { path: 'view.grain', value: v.grain, min: 0, max: 100 })}
            ${control('Скорость', `×${S.sim.speed}`, { path: 'sim.speed', value: S.sim.speed, min: 0.5, max: 3, step: 0.5 })}
          </div>
          <div class="bt sm mt12"><span>ИИ-рамка</span>${toggle(v.ai, 'view.ai')}</div>
          <div class="bt sm mt8"><span>Ночной режим</span>${toggle(v.night, 'view.night')}</div>
          <div class="bt sm mt8"><span>LED станции</span>${toggle(S.devices.station.led, 'devices.station.led')}</div>
          <div class="row g8 mt12">
            <button class="btn sm secondary f1" data-act="randomEvent">${icon('bolt', 14)} Событие</button>
            <button class="btn sm secondary f1" data-act="resetView">${icon('refresh', 14)} Сброс вида</button>
            <button class="btn sm soft f1" data-act="snapshot">${icon('download', 14)} Снимок</button>
          </div>
        </div>

        <div class="card">
          <div class="bt mb8"><span class="b sm">Пульс в реальном времени</span>${tag(info.label, info.tone)}</div>
          <canvas class="ecg" id="live-ecg"></canvas>
          <div class="grid2 mt12">
            <div class="mini"><b class="num" data-live="activity">${S.sim.activity}%</b><span>активность</span></div>
            <div class="mini"><b class="num" data-live="noise">${S.sim.noise} дБ</b><span>шум в комнате</span></div>
          </div>
        </div>

        ${sc ? html`
          <div class="card">
            <div class="b sm mb8">Сценарий «${esc(sc.name)}»</div>
            <div class="steps">${sc.steps.map((s, i) => html`<div class="step ${i < sc.index ? 'done' : ''}"><i style="${i === sc.index ? `width:${Math.round((sc.elapsed / s.dur) * 100)}%` : ''}"></i></div>`)}</div>
            <div class="xs mut mt8">${esc(sc.steps.map((s) => s.name).join(' → '))}</div>
          </div>` : ''}

        <div class="card">
          <div class="dock">
            <button class="talk" id="talk-btn" ${online ? '' : 'disabled'}>${icon('mic', 20)} Удерживайте, чтобы говорить</button>
            <button class="btn amber" data-act="treat" ${S.devices.dispenser.treats <= 0 ? 'disabled' : ''} aria-label="Лакомство">${icon('treat', 22)}</button>
            <button class="btn secondary" data-act="musicSheet" aria-label="Музыка">${icon('music', 22)}</button>
          </div>
          <div class="row g6 wrap mt12">
            ${S.commands.map((c) => html`<button class="chip" data-act="playCmd" data-arg="${c.id}">${icon('play', 13)} ${esc(c.name)}</button>`)}
          </div>
          ${S.devices.dispenser.treats <= 0
            ? html`<div class="xs mt8" style="color:var(--coral-deep)">Дозатор пуст. <b data-act="go" data-arg="shop">Заказать лакомства ›</b></div>`
            : html`<div class="xs mut mt8">В дозаторе <span data-live="treatsLeft">${S.devices.dispenser.treats}</span> лакомств</div>`}
        </div>

        <div class="card brand">
          <div class="row g8">${icon('shield', 20)}
            <div class="xs f1" style="color:var(--brand-ink)">Видео обрабатывается на станции. В облако — только обезличенная статистика.</div>
            <button class="btn sm soft" data-act="go" data-arg="privacy">Подробнее</button>
          </div>
        </div>
      </div>`;
  },
  mount() {
    const canvas = $('#scene-canvas');
    const ecgCanvas = $('#live-ecg');
    const scene = createScene(canvas);
    registerScene(scene);
    const ecg = createEcg(ecgCanvas);
    const offFrame = addFrame((dt) => { scene.draw(dt); ecg.draw(dt); });

    const clockEl = $('#live-clock');
    const timer = setInterval(() => { if (clockEl) clockEl.textContent = clock(); }, 1000);

    const talk = $('#talk-btn');
    let holding = false;
    const start = (e) => {
      e.preventDefault();
      if (!S.devices.station.online) return;
      holding = true;
      buzz(12);
      talk.classList.add('rec');
      talk.innerHTML = `${icon('mic', 20)} Говорите…`;
      Audio2.init();
      Audio2.tone(700, 0.1, 'sine', 0.14);
    };
    const stop = () => {
      if (!holding) return;
      holding = false;
      talk.classList.remove('rec');
      talk.innerHTML = `${icon('mic', 20)} Удерживайте, чтобы говорить`;
      scene.react();
      Audio2.tone(500, 0.15, 'sine', 0.14);
      toast('Голос передан питомцу', { icon: 'mic', tone: 'violet' });
      addFeed({ icon: 'mic', tone: 'violet', title: `Вы поговорили с ${S.dog.name}`, text: 'Двусторонняя связь · 4 сек' });
    };
    const offDown = on(talk, 'pointerdown', start);
    const offUp = on(window, 'pointerup', stop);
    const offCancel = on(window, 'pointercancel', stop);

    const ro = new ResizeObserver(() => { /* canvases refit each frame */ });
    ro.observe(canvas);

    return () => {
      offFrame(); offDown(); offUp(); offCancel();
      clearInterval(timer);
      ro.disconnect();
      registerScene(null);
    };
  },
  actions: {
    snapshot() { snapshot($('#scene-canvas')); },
    resetView() {
      S.view = { zoom: 1, light: 78, grain: 22, ai: true, night: false };
      save();
      refresh();
      toast('Вид сброшен', { icon: 'refresh' });
    },
    randomEvent() {
      triggerAnxiety();
      toast('Событие: тревога', { icon: 'bolt', tone: 'amber' });
      refresh();
    }
  }
};