import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { esc, clamp } from '../core/utils.js';
import { BREED_GROUPS, findBreed, sizeOf, WEIGHT_MIN, WEIGHT_MAX } from '../data/breeds.js';

export const toggle = (value, path, label = 'Переключить') =>
  html`<button class="toggle ${value ? 'on' : ''}" data-act="toggle" data-arg="${path}" role="switch" aria-checked="${!!value}" aria-label="${esc(label)}"></button>`;

export const slider = (path, value, min, max, step = 1) =>
  html`<input class="slider" type="range" data-set="${path}" value="${value}" min="${min}" max="${max}" step="${step}" aria-label="${esc(path)}">`;

export const segmented = (items, active, act) =>
  html`<div class="seg">${items.map((label, i) => html`<button class="${i === active ? 'on' : ''}" data-act="${act}" data-arg="${i}">${esc(label)}</button>`)}</div>`;

export const stepper = (act, value, arg = '') =>
  html`<span class="stepper">
    <button data-act="${act}" data-arg="${arg}:-1" aria-label="Уменьшить">${icon('minus', 15)}</button>
    <b class="num">${esc(value)}</b>
    <button data-act="${act}" data-arg="${arg}:1" aria-label="Увеличить">${icon('plus', 15)}</button>
  </span>`;

export const chip = (label, active, act, arg) =>
  html`<button class="chip ${active ? 'on' : ''}" data-act="${act}" data-arg="${arg}">${esc(label)}</button>`;

export const tag = (label, tone = 'brand', iconName) =>
  html`<span class="tag ${tone}">${iconName ? icon(iconName, 12) : ''}${esc(label)}</span>`;

export const row = ({ iconName, tone = 'brand', title, sub, right, act, arg }) => html`
  <button class="lrow" ${act ? `data-act="${act}" data-arg="${arg ?? ''}"` : ''}>
    <span class="lico" style="background:var(--${tone}-soft);color:var(--${tone === 'brand' ? 'brand-deep' : tone + '-deep'})">${icon(iconName, 19)}</span>
    <span class="f1">
      <span class="b sm" style="display:block">${esc(title)}</span>
      ${sub ? html`<span class="xs mut break">${esc(sub)}</span>` : ''}
    </span>
    ${right || html`<span class="chev">${icon('chev', 17)}</span>`}
  </button>`;

export const empty = (iconName, title, sub, action) => html`
  <div class="empty">
    ${icon(iconName, 40)}
    <b>${esc(title)}</b>
    <span class="sm">${esc(sub)}</span>
    ${action || ''}
  </div>`;

export const progress = (pct, tone = '') =>
  html`<div class="progress ${tone}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;

export const ring = (pct, size = 104, stroke = 9, color) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const id = 'g' + Math.random().toString(36).slice(2, 7);
  return html`<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12C2B0"/><stop offset="1" stop-color="#5EEAD4"/></linearGradient></defs>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--bg-2)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color || `url(#${id})`}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(0, Math.min(100, pct)) / 100)}" style="transition:stroke-dashoffset .9s var(--ease)"/>
  </svg>`;
};

export const control = (label, value, input) => html`
  <div class="control">
    <div class="bt"><span>${esc(label)}</span><b class="num" data-out="${input.path}">${esc(value)}</b></div>
    ${slider(input.path, input.value, input.min, input.max, input.step)}
  </div>`;

/* ---------- выпадающие списки ---------- */

export const selectField = ({ id, value, groups, ariaLabel = 'Выбор' }) => html`
  <div style="position:relative">
    <select id="${id}" class="field" aria-label="${esc(ariaLabel)}"
      style="appearance:none;-webkit-appearance:none;-moz-appearance:none;padding-right:42px;cursor:pointer;text-overflow:ellipsis">
      ${groups.map((group) => html`
        <optgroup label="${esc(group.label)}">
          ${group.options.map((option) => html`<option value="${esc(option.value)}" ${option.value === value ? 'selected' : ''}>${esc(option.label)}</option>`)}
        </optgroup>`)}
    </select>
    <span style="position:absolute;right:13px;top:50%;transform:translateY(-50%) rotate(90deg);color:var(--brand-deep);pointer-events:none;display:flex">${icon('chev', 16)}</span>
  </div>`;

export function breedGroupsForSelect(current) {
  const groups = BREED_GROUPS.map((group) => ({
    label: group.label,
    options: group.breeds.map((breed) => ({
      value: breed.name,
      label: `${breed.name} · ${breed.min}–${breed.max} кг`
    }))
  }));
  if (current && !findBreed(current)) {
    groups.unshift({ label: 'Текущий выбор', options: [{ value: current, label: current }] });
  }
  return groups;
}

export const breedSelect = ({ id = 'breed-select', value }) =>
  selectField({ id, value, groups: breedGroupsForSelect(value), ariaLabel: 'Порода собаки' });

/* ---------- вес до 100 кг ---------- */

export const fmtKg = (value) =>
  Number(value || 0).toLocaleString('ru-RU', { maximumFractionDigits: 1 });

export const weightField = ({ id = 'weight', value = 12 }) => html`
  <div class="bt sm mt16">
    <span>Вес</span>
    <b class="num" id="${id}-out" style="font-size:17px">${fmtKg(value)} кг</b>
  </div>
  <input class="slider" type="range" id="${id}-range" value="${value}"
    min="${WEIGHT_MIN}" max="${WEIGHT_MAX}" step="0.5" aria-label="Вес собаки, кг">
  <div class="row g8 mt8">
    <input class="field" id="${id}-num" type="number" inputmode="decimal"
      style="width:110px;flex:0 0 auto;text-align:center"
      value="${value}" min="${WEIGHT_MIN}" max="${WEIGHT_MAX}" step="0.1" aria-label="Точный вес, кг">
    <span class="tag mute" id="${id}-size">—</span>
    <span class="f1 xs mut" style="text-align:right">до 100 кг</span>
  </div>`;

export function mountWeightField(scope, id, initial, onChange) {
  const range = scope.querySelector('#' + id + '-range');
  const num = scope.querySelector('#' + id + '-num');
  const out = scope.querySelector('#' + id + '-out');
  const size = scope.querySelector('#' + id + '-size');
  if (!range || !num || !out || !size) {
    return { set() {}, get: () => Number(initial) || WEIGHT_MIN, destroy() {} };
  }

  let value = clamp(Number(initial) || WEIGHT_MIN, WEIGHT_MIN, WEIGHT_MAX);

  const paint = (raw, source) => {
    const next = clamp(Math.round((Number(raw) || WEIGHT_MIN) * 10) / 10, WEIGHT_MIN, WEIGHT_MAX);
    value = next;
    if (source !== 'range') range.value = String(next);
    if (source !== 'num') num.value = String(next);
    out.textContent = fmtKg(next) + ' кг';
    const info = sizeOf(next);
    size.textContent = info.label + ' собака';
    size.className = 'tag ' + info.tone;
    if (onChange) onChange(next);
  };

  const onRange = () => paint(range.value, 'range');
  const onNum = () => {
    const parsed = parseFloat(num.value);
    if (!Number.isNaN(parsed)) paint(parsed, 'num');
  };
  const onBlur = () => paint(value, 'blur');

  range.addEventListener('input', onRange);
  num.addEventListener('input', onNum);
  num.addEventListener('blur', onBlur);
  paint(value, 'init');

  return {
    set(next) { paint(next, 'ext'); },
    get() { return value; },
    destroy() {
      range.removeEventListener('input', onRange);
      num.removeEventListener('input', onNum);
      num.removeEventListener('blur', onBlur);
    }
  };
}
