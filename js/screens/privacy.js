import { html } from '../core/dom.js';
import { S, wipe } from '../core/store.js';
import { toggle, segmented } from '../ui/controls.js';
import { icon } from '../core/icons.js';
import { refresh } from '../core/router.js';
import { openDialog } from '../ui/dialog.js';
import { exportJson } from '../core/share.js';
import { toast } from '../ui/toast.js';

export default {
  id: 'privacy',
  title: 'Приватность',
  subtitle: 'Edge AI и ваши данные',
  back: true,
  view() {
    return html`
      <div class="stagger">
        <div class="card brand center">
          <svg class="diagram" viewBox="0 0 240 90" aria-hidden="true">
            <rect x="6" y="26" width="66" height="42" rx="12" fill="#fff"/>
            <text x="39" y="52" font-size="10" font-weight="700" text-anchor="middle" fill="#0A8F84">Станция</text>
            <rect x="92" y="26" width="60" height="42" rx="12" fill="#7C5CFF"/>
            <text x="122" y="52" font-size="10" font-weight="700" text-anchor="middle" fill="#fff">Edge AI</text>
            <rect x="176" y="30" width="58" height="34" rx="12" fill="#fff" stroke="#E2E9EE"/>
            <text x="205" y="51" font-size="9" font-weight="700" text-anchor="middle" fill="#75838F">Облако</text>
            <path d="M72 47h20M152 47h24" stroke="#0FB5A6" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="160" cy="47" r="2.5" fill="#0FB5A6"><animate attributeName="cx" values="152;176" dur="1.6s" repeatCount="indefinite"/></circle>
          </svg>
          <div class="b mt8">Камера, которая ничего не отправляет в интернет</div>
          <div class="xs mut mt8">Видео и звук обрабатываются на станции. В облако — только обезличенная статистика.</div>
        </div>

        <div class="card">
          <div class="b sm mb8">Хранение видеофрагментов</div>
          ${segmented(['7 дней', '30 дней · Premium'], S.privacy.retention, 'retention')}
          <div class="bt sm mt12"><span>Обезличенное обучение моделей</span>${toggle(S.privacy.training, 'privacy.training')}</div>
          <div class="bt sm mt12"><span>Аналитика для партнёров</span>${toggle(S.privacy.partners, 'privacy.partners')}</div>
        </div>

        <div class="card">
          <div class="b sm">Ваши данные</div>
          <div class="xs mut mb12">Выгрузка всего, что хранится о питомце, в JSON</div>
          <button class="btn secondary block" data-act="exportData">${icon('download', 18)} Скачать мои данные</button>
          <button class="btn danger block mt8" data-act="wipeData">${icon('trash', 18)} Удалить все данные</button>
        </div>

        <div class="card article sm">
          <div class="b mb8">Политика конфиденциальности — коротко</div>
          <p>Zoosistant собирает только то, что нужно для работы сценариев: пульс, активность, уровень шума, длительность эпизодов и результаты шагов. Сырое видео остаётся на станции и удаляется по расписанию.</p>
          <p>Мы не передаём персональные данные третьим лицам без вашего явного согласия. Обезличенная статистика используется для обучения моделей распознавания стресса — от этого можно отказаться в один тап.</p>
          <p>Данные хранятся в дата-центре на территории Республики Беларусь. Удаление аккаунта стирает и облачную статистику, и локальные записи на станции в течение 24 часов.</p>
        </div>
      </div>`;
  },
  actions: {
    retention(i) { S.privacy.retention = Number(i); refresh(); },
    exportData() { exportJson(); },
    wipeData() {
      openDialog({
        title: 'Удалить все данные?',
        text: 'Профиль, история, сценарии и настройки будут стёрты безвозвратно.',
        ok: 'Удалить',
        danger: true,
        onOk() {
          wipe();
          toast('Данные удалены', { icon: 'trash', tone: 'coral' });
          setTimeout(() => { location.hash = '#/onboarding'; location.reload(); }, 800);
        }
      });
    }
  }
};