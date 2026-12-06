import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { PRODUCTS } from '../data/catalog.js';
import { empty } from '../ui/controls.js';
import { money } from '../core/format.js';
import { refresh, go } from '../core/router.js';
import { openSheet, closeSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import { burst } from '../ui/confetti.js';
import { Audio2 } from '../core/audio.js';
import { esc, uid } from '../core/utils.js';
import { checkAchievements } from '../core/achievements.js';

const lines = () => S.cart.map((c) => ({ item: c, product: PRODUCTS.find((p) => p.id === c.id) })).filter((x) => x.product);
const total = () => lines().reduce((s, x) => s + x.product.price * x.item.qty, 0);

export default {
  id: 'cart',
  title: 'Корзина',
  subtitle: 'Оформление заказа',
  back: true,
  view() {
    const items = lines();
    const sum = total();
    const discount = S.promo ? sum * 0.3 : 0;
    return html`
      <div class="stagger">
        ${items.length ? html`
          <div class="card flush">
            ${items.map(({ item, product }) => html`
              <div class="lrow">
                <span class="lico" style="background:var(--brand-soft);color:var(--brand-deep)">${icon(product.icon, 18)}</span>
                <span class="f1">
                  <span class="b sm" style="display:block">${esc(product.name)}</span>
                  <span class="xs mut">${money(product.price)}</span>
                </span>
                <span class="stepper">
                  <button data-act="cartQty" data-arg="${item.id}:-1">${icon('minus', 14)}</button>
                  <b class="num">${item.qty}</b>
                  <button data-act="cartQty" data-arg="${item.id}:1">${icon('plus', 14)}</button>
                </span>
              </div>`)}
          </div>

          <div class="card">
            <div class="row g8">
              <input class="field f1" id="promo-input" placeholder="Промокод" value="${S.promo ? 'CALM30' : ''}">
              <button class="btn soft" data-act="applyPromo">Применить</button>
            </div>
            ${S.promo
              ? html`<div class="xs mt8" style="color:var(--success)">Промокод CALM30: −30%</div>`
              : html`<div class="xs mut mt8">Подсказка: попробуйте CALM30</div>`}
          </div>

          <div class="card">
            <div class="bt sm"><span>Товары</span><b class="num">${money(sum)}</b></div>
            ${discount ? html`<div class="bt sm mt8" style="color:var(--success)"><span>Скидка</span><b class="num">−${money(discount)}</b></div>` : ''}
            <div class="bt mt12" style="border-top:1px solid var(--line);padding-top:12px">
              <b>Итого</b><b class="num" style="font-size:20px">${money(sum - discount)}</b>
            </div>
            <button class="btn primary block mt12" data-act="checkout">Оформить заказ</button>
          </div>`
        : empty('cart', 'Корзина пуста', 'Добавьте лакомства или ошейник', html`<button class="btn soft mt12" data-act="go" data-arg="shop">В магазин</button>`)}
      </div>`;
  },
  actions: {
    cartQty(arg) {
      const [id, delta] = arg.split(':');
      const item = S.cart.find((c) => c.id === id);
      if (!item) return;
      item.qty += Number(delta);
      if (item.qty <= 0) {
        const index = S.cart.indexOf(item);
        const copy = { ...item };
        S.cart.splice(index, 1);
        save();
        refresh();
        toast('Удалено из корзины', {
          icon: 'trash', tone: 'coral',
          undo() { S.cart.splice(index, 0, copy); save(); refresh(); }
        });
        return;
      }
      save();
      refresh();
    },

    applyPromo() {
      const input = document.querySelector('#promo-input');
      const value = (input?.value || '').trim().toUpperCase();
      if (value === 'CALM30') {
        S.promo = true;
        Audio2.success();
        toast('Промокод применён: −30%', { icon: 'check' });
      } else {
        S.promo = false;
        Audio2.error();
        toast('Промокод не найден', { icon: 'warn', tone: 'amber' });
      }
      save();
      refresh();
    },

    checkout() {
      const items = lines();
      const sum = total() * (S.promo ? 0.7 : 1);
      openSheet({
        title: 'Оформление',
        body: html`
          <div class="b sm mb8">Адрес доставки</div>
          <input class="field" id="order-address" value="Минск, ул. Притыцкого 60, кв. 42">
          <div class="b sm mt12 mb8">Оплата</div>
          <div class="row g6 wrap" id="pay-methods">
            ${['Карта •••• 4242', 'ЕРИП', 'Рассрочка 6 мес'].map((m, i) => html`<button class="chip ${i === 0 ? 'on' : ''}" data-pay="${i}">${m}</button>`)}
          </div>
          <button class="btn primary block mt16" id="pay-btn">Оплатить ${money(sum)}</button>`,
        onMount(panel) {
          panel.querySelector('#pay-methods').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-pay]');
            if (!btn) return;
            panel.querySelectorAll('[data-pay]').forEach((b) => b.classList.remove('on'));
            btn.classList.add('on');
          });
          const pay = panel.querySelector('#pay-btn');
          pay.addEventListener('click', () => {
            pay.textContent = 'Обработка платежа…';
            pay.disabled = true;
            setTimeout(() => {
              const order = {
                id: uid().slice(0, 6),
                t: Date.now(),
                sum,
                items: items.map((x) => ({ id: x.product.id, name: x.product.name, qty: x.item.qty }))
              };
              S.orders.unshift(order);
              items.forEach(({ product, item }) => {
                if (['p2', 'p3', 'p8'].includes(product.id)) {
                  S.devices.dispenser.treats = Math.min(S.devices.dispenser.capacity, S.devices.dispenser.treats + 40 * item.qty);
                }
                if (product.id === 'p6') {
                  const sc = S.scenarios.find((y) => y.id === 's5');
                  if (sc) { sc.locked = false; sc.on = true; }
                }
                if (product.id === 'p5') S.family = ['Мама', 'Папа'];
              });
              S.cart = [];
              S.promo = false;
              save();
              checkAchievements();
              closeSheet();
              burst();
              Audio2.success();
              go('orders');
              toast('Заказ оформлен 🎉', { icon: 'check' });
            }, 1500);
          });
        }
      });
    }
  }
};