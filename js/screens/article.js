import { html } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { S, save } from '../core/store.js';
import { ARTICLES } from '../data/content.js';
import { tag } from '../ui/controls.js';
import { esc } from '../core/utils.js';
import { checkAchievements } from '../core/achievements.js';

export default {
  id: 'article',
  title: 'Статья',
  subtitle: 'Академия спокойствия',
  back: true,
  view({ arg }) {
    const article = ARTICLES.find((a) => a.id === arg) || ARTICLES[0];
    if (!S.readArticles.includes(article.id)) {
      S.readArticles.push(article.id);
      save();
      checkAchievements();
    }
    const related = ARTICLES.filter((a) => a.id !== article.id).slice(0, 2);
    return html`
      <div class="stagger">
        <div class="card">
          ${tag(article.tag, 'brand')}
          <h1 class="h1 mt8">${esc(article.title)}</h1>
          <div class="xs mut mt8">${esc(article.author)} · ${article.minutes} мин</div>
        </div>
        <div class="card article">${article.body}</div>
        <div class="card">
          <div class="b sm mb8">Читать дальше</div>
          ${related.map((a) => html`
            <button class="lrow" data-act="go" data-arg="article/${a.id}">
              <span class="lico" style="background:var(--brand-soft);color:var(--brand-deep)">${icon('book', 18)}</span>
              <span class="f1 sm b">${esc(a.title)}</span>${icon('chev', 16)}
            </button>`)}
        </div>
      </div>`;
  }
};