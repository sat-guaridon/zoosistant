import { $, html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/utils.js';

let open = false;

export const isSheetOpen = () => open;

export function openSheet({ title, body, onMount }) {
  const root = $('#sheets');
  if (!open) {
    try { history.pushState({ zoosistantSheet: true }, ''); } catch (e) { /* noop */ }
    open = true;
  }
  root.classList.add('on');
  root.innerHTML = html`
    <div class="scrim" data-act="closeSheet"></div>
    <section class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="sheet-grip"></div>
      <header class="sheet-head">
        <h2>${esc(title)}</h2>
        <button class="icon-btn" data-act="closeSheet" aria-label="Закрыть">${icon('x', 18)}</button>
      </header>
      <div class="sheet-body">${body}</div>
    </section>
  `;
  const panel = root.querySelector('.sheet');
  const bodyEl = root.querySelector('.sheet-body');

  let startY = null;
  const down = (e) => { if (e.target.closest('.sheet-grip') || bodyEl.scrollTop <= 0) startY = e.clientY; };
  const move = (e) => {
    if (startY == null) return;
    const dy = e.clientY - startY;
    if (dy > 0) { panel.style.transform = `translateY(${dy}px)`; }
  };
  const up = (e) => {
    if (startY == null) return;
    const dy = e.clientY - startY;
    startY = null;
    panel.style.transform = '';
    if (dy > 90) closeSheet();
  };
  panel.addEventListener('pointerdown', down);
  panel.addEventListener('pointermove', move);
  panel.addEventListener('pointerup', up);
  panel.addEventListener('pointercancel', up);

  if (onMount) onMount(panel);
}

export function closeSheet(fromPop = false) {
  if (!open) return;
  open = false;
  const root = $('#sheets');
  const panel = root.querySelector('.sheet');
  if (panel) panel.classList.add('out');
  setTimeout(() => { root.classList.remove('on'); root.innerHTML = ''; }, 220);
  if (!fromPop) {
    try { history.back(); } catch (e) { /* noop */ }
  }
}