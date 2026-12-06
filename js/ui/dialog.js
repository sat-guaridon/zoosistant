import { $, html } from '../core/dom.js';
import { esc } from '../core/utils.js';

let open = false;
export const isDialogOpen = () => open;

export function openDialog({ title, text, ok = 'ОК', danger = false, onOk }) {
  const root = $('#dialogs');
  open = true;
  root.classList.add('on');
  root.innerHTML = html`
    <div class="scrim" data-act="closeDialog"></div>
    <div class="dialog" role="alertdialog" aria-modal="true">
      <div class="h2">${esc(title)}</div>
      <p>${esc(text || '')}</p>
      <div class="row g8 mt16">
        <button class="btn secondary f1" data-act="closeDialog">Отмена</button>
        <button class="btn ${danger ? 'danger' : 'primary'} f1" id="dialog-ok">${esc(ok)}</button>
      </div>
    </div>
  `;
  root.querySelector('#dialog-ok').addEventListener('click', () => {
    closeDialog();
    if (onOk) onOk();
  });
}

export function closeDialog() {
  if (!open) return;
  open = false;
  const root = $('#dialogs');
  root.classList.remove('on');
  root.innerHTML = '';
}