import { html } from '../core/dom.js';
import { CORGI_SVG, icon } from '../core/icons.js';
import { S, save, isPremium } from '../core/store.js';
import { esc, clamp } from '../core/utils.js';
import { row, tag, breedSelect, weightField, mountWeightField } from '../ui/controls.js';
import { dd } from '../core/format.js';
import { openSheet, closeSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import { refresh } from '../core/router.js';
import { unreadCount } from '../core/events.js';
import { Audio2 } from '../core/audio.js';
import { findBreed, breedMiddle, sizeOf, normalizeBreed, BREED_COUNT } from '../data/breeds.js';

export default {
  id: 'profile',
  title: 'Профиль',
  subtitle: 'Анна · Минск',
  tab: 4,

  view() {
    const unread = unreadCount();
    const size = sizeOf(S.dog.weight);
    return html`
      <div class="stagger">
        <div class="card">
          <div class="row g12">
            <span style="width:54px;height:54px;border-radius:99px;background:var(--grad-brand);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;flex:0 0 auto">А</span>
            <div class="f1">
              <div class="b8" style="font-size:18px">${esc(S.owner)}</div>
              <div class="xs mut">Минск · ${isPremium() ? 'Premium до ' + dd(S.trialEnd) : 'Базовый тариф'}</div>
            </div>
            ${isPremium() ? tag('Premium', 'amber', 'crown') : html`<button class="btn sm soft" data-act="go" data-arg="subscription">30 дней</button>`}
          </div>

          <button class="lrow mt12" style="border-top:1px solid var(--line);border-bottom:0;padding-top:12px" data-act="editPet">
            <span style="width:40px;height:40px;position:relative;flex:0 0 auto">${CORGI_SVG}</span>
            <span class="f1">
              <span class="b sm" style="display:block">${esc(S.dog.name)}</span>
              <span class="xs mut break">${esc(S.dog.breed)} · ${S.dog.age} г. · ${S.dog.weight} кг</span>
            </span>
            ${tag(size.label, size.tone)}
            <span class="chev">${icon('edit', 17)}</span>
          </button>

          <button class="btn sm secondary block mt8" data-act="addPet">${icon('plus', 14)} Добавить питомца</button>
        </div>

        <div class="section">Подписка и покупки</div>
        <div class="card flush">
          ${row({ iconName: 'crown', tone: 'amber', title: 'Подписка', sub: 'Тарифы, триал, рассрочка', act: 'go', arg: 'subscription' })}
          ${row({ iconName: 'cart', tone: 'brand', title: 'Магазин', sub: 'Ошейники, лакомства, программы', act: 'go', arg: 'shop' })}
          ${row({ iconName: 'dispenser', tone: 'blue', title: 'Мои заказы', sub: S.orders.length ? `${S.orders.length} заказ(а)` : 'Пока пусто', act: 'go', arg: 'orders' })}
        </div>

        <div class="section">Устройства</div>
        <div class="card flush">
          ${row({ iconName: 'station', tone: 'brand', title: 'Станция', sub: 'ZS-01 · Гостиная', act: 'go', arg: 'device-station' })}
          ${row({ iconName: 'collar', tone: 'blue', title: 'Ошейник', sub: `${S.devices.collar.battery}% заряда`, act: 'go', arg: 'device-collar' })}
          ${row({ iconName: 'dispenser', tone: 'amber', title: 'Дозатор', sub: `${S.devices.dispenser.treats} лакомств`, act: 'go', arg: 'device-dispenser' })}
          ${row({ iconName: 'mic', tone: 'violet', title: 'Голосовые команды', sub: `${S.commands.length} записи`, act: 'go', arg: 'voice' })}
        </div>

        <div class="section">Забота</div>
        <div class="card flush">
          ${row({ iconName: 'book', tone: 'brand', title: 'Академия спокойствия', sub: 'Статьи и вебинары', act: 'go', arg: 'academy' })}
          ${row({ iconName: 'heart', tone: 'coral', title: 'Консультация зоопсихолога', sub: isPremium() ? 'Включена в Premium' : '25 BYN', act: 'go', arg: 'consult' })}
          ${row({ iconName: 'trophy', tone: 'amber', title: 'Достижения', sub: `${S.unlocked.length} из 12 · серия ${S.counters.streak} дней`, act: 'go', arg: 'achievements' })}
        </div>

        <div class="section">Система</div>
        <div class="card flush">
          ${row({ iconName: 'bell', tone: 'coral', title: 'Уведомления', sub: unread ? `${unread} непрочитанных` : 'Все прочитаны', act: 'go', arg: 'notifications' })}
          ${row({ iconName: 'shield', tone: 'brand', title: 'Приватность', sub: 'Edge AI, данные, удаление', act: 'go', arg: 'privacy' })}
          ${row({ iconName: 'plug', tone: 'violet', title: 'Интеграции', sub: 'Открытый API, умный дом', act: 'go', arg: 'integrations' })}
          ${row({ iconName: 'chat', tone: 'blue', title: 'Поддержка', sub: 'Чат и частые вопросы', act: 'go', arg: 'support' })}
          ${row({ iconName: 'gear', tone: 'blue', title: 'Настройки', sub: 'Звук, уведомления, демо', act: 'go', arg: 'settings' })}
          ${row({ iconName: 'info', tone: 'blue', title: 'О приложении', sub: 'Версия 1.0.0 · команда БГЭУ', act: 'go', arg: 'about' })}
        </div>
      </div>`;
  },

  actions: {
    editPet() {
      const draft = {
        name: S.dog.name,
        breed: normalizeBreed(S.dog.breed),
        age: S.dog.age,
        weight: S.dog.weight
      };

      openSheet({
        title: 'Профиль питомца',
        body: html`
          <div class="b sm mb8">Кличка</div>
          <input class="field" id="pet-name" value="${esc(draft.name)}" maxlength="24">

          <div class="bt sm mt16 mb8"><span>Порода</span><span class="xs mut">${BREED_COUNT} пород</span></div>
          ${breedSelect({ id: 'pet-breed', value: draft.breed })}
          <div class="mt8" id="pet-hint"></div>

          <div class="bt sm mt16">
            <span>Возраст</span>
            <span class="stepper">
              <button id="pet-age-minus" aria-label="Уменьшить возраст">${icon('minus', 15)}</button>
              <b class="num" id="pet-age-out">${draft.age} г.</b>
              <button id="pet-age-plus" aria-label="Увеличить возраст">${icon('plus', 15)}</button>
            </span>
          </div>

          ${weightField({ id: 'pet-weight', value: draft.weight })}

          <button class="btn primary block mt16" id="pet-save">Сохранить</button>
          <p class="xs mut mt8 center">Пороги пульса и порция лакомства пересчитываются под вес и породу</p>`,

        onMount(panel) {
          const nameInput = panel.querySelector('#pet-name');
          const select = panel.querySelector('#pet-breed');
          const hint = panel.querySelector('#pet-hint');
          const ageOut = panel.querySelector('#pet-age-out');

          const paintHint = () => {
            const breed = findBreed(draft.breed);
            if (!breed) {
              hint.innerHTML = '<div class="xs mut">Порода не выбрана — укажите вес вручную</div>';
              return;
            }
            const size = sizeOf(draft.weight);
            const outside = draft.weight < breed.min || draft.weight > breed.max;
            hint.innerHTML = html`
              <div class="row g6 wrap">
                ${tag(`Типичный вес: ${breed.min}–${breed.max} кг`, 'brand')}
                ${tag(size.label, size.tone)}
                <button class="btn sm soft" id="pet-mid">Подставить средний</button>
              </div>
              ${outside ? html`<div class="xs mt8" style="color:var(--amber-deep)">Вес отличается от типичного для породы — ИИ учтёт индивидуальные особенности.</div>` : ''}`;
            const mid = hint.querySelector('#pet-mid');
            if (mid) {
              mid.addEventListener('click', () => {
                const value = breedMiddle(draft.breed);
                if (value != null) { weight.set(value); Audio2.tap(); }
              });
            }
          };

          const weight = mountWeightField(panel, 'pet-weight', draft.weight, (value) => {
            draft.weight = value;
            paintHint();
          });

          select.value = draft.breed;
          select.addEventListener('change', () => {
            draft.breed = select.value;
            const breed = findBreed(draft.breed);
            if (breed && (draft.weight < breed.min || draft.weight > breed.max)) {
              weight.set(breedMiddle(draft.breed));
            }
            paintHint();
            Audio2.tap();
          });

          const setAge = (delta) => {
            draft.age = clamp(draft.age + delta, 0, 20);
            ageOut.textContent = draft.age + ' г.';
            Audio2.tap();
          };
          panel.querySelector('#pet-age-minus').addEventListener('click', () => setAge(-1));
          panel.querySelector('#pet-age-plus').addEventListener('click', () => setAge(1));

          paintHint();

          panel.querySelector('#pet-save').addEventListener('click', () => {
            const name = nameInput.value.trim();
            S.dog.name = name || S.dog.name;
            S.dog.breed = select.value;
            S.dog.age = draft.age;
            S.dog.weight = clamp(weight.get(), 1, 100);
            save();
            weight.destroy();
            closeSheet();
            Audio2.success();
            refresh();
            toast(`${S.dog.name}: ${S.dog.breed}, ${S.dog.weight} кг`, { icon: 'paw' });
          });
        }
      });
    },

    addPet() {
      openSheet({
        title: 'Второй питомец',
        body: html`
          <p class="sm mut">Для второй собаки нужен дополнительный ошейник — профили и аналитика ведутся раздельно.</p>
          <div class="card warm mt12"><div class="b">Ошейник Zoosistant Collar</div><div class="xs mut">129 BYN · бесплатно при годовой подписке</div></div>
          <button class="btn primary block" data-act="go" data-arg="shop">В магазин</button>`
      });
    }
  }
};
