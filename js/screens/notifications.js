import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { esc } from '../core/utils.js';
import { refresh, go } from '../core/router.js';
import { chip, empty } from '../ui/controls.js';
import { markAllRead } from '../core/events.js';
import { toast } from '../ui/toast.js';
import { dd, tm } from '../core/format.js';

const FILTERS = [
  { label: 'Все', type: null },
  { label: 'Тревога', type: 'alarm' },
  { label: 'Сценарии', type: 'scenario' },
  { label: 'Устройства', type: 'device' },
  { label: 'Награды', type: 'achievement' }
];

export default {
  id: 'notifications',
  title: 'Уведомления',
  subtitle: 'Центр событий',
  back: true,
  view() {
    const filter = S.ui.notifFilter ?? 0;
    const bulk = !!S.ui.notifBulk;
    const selected = S.ui.notifSelected || [];
    const type = FILTERS[filter].type;
    const list = S.notifications.filter((n) => !type || n.type === type);

    return html`
      <div class="stagger">
        <div class="hscroll">${FILTERS.map((f, i) => chip(f.label, i === filter, 'notifFilter', i))}</div>
        <div class="row g8 mt12">
          <button class="btn sm secondary f1" data-act="readAll">Прочитать все</button>
          <button class="btn sm ${bulk ? 'soft' : 'secondary'} f1" data-act="toggleBulk">${bulk ? 'Готово' : 'Выбрать'}</button>
        </div>
        ${bulk && selected.length ? html`
          <div class="row g8 mt8">
            <button class="btn sm soft f1" data-act="bulkRead">Прочитать (${selected.length})</button>
            <button class="btn sm danger f1" data-act="bulkDelete">Удалить</button>
          </div>` : ''}
        <div class="card flush mt12">
          ${list.length ? list.map((n) => html`
            <div class="lrow" style="${n.read ? '' : 'background:var(--brand-soft);border-radius:14px'}">
              ${bulk ? html`
                <button class="icon-btn" data-act="selectNotif" data-arg="${n.id}"
                  style="background:${selected.includes(n.id) ? 'var(--brand)' : 'var(--surface-3)'};color:${selected.includes(n.id) ? '#fff' : 'var(--muted)'}">
                  ${icon('check', 16)}
                </button>` : ''}
              <button class="f1 row g8" data-act="openNotif" data-arg="${n.id}" style="text-align:left">
                <span class="lico" style="background:var(--${n.tone}-soft);color:var(--${n.tone === 'brand' ? 'brand-deep' : n.tone + '-deep'})">${icon(n.icon, 18)}</span>
                <span class="f1">
                  <span class="b sm" style="display:block">${esc(n.title)}</span>
                  <span class="xs mut break">${esc(n.text || '')}</span>
                  <span class="xs mut num">${dd(n.t)}, ${tm(n.t)}</span>
                </span>
              </button>
            </div>`).join('') : empty('bell', 'Пока тихо — и это хорошо 🐾', 'Уведомления появятся, когда что-то произойдёт')}
        </div>
      </div>`;
  },
  actions: {
    notifFilter(i) { S.ui.notifFilter = Number(i); refresh(); },
    readAll() { markAllRead(); toast('Все прочитаны', { icon: 'check' }); refresh(); },
    toggleBulk() { S.ui.notifBulk = !S.ui.notifBulk; S.ui.notifSelected = []; refresh(); },
    selectNotif(id) {
      const list = S.ui.notifSelected || [];
      S.ui.notifSelected = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      refresh();
    },
    bulkRead() {
      const sel = S.ui.notifSelected || [];
      S.notifications.forEach((n) => { if (sel.includes(n.id)) n.read = true; });
      S.ui.notifSelected = [];
      save();
      toast('Отмечено прочитанным', { icon: 'check' });
      refresh();
    },
    bulkDelete() {
      const sel = S.ui.notifSelected || [];
      const removed = S.notifications.filter((n) => sel.includes(n.id));
      S.notifications = S.notifications.filter((n) => !sel.includes(n.id));
      S.ui.notifSelected = [];
      save();
      refresh();
      toast(`Удалено: ${removed.length}`, {
        icon: 'trash', tone: 'coral',
        undo() { S.notifications = removed.concat(S.notifications); save(); refresh(); }
      });
    },
    openNotif(id) {
      const n = S.notifications.find((x) => x.id === id);
      if (!n) return;
      n.read = true;
      save();
      if (n.link) go(n.link);
      else refresh();
    }
  }
};