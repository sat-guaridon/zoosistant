import { html, $, on } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S } from '../core/store.js';
import { ARTICLES } from '../data/content.js';
import { tag, toggle, empty } from '../ui/controls.js';
import { refresh } from '../core/router.js';
import { esc, nextThursday } from '../core/utils.js';
import { dlong } from '../core/format.js';

export default {
  id: 'academy',
  title: 'Академия спокойствия',
  subtitle: 'Знания и вебинары',
  back: true,
  view() {
    const query = (S.ui.academyQuery || '').toLowerCase();
    const list = ARTICLES.filter((a) => !query || a.title.toLowerCase().includes(query) || a.tag.toLowerCase().includes(query));
    return html`
      <div class="stagger">
        <div class="card tight">
          <div class="row g8">
            <span class="mut">${icon('search', 18)}</span>
            <input class="f1" id="academy-search" style="border:0;outline:none;background:none" placeholder="Поиск по Академии" value="${esc(S.ui.academyQuery || '')}">
          </div>
        </div>

        <div class="card violet">
          <div class="bt">${tag('Вебинар', 'violet')}<span class="xs mut">${dlong(nextThursday())}, 19:00</span></div>
          <div class="b mt8">«Салюты и гроза: как помочь собаке»</div>
          <div class="xs mut">Елена Соколова, кинолог</div>
          <div class="bt mt12"><span class="sm">Напомнить</span>${toggle(S.webinarReminder, 'webinarReminder')}</div>
        </div>

        ${list.length ? list.map((a) => html`
          <button class="card tap block" style="text-align:left" data-act="go" data-arg="article/${a.id}">
            <div class="row g8">
              ${tag(a.tag, 'brand')}
              <span class="xs mut">${a.minutes} мин чтения</span>
              ${S.readArticles.includes(a.id) ? tag('Прочитано', 'lime') : ''}
            </div>
            <div class="b mt8" style="font-size:16px">${esc(a.title)}</div>
            <div class="xs mut mt8">${esc(a.author)}</div>
          </button>`).join('') : empty('search', 'Ничего не найдено', 'Попробуйте другой запрос')}
      </div>`;
  },
  mount() {
    const input = $('#academy-search');
    if (!input) return null;
    const handler = () => {
      S.ui.academyQuery = input.value;
      const pos = input.selectionStart;
      refresh();
      const next = $('#academy-search');
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (e) { /* noop */ } }
    };
    return on(input, 'input', handler);
  }
};