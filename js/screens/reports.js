import { html, $, on } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S } from '../core/store.js';
import { HISTORY, todayData, rangeDays, allEpisodes, avgCalm } from '../core/history.js';
import { areaChart, hourBars, donut, heatmap } from '../ui/charts.js';
import { ring, segmented, tag, empty } from '../ui/controls.js';
import { hrs, dd, tm } from '../core/format.js';
import { refresh } from '../core/router.js';
import { openSheet } from '../ui/sheet.js';
import { exportCsv, printVetReport, shareQuietCard } from '../core/share.js';
import { esc } from '../core/utils.js';
import { toast } from '../ui/toast.js';
import { SPECIALISTS } from '../data/catalog.js';

const period = () => S.ui.period ?? 0;

export default {
  id: 'reports',
  title: 'Отчёты',
  subtitle: 'Аналитика поведения',
  tab: 2,
  view() {
    const p = period();
    const days = rangeDays(p);
    const calm = avgCalm(p);
    const episodes = days.reduce((s, d) => s + d.episodes, 0);
    const quiet = p === 0 ? S.today.calmMinutes : days.reduce((s, d) => s + d.quietMinutes, 0);
    const eps = allEpisodes(p);

    return html`
      <div class="stagger">
        ${segmented(['День', 'Неделя', 'Месяц'], p, 'setPeriod')}

        <div class="card mt12">
          <div class="row g12">
            <div style="position:relative;width:104px;height:104px;flex:0 0 auto">
              ${ring(calm, 104, 9)}
              <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
                <b class="num" style="font-size:25px">${calm}</b><span class="xs mut">из 100</span>
              </div>
            </div>
            <div class="f1">
              <div class="b8" style="font-size:17px">Индекс спокойствия</div>
              <div class="sm mut">${esc(S.dog.name)} спокойнее 78% корги</div>
              <div class="mt8">${tag('+4 к прошлому периоду', 'lime', 'up')}</div>
            </div>
          </div>
        </div>

        <div class="card warm">
          <div class="bt"><div class="b8" style="font-size:17px">Отчёт о тишине</div>${tag('Соседи довольны', 'brand')}</div>
          <div class="grid2 mt12">
            <div class="mini" style="background:rgba(255,255,255,.82)"><b class="num">${hrs(quiet)}</b><span>тишины</span></div>
            <div class="mini" style="background:rgba(255,255,255,.82)"><b class="num">${episodes}</b><span>эпизодов лая</span></div>
          </div>
          <div class="mt12">${hourBars(todayData().hours)}</div>
          <button class="btn primary block mt12" data-act="shareCard">${icon('share', 18)} Поделиться отчётом</button>
        </div>

        <div class="card">
          <div class="bt mb8"><span class="b sm">Пульс и активность · 24 ч</span><span class="xs mut">ночь отмечена</span></div>
          <div class="chart-wrap" id="pulse-chart">
            ${areaChart(HISTORY.pulse)}
            <div class="tip" id="pulse-tip"></div>
          </div>
          <div class="bt xs mut mt8"><span>00:00</span><span>12:00</span><span>23:45</span></div>
        </div>

        <div class="card">
          <div class="b sm mb8">Эффективность сценариев</div>
          ${donut(HISTORY.efficiency)}
        </div>

        <div class="section">Эпизоды тревоги</div>
        <div class="card flush">
          ${eps.length ? eps.slice(0, 8).map((e) => html`
            <button class="lrow" data-act="episode" data-arg="${e.t}">
              <span class="lico" style="background:var(--coral-soft);color:var(--coral-deep)">${icon('warn', 18)}</span>
              <span class="f1">
                <span class="b sm" style="display:block">${dd(e.t)}, ${tm(e.t)} · ${e.dur} мин</span>
                <span class="xs mut">Помогло: ${esc(e.help)} · пульс ${e.pulse}</span>
              </span>
              ${tag(e.severity === 'high' ? 'сильная' : e.severity === 'mid' ? 'средняя' : 'лёгкая', e.severity === 'high' ? 'coral' : e.severity === 'mid' ? 'amber' : 'mute')}
            </button>`).join('') : empty('heart', 'Эпизодов нет', 'Отличный период — питомец был спокоен')}
        </div>

        <div class="section">Настроение по дням</div>
        <div class="card">${heatmap(HISTORY.days.slice(-28))}</div>

        <div class="section">Инсайты</div>
        <div class="card violet"><div class="row g8">${icon('spark', 20)}<div class="sm f1">${esc(S.dog.name)} тревожится чаще в <b>14:00–16:00</b> — попробуйте длинную прогулку утром.</div></div></div>
        <div class="card brand"><div class="row g8">${icon('up', 20)}<div class="sm f1">Эффективность голоса выросла на <b>12%</b> за неделю. Команда «Тихо» работает лучше всего.</div></div></div>

        <div class="card">
          <div class="b sm">Отчёт для специалиста</div>
          <div class="xs mut mb12">Пульс, эпизоды и сценарии — в формате для ветеринара или зоопсихолога</div>
          <div class="row g8">
            <button class="btn soft f1" data-act="pdf">${icon('download', 18)} PDF</button>
            <button class="btn secondary f1" data-act="csv">${icon('download', 18)} CSV</button>
          </div>
          <button class="btn secondary block mt8" data-act="sendVet">${icon('share', 18)} Отправить зоопсихологу</button>
        </div>
      </div>`;
  },
  mount() {
    const wrap = $('#pulse-chart');
    const tip = $('#pulse-tip');
    if (!wrap || !tip) return null;
    const move = (e) => {
      const rect = wrap.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const i = Math.round(x * (HISTORY.pulse.length - 1));
      tip.style.opacity = '1';
      tip.style.left = `${x * 100}%`;
      tip.textContent = `${String(Math.floor(i / 4)).padStart(2, '0')}:${String((i % 4) * 15).padStart(2, '0')} · ${HISTORY.pulse[i]} уд/мин`;
    };
    const leave = () => { tip.style.opacity = '0'; };
    const offs = [on(wrap, 'pointermove', move), on(wrap, 'pointerdown', move), on(wrap, 'pointerleave', leave)];
    return () => offs.forEach((f) => f());
  },
  actions: {
    setPeriod(i) { S.ui.period = Number(i); refresh(); },
    shareCard() { shareQuietCard(); },
    csv() { exportCsv(); },
    pdf() { printVetReport(); },
    episode(t) {
      const e = HISTORY.days.flatMap((d) => d.eps).find((x) => String(x.t) === String(t));
      if (!e) return;
      openSheet({
        title: 'Эпизод тревоги',
        body: html`
          <p class="sm mut">${dd(e.t)}, ${tm(e.t)} · длительность ${e.dur} мин</p>
          <div class="card mt12" style="background:var(--surface-2)">
            <div class="b sm mb8">Почему ИИ так решил</div>
            <div class="xs">Пульс ${e.pulse} (порог 110) · лай 5/мин (порог 4) · скуление → уверенность 87%</div>
          </div>
          <div class="card"><div class="b sm">Что помогло</div><div class="sm mut">${esc(e.help)} · сработал за 40 сек</div></div>
          <div class="row g8">
            <button class="btn soft f1" data-act="closeSheet">Понятно</button>
            <button class="btn secondary f1" data-act="go" data-arg="live">Эфир</button>
          </div>`
      });
    },
    dayInfo(t) {
      const d = HISTORY.days.find((x) => String(x.t) === String(t));
      if (!d) return;
      openSheet({
        title: dd(d.t),
        body: html`
          <div class="grid2">
            <div class="mini"><b class="num">${d.calm}</b><span>индекс</span></div>
            <div class="mini"><b class="num">${d.episodes}</b><span>эпизодов</span></div>
          </div>
          <div class="mt12">${hourBars(d.hours)}</div>`
      });
    },
    sendVet() {
      openSheet({
        title: 'Отправить специалисту',
        body: html`${SPECIALISTS.concat([{ name: 'Ветклиника «Друг»', role: 'Ветеринар' }]).map((s) => html`
          <button class="lrow" id="send-${esc(s.name)}" data-act="confirmSend">
            <span class="lico" style="background:var(--brand-soft);color:var(--brand-deep)">${icon('heart', 18)}</span>
            <span class="f1"><span class="b sm" style="display:block">${esc(s.name)}</span><span class="xs mut">${esc(s.role)}</span></span>
            ${icon('chev', 16)}
          </button>`)}`
      });
    },
    confirmSend() {
      const root = document.querySelector('#sheets');
      if (root) root.classList.remove('on');
      import('../ui/sheet.js').then((m) => m.closeSheet());
      toast('Отчёт отправлен специалисту', { icon: 'share' });
    }
  }
};