import { html, $, on } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { FAQ, BOT_RULES } from '../data/content.js';
import { refresh } from '../core/router.js';
import { esc, ri } from '../core/utils.js';
import { Audio2 } from '../core/audio.js';

function reply(text) {
  const lower = text.toLowerCase();
  const rule = BOT_RULES.find((item) => item.keys.some((key) => lower.includes(key)));
  if (rule) return rule.answer;
  return 'Передала специалисту — ответим в течение часа. Номер обращения ZS-' + ri(1000, 9999) + '.';
}

const QUICK = [
  'Как оплатить?',
  'Ошейник не заряжается',
  'Что с Wi-Fi?',
  'Отменить подписку'
];

export default {
  id: 'support',
  title: 'Поддержка',
  subtitle: 'Ответим в течение часа',
  back: true,

  view() {
    const log = S.chat.length
      ? S.chat.map((m) => html`<div class="msg ${m.me ? 'me' : 'bot'}">${esc(m.text)}</div>`)
      : html`<div class="msg bot">Здравствуйте, ${esc(S.owner)}! Я помощник Zoosistant. Спросите про ошейник, подписку, тревогу или Wi-Fi.</div>`;

    return html`
      <div class="stagger">
        <div class="card" style="min-height:200px">
          <div id="chat-log">${log}</div>
          <div id="typing"></div>
        </div>

        <div class="row g6 wrap mb8">
          ${QUICK.map((q) => html`<button class="chip" data-act="quickQuestion" data-arg="${esc(q)}">${esc(q)}</button>`)}
        </div>

        <div class="row g8">
          <input class="field f1" id="chat-input" placeholder="Сообщение…" maxlength="200">
          <button class="btn primary square" data-act="sendMessage" aria-label="Отправить">${icon('chev', 18)}</button>
        </div>

        <div class="section">Частые вопросы</div>
        <div class="card flush">
          ${FAQ.map((item, i) => html`
            <div style="border-bottom:1px solid var(--line)">
              <button class="lrow" data-act="toggleFaq" data-arg="${i}">
                <span class="f1 b sm">${esc(item.q)}</span>
                ${icon(S.ui['faq_' + i] ? 'minus' : 'plus', 16)}
              </button>
              ${S.ui['faq_' + i] ? html`<div class="sm mut" style="padding:0 4px 12px">${esc(item.a)}</div>` : ''}
            </div>`)}
        </div>
      </div>`;
  },

  mount() {
    const input = $('#chat-input');
    if (!input) return null;
    return on(input, 'keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        const btn = document.querySelector('[data-act="sendMessage"]');
        if (btn) btn.click();
      }
    });
  },

  actions: {
    toggleFaq(index) {
      const key = 'faq_' + index;
      S.ui[key] = !S.ui[key];
      refresh();
    },

    quickQuestion(text) {
      S.chat.push({ me: true, text: text });
      save();
      refresh();
      const typing = $('#typing');
      if (typing) typing.innerHTML = '<div class="msg bot typing"><i></i><i></i><i></i></div>';
      setTimeout(() => {
        S.chat.push({ me: false, text: reply(text) });
        save();
        Audio2.chime();
        refresh();
      }, 800);
    },

    sendMessage() {
      const input = $('#chat-input');
      const text = (input && input.value ? input.value : '').trim();
      if (!text) return;
      S.chat.push({ me: true, text: text });
      save();
      refresh();
      const typing = $('#typing');
      if (typing) typing.innerHTML = '<div class="msg bot typing"><i></i><i></i><i></i></div>';
      setTimeout(() => {
        S.chat.push({ me: false, text: reply(text) });
        save();
        Audio2.chime();
        refresh();
      }, 800);
    }
  }
};