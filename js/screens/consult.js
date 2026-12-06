import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save, isPremium } from '../core/store.js';
import { SPECIALISTS, SLOTS } from '../data/catalog.js';
import { chip, tag } from '../ui/controls.js';
import { refresh } from '../core/router.js';
import { money, dd } from '../core/format.js';
import { toast } from '../ui/toast.js';
import { burst } from '../ui/confetti.js';
import { Audio2 } from '../core/audio.js';
import { notify } from '../core/events.js';
import { esc } from '../core/utils.js';

export default {
  id: 'consult',
  title: 'Консультация',
  subtitle: 'Зоопсихолог и кинолог',
  back: true,
  view() {
    const doc = S.ui.consultDoc ?? 0;
    const day = S.ui.consultDay;
    const slot = S.ui.consultSlot;
    const days = Array.from({ length: 7 }, (_, i) => Date.now() + (i + 1) * 86400000);
    return html`
      <div class="stagger">
        ${SPECIALISTS.map((s, i) => html`
          <button class="card tap block ${doc === i ? 'outline' : ''}" style="text-align:left" data-act="pickDoc" data-arg="${i}">
            <div class="row g12">
              <span style="width:48px;height:48px;border-radius:99px;background:var(--violet-soft);color:var(--violet-deep);display:flex;align-items:center;justify-content:center;font-weight:800;flex:0 0 auto">${esc(s.name[0])}</span>
              <div class="f1"><div class="b">${esc(s.name)}</div><div class="xs mut">${esc(s.role)} · ★ ${s.rating} · ${s.reviews} отзывов</div></div>
              ${doc === i ? icon('check', 20) : ''}
            </div>
          </button>`)}

        <div class="card">
          <div class="b sm mb8">Свободные дни</div>
          <div class="hscroll">${days.map((d, i) => chip(dd(d), day === i, 'pickDay', i))}</div>
          <div class="b sm mt12 mb8">Время</div>
          <div class="row g6 wrap">${SLOTS.map((t, i) => chip(t, slot === i, 'pickSlot', i))}</div>
        </div>

        <div class="card">
          <div class="bt"><span class="sm">45 минут видеосвязи</span><b>${isPremium() ? 'Включено в Premium' : money(25)}</b></div>
          <button class="btn primary block mt12" data-act="bookConsult">${S.consult ? 'Перенести запись' : 'Записаться'}</button>
          ${S.consult ? html`
            <div class="xs mt8" style="color:var(--success)">Запись: ${esc(S.consult.when)} · ${esc(S.consult.doc)}</div>
            <button class="btn secondary block mt8" data-act="cancelConsult">Отменить запись</button>` : ''}
        </div>
      </div>`;
  },
  actions: {
    pickDoc(i) { S.ui.consultDoc = Number(i); refresh(); },
    pickDay(i) { S.ui.consultDay = Number(i); refresh(); },
    pickSlot(i) { S.ui.consultSlot = Number(i); refresh(); },
    bookConsult() {
      const day = S.ui.consultDay;
      const slot = S.ui.consultSlot;
      if (day == null || slot == null) {
        toast('Выберите день и время', { icon: 'warn', tone: 'amber' });
        return;
      }
      const doc = SPECIALISTS[S.ui.consultDoc ?? 0].name;
      const when = `${dd(Date.now() + (day + 1) * 86400000)}, ${SLOTS[slot]}`;
      S.consult = { doc, when };
      save();
      burst();
      Audio2.success();
      notify({ type: 'device', icon: 'calendar', tone: 'violet', title: 'Запись на консультацию', text: `${doc} · ${when}`, link: 'consult' });
      refresh();
      toast(`Вы записаны: ${when}`, { icon: 'calendar', tone: 'violet' });
    },
    cancelConsult() {
      const previous = S.consult;
      S.consult = null;
      save();
      refresh();
      toast('Запись отменена', {
        icon: 'info',
        undo() { S.consult = previous; save(); refresh(); }
      });
    }
  }
};