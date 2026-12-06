import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { TEAM } from '../data/content.js';
import { esc } from '../core/utils.js';

export default {
  id: 'about',
  title: 'О приложении',
  subtitle: 'Zoosistant 1.0.0',
  back: true,
  view() {
    return html`
      <div class="stagger">
        <div class="card hero center">
          <svg width="70" height="70" viewBox="0 0 100 100" style="margin:0 auto" aria-hidden="true">
            <g fill="#0FB5A6"><ellipse cx="50" cy="63" rx="17" ry="14"/><ellipse cx="29" cy="43" rx="7.5" ry="9.5"/><ellipse cx="43" cy="33" rx="7" ry="9.5"/><ellipse cx="57" cy="33" rx="7" ry="9.5"/><ellipse cx="71" cy="43" rx="7.5" ry="9.5"/></g>
            <path d="M32 63h6l3-7 4 14 4-9 3 4h16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <div class="b8 mt8" style="font-size:22px">Zoosistant</div>
          <div class="sm mut">Спокойная собака — тихие соседи</div>
          <div class="xs mut mt8">Версия 1.0.0 · build 2026.12</div>
        </div>

        <div class="card">
          <div class="b sm mb8">Команда проекта</div>
          <div class="col g6 sm">${TEAM.map((t) => html`<span>${esc(t)}</span>`)}</div>
          <div class="xs mut mt12">Руководитель — А.И. Ерчак, канд. экон. наук, доцент<br>БГЭУ, ФКТИ · Минск, 2026</div>
        </div>

        <div class="card"><div class="sm">Zoosistant не заменяет хозяина — он помогает собаке легче переносить разлуку.</div></div>

        <button class="btn primary block" data-act="shareApp">${icon('qr', 18)} Поделиться приложением</button>
        <div class="xs mut mt12 center">Демонстрационный прототип · все данные симулированы и хранятся только в вашем браузере</div>
      </div>`;
  }
};