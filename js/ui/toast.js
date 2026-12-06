import { $, html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/utils.js';

export function toast(text, opts = {}) {
  const root = $('#toasts');
  if (!root) return;
  const tone = opts.tone || 'brand';
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = html`
    <span style="color:var(--${tone === 'brand' ? 'brand-deep' : tone + '-deep'});flex:0 0 auto">${icon(opts.icon || 'check', 18)}</span>
    <span class="f1">${esc(text)}</span>
    ${opts.undo ? '<button class="undo" type="button">Отменить</button><span class="timer"></span>' : ''}
  `;
  root.appendChild(el);

  const remove = () => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 240);
  };
  const timer = setTimeout(remove, opts.undo ? 5000 : 3200);

  if (opts.undo) {
    el.querySelector('.undo').addEventListener('click', () => {
      clearTimeout(timer);
      remove();
      opts.undo();
    });
  }
  while (root.children.length > 2) root.firstElementChild.remove();
}