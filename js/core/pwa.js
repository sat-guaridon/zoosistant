import { $, html, on } from './dom.js';
import { icon } from './icons.js';
import { openSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';

const HINT_KEY = 'zoosistant_install_hint_v1';

export const isStandalone = () =>
  window.navigator.standalone === true ||
  window.matchMedia('(display-mode: standalone)').matches ||
  window.matchMedia('(display-mode: fullscreen)').matches;

export const isIos = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export const isAndroid = () => /Android/i.test(navigator.userAgent);

let deferredPrompt = null;
let banner = null;

const SHARE_GLYPH = html`<span class="share-glyph">
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 3v13M8 7l4-4 4 4"/><path d="M5 13v7h14v-7"/>
  </svg>
</span>`;

function markDismissed() {
  try { localStorage.setItem(HINT_KEY, '1'); } catch (e) { /* noop */ }
}

function removeBanner() {
  if (!banner) return;
  const el = banner;
  banner = null;
  el.classList.add('out');
  setTimeout(() => el.remove(), 240);
}

function showBanner() {
  if (banner || isStandalone()) return;
  const app = $('#app');
  if (!app) return;
  banner = document.createElement('div');
  banner.className = 'install-banner';
  banner.innerHTML = html`
    <span class="ib-mark">${icon('paw', 20)}</span>
    <span class="ib-text">
      <b>Установить Zoosistant</b>
      <span>На экран «Домой» — как обычное приложение</span>
    </span>
    <button class="ib-close" id="install-close" aria-label="Скрыть">${icon('x', 15)}</button>
  `;
  app.appendChild(banner);
  on(banner, 'click', (event) => {
    if (event.target.closest('#install-close')) {
      markDismissed();
      removeBanner();
      return;
    }
    openInstallSheet();
  });
}

export function openInstallSheet() {
  removeBanner();
  markDismissed();

  if (isStandalone()) {
    openSheet({
      title: 'Приложение установлено',
      body: html`
        <div class="center" style="padding:8px 0 4px">
          <span class="ib-mark" style="width:64px;height:64px;border-radius:18px;margin:0 auto;display:flex">${icon('paw', 32)}</span>
          <div class="b mt12">Zoosistant уже на экране «Домой»</div>
          <p class="sm mut mt8">Запускается без адресной строки, работает офлайн и хранит данные отдельно от браузера.</p>
        </div>
        <div class="card brand mt12">
          <div class="row g8">${icon('refresh', 20)}<div class="xs f1" style="color:var(--brand-ink)">Чтобы получить свежую версию после обновления сайта — Настройки → Обновить приложение.</div></div>
        </div>`
    });
    return;
  }

  if (isIos()) {
    openSheet({
      title: 'На экран «Домой»',
      body: html`
        <p class="sm mut mb8">Safari не умеет ставить приложение кнопкой — это делается за три касания.</p>
        <div class="install-steps">
          <div class="install-step"><span class="num">1</span><span class="txt">Нажмите ${SHARE_GLYPH} <b>«Поделиться»</b> в нижней панели Safari</span></div>
          <div class="install-step"><span class="num">2</span><span class="txt">Прокрутите список и выберите <b>«На экран „Домой“»</b></span></div>
          <div class="install-step"><span class="num">3</span><span class="txt">Нажмите <b>«Добавить»</b> — иконка с лапой появится среди приложений</span></div>
        </div>
        <div class="card warm mt12">
          <div class="row g8">${icon('info', 20)}<div class="xs f1">Открывать ссылку нужно именно в <b>Safari</b>: в Chrome и внутри Telegram этот пункт меню отсутствует.</div></div>
        </div>`
    });
    return;
  }

  if (deferredPrompt) {
    openSheet({
      title: 'Установить Zoosistant',
      body: html`
        <p class="sm mut">Приложение займёт меньше мегабайта, будет запускаться без адресной строки и работать офлайн.</p>
        <button class="btn primary block mt16" id="pwa-install">Установить</button>`,
      onMount(panel) {
        panel.querySelector('#pwa-install').addEventListener('click', async () => {
          const promptEvent = deferredPrompt;
          if (!promptEvent) return;
          deferredPrompt = null;
          try {
            promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            if (choice && choice.outcome === 'accepted') toast('Устанавливаем Zoosistant', { icon: 'check' });
          } catch (e) { /* noop */ }
          const closeBtn = document.querySelector('#sheets [data-act="closeSheet"]');
          if (closeBtn) closeBtn.click();
        });
      }
    });
    return;
  }

  openSheet({
    title: 'Установить Zoosistant',
    body: html`
      <div class="install-steps">
        <div class="install-step"><span class="num">1</span><span class="txt">Откройте меню браузера <b>⋮</b> справа вверху</span></div>
        <div class="install-step"><span class="num">2</span><span class="txt">Выберите <b>«Установить приложение»</b> или <b>«Добавить на главный экран»</b></span></div>
        <div class="install-step"><span class="num">3</span><span class="txt">Подтвердите — Zoosistant появится среди приложений</span></div>
      </div>
      <div class="card brand mt12"><div class="row g8">${icon('info', 20)}<div class="xs f1" style="color:var(--brand-ink)">На iPhone установка выполняется через Safari → Поделиться → «На экран „Домой“».</div></div></div>`
  });
}

export function initPwa() {
  document.documentElement.dataset.standalone = isStandalone() ? 'yes' : 'no';

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    document.documentElement.dataset.standalone = 'yes';
    removeBanner();
    toast('Zoosistant установлен', { icon: 'check' });
  });

  const mq = window.matchMedia('(display-mode: standalone)');
  if (mq.addEventListener) {
    mq.addEventListener('change', () => {
      document.documentElement.dataset.standalone = isStandalone() ? 'yes' : 'no';
    });
  }

  let dismissed = false;
  try { dismissed = !!localStorage.getItem(HINT_KEY); } catch (e) { dismissed = false; }

  if (!isStandalone() && !dismissed && (isIos() || isAndroid())) {
    setTimeout(showBanner, 4000);
  }
}
