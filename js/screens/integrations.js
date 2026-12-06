import { html, $ } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S } from '../core/store.js';
import { toggle, tag, row } from '../ui/controls.js';
import { Audio2 } from '../core/audio.js';

const TOKEN = 'zs_live_9f27c41a8b';

export default {
  id: 'integrations',
  title: 'Интеграции',
  subtitle: 'API и умный дом',
  back: true,
  view() {
    return html`
      <div class="stagger">
        <div class="card">
          <div class="bt"><div class="b sm">Открытый API</div>${tag('Активен', 'lime')}</div>
          <div class="xs mut mb8">Подключайте Zoosistant к Home Assistant, MajorDoMo или своим сценариям</div>
          <div class="row g8">
            <code class="f1 xs" style="background:var(--surface-2);padding:10px;border-radius:12px;overflow:hidden;text-overflow:ellipsis">${TOKEN}</code>
            <button class="icon-btn" data-act="copy" data-arg="${TOKEN}" aria-label="Скопировать токен">${icon('copy', 16)}</button>
          </div>
          <div class="xs mt12" style="background:var(--night);color:#5EEAD4;padding:12px;border-radius:12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;overflow-x:auto">
            curl -H "Authorization: Bearer ${TOKEN}" \<br>https://api.zoosistant.by/v1/dog/status
          </div>
          <button class="btn secondary block mt12" data-act="testWebhook">${icon('bolt', 18)} Тест вебхука</button>
          <div id="webhook-out"></div>
        </div>

        <div class="card">
          <div class="bt"><div class="b sm">Home Assistant</div>${toggle(S.integrations.homeAssistant, 'integrations.homeAssistant')}</div>
          ${S.integrations.homeAssistant ? html`
            <div class="xs mt8" style="color:var(--success)">Подключено · найдено 4 сущности</div>
            <div class="col g6 mt8 xs mut">
              <span>sensor.bublik_pulse</span><span>binary_sensor.bublik_anxiety</span>
              <span>button.zoosistant_treat</span><span>camera.living_room</span>
            </div>` : html`<div class="xs mut">Автообнаружение по локальному API</div>`}
        </div>

        <div class="section">Скоро</div>
        <div class="card flush">
          ${row({ iconName: 'plug', tone: 'blue', title: 'Matter / Thread', sub: 'Q3 2027 · версия Pro', right: tag('Roadmap', 'mute') })}
          ${row({ iconName: 'plug', tone: 'blue', title: 'Zigbee', sub: 'Q4 2027', right: tag('Roadmap', 'mute') })}
          ${row({ iconName: 'plug', tone: 'blue', title: 'Apple HomeKit', sub: 'После сертификации Matter', right: tag('Roadmap', 'mute') })}
          ${row({ iconName: 'plug', tone: 'blue', title: 'Яндекс Алиса', sub: 'В разработке', right: tag('Roadmap', 'mute') })}
        </div>
      </div>`;
  },
  actions: {
    testWebhook() {
      const out = $('#webhook-out');
      if (!out) return;
      Audio2.tap();
      out.innerHTML = html`
        <div class="xs mt12" style="background:var(--night);color:#5EEAD4;padding:12px;border-radius:12px;font-family:ui-monospace,Menlo,monospace;overflow-x:auto">
          {"dog":"${S.dog.name}","state":"${S.sim.state}","pulse":${Math.round(S.sim.pulse)},"calm_index":92,"treats_left":${S.devices.dispenser.treats}}
        </div>`;
    }
  }
};