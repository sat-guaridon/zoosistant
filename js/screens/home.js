import { html, $ } from '../core/dom.js';
import { icon, CORGI_SVG } from '../core/icons.js';
import { S } from '../core/store.js';
import { esc } from '../core/utils.js';
import { addFrame } from '../core/ticker.js';
import { drawSparkline } from '../ui/charts.js';
import { idleBuffer } from '../ui/ecg.js';
import { ring, tag, progress, empty } from '../ui/controls.js';
import { stateInfo } from '../core/sim.js';
import { refresh } from '../core/router.js';
import { save } from '../core/store.js';
import { dd } from '../core/format.js';

function heroCard() {
  const info = stateInfo();
  const sc = S.sim.scenario;
  return html`
    <div class="hero-card ${S.sim.state}" id="hero-card">
      <i class="aurora au1"></i><i class="aurora au2"></i>
      <div class="row g12">
        <div class="avatar">
          ${ring(88, 86, 5, S.sim.state === 'anxious' ? '#FF5A5F' : S.sim.state === 'sleep' ? '#3E8BFF' : undefined)}
          ${CORGI_SVG}
        </div>
        <div class="f1">
          <div class="b8" style="font-size:21px">${esc(S.dog.name)}</div>
          <div class="xs mut">${esc(S.dog.breed)} · ${S.dog.age} года · ${S.dog.weight} кг</div>
          <div class="mt8">${tag(info.label, info.tone)}</div>
        </div>
      </div>
      <div class="metrics">
        <div class="metric"><b class="num" data-live="pulse">${Math.round(S.sim.pulse)}</b><span>пульс, уд/мин</span></div>
        <div class="metric"><b class="num" data-live="activity">${S.sim.activity}%</b><span>активность</span></div>
        <div class="metric"><b class="num" data-live="barks">${S.today.barks}</b><span>лаев сегодня</span></div>
      </div>
      <canvas class="spark" id="home-spark"></canvas>
      ${sc ? html`
        <div class="mt8">
          <div class="xs b mb8" style="color:var(--coral-deep)">ИИ: «${esc(sc.name)}» · шаг ${sc.index + 1}/${sc.steps.length}</div>
          <div class="steps">${sc.steps.map((s, i) => html`<div class="step ${i < sc.index ? 'done' : ''}"><i style="${i === sc.index ? `width:${Math.round((sc.elapsed / s.dur) * 100)}%` : ''}"></i></div>`)}</div>
        </div>` : ''}
      <button class="btn primary block mt12" data-act="go" data-arg="live">${icon('video', 18)} Смотреть эфир</button>
    </div>`;
}

function feedItem(f) {
  const open = S.ui['feed_' + f.id];
  const toneVar = f.tone === 'brand' ? 'brand-deep' : `${f.tone}-deep`;
  return html`
    <div class="feed-item">
      <span class="feed-dot" style="background:var(--${f.tone}-soft);color:var(--${toneVar})">${icon(f.icon, 17)}</span>
      <div class="f1">
        <div class="bt"><span class="b sm f1">${esc(f.title)}</span><span class="xs mut num nowrap">${new Date(f.t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span></div>
        <div class="xs mut">${esc(f.text || '')}</div>
        ${f.reason && open ? html`
          <div class="reason"><b>Почему ИИ так решил:</b><br>${esc(f.reason)}</div>
          <div class="row g6 mt8">
            <button class="btn sm soft" data-act="falsePositive">Это была не тревога</button>
            <button class="btn sm secondary" data-act="go" data-arg="live">Эфир</button>
          </div>` : ''}
        ${f.reason && !open ? html`<button class="xs b mt8" style="color:var(--violet-deep)" data-act="toggleFeed" data-arg="${f.id}">Почему ИИ так решил? ›</button>` : ''}
      </div>
    </div>`;
}

function deviceTile(route, iconName, name, pct, sub, offline) {
  return html`
    <button class="dev-tile ${offline ? 'off' : ''}" data-act="go" data-arg="${route}">
      <div class="bt">
        <span class="lico" style="width:32px;height:32px;background:var(--brand-soft);color:var(--brand-deep)">${icon(iconName, 18)}</span>
        <span class="dot"></span>
      </div>
      <div class="b sm mt8 clip">${name}</div>
      <div class="xs mut clip">${offline ? 'Переподключение…' : esc(sub)}</div>
      <div class="mt8">${progress(pct)}</div>
    </button>`;
}

export default {
  id: 'home',
  title: 'Главная',
  subtitle: 'Дом · Минск',
  tab: 0,
  view() {
    const d = S.devices;
    return html`
      <div class="stagger">
        ${heroCard()}
        <div class="section">Быстрые действия</div>
        <div class="qa">
          <button data-act="treat"><i style="background:var(--amber-soft);color:var(--amber-deep)">${icon('treat', 20)}</i>Лакомство</button>
          <button data-act="voiceSheet"><i style="background:var(--violet-soft);color:var(--violet-deep)">${icon('mic', 20)}</i>Голос</button>
          <button data-act="musicSheet"><i style="background:var(--blue-soft);color:var(--blue-deep)">${icon('music', 20)}</i>Музыка</button>
          <button data-act="go" data-arg="live"><i style="background:var(--brand-soft);color:var(--brand-deep)">${icon('cam', 20)}</i>Позвонить</button>
        </div>

        <div class="section">Сегодня <span class="more" data-act="go" data-arg="reports">Отчёты ›</span></div>
        <div class="grid4">
          <div class="mini" data-act="go" data-arg="reports"><b class="num" data-live="episodes">${S.today.episodes}</b><span>эпизода<br>тревоги</span></div>
          <div class="mini" data-act="go" data-arg="reports"><b class="num" data-live="calm">${Math.floor(S.today.calmMinutes / 60)}ч</b><span>время<br>спокойствия</span></div>
          <div class="mini"><b class="num" data-live="treats">${S.today.treats}</b><span>лакомств<br>выдано</span></div>
          <div class="mini"><b class="num" data-live="scenarios">${S.today.scenarios}</b><span>сценариев<br>выполнено</span></div>
        </div>

        ${S.learning.active ? html`
          <div class="card tap mt12" data-act="go" data-arg="scenarios">
            <div class="bt"><span class="b sm">Режим обучения · День ${S.learning.day} из 7</span>${tag(`${S.learning.accuracy}%`, 'violet')}</div>
            <div class="mt8">${progress((S.learning.day / 7) * 100)}</div>
            <div class="xs mut mt8">ИИ наблюдает и ждёт подтверждения${S.learning.pending.length ? ` · ${S.learning.pending.length} ждут` : ''}</div>
          </div>` : ''}

        <div class="section">Лента заботы <span class="more" data-act="go" data-arg="reports">Вся история ›</span></div>
        <div class="card">
          ${S.feed.length ? S.feed.slice(0, 6).map(feedItem) : empty('paw', 'Пока тихо', `${S.dog.name} отдыхает — событий нет`)}
        </div>

        <div class="section">Устройства</div>
        <div class="hscroll">
          ${deviceTile('device-station', 'station', 'Станция', 100, 'Wi-Fi · −42 dBm', !d.station.online)}
          ${deviceTile('device-collar', 'collar', 'Ошейник', d.collar.battery, `${d.collar.battery}% · ~3 дня`)}
          ${deviceTile('device-dispenser', 'dispenser', 'Дозатор', (d.dispenser.treats / d.dispenser.capacity) * 100, `${d.dispenser.treats} лакомств`)}
        </div>

        ${S.premium ? html`
          <div class="card mt12">
            <div class="row g8">
              <span class="lico" style="background:var(--amber-soft);color:var(--amber-deep)">${icon('crown', 20)}</span>
              <div class="f1"><div class="b sm">Premium активен</div><div class="xs mut">до ${dd(S.trialEnd)}</div></div>
              <button class="btn sm secondary" data-act="go" data-arg="subscription">Управление</button>
            </div>
          </div>` : html`
          <div class="banner mt12" data-act="go" data-arg="subscription">
            <div class="b8" style="font-size:16px">30 дней Premium бесплатно</div>
            <div class="sm">Ошейник, ИИ-сценарии и «Отчёт о тишине»</div>
            <div class="btn sm secondary mt12" style="pointer-events:none;background:rgba(255,255,255,.92)">Попробовать ›</div>
          </div>`}
      </div>`;
  },
  mount() {
    const canvas = $('#home-spark');
    if (!canvas) return null;
    return addFrame(() => drawSparkline(canvas, idleBuffer, S.sim.state === 'anxious'));
  },
  actions: {
    toggleFeed(id) { S.ui['feed_' + id] = !S.ui['feed_' + id]; refresh(); },
    falsePositive() {
      S.learning.accuracy = Math.min(99, +(S.learning.accuracy + 0.4).toFixed(1));
      save();
      refresh();
    }
  }
};