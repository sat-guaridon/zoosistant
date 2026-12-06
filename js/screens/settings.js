import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S } from '../core/store.js';
import { toggle, control, tag } from '../ui/controls.js';
import { exportJson } from '../core/share.js';
import { globalActions } from '../core/actions.js';
import { toast } from '../ui/toast.js';

export default {
  id: 'settings',
  title: 'Настройки',
  subtitle: 'Приложение и демо',
  back: true,
  view() {
    return html`
      <div class="stagger">
        <div class="card">
          <div class="b sm mb8">Уведомления</div>
          ${[
            ['Тревога и стресс', 'notifPrefs.alarm'],
            ['Выполненные сценарии', 'notifPrefs.scenario'],
            ['Состояние устройств', 'notifPrefs.device'],
            ['Достижения', 'notifPrefs.achievement']
          ].map(([label, path]) => html`
            <div class="bt sm" style="padding:8px 0"><span>${label}</span>${toggle(S.notifPrefs[path.split('.')[1]], path)}</div>`)}
        </div>

        <div class="card">
          <div class="bt sm"><span>Звук приложения</span>${toggle(S.sound, 'sound')}</div>
          <div class="bt sm mt12"><span>Тема</span>${tag('Светлая', 'brand')}</div>
          <div class="bt sm mt12"><span>Тёмная тема</span>${tag('Скоро', 'mute')}</div>
          <div class="bt sm mt12"><span>Язык</span>${tag('Русский', 'brand')}</div>
        </div>

        <div class="card">
          ${control('Скорость симуляции (демо)', `×${S.sim.speed}`, { path: 'sim.speed', value: S.sim.speed, min: 0.5, max: 3, step: 0.5 })}
          <div class="xs mut">Ускоряет жизнь станции: события, пульс и сценарии</div>
        </div>

        <button class="btn secondary block" data-act="exportData">${icon('download', 18)} Экспорт данных</button>
        <button class="btn secondary block mt8" data-act="refreshApp">${icon('refresh', 18)} Обновить приложение</button>
        <button class="btn danger block mt8" data-act="resetDemo">${icon('trash', 18)} Сбросить демо</button>
      </div>`;
  },
  actions: {
    exportData() { exportJson(); },
    resetDemo() { globalActions.resetDemo(); },
    async refreshApp() {
      try {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.unregister()));
        }
        if (window.caches) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      } catch (e) { /* noop */ }
      toast('Перезагружаем свежую версию…', { icon: 'refresh' });
      setTimeout(() => location.reload(), 600);
    }
  }
};