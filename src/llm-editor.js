import { escapeHtml } from './utils.js';
import { projectToSurface } from './surface-projection.js';
import { createEditorSession, rankEditorModels } from './data/llm-editor-data.js';

const stackedQuery = '(max-width: 1100px), (max-aspect-ratio: 4/3)';
const scenes = {
  desktop: { width: 1672, screen: [[624, 250], [1545, 250], [1599, 744], [555, 744]] },
  mobile: { width: 887, screen: [[66, 287], [817, 287], [817, 1576], [66, 1576]] },
};
const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export function renderLlmEditor(project) {
  return `<section class="chapter case-slot llm-editor" id="${project.slug}" style="--scene:9" aria-labelledby="title-${project.slug}">
    <div class="llm-editor-copy">
      <h3 id="title-${project.slug}">${escapeHtml(project.title)}</h3>
      <p>Сравниваю модели на маркетинговых задачах. Попробуйте выбрать лучшие формулировки вслепую.</p>
      <button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
    <div class="llm-editor-world">
      <picture class="llm-editor-scenery" aria-hidden="true"><source media="${stackedQuery}" srcset="/images/llm-editor-mobile-640.webp 640w, /images/llm-editor-mobile.webp 887w" sizes="(max-width:680px) 100vw, 680px" width="887" height="1774" /><img src="/images/llm-editor-desktop.webp" srcset="/images/llm-editor-desktop-1200.webp 1200w, /images/llm-editor-desktop.webp 1672w" sizes="100vw" width="1672" height="941" alt="" loading="lazy" decoding="async" /></picture>
      <div class="llm-editor-console" role="region" aria-label="Сравнение маркетинговых текстов" data-lenis-prevent></div>
    </div>
    <p class="visually-hidden" role="status" aria-live="polite" data-editor-status></p>
  </section>`;
}

function renderComparison(session) {
  const { rounds, answers, cursor } = session;
  const round = rounds[cursor];
  return `<div class="llm-editor-heading"><h4>Слепое сравнение</h4><span>${cursor + 1} из ${rounds.length}</span></div>
    <progress class="llm-editor-progress" max="${rounds.length}" value="${cursor}" aria-label="Завершённые сравнения">${cursor} из ${rounds.length}</progress>
    <p class="llm-editor-task" tabindex="-1">${escapeHtml(round.task)}</p>
    <div class="llm-editor-choices">${round.variants.map(({ text }, index) => {
      const key = index ? 'b' : 'a';
      return `<button type="button" class="llm-editor-choice" data-editor-vote="${key}" aria-pressed="${answers[cursor] === key}"><span class="llm-editor-variant">Вариант ${index ? 'B' : 'A'}</span><span class="llm-editor-answer">${escapeHtml(text)}</span><span class="llm-editor-choose" aria-hidden="true">Выбрать</span></button>`;
    }).join('')}</div>
    <div class="llm-editor-footer"><button type="button" data-editor-back ${cursor ? '' : 'disabled'}>Назад</button><p>Названия моделей откроются в конце.</p><button type="button" data-editor-vote="tie" aria-pressed="${answers[cursor] === 'tie'}">Равны</button></div>`;
}

function renderResults(session) {
  const rows = rankEditorModels(session.rounds, session.answers);
  return `<div class="llm-editor-heading"><h4 tabindex="-1">Ваш рейтинг</h4><span>${session.rounds.length} из ${session.rounds.length}</span></div>
    <progress class="llm-editor-progress" max="${session.rounds.length}" value="${session.rounds.length}" aria-label="Завершённые сравнения">Все сравнения завершены</progress>
    <p class="llm-editor-result-intro">По вашим ${session.rounds.length} сравнениям. Каждая модель участвовала три раза.</p>
    <table class="llm-editor-ranking"><caption class="visually-hidden">Лидерборд по вашим ответам. Одинаковые баллы дают одинаковое место.</caption><thead><tr><th scope="col">Место</th><th scope="col">Модель</th><th scope="col">Победы</th><th scope="col">Баллы</th></tr></thead><tbody>${rows.map((row) => `<tr><td>${row.rank}</td><th scope="row"><span>${row.model}</span><span class="llm-editor-score-track" aria-hidden="true"><span style="width:${row.points / row.played * 100}%"></span></span></th><td>${row.wins}</td><td>${number.format(row.points)}</td></tr>`).join('')}</tbody></table>
    <p class="llm-editor-score-rule">Победа — 1 балл, ничья — ½. При равных баллах место общее.</p>
    <div class="llm-editor-footer llm-editor-result-footer"><button type="button" data-editor-back>Изменить выбор</button><button class="llm-editor-restart" type="button" data-editor-restart>Пройти ещё раз</button></div>`;
}

export function initLlmEditor() {
  const root = document.querySelector('.llm-editor');
  if (!root) return;
  const panel = root.querySelector('.llm-editor-console');
  const world = root.querySelector('.llm-editor-world');
  const status = root.querySelector('[data-editor-status]');
  const stacked = matchMedia(stackedQuery);
  let session = createEditorSession();

  function render(moveFocus = false) {
    const finished = session.cursor === session.rounds.length;
    root.dataset.editorState = finished ? 'results' : 'voting';
    panel.innerHTML = finished ? renderResults(session) : renderComparison(session);
    panel.scrollTop = 0;
    if (moveFocus) panel.querySelector(finished ? 'h4' : '.llm-editor-task').focus({ preventScroll: true });
    status.textContent = finished ? 'Все шесть сравнений завершены. Ваш рейтинг готов.' : `Сравнение ${session.cursor + 1} из ${session.rounds.length}. ${session.rounds[session.cursor].task}`;
  }

  panel.addEventListener('keydown', (event) => {
    if (event.repeat && ['Enter', ' '].includes(event.key)) event.preventDefault();
  });
  panel.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.disabled || event.detail > 1) return;
    if (button.hasAttribute('data-editor-back')) session.cursor = Math.max(0, session.cursor - 1);
    else if (button.hasAttribute('data-editor-restart')) session = createEditorSession();
    else if (button.dataset.editorVote && session.cursor < session.rounds.length) {
      session.answers[session.cursor] = button.dataset.editorVote;
      session.cursor += 1;
    } else return;
    render(true);
  });

  function alignSurface() {
    const scene = scenes[stacked.matches ? 'mobile' : 'desktop'];
    const scale = world.getBoundingClientRect().width / scene.width;
    const width = stacked.matches ? (scene.screen[1][0] - scene.screen[0][0]) * scale : 1040;
    const height = stacked.matches ? (scene.screen[3][1] - scene.screen[0][1]) * scale : 500;
    projectToSurface(panel, scene.screen, width, height, scale);
    panel.tabIndex = stacked.matches ? 0 : -1;
  }
  new ResizeObserver(alignSurface).observe(world);
  stacked.addEventListener('change', alignSurface);
  render();
  alignSurface();
}
