import { html, $, on } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save, isPremium } from '../core/store.js';
import { esc, uid, buzz } from '../core/utils.js';
import { refresh } from '../core/router.js';
import { waveform } from '../ui/charts.js';
import { tag } from '../ui/controls.js';
import { openSheet, closeSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import { Audio2 } from '../core/audio.js';
import { checkAchievements } from '../core/achievements.js';

export default {
  id: 'voice',
  title: 'Голосовые команды',
  subtitle: 'Ваш голос для питомца',
  back: true,
  view() {
    const unlocked = isPremium() || S.family.length > 0;
    return html`
      <div class="stagger">
        <div class="card violet">
          <div class="row g8">${icon('mic', 22)}<div class="sm f1">Запишите команды своим голосом — станция воспроизведёт их, когда вас нет дома.</div></div>
        </div>

        <div class="card flush">
          ${S.commands.map((c) => html`
            <div class="lrow">
              <button class="lico" style="background:var(--violet-soft);color:var(--violet-deep)" data-act="playCmd" data-arg="${c.id}" aria-label="Воспроизвести">${icon('play', 18)}</button>
              <span class="f1">
                <span class="b sm" style="display:block">«${esc(c.name)}»</span>
                <span class="xs mut">0:0${c.dur} · записано: ${esc(S.owner)}</span>
                ${waveform(c.dur)}
              </span>
              <button class="icon-btn" data-act="renameCommand" data-arg="${c.id}" aria-label="Переименовать">${icon('edit', 15)}</button>
              <button class="icon-btn" data-act="deleteCommand" data-arg="${c.id}" aria-label="Удалить">${icon('trash', 15)}</button>
            </div>`).join('')}
        </div>

        <button class="btn primary block" id="record-btn">${icon('mic', 18)} Удерживайте, чтобы записать</button>

        <div class="card mt12">
          <div class="bt"><div class="b sm">Голоса семьи</div>${unlocked ? tag('Доступно', 'lime') : tag('Premium', 'mute', 'lock')}</div>
          <div class="xs mut mb8">Запись команд голосами близких — эффект «стаи» дома</div>
          <div class="row g6 wrap">${S.family.map((f) => tag(f, 'violet'))}</div>
          <button class="btn ${unlocked ? 'soft' : 'secondary'} block mt12" data-act="familyVoice">
            ${unlocked ? 'Добавить голос' : 'Открыть за 4,99 BYN'}
          </button>
        </div>
      </div>`;
  },
  mount() {
    const btn = $('#record-btn');
    if (!btn) return null;
    let startedAt = 0;
    let timer = null;

    const start = (e) => {
      e.preventDefault();
      startedAt = Date.now();
      buzz(12);
      Audio2.init();
      btn.style.background = 'linear-gradient(135deg,#FF5A5F,#FF9F1C)';
      timer = setInterval(() => {
        btn.innerHTML = `${icon('mic', 18)} Запись… ${((Date.now() - startedAt) / 1000).toFixed(1)} с`;
      }, 100);
    };
    const stop = () => {
      if (!startedAt) return;
      const dur = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      startedAt = 0;
      clearInterval(timer);
      btn.style.background = '';
      btn.innerHTML = `${icon('mic', 18)} Удерживайте, чтобы записать`;
      openSheet({
        title: 'Новая команда',
        body: html`
          <p class="sm mut mb8">Записано ${dur} сек. Как назвать команду?</p>
          <input class="field" id="cmd-name" placeholder="Например: Тихо" maxlength="24">
          <button class="btn primary block mt12" id="cmd-save">Сохранить</button>`,
        onMount(panel) {
          panel.querySelector('#cmd-save').addEventListener('click', () => {
            const name = panel.querySelector('#cmd-name').value.trim() || 'Новая команда';
            S.commands.push({ id: uid(), name, dur });
            save();
            closeSheet();
            checkAchievements();
            Audio2.success();
            toast(`Команда «${name}» записана`, { icon: 'mic', tone: 'violet' });
            refresh();
          });
        }
      });
    };
    const offs = [on(btn, 'pointerdown', start), on(window, 'pointerup', stop), on(window, 'pointercancel', stop)];
    return () => { offs.forEach((f) => f()); clearInterval(timer); };
  },
  actions: {
    renameCommand(id) {
      const cmd = S.commands.find((c) => c.id === id);
      if (!cmd) return;
      openSheet({
        title: 'Переименовать',
        body: html`
          <input class="field" id="rename-input" value="${esc(cmd.name)}" maxlength="24">
          <button class="btn primary block mt12" id="rename-save">Сохранить</button>`,
        onMount(panel) {
          panel.querySelector('#rename-save').addEventListener('click', () => {
            cmd.name = panel.querySelector('#rename-input').value.trim() || cmd.name;
            save();
            closeSheet();
            refresh();
            toast('Команда обновлена', { icon: 'check' });
          });
        }
      });
    },
    deleteCommand(id) {
      const index = S.commands.findIndex((c) => c.id === id);
      if (index < 0) return;
      const removed = S.commands[index];
      S.commands.splice(index, 1);
      save();
      refresh();
      toast('Команда удалена', {
        icon: 'trash', tone: 'coral',
        undo() { S.commands.splice(index, 0, removed); save(); refresh(); }
      });
    },
    familyVoice() {
      if (!isPremium() && !S.family.length) {
        location.hash = '#/shop';
        toast('Голосовой пакет «Семья» — в магазине', { icon: 'lock', tone: 'amber' });
        return;
      }
      openSheet({
        title: 'Голос семьи',
        body: html`
          <p class="sm mut mb8">Кто ещё запишет команду?</p>
          <div class="row g6 wrap">
            ${['Мама', 'Папа', 'Бабушка', 'Друг'].map((x) => html`<button class="chip" data-act="addFamily" data-arg="${x}">${x}</button>`)}
          </div>`
      });
    },
    addFamily(name) {
      if (!S.family.includes(name)) S.family.push(name);
      save();
      closeSheet();
      checkAchievements();
      Audio2.success();
      toast(`Голос «${name}» добавлен`, { icon: 'mic', tone: 'violet' });
      refresh();
    }
  }
};