import { html } from '../core/dom.js';
import { CORGI_SVG, icon } from '../core/icons.js';
import { S, isPremium } from '../core/store.js';
import { esc } from '../core/utils.js';
import { row, tag } from '../ui/controls.js';
import { dd } from '../core/format.js';
import { openSheet } from '../ui/sheet.js';
import { unreadCount } from '../core/events.js';

export default {
  id: 'profile',
  title: 'Профиль',
  subtitle: 'Анна · Минск',
  tab: 4,
  view() {
    const unread = unreadCount();
    return html`
      <div class="stagger">
        <div class="card">
          <div class="row g12">
            <span style="width:54px;height:54px;border-radius:99px;background:var(--grad-brand);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;flex:0 0 auto">А</span>
            <div class="f1">
              <div class="b8" style="font-size:18px">${esc(S.owner)}</div>
              <div class="xs mut">Минск · ${isPremium() ? 'Premium до ' + dd(S.trialEnd) : 'Базовый тариф'}</div>
            </div>
            ${isPremium() ? tag('Premium', 'amber', 'crown') : html`<button class="btn sm soft" data-act="go" data-arg="subscription">30 дней</button>`}
          </div>
          <div class="row g8 mt12" style="border-top:1px solid var(--line);padding-top:12px">
            <span style="width:36px;height:36px;position:relative;flex:0 0 auto">${CORGI_SVG}</span>
            <div class="f1 sm b">${esc(S.dog.name)}</div>
            <button class="btn sm secondary" data-act="addPet">${icon('plus', 14)} Питомец</button>
          </div>
        </div>

        <div class="section">Подписка и покупки</div>
        <div class="card flush">
          ${row({ iconName: 'crown', tone: 'amber', title: 'Подписка', sub: 'Тарифы, триал, рассрочка', act: 'go', arg: 'subscription' })}
          ${row({ iconName: 'cart', tone: 'brand', title: 'Магазин', sub: 'Ошейники, лакомства, программы', act: 'go', arg: 'shop' })}
          ${row({ iconName: 'dispenser', tone: 'blue', title: 'Мои заказы', sub: S.orders.length ? `${S.orders.length} заказ(а)` : 'Пока пусто', act: 'go', arg: 'orders' })}
        </div>

        <div class="section">Устройства</div>
        <div class="card flush">
          ${row({ iconName: 'station', tone: 'brand', title: 'Станция', sub: 'ZS-01 · Гостиная', act: 'go', arg: 'device-station' })}
          ${row({ iconName: 'collar', tone: 'blue', title: 'Ошейник', sub: `${S.devices.collar.battery}% заряда`, act: 'go', arg: 'device-collar' })}
          ${row({ iconName: 'dispenser', tone: 'amber', title: 'Дозатор', sub: `${S.devices.dispenser.treats} лакомств`, act: 'go', arg: 'device-dispenser' })}
          ${row({ iconName: 'mic', tone: 'violet', title: 'Голосовые команды', sub: `${S.commands.length} записи`, act: 'go', arg: 'voice' })}
        </div>

        <div class="section">Забота</div>
        <div class="card flush">
          ${row({ iconName: 'book', tone: 'brand', title: 'Академия спокойствия', sub: 'Статьи и вебинары', act: 'go', arg: 'academy' })}
          ${row({ iconName: 'heart', tone: 'coral', title: 'Консультация зоопсихолога', sub: isPremium() ? 'Включена в Premium' : '25 BYN', act: 'go', arg: 'consult' })}
          ${row({ iconName: 'trophy', tone: 'amber', title: 'Достижения', sub: `${S.unlocked.length} из 12 · серия ${S.counters.streak} дней`, act: 'go', arg: 'achievements' })}
        </div>

        <div class="section">Система</div>
        <div class="card flush">
          ${row({ iconName: 'bell', tone: 'coral', title: 'Уведомления', sub: unread ? `${unread} непрочитанных` : 'Все прочитаны', act: 'go', arg: 'notifications' })}
          ${row({ iconName: 'shield', tone: 'brand', title: 'Приватность', sub: 'Edge AI, данные, удаление', act: 'go', arg: 'privacy' })}
          ${row({ iconName: 'plug', tone: 'violet', title: 'Интеграции', sub: 'Открытый API, умный дом', act: 'go', arg: 'integrations' })}
          ${row({ iconName: 'chat', tone: 'blue', title: 'Поддержка', sub: 'Чат и частые вопросы', act: 'go', arg: 'support' })}
          ${row({ iconName: 'gear', tone: 'blue', title: 'Настройки', sub: 'Звук, уведомления, демо', act: 'go', arg: 'settings' })}
          ${row({ iconName: 'info', tone: 'blue', title: 'О приложении', sub: 'Версия 1.0.0 · команда БГЭУ', act: 'go', arg: 'about' })}
        </div>
      </div>`;
  },
  actions: {
    addPet() {
      openSheet({
        title: 'Второй питомец',
        body: html`
          <p class="sm mut">Для второй собаки нужен дополнительный ошейник — профили и аналитика ведутся раздельно.</p>
          <div class="card warm mt12"><div class="b">Ошейник Zoosistant Collar</div><div class="xs mut">129 BYN · бесплатно при годовой подписке</div></div>
          <button class="btn primary block" data-act="go" data-arg="shop">В магазин</button>`
      });
    }
  }
};