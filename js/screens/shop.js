import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { PRODUCTS, CATEGORIES, SORTS } from '../data/catalog.js';
import { chip, tag, empty } from '../ui/controls.js';
import { money } from '../core/format.js';
import { refresh } from '../core/router.js';
import { toast } from '../ui/toast.js';
import { Audio2 } from '../core/audio.js';
import { esc } from '../core/utils.js';

export default {
  id: 'shop',
  title: 'Магазин',
  subtitle: 'Устройства и расходники',
  back: true,
  view() {
    const cat = S.ui.shopCat ?? 0;
    const sort = S.ui.shopSort ?? 0;
    const query = (S.ui.shopQuery || '').toLowerCase();
    let list = PRODUCTS.filter((p) => (cat === 0 || p.cat === CATEGORIES[cat]) &&
      (!query || p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query)));
    if (sort === 1) list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 2) list = [...list].sort((a, b) => b.price - a.price);
    const count = S.cart.reduce((s, c) => s + c.qty, 0);

    return html`
      <div class="stagger">
        <div class="card tight">
          <div class="row g8">
            <span class="mut">${icon('search', 18)}</span>
            <input class="f1" id="shop-search" style="border:0;outline:none;background:none" placeholder="Поиск по магазину" value="${esc(S.ui.shopQuery || '')}">
            <button class="icon-btn" data-act="go" data-arg="cart" aria-label="Корзина">${icon('cart', 18)}${count ? html`<span class="badge">${count}</span>` : ''}</button>
          </div>
        </div>
        <div class="hscroll">${CATEGORIES.map((c, i) => chip(c, i === cat, 'shopCat', i))}</div>
        <div class="row g6 mt8">${SORTS.map((s, i) => chip(s, i === sort, 'shopSort', i))}</div>

        ${list.length ? list.map((p) => html`
          <div class="card mt12">
            <div class="product">
              <span class="thumb" style="background:var(--${p.tone}-soft);color:var(--${p.tone}-deep)">${icon(p.icon, 26)}</span>
              <div class="f1">
                <div class="b sm">${esc(p.name)}</div>
                <div class="xs mut">${esc(p.desc)}</div>
                ${p.badge ? html`<div class="mt8">${tag(p.badge, 'brand')}</div>` : ''}
              </div>
            </div>
            <div class="bt mt12">
              <b class="num" style="font-size:17px">${money(p.price)}</b>
              <button class="btn sm primary" data-act="addToCart" data-arg="${p.id}">${icon('plus', 14)} В корзину</button>
            </div>
          </div>`).join('') : empty('search', 'Ничего не найдено', 'Попробуйте другой запрос или категорию')}
      </div>`;
  },
  mount() {
    const input = document.querySelector('#shop-search');
    if (!input) return null;
    const handler = () => {
      S.ui.shopQuery = input.value;
      const pos = input.selectionStart;
      refresh();
      const next = document.querySelector('#shop-search');
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (e) { /* noop */ } }
    };
    input.addEventListener('input', handler);
    return () => input.removeEventListener('input', handler);
  },
  actions: {
    shopCat(i) { S.ui.shopCat = Number(i); refresh(); },
    shopSort(i) { S.ui.shopSort = Number(i); refresh(); },
    addToCart(id) {
      const item = S.cart.find((c) => c.id === id);
      if (item) item.qty += 1;
      else S.cart.push({ id, qty: 1 });
      save();
      Audio2.pop();
      toast('Добавлено в корзину', { icon: 'cart' });
      refresh();
    }
  }
};