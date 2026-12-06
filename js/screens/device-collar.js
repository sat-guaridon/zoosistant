import { html } from '../core/dom.js';
import { S, save } from '../core/store.js';
import { ring, segmented, toggle, chip, tag } from '../ui/controls.js';
import { icon } from '../core/icons.js';
import { refresh } from '../core/router.js';
import { Audio2 } from '../core/audio.js';
import { toast } from '../ui/toast.js';

export default {
  id: 'device-collar',
  title: 'Ошейник',
  subtitle: 'ZC-02 · BLE −58 dBm',
  back: true,
  view() {
    const d = S.devices.collar;
    return html`
      <div class="stagger">
        <div class="card center">
          <div style="position:relative;width:120px;height:120px;margin:0 auto">
            ${ring(d.battery, 120, 10, d.battery <= 15 ? '#FF5A5F' : undefined)}
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
              <b class="num" style="font-size:27px" data-live="battery">${d.battery}%</b><span class="xs mut">~3 дня</span>
            </div>
          </div>
          <div class="b8 mt12" style="font-size:18px">Zoosistant Collar ZC-02</div>
          <div class="xs mut">BLE −58 dBm · размер ${d.size}</div>
          ${d.battery <= 15 ? html`<div class="mt8">${tag('Зарядите ошейник', 'coral', 'warn')}</div>` : ''}
        </div>

        <div class="card">
          <div class="b sm mb8">Частота замеров пульса</div>
          ${segmented(['1 сек', '5 сек', '15 сек'], d.rate, 'collarRate')}
          <div class="xs mut mt8">Чаще замеры — точнее график и быстрее расход батареи</div>
        </div>

        <div class="card">
          <div class="b sm mb8">Размер</div>
          <div class="row g6">${['S', 'M', 'L'].map((s) => chip(s, d.size === s, 'collarSize', s))}</div>
          <div class="bt sm mt12"><span>Вибро-отклик при поиске</span>${toggle(d.vibro, 'devices.collar.vibro')}</div>
        </div>

        <button class="btn soft block" data-act="findCollar">${icon('search', 18)} Найти ошейник</button>
      </div>`;
  },
  actions: {
    collarRate(i) { S.devices.collar.rate = Number(i); save(); refresh(); },
    collarSize(s) { S.devices.collar.size = s; save(); refresh(); },
    findCollar() {
      Audio2.init();
      Audio2.tone(1400, 0.12, 'sine', 0.24);
      setTimeout(() => Audio2.tone(1400, 0.12, 'sine', 0.24), 250);
      toast('Ошейник подаёт сигнал 🔊', { icon: 'search' });
    }
  }
};