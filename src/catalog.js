import { projects } from './data/projects.js';
import { projectTopics } from './data/project-topics.js';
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
  const categories = [{ id: 'all', label: 'Все проекты' }, ...projectTopics.map(topic => ({ id: topic.id, label: topic.title }))];
  const byId = new Map(projects.map(project => [project.id, project]));
  const orderedProjects = projectTopics.flatMap(topic => topic.cases.map(id => byId.get(id)));

  filters.innerHTML = categories.map(({ id, label }) =>
    `<button type="button" data-category="${id}" aria-pressed="${id === 'all'}">${label}</button>`
  ).join('');

  function render() {
    const query = input.value.trim().toLocaleLowerCase('ru-RU');
    const matches = orderedProjects.filter((project) => {
      const searchable = [project.title, project.domain, ...project.technologies, ...project.challenge, ...project.work].join(' ').toLocaleLowerCase('ru-RU');
      return (category === 'all' || category === project.topicId) && (!query || searchable.includes(query));
    });
    count.textContent = `Найдено: ${matches.length} из ${projects.length}`;
    const visible = matches.slice(0, visibleCount);
    const renderRow = project => `
      <button type="button" class="project-row" data-case="${project.id}">
        <span class="project-row-title">${escapeHtml(project.title)}</span>
        <span class="project-row-domain">${escapeHtml(project.domain)}</span>
        <span class="project-row-action">Подробнее <span aria-hidden="true">+</span></span>
      </button>
    `;
    list.innerHTML = matches.length ? projectTopics.map(topic => {
      const rows = visible.filter(project => project.topicId === topic.id);
      if (!rows.length) return '';
      const total = matches.filter(project => project.topicId === topic.id).length;
      return `<section class="catalog-topic" data-catalog-topic="${topic.id}" aria-labelledby="catalog-${topic.id}"><div class="catalog-topic-heading"><h3 id="catalog-${topic.id}">${escapeHtml(topic.title)}</h3><span>${rows.length} / ${total}</span></div>${rows.map(renderRow).join('')}</section>`;
    }).join('') : '<div class="empty-state"><h3>Такого проекта не нашлось.</h3><p>Попробуйте другое слово или выберите все направления.</p><button class="button button-outline" type="button" id="reset-search">Сбросить поиск</button></div>';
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
    const previousCount = list.querySelectorAll('.project-row').length;
    visibleCount += pageSize;
    render();
    list.querySelectorAll('.project-row')[previousCount]?.focus({ preventScroll: true });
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
