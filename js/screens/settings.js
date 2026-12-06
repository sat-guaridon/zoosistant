import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S } from '../core/store.js';
import { toggle, control, tag, row } from '../ui/controls.js';
import { exportJson } from '../core/share.js';
import { globalActions } from '../core/actions.js';
import { toast } from '../ui/toast.js';
import { openInstallSheet, isStandalone } from '../core/pwa.js';

export default {
  id: 'settings',
  title: 'Настройки',
  subtitle: 'Приложение и демо',
  back: true,

  view() {
    const installed = isStandalone();
    return html`
      <div class="stagger">
        <div class="card ${installed ? 'brand' : 'warm'}">
          <div class="row g12">
            <span class="lico" style="width:44px;height:44px;border-radius:14px;background:${installed ? 'var(--surface)' : 'var(--grad-brand)'};color:${installed ? 'var(--brand-deep)' : '#fff'}">${icon('paw', 22)}</span>
            <div class="f1">
              <div class="b sm">${installed ? 'Приложение установлено' : 'Установить на телефон'}</div>
              <div class="xs mut">${installed ? 'Запускается без браузера и работает офлайн' : 'Иконка на экране «Домой», полный экран, офлайн'}</div>
            </div>
            ${installed ? tag('Активно', 'lime', 'check') : ''}
          </div>
          ${installed ? '' : html`<button class="btn primary block mt12" data-act="install">${icon('download', 18)} Добавить на экран «Домой»</button>`}
        </div>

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

        <div class="card flush">
          ${row({ iconName: 'download', tone: 'blue', title: 'Экспорт данных', sub: 'JSON со всем профилем питомца', act: 'exportData' })}
          ${row({ iconName: 'refresh', tone: 'brand', title: 'Обновить приложение', sub: 'Снять кэш и загрузить свежую версию', act: 'refreshApp' })}
          ${row({ iconName: 'trash', tone: 'coral', title: 'Сбросить демо', sub: 'Вернуться к первому запуску', act: 'resetDemo' })}
        </div>
      </div>`;
  },

  actions: {
    install() { openInstallSheet(); },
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
