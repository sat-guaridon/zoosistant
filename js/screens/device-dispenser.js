import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { ring } from '../ui/controls.js';
import { refresh } from '../core/router.js';
import { openSheet, closeSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import { addFeed } from '../core/events.js';
import { Audio2 } from '../core/audio.js';

export default {
  id: 'device-dispenser',
  title: 'Дозатор',
  subtitle: 'Лакомства и расписание',
  back: true,
  view() {
    const d = S.devices.dispenser;
    const pct = (d.treats / d.capacity) * 100;
    return html`
      <div class="stagger">
        <div class="card warm center">
          <div style="position:relative;width:120px;height:120px;margin:0 auto">
            ${ring(pct, 120, 10, '#FF9F1C')}
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
              <b class="num" style="font-size:27px" data-live="treatsLeft">${d.treats}</b><span class="xs mut">из ${d.capacity} шт</span>
            </div>
          </div>
          <div class="b8 mt12" style="font-size:18px">Автодозатор</div>
          <div class="xs mut">${d.treats ? 'Готов к выдаче' : 'Пуст — закажите лакомства'}</div>
        </div>

        <div class="card">
          <div class="bt sm"><span>Размер порции</span>
            <span class="stepper">
              <button data-act="portion" data-arg="-1">${icon('minus', 15)}</button>
              <b class="num">${d.portion} шт</b>
              <button data-act="portion" data-arg="1">${icon('plus', 15)}</button>
            </span>
          </div>
        </div>

        <div class="card">
          <div class="b sm mb8">Расписание выдачи</div>
          <div class="row g6 wrap">
            ${d.schedule.map((t) => html`<span class="chip on">${t}<button data-act="removeSchedule" data-arg="${t}" aria-label="Удалить ${t}">${icon('x', 13)}</button></span>`)}
            <button class="chip" data-act="addSchedule">${icon('plus', 13)} Время</button>
          </div>
        </div>

        <div class="row g8">
          <button class="btn secondary f1" data-act="cleanDispenser">${icon('refresh', 18)} Очистить</button>
          <button class="btn amber f1" data-act="go" data-arg="shop">${icon('cart', 18)} Заказать</button>
        </div>
        <button class="btn primary block mt12" data-act="treat" ${d.treats <= 0 ? 'disabled' : ''}>${icon('treat', 18)} Выдать сейчас</button>
      </div>`;
  },
  actions: {
    portion(delta) {
      S.devices.dispenser.portion = Math.max(1, Math.min(3, S.devices.dispenser.portion + Number(delta)));
      save();
      Audio2.tap();
      refresh();
    },
    removeSchedule(time) {
      const list = S.devices.dispenser.schedule;
      const index = list.indexOf(time);
      if (index < 0) return;
      list.splice(index, 1);
      save();
      refresh();
      toast('Время удалено', {
        icon: 'trash', tone: 'coral',
        undo() { list.splice(index, 0, time); list.sort(); save(); refresh(); }
      });
    },
    addSchedule() {
      openSheet({
        title: 'Новое время выдачи',
        body: html`<div class="row g6 wrap">
          ${['07:00', '09:30', '11:00', '15:00', '17:00', '20:00'].map((t) => html`<button class="chip" data-act="pickSchedule" data-arg="${t}">${t}</button>`)}
        </div>`
      });
    },
    pickSchedule(time) {
      const list = S.devices.dispenser.schedule;
      if (!list.includes(time)) list.push(time);
      list.sort();
      save();
      closeSheet();
      refresh();
      toast(`Добавлено: ${time}`, { icon: 'clock' });
    },
    cleanDispenser() {
      Audio2.success();
      toast('Дозатор очищен', { icon: 'refresh' });
      addFeed({ icon: 'dispenser', tone: 'amber', title: 'Дозатор обслужен', text: 'Цикл очистки завершён' });
    }
  }
};