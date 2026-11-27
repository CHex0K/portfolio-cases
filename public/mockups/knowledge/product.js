import { documents } from './data.js';

const state = { query: 'Какие каналы выбрать для запуска?', role: 'employee', year: '2026', selected: 'audience', collection: 'all', libraryQuery: '', libraryYear: 'all' };
const screen = document.querySelector('#product-screen');
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const collection = document => ['audience'].includes(document.id) ? 'research' : ['metrics', 'testing'].includes(document.id) ? 'reports' : 'launch';
const collectionNames = { all: 'Все материалы', launch: 'Запуски продуктов', research: 'Исследования', reports: 'Отчётность' };
const canRead = document => document.access === 'employee' || state.role === 'lead';
const accessible = () => documents.filter(canRead);
const words = value => value.toLowerCase().replaceAll('ё', 'е').match(/[\p{L}\p{N}]{3,}/gu)?.filter(word => !['как', 'для', 'или', 'какие', 'что'].includes(word)) || [];
const currentView = () => ['search', 'library', 'document'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'search';
function selectedDocument() {
  return accessible().find(document => document.id === state.selected) || accessible().find(document => document.id === 'audience') || accessible()[0];
}
function results() {
  const queryWords = words(state.query);
  return accessible().filter(document => state.year === 'all' || document.year === state.year).map(document => ({
    document,
    score: queryWords.reduce((total, word) => total + words([document.title, document.excerpt, ...document.keywords].join(' ')).filter(item => item.startsWith(word.slice(0, 5))).length, 0),
  })).filter(item => item.score > 0).sort((a, b) => b.score - a.score).map(item => item.document);
}
const thumbnail = () => '<span class="slide-thumb" aria-hidden="true"><i></i><i></i><i></i></span>';
function paper(document) {
  const title = document.id === 'audience' ? 'Как аудитория выбирает канал' : document.id === 'launch' ? 'Каналы для запуска продукта' : document.id === 'metrics' ? 'Оценка рекламной кампании' : document.title.replace(/\.(pdf|pptx)$/i, '');
  return `<article class="slide-paper"><h2>${escape(title)}</h2><p>${document.id === 'audience' ? 'Где участники учебного исследования знакомятся с новыми продуктами' : 'Материалы команды · пример структуры документа'}</p><div class="slide-chart">${document.chart.map((value, index) => `<div><span>${['Поисковая реклама', 'Социальные сети', 'Email'][index]}</span><div><i style="--value:${Math.max(0, Math.min(100, value))}%"></i></div><strong>${value}%</strong></div>`).join('')}</div><small>Иллюстративные значения для макета · ${document.page}</small></article>`;
}
function metadata(document) {
  return `<dl class="source-metadata"><dt>Файл</dt><dd>${escape(document.title)}</dd><dt>Коллекция</dt><dd>${collectionNames[collection(document)]}</dd><dt>Год</dt><dd>${document.year}</dd><dt>Доступ</dt><dd class="available">${document.access === 'lead' ? 'Руководитель' : 'Участники команды'}</dd><dt>Формат</dt><dd>${document.title.endsWith('.pdf') ? 'PDF' : 'PowerPoint'}</dd></dl>`;
}
function inspector(document) {
  return `<aside class="inspector"><div class="inspector-title">${escape(document.title)}</div><div class="inspector-page"><strong>${document.page}</strong><button type="button" class="text-button" data-open-document="${document.id}">Открыть документ</button></div>${paper(document)}<h3>Цитата из материала</h3><p class="extracted-quote">${escape(document.excerpt).replace('Проверяйте гипотезу на целевом сегменте.', '<mark>Проверяйте гипотезу на целевом сегменте.</mark>')}</p><h3>Сведения об источнике</h3>${metadata(document)}</aside>`;
}
function searchScreen() {
  const found = results();
  const used = found.slice(0, 2);
  if (used.length && !used.some(document => document.id === state.selected)) state.selected = used[0].id;
  const document = selectedDocument();
  return `<div class="screen-search"><section class="search-main"><h1>${escape(state.query || 'Найдите ответ в материалах команды')}</h1><form class="search-form" id="product-search"><label for="product-query" class="visually-hidden">Вопрос к документам</label><input id="product-query" type="search" name="query" value="${escape(state.query)}" required maxlength="200" /><button class="primary-button" type="submit">Найти</button></form><div class="search-filters"><span class="filter-label">Маркетинг</span><select id="search-year" class="filter-select" aria-label="Год материалов"><option value="2026" ${state.year === '2026' ? 'selected' : ''}>2026</option><option value="2025" ${state.year === '2025' ? 'selected' : ''}>2025</option><option value="all" ${state.year === 'all' ? 'selected' : ''}>Все годы</option></select><span>${found.length} материала найдено</span></div>
    <section class="answer"><h2>Ответ по материалам команды</h2>${used.length ? used.map((item, index) => `<p>${escape(item.summary)} <button type="button" class="citation" data-inspect="${item.id}" aria-label="Открыть источник ${index + 1}">[${index + 1}]</button></p>`).join('') : '<p class="empty-result">По этому запросу материалов нет. Попробуйте запрос про запуск, метрики или аудиторию.</p>'}<p class="answer-note">В ответе используются фрагменты доступных вам материалов.</p></section>
    <section class="source-list"><h2>Источники <span>${used.length}</span></h2><div>${used.map(item => `<button type="button" class="source-row" data-inspect="${item.id}" aria-pressed="${item.id === document.id}">${thumbnail()}<span><strong>${escape(item.title)}</strong><small>${collectionNames[collection(item)]} · ${item.year}</small></span><span>${item.page}</span></button>`).join('')}</div></section></section>${inspector(document)}</div>`;
}
function filteredLibrary() {
  const needle = state.libraryQuery.toLocaleLowerCase('ru');
  return documents.filter(document => (state.collection === 'all' || collection(document) === state.collection) && (state.libraryYear === 'all' || document.year === state.libraryYear) && (!needle || (canRead(document) && document.title.toLocaleLowerCase('ru').includes(needle))));
}
function libraryRows() {
  return filteredLibrary().map(document => {
    const allowed = canRead(document);
    return `<tr class="${allowed ? '' : 'is-restricted'}"><td><button class="file-button" type="button" ${allowed ? `data-open-document="${document.id}"` : 'disabled'}><span class="file-type">${document.title.endsWith('.pdf') ? 'PDF' : 'PPTX'}</span><span><strong>${allowed ? escape(document.title) : 'Материал с ограниченным доступом'}</strong><small>${allowed ? document.page : 'Требуется другая роль'}</small></span></button></td><td>${collectionNames[collection(document)]}</td><td>${document.year}</td><td><span class="access-label ${allowed ? '' : 'restricted'}">${allowed ? 'Доступен' : 'Ограничен'}</span></td></tr>`;
  }).join('') || '<tr><td colspan="4" class="empty-result">Материалы не найдены. Измените запрос или фильтры.</td></tr>';
}
function libraryScreen() {
  return `<section class="library-screen"><h1>Материалы команды</h1><p class="screen-description">Презентации, исследования и документы в одном рабочем пространстве.</p><div class="library-tabs" role="group" aria-label="Коллекция">${Object.entries(collectionNames).map(([id, label]) => `<button type="button" data-collection="${id}" aria-pressed="${state.collection === id}">${label}</button>`).join('')}</div><div class="library-filter"><input type="search" id="library-query" value="${escape(state.libraryQuery)}" placeholder="Найти документ по названию" aria-label="Название документа" /><label>Год<select id="library-year" class="filter-select"><option value="all" ${state.libraryYear === 'all' ? 'selected' : ''}>Все годы</option><option value="2026" ${state.libraryYear === '2026' ? 'selected' : ''}>2026</option><option value="2025" ${state.libraryYear === '2025' ? 'selected' : ''}>2025</option></select></label></div><table class="document-table"><thead><tr><th>Название</th><th>Коллекция</th><th>Год</th><th>Доступ</th></tr></thead><tbody id="library-rows">${libraryRows()}</tbody></table><p class="table-summary" id="library-summary">${filteredLibrary().length} материалов в выбранной коллекции · права доступа учитываются</p></section>`;
}
function documentScreen() {
  const document = selectedDocument();
  const related = accessible().filter(item => ['launch', 'audience', 'metrics'].includes(item.id));
  return `<div class="document-screen"><aside class="related-documents"><h2>Связанные материалы</h2>${related.map(item => `<button type="button" data-document-select="${item.id}" aria-pressed="${item.id === document.id}">${thumbnail()}<strong>${escape(item.title)}</strong></button>`).join('')}</aside><section class="document-canvas"><div class="document-toolbar"><div><h1>${escape(document.title)}</h1><p>${document.page} · ${document.year} · ${collectionNames[collection(document)]}</p></div><button type="button" class="text-button" data-back-search>К ответу</button></div>${paper(document)}</section><aside class="document-notes"><h2>Извлечённый фрагмент</h2><p class="extracted-quote">${escape(document.excerpt)}</p><h3>Сведения о материале</h3>${metadata(document)}<p>Текст, документы и диаграммы подготовлены для демонстрационного интерфейса.</p></aside></div>`;
}
function render() {
  const view = currentView();
  document.querySelectorAll('[data-view]').forEach(link => { if (link.dataset.view === view) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); });
  document.querySelector('#current-section').textContent = { search: 'Поиск', library: 'Библиотека', document: 'Документ' }[view];
  screen.innerHTML = { search: searchScreen, library: libraryScreen, document: documentScreen }[view]();
  screen.scrollTop = 0;
  document.documentElement.dataset.productView = view;
}
document.addEventListener('click', event => {
  const inspect = event.target.closest('[data-inspect]');
  if (inspect && accessible().some(document => document.id === inspect.dataset.inspect)) { state.selected = inspect.dataset.inspect; render(); }
  const open = event.target.closest('[data-open-document]');
  if (open && accessible().some(document => document.id === open.dataset.openDocument)) { state.selected = open.dataset.openDocument; if (currentView() === 'document') render(); else location.hash = 'document'; }
  const select = event.target.closest('[data-document-select]');
  if (select && accessible().some(document => document.id === select.dataset.documentSelect)) { state.selected = select.dataset.documentSelect; render(); }
  const tab = event.target.closest('[data-collection]');
  if (tab) { state.collection = tab.dataset.collection; if (currentView() === 'library') render(); else location.hash = 'library'; }
  if (event.target.closest('[data-back-search]')) location.hash = 'search';
});
document.addEventListener('submit', event => {
  if (event.target.id !== 'product-search') return;
  event.preventDefault();
  state.query = document.querySelector('#product-query').value.trim();
  render();
});
document.addEventListener('change', event => {
  if (event.target.id === 'product-role') { state.role = event.target.value; render(); }
  if (event.target.id === 'search-year') { state.year = event.target.value; render(); }
  if (event.target.id === 'library-year') { state.libraryYear = event.target.value; render(); }
});
document.addEventListener('input', event => {
  if (event.target.id !== 'library-query') return;
  state.libraryQuery = event.target.value;
  document.querySelector('#library-rows').innerHTML = libraryRows();
  document.querySelector('#library-summary').textContent = `${filteredLibrary().length} материалов в выбранной коллекции · права доступа учитываются`;
});
window.addEventListener('hashchange', render);
render();
