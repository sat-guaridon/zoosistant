import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save, isPremium } from '../core/store.js';
import { PLANS } from '../data/catalog.js';
import { segmented, tag } from '../ui/controls.js';
import { refresh } from '../core/router.js';
import { openDialog } from '../ui/dialog.js';
import { openSheet, closeSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import { burst } from '../ui/confetti.js';
import { Audio2 } from '../core/audio.js';
import { notify } from '../core/events.js';
import { dd } from '../core/format.js';

export default {
  id: 'subscription',
  title: 'Подписка',
  subtitle: 'Тарифы Zoosistant',
  back: true,
  view() {
    const per = S.ui.planPeriod ?? 0;
    return html`
      <div class="stagger">
        ${isPremium() ? html`
          <div class="card warm">
            <div class="row g8">${icon('crown', 22)}
              <div class="f1"><div class="b">Premium активен</div><div class="xs mut">до ${dd(S.trialEnd)} · карта не привязана</div></div>
            </div>
            <button class="btn secondary block mt12" data-act="managePlan">Управление подпиской</button>
          </div>` : ''}

        ${segmented(['Месяц', 'Год · −17%'], per, 'planPeriod')}

        ${PLANS.map((plan, i) => html`
          <div class="card mt12 ${plan.best ? 'outline' : ''}">
            ${plan.best ? html`<span class="tag brand plan-flag">Выбор владельцев</span>` : ''}
            <div class="bt">
              <div class="b8" style="font-size:18px">${plan.name}</div>
              <div style="text-align:right">
                <b class="num" style="font-size:21px">${per ? plan.year : plan.month}</b>
                <span class="xs mut"> BYN/${per ? 'год' : 'мес'}</span>
              </div>
            </div>
            ${per && plan.year ? html`<div class="xs" style="color:var(--amber-deep)">2 месяца в подарок</div>` : ''}
            <div class="col g6 mt12">
              ${plan.features.map((f) => html`<div class="row g8 sm"><span style="color:var(--brand);flex:0 0 auto">${icon('check', 16)}</span><span class="f1">${f}</span></div>`)}
            </div>
            ${i === 0
              ? html`<button class="btn secondary block mt12" disabled>Базовый доступен всегда</button>`
              : html`<button class="btn ${plan.best ? 'primary' : 'secondary'} block mt12" data-act="activatePlan" data-arg="${i}">
                  ${isPremium() ? 'Перейти на ' + plan.name : 'Попробовать 30 дней бесплатно'}
                </button>`}
          </div>`)}

        <div class="card">
          <div class="b sm">Рассрочка 0% на 6 месяцев</div>
          <div class="xs mut">Станция 280 BYN — от 46,67 BYN/мес. Ошейник бесплатно при годовой подписке.</div>
        </div>
      </div>`;
  },
  actions: {
    planPeriod(i) { S.ui.planPeriod = Number(i); refresh(); },

    activatePlan(i) {
      const plan = PLANS[Number(i)];
      openDialog({
        title: '30 дней Premium бесплатно',
        text: `Карта не потребуется. После триала — ${plan.month} BYN/мес, отмена в один тап.`,
        ok: 'Активировать',
        onOk() {
          S.premium = true;
          S.trialEnd = Date.now() + 30 * 86400000;
          if (!S.family.length) S.family = ['Мама'];
          save();
          burst();
          Audio2.success();
          notify({ type: 'device', icon: 'crown', tone: 'amber', title: 'Premium активирован', text: '30 дней бесплатно · все функции открыты', link: 'subscription' });
          toast(`Premium активен до ${dd(S.trialEnd)}`, { icon: 'crown', tone: 'amber' });
          refresh();
        }
      });
    },

    managePlan() {
      openSheet({
        title: 'Управление подпиской',
        body: html`
          <div class="card warm">
            <div class="b">Останьтесь — следующий месяц −50%</div>
            <div class="xs mut">Специальное предложение для владельцев тревожных собак</div>
            <button class="btn amber block mt12" data-act="keepPlan">Принять предложение</button>
          </div>
          <button class="btn danger block" data-act="cancelPlan">Отменить подписку</button>`
      });
    },

    keepPlan() {
      closeSheet();
      Audio2.success();
      toast('Скидка 50% применена', { icon: 'crown', tone: 'amber' });
    },

    cancelPlan() {
      closeSheet();
      openDialog({
        title: 'Отменить Premium?',
        text: `Доступ сохранится до ${dd(S.trialEnd)}, данные не удаляются.`,
        ok: 'Отменить',
        danger: true,
        onOk() {
          S.premium = false;
          save();
          toast('Подписка отменена', { icon: 'info' });
          refresh();
        }
      });
    }
  }
};