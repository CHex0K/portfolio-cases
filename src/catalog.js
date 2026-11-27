import { projects, categories } from './data/projects.js';
import { escapeHtml } from './utils.js';

export function initCatalog() {
  const input = document.querySelector('#project-search');
  const list = document.querySelector('.project-list');
  const filters = document.querySelector('.category-filters');
  const count = document.querySelector('.catalog-count');
  const more = document.querySelector('#show-more');
  const pageSize = 8;
  let category = 'all';
  let visibleCount = pageSize;

  filters.innerHTML = categories.map(({ id, label }) =>
    `<button type="button" data-category="${id}" aria-pressed="${id === 'all'}">${label}</button>`
  ).join('');

  function render() {
    const query = input.value.trim().toLocaleLowerCase('ru-RU');
    const matches = projects.filter((project) => {
      const searchable = [project.title, project.domain, ...project.technologies, ...project.challenge, ...project.work].join(' ').toLocaleLowerCase('ru-RU');
      return (category === 'all' || category === project.category) && (!query || searchable.includes(query));
    });
    count.textContent = `Найдено: ${matches.length} из ${projects.length}`;
    list.innerHTML = matches.length ? matches.slice(0, visibleCount).map((project) => `
      <button type="button" class="project-row" data-case="${project.id}">
        <span class="project-row-title">${escapeHtml(project.title)}</span>
        <span class="project-row-domain">${escapeHtml(project.domain)}</span>
        <span class="project-row-action">Подробнее <span aria-hidden="true">+</span></span>
      </button>
    `).join('') : '<div class="empty-state"><h3>Такого проекта не нашлось.</h3><p>Попробуйте другое слово или выберите все направления.</p><button class="button button-outline" type="button" id="reset-search">Сбросить поиск</button></div>';
    more.hidden = matches.length <= visibleCount;
    more.textContent = `Показать ещё ${Math.min(pageSize, Math.max(0, matches.length - visibleCount))}`;
    filters.querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', button.dataset.category === category));
  }

  input.addEventListener('input', () => { visibleCount = pageSize; render(); });
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    category = button.dataset.category;
    visibleCount = pageSize;
    render();
  });
  more.addEventListener('click', () => {
    const previousCount = list.children.length;
    visibleCount += pageSize;
    render();
    list.children[previousCount]?.focus({ preventScroll: true });
  });
  list.addEventListener('click', (event) => {
    if (!event.target.closest('#reset-search')) return;
    category = 'all';
    input.value = '';
    visibleCount = pageSize;
    render();
    input.focus();
  });
  render();
}
