const root = document.documentElement;

const isNarrow = () => window.matchMedia('(max-width: 767px)').matches;

function apply() {
  const vv = window.visualViewport;
  const height = vv ? vv.height : window.innerHeight;
  const standalone = root.dataset.standalone === 'yes';

  if (standalone || isNarrow()) {
    root.style.setProperty('--app-h', Math.round(height) + 'px');
  } else {
    root.style.removeProperty('--app-h');
  }

  const offset = vv ? vv.offsetTop : 0;
  const keyboard = vv ? Math.max(0, window.innerHeight - vv.height - offset) : 0;
  root.style.setProperty('--kb', Math.round(keyboard) + 'px');
  root.classList.toggle('kb-open', keyboard > 90);
}

export function initViewport() {
  apply();
  window.addEventListener('resize', apply, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(apply, 260));
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', apply, { passive: true });
    window.visualViewport.addEventListener('scroll', apply, { passive: true });
  }
  document.addEventListener('focusin', () => setTimeout(apply, 120));
  document.addEventListener('focusout', () => setTimeout(apply, 200));
}
