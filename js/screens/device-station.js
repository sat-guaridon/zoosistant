import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { toggle, control, tag } from '../ui/controls.js';
import { refresh } from '../core/router.js';
import { openSheet, closeSheet } from '../ui/sheet.js';
import { openDialog } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { addFeed } from '../core/events.js';
import { Audio2 } from '../core/audio.js';

export default {
  id: 'device-station',
  title: 'Станция',
  subtitle: 'ZS-01 · Гостиная',
  back: true,
  view() {
    const d = S.devices.station;
    return html`
      <div class="stagger">
        <div class="card hero center">
          <svg width="88" height="128" viewBox="0 0 90 130" style="margin:0 auto" aria-hidden="true">
            <rect x="25" y="10" width="40" height="100" rx="20" fill="#fff" stroke="#E2E9EE" stroke-width="2"/>
            <circle cx="45" cy="40" r="12" fill="#2B3A47"/><circle cx="42" cy="37" r="3.5" fill="#5EEAD4"/>
            <circle cx="45" cy="86" r="11" fill="none" stroke="${d.led ? '#0FB5A6' : '#E2E9EE'}" stroke-width="3"/>
            <rect x="20" y="112" width="50" height="8" rx="4" fill="#E7EDF2"/>
          </svg>
          <div class="b8 mt8" style="font-size:18px">Zoosistant Station ZS-01</div>
          <div class="xs mut">Гостиная · ZS01-2026-0417</div>
          <div class="row g6 mt12" style="justify-content:center">
            ${tag(d.online ? 'В сети' : 'Переподключение…', d.online ? 'lime' : 'mute')}
            ${tag('Edge AI активен', 'brand')}
            ${tag(`ZS OS ${d.firmware}`, 'blue')}
          </div>
        </div>

        <div class="card flush">
          <div class="lrow">
            <span class="lico" style="background:var(--blue-soft);color:var(--blue-deep)">${icon('wifi', 19)}</span>
            <span class="f1"><span class="b sm" style="display:block">Wi-Fi</span><span class="xs mut">${d.wifi} · −42 dBm · отлично</span></span>
            ${tag('Стабильно', 'lime')}
          </div>
          <div class="lrow">
            <span class="lico" style="background:var(--violet-soft);color:var(--violet-deep)">${icon('spark', 19)}</span>
            <span class="f1"><span class="b sm" style="display:block">Локальная обработка</span><span class="xs mut">Видео не покидает квартиру</span></span>
            ${tag('Вкл', 'brand')}
          </div>
        </div>

        <div class="card">
          ${control('Громкость динамика', `${d.volume}%`, { path: 'devices.station.volume', value: d.volume, min: 0, max: 100 })}
          <div class="bt sm mt12"><span>LED-индикатор</span>${toggle(d.led, 'devices.station.led')}</div>
          <div class="bt sm mt12"><span>Энергосбережение <span class="xs mut">−72%</span></span>${toggle(d.eco, 'devices.station.eco')}</div>
          <div class="bt sm mt12"><span>Ночной режим</span>${tag(`${S.quietHours[0]}–${S.quietHours[1]}`, 'blue')}</div>
        </div>

        <div class="card">
          <div class="bt">
            <div class="f1">
              <div class="b sm">Прошивка ZS OS ${d.firmware}</div>
              <div class="xs mut">${d.firmware === '2.4.1' ? 'Доступна версия 2.5.0' : 'Установлена последняя версия'}</div>
            </div>
            ${d.firmware === '2.4.1' ? html`<button class="btn sm primary" data-act="updateFirmware">Обновить</button>` : icon('check', 20)}
          </div>
        </div>

        <div class="row g8">
          <button class="btn secondary f1" data-act="reboot">${icon('refresh', 18)} Перезагрузить</button>
          <button class="btn danger f1" data-act="unbind">Отвязать</button>
        </div>
      </div>`;
  },
  actions: {
    updateFirmware() {
      openSheet({
        title: 'Обновление прошивки',
        body: html`
          <p class="sm mut mb12">ZS OS 2.4.1 → 2.5.0 · улучшено распознавание скуления</p>
          <div class="progress"><i id="fw-bar"></i></div>
          <div class="xs mut mt8" id="fw-stage">Загрузка…</div>`,
        onMount(panel) {
          const bar = panel.querySelector('#fw-bar');
          const stage = panel.querySelector('#fw-stage');
          const stages = ['Загрузка…', 'Проверка подписи…', 'Установка…', 'Перезапуск станции…'];
          let pct = 0;
          const timer = setInterval(() => {
            pct += 8;
            if (!document.body.contains(bar)) { clearInterval(timer); return; }
            bar.style.width = `${Math.min(100, pct)}%`;
            stage.textContent = stages[Math.min(3, Math.floor(pct / 26))];
            if (pct >= 100) {
              clearInterval(timer);
              S.devices.station.firmware = '2.5.0';
              save();
              closeSheet();
              Audio2.success();
              toast('Прошивка обновлена до 2.5.0', { icon: 'check' });
              addFeed({ icon: 'station', tone: 'brand', title: 'Станция обновлена', text: 'ZS OS 2.5.0 установлена' });
              refresh();
            }
          }, 220);
        }
      });
    },
    reboot() {
      S.devices.station.online = false;
      save();
      refresh();
      toast('Станция перезагружается…', { icon: 'refresh' });
      setTimeout(() => {
        S.devices.station.online = true;
        save();
        Audio2.chime();
        toast('Станция снова в сети', { icon: 'check' });
        refresh();
      }, 5000);
    },
    unbind() {
      openDialog({
        title: 'Отвязать станцию?',
        text: 'Потребуется повторное подключение по Wi-Fi',
        ok: 'Отвязать',
        danger: true,
        onOk() {
          S.devices.station.online = false;
          save();
          refresh();
          toast('Станция отвязана', { icon: 'info' });
          setTimeout(() => { S.devices.station.online = true; save(); refresh(); }, 6000);
        }
      });
    }
  }
};