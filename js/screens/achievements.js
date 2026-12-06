import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S } from '../core/store.js';
import { ACHIEVEMENTS } from '../data/content.js';
import { progressOf } from '../core/achievements.js';
import { progress, tag } from '../ui/controls.js';
import { openSheet } from '../ui/sheet.js';
import { esc } from '../core/utils.js';

export default {
  id: 'achievements',
  title: 'Достижения',
  subtitle: 'Охотник за спокойствием',
  back: true,
  view() {
    return html`
      <div class="stagger">
        <div class="card warm center">
          <div style="font-size:38px">🔥</div>
          <div class="b8" style="font-size:26px">${S.counters.streak} дней</div>
          <div class="sm mut">серия спокойствия</div>
          <div class="mt12">${progress((S.unlocked.length / ACHIEVEMENTS.length) * 100)}</div>
          <div class="xs mut mt8">Охотник за спокойствием · уровень ${Math.floor(S.unlocked.length / 3) + 1} · ${S.unlocked.length}/${ACHIEVEMENTS.length} наград</div>
        </div>

        <div class="grid2">
          ${ACHIEVEMENTS.map((a) => {
            const unlocked = S.unlocked.includes(a.id);
            const value = Math.min(progressOf(a), a.goal);
            return html`
              <button class="ach ${unlocked ? '' : 'locked'}" data-act="achievementInfo" data-arg="${a.id}">
                <div class="medal" style="background:${unlocked ? 'var(--grad-brand)' : 'var(--surface-3)'};color:${unlocked ? '#fff' : 'var(--muted)'}">
                  ${icon(unlocked ? 'trophy' : 'lock', 24)}
                </div>
                <div class="b sm">${esc(a.name)}</div>
                <div class="xs mut">${esc(a.desc)}</div>
                ${unlocked ? html`<div class="mt8">${tag('Получено', 'lime')}</div>` : html`<div class="mt8">${progress((value / a.goal) * 100)}</div><div class="xs mut mt4">${value}/${a.goal}</div>`}
              </button>`;
          })}
        </div>
      </div>`;
  },
  actions: {
    achievementInfo(id) {
      const a = ACHIEVEMENTS.find((x) => x.id === id);
      if (!a) return;
      const unlocked = S.unlocked.includes(id);
      const value = Math.min(progressOf(a), a.goal);
      openSheet({
        title: a.name,
        body: html`
          <div class="center">
            <div class="medal" style="width:80px;height:80px;margin:0 auto;border-radius:99px;display:flex;align-items:center;justify-content:center;background:${unlocked ? 'var(--grad-brand)' : 'var(--surface-3)'};color:${unlocked ? '#fff' : 'var(--muted)'}">
              ${icon(unlocked ? 'trophy' : 'lock', 36)}
            </div>
            <div class="b mt12">${esc(a.desc)}</div>
            <div class="sm mut mt8">${unlocked ? 'Награда получена — так держать!' : `Прогресс ${value} из ${a.goal}`}</div>
            ${unlocked ? '' : html`<div class="mt12">${progress((value / a.goal) * 100)}</div>`}
          </div>`
      });
    }
  }
};