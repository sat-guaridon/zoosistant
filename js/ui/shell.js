import { $, html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, unreadCount } from '../core/store.js';
import { greeting } from '../core/format.js';
import { esc } from '../core/utils.js';

const TABS = [
  { id: 'home', label: 'Главная', icon: 'home' },
  { id: 'live', label: 'Эфир', icon: 'video' },
  { id: 'reports', label: 'Отчёты', icon: 'chart' },
  { id: 'scenarios', label: 'Сценарии', icon: 'wand' },
  { id: 'profile', label: 'Профиль', icon: 'user' }
];

export function buildTabbar() {
  const bar = $('#tabbar');
  bar.innerHTML = html`
    <div class="tab-pill" id="tab-pill"><i></i></div>
    ${TABS.map((t) => html`<button class="tab" data-act="go" data-arg="${t.id}" data-tab="${t.id}">${icon(t.icon, 22)}<span>${t.label}</span></button>`)}
  `;
}

export function renderHeader(screen) {
  const head = $('#header');
  if (screen.bare) { head.style.display = 'none'; return; }
  head.style.display = 'flex';
  const title = screen.id === 'home' ? `${greeting()}, ${S.owner}` : screen.title;
  const unread = unreadCount();
  head.innerHTML = html`
    ${screen.back ? html`<button class="icon-btn" data-act="back" aria-label="Назад">${icon('back', 18)}</button>` : ''}
    <div class="hdr-title">
      <span class="sub">${esc(screen.subtitle || '')}</span>
      <span class="main">${esc(title)}</span>
    </div>
    <div class="hdr-actions">
      <button class="icon-btn" data-act="sound" aria-label="${S.sound ? 'Выключить звук' : 'Включить звук'}">${icon(S.sound ? 'volume' : 'mute', 18)}</button>
      <button class="icon-btn chip" data-act="demo" aria-label="Пульт ведущего">${icon('bolt', 14)}<span>Демо</span></button>
      <button class="icon-btn" data-act="go" data-arg="notifications" aria-label="Уведомления">${icon('bell', 18)}${unread ? html`<span class="badge">${unread > 9 ? '9+' : unread}</span>` : ''}</button>
    </div>
  `;
}

export function renderTabbar(tabIndex) {
  const bar = $('#tabbar');
  if (tabIndex == null) { bar.classList.add('off'); return; }
  bar.classList.remove('off');
  const pill = $('#tab-pill');
  if (pill) pill.style.transform = `translateX(${tabIndex * 100}%)`;
  Array.from(bar.querySelectorAll('.tab')).forEach((el, i) => el.classList.toggle('on', i === tabIndex));
}