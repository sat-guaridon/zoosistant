import { html } from '../core/dom.js';
import { S, save } from '../core/store.js';
import { empty, tag } from '../ui/controls.js';
import { money, dd } from '../core/format.js';
import { refresh } from '../core/router.js';
import { openDialog } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { esc } from '../core/utils.js';
import { addFrame } from '../core/ticker.js';

const STAGES = ['Оплачен', 'Сборка', 'Курьер', 'Доставлен'];
const stageOf = (order) => Math.min(3, Math.floor((Date.now() - order.t) / 20000));

export default {
  id: 'orders',
  title: 'Мои заказы',
  subtitle: 'История покупок',
  back: true,
  view() {
    return html`
      <div class="stagger">
        ${S.orders.length ? S.orders.map((o) => {
          const stage = stageOf(o);
          return html`
            <div class="card">
              <div class="bt">
                <b class="sm">Заказ №${esc(o.id.toUpperCase())}</b>
                ${tag(STAGES[stage], stage === 3 ? 'lime' : 'amber')}
              </div>
              <div class="xs mut mt8 break">${dd(o.t)} · ${esc(o.items.map((i) => `${i.name} ×${i.qty}`).join(', '))}</div>
              <div class="bt mt8">
                <b class="num">${money(o.sum)}</b>
                ${stage < 3 ? html`<button class="btn sm danger" data-act="cancelOrder" data-arg="${o.id}">Отменить</button>` : ''}
              </div>
              <div class="steps mt12">${STAGES.map((s, i) => html`<div class="step ${i <= stage ? 'done' : ''}"><i></i></div>`)}</div>
            </div>`;
        }).join('') : empty('dispenser', 'Заказов пока нет', 'Здесь появится история покупок', html`<button class="btn soft mt12" data-act="go" data-arg="shop">В магазин</button>`)}
      </div>`;
  },
  mount() {
    let last = S.orders.map(stageOf).join(',');
    return addFrame(() => {
      const now = S.orders.map(stageOf).join(',');
      if (now !== last) { last = now; refresh(); }
    });
  },
  actions: {
    cancelOrder(id) {
      const index = S.orders.findIndex((o) => o.id === id);
      if (index < 0) return;
      const removed = S.orders[index];
      openDialog({
        title: 'Отменить заказ?',
        text: 'Деньги вернутся в течение 3 дней',
        ok: 'Отменить',
        danger: true,
        onOk() {
          S.orders.splice(index, 1);
          save();
          refresh();
          toast('Заказ отменён', {
            icon: 'trash', tone: 'coral',
            undo() { S.orders.splice(index, 0, removed); save(); refresh(); }
          });
        }
      });
    }
  }
};