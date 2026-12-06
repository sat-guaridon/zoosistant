import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { esc } from '../core/utils.js';
import { refresh } from '../core/router.js';
import { toggle, slider, tag, progress, control } from '../ui/controls.js';
import { openSheet } from '../ui/sheet.js';
import { openDialog } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { startScenario, setState } from '../core/sim.js';
import { STEP_KINDS } from '../data/scenarios.js';
import { Audio2 } from '../core/audio.js';

export default {
  id: 'scenarios',
  title: 'Сценарии',
  subtitle: 'Автономный ИИ',
  tab: 3,
  view() {
    return html`
      <div class="stagger">
        <div class="card">
          <div class="bt">
            <div class="f1">
              <div class="b">Автопилот</div>
              <div class="xs mut">${S.autopilot ? 'ИИ принимает решения автономно' : 'Только уведомления — вмешиваетесь вы'}</div>
            </div>
            ${toggle(S.autopilot, 'autopilot')}
          </div>
        </div>

        <div class="card">
          <div class="bt">
            <span class="b sm">Режим обучения · ${S.learning.active ? `День ${S.learning.day} из 7` : 'завершён 7/7'}</span>
            ${tag(`Точность ${S.learning.accuracy}%`, 'violet')}
          </div>
          <div class="mt8">${progress((S.learning.day / 7) * 100)}</div>
          ${S.learning.pending.length ? S.learning.pending.map((p) => html`
            <div class="card mt12" style="background:var(--surface-2);margin-bottom:0">
              <div class="xs mut">${new Date(p.t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })} · ${esc(p.reason)}</div>
              <div class="row g8 mt8">
                <button class="btn sm primary f1" data-act="confirmEpisode" data-arg="${p.id}">Да, тревога</button>
                <button class="btn sm secondary f1" data-act="rejectEpisode" data-arg="${p.id}">Нет, ложное</button>
              </div>
            </div>`).join('') : html`<div class="xs mut mt8">Новых эпизодов для подтверждения нет</div>`}
          <div class="bt sm mt12"><span>Обучать заново</span>${toggle(S.learning.active, 'learning.active')}</div>
        </div>

        <div class="card">
          ${control('Чувствительность распознавания', S.sensitivity, { path: 'sensitivity', value: S.sensitivity, min: 10, max: 100 })}
          <div class="xs mut">Выше значение — раньше срабатывает сценарий, но больше ложных тревог</div>
          <div class="bt sm mt12"><span>Тихие часы</span>${tag(`${S.quietHours[0]}–${S.quietHours[1]}`, 'blue')}</div>
        </div>

        <div class="section">Сценарии <span class="more" data-act="newScenario">+ Создать</span></div>

        ${S.scenarios.map((sc, index) => {
          const open = S.ui['sc_' + sc.id];
          return html`
            <div class="card">
              <div class="bt">
                <button class="f1 row g8" data-act="openScenario" data-arg="${sc.id}" style="text-align:left">
                  <span class="lico" style="background:var(--${sc.locked ? 'surface-3' : 'violet-soft'});color:var(--${sc.locked ? 'muted' : 'violet-deep'})">${icon(sc.locked ? 'lock' : 'wand', 18)}</span>
                  <span class="f1">
                    <span class="b sm" style="display:block">${esc(sc.name)}</span>
                    <span class="xs mut break">${esc(sc.trigger)}</span>
                  </span>
                </button>
                ${sc.locked
                  ? html`<button class="btn sm amber" data-act="go" data-arg="shop">9,99</button>`
                  : toggle(sc.on, `scenarios.${index}.on`)}
              </div>
              ${sc.verified ? html`<div class="mt8">${tag('Проверено кинологом Е. Соколовой', 'brand', 'check')}</div>` : ''}
              ${open ? html`
                <div class="mt12">
                  ${sc.steps.map((st, i) => html`
                    <div class="row g8" style="padding:7px 0;border-bottom:1px solid var(--line)">
                      <span class="mut">${icon('drag', 16)}</span>
                      <span class="f1 sm">${esc(st.name)}</span>
                      <button class="icon-btn" style="width:28px;height:28px" data-act="moveStep" data-arg="${sc.id}:${i}" aria-label="Поднять шаг">${icon('up', 14)}</button>
                      ${toggle(st.on, `scenarios.${index}.steps.${i}.on`)}
                    </div>`)}
                  <div class="row g8 mt12">
                    <button class="btn sm soft f1" data-act="testScenario" data-arg="${sc.id}">${icon('play', 14)} Проверить</button>
                    <button class="btn sm secondary" data-act="editScenario" data-arg="${sc.id}">${icon('edit', 14)}</button>
                    <button class="btn sm danger" data-act="deleteScenario" data-arg="${sc.id}">${icon('trash', 14)}</button>
                  </div>
                </div>` : ''}
            </div>`;
        })}

        <div class="card brand">
          <div class="row g8">${icon('shield', 20)}
            <div class="xs f1" style="color:var(--brand-ink)">Мы за позитивное подкрепление, а не за ошейники с током. Сценарии используют только звук, голос и лакомство.</div>
          </div>
        </div>
      </div>`;
  },
  actions: {
    openScenario(id) { S.ui['sc_' + id] = !S.ui['sc_' + id]; refresh(); },

    moveStep(arg) {
      const [id, iRaw] = arg.split(':');
      const sc = S.scenarios.find((x) => x.id === id);
      const i = Number(iRaw);
      if (!sc || i === 0) return;
      const tmp = sc.steps[i - 1];
      sc.steps[i - 1] = sc.steps[i];
      sc.steps[i] = tmp;
      save();
      Audio2.tap();
      refresh();
    },

    testScenario(id) {
      const sc = S.scenarios.find((x) => x.id === id);
      if (!sc) return;
      setState('anxious', 30);
      startScenario(sc, 'Тестовый запуск владельцем · проверка сценария');
      toast('Тест сценария запущен', { icon: 'play', tone: 'violet' });
      location.hash = '#/live';
    },

    editScenario(id) {
      const sc = S.scenarios.find((x) => x.id === id);
      if (!sc) return;
      openSheet({
        title: 'Сценарий',
        body: html`
          <div class="b sm mb8">Название</div>
          <input class="field" id="sc-name" value="${esc(sc.name)}" maxlength="40">
          <div class="b sm mt12 mb8">Условие запуска</div>
          <input class="field" id="sc-trigger" value="${esc(sc.trigger)}" maxlength="80">
          <button class="btn primary block mt16" id="sc-save">Сохранить</button>`,
        onMount(panel) {
          panel.querySelector('#sc-save').addEventListener('click', () => {
            sc.name = panel.querySelector('#sc-name').value.trim() || sc.name;
            sc.trigger = panel.querySelector('#sc-trigger').value.trim() || sc.trigger;
            save();
            import('../ui/sheet.js').then((m) => m.closeSheet());
            refresh();
            toast('Сценарий обновлён', { icon: 'check' });
          });
        }
      });
    },

    deleteScenario(id) {
      const index = S.scenarios.findIndex((x) => x.id === id);
      if (index < 0) return;
      const removed = S.scenarios[index];
      openDialog({
        title: 'Удалить сценарий?',
        text: `«${removed.name}» перестанет работать. Можно отменить.`,
        ok: 'Удалить',
        danger: true,
        onOk() {
          S.scenarios.splice(index, 1);
          save();
          refresh();
          toast('Сценарий удалён', {
            icon: 'trash', tone: 'coral',
            undo() { S.scenarios.splice(index, 0, removed); save(); refresh(); }
          });
        }
      });
    },

    newScenario() {
      openSheet({
        title: 'Новый сценарий',
        body: html`
          <div class="b sm mb8">Название</div>
          <input class="field" id="ns-name" placeholder="Например: Гости пришли" maxlength="40">
          <div class="b sm mt12 mb8">Триггер</div>
          <input class="field" id="ns-trigger" placeholder="Лай > 6/мин + пульс > 120" maxlength="80">
          <div class="b sm mt12 mb8">Шаги</div>
          ${STEP_KINDS.map((k) => html`
            <label class="lrow">
              <span class="lico" style="background:var(--violet-soft);color:var(--violet-deep)">${icon('wand', 18)}</span>
              <span class="f1 sm">${k.name}</span>
              <input type="checkbox" class="ns-step" value="${k.kind}" checked style="width:20px;height:20px">
            </label>`)}
          <button class="btn primary block mt16" id="ns-save">Создать</button>`,
        onMount(panel) {
          panel.querySelector('#ns-save').addEventListener('click', () => {
            const kinds = Array.from(panel.querySelectorAll('.ns-step')).filter((c) => c.checked).map((c) => c.value);
            const steps = (kinds.length ? kinds : ['sound']).map((kind) => {
              const def = STEP_KINDS.find((k) => k.kind === kind);
              return { kind, name: def.name, on: true, dur: def.dur };
            });
            S.scenarios.push({
              id: 'u' + Math.random().toString(36).slice(2, 7),
              name: panel.querySelector('#ns-name').value.trim() || 'Новый сценарий',
              trigger: panel.querySelector('#ns-trigger').value.trim() || 'Пульс > 120 + лай',
              on: true, locked: false, verified: false, escalate: false, steps
            });
            save();
            import('../ui/sheet.js').then((m) => m.closeSheet());
            refresh();
            Audio2.success();
            toast('Сценарий создан', { icon: 'check' });
          });
        }
      });
    },

    confirmEpisode(id) {
      S.learning.pending = S.learning.pending.filter((p) => p.id !== id);
      S.learning.accuracy = Math.min(99, +(S.learning.accuracy + 0.4).toFixed(1));
      S.today.episodes += 1;
      save();
      const sc = S.scenarios.find((x) => x.id === 's1' && x.on);
      if (sc) { setState('anxious', 30); startScenario(sc, 'Подтверждено владельцем в режиме обучения'); }
      toast('Подтверждено — ИИ учится', { icon: 'spark', tone: 'violet' });
      refresh();
    },

    rejectEpisode(id) {
      S.learning.pending = S.learning.pending.filter((p) => p.id !== id);
      S.learning.accuracy = Math.min(99, +(S.learning.accuracy + 0.6).toFixed(1));
      save();
      toast('Отмечено как ложное срабатывание', { icon: 'check' });
      refresh();
    }
  }
};