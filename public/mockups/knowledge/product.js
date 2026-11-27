import { documents } from './data.js';

const state = { query: 'Как изменилось розничное кредитование?', role: 'employee', year: '2026', selected: 'ttech', collection: 'all', libraryQuery: '', libraryYear: 'all' };
const screen = document.querySelector('#product-screen');
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const collectionNames = { all: 'Все материалы', finance: 'Отчётность', research: 'Исследования', outlook: 'Обзоры и прогнозы' };
const years = [...new Set(documents.map(item => item.year))].sort().reverse();
const canRead = item => item.access === 'employee' || state.role === 'lead';
const accessible = () => documents.filter(canRead);
const words = value => value.toLowerCase().replaceAll('ё', 'е').match(/[\p{L}\p{N}]{3,}/gu)?.filter(word => !['как', 'для', 'или', 'какие', 'что'].includes(word)) || [];
const currentView = () => ['search', 'library', 'document'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'search';
const yearOptions = selected => `<option value="all" ${selected === 'all' ? 'selected' : ''}>Все годы</option>${years.map(year => `<option value="${year}" ${selected === year ? 'selected' : ''}>${year}</option>`).join('')}`;
const fileIcon = () => '<svg class="file-icon" viewBox="0 0 20 24" fill="none" aria-hidden="true"><path d="M3 1h9l5 5v17H3zM12 1v6h5" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M6 12h8M6 16h8M6 20h5" stroke="currentColor" stroke-width="1.2"/></svg>';

function selectedDocument() {
  return accessible().find(item => item.id === state.selected) || accessible()[0];
}

function results() {
  const queryWords = words(state.query);
  return accessible().filter(item => state.year === 'all' || item.year === state.year).map(item => {
    const haystack = words([item.title, item.excerpt, ...item.keywords].join(' '));
    // Rank matching concepts rather than repeating one keyword many times.
    const score = queryWords.reduce((total, word) => total + Number(haystack.some(term => term.startsWith(word.slice(0, 4)))), 0);
    return { document: item, score };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score).map(item => item.document);
}

function thumbnail(item, cover = false) {
  return `<span class="slide-thumb ${cover ? 'cover-thumb' : ''}" aria-hidden="true"><img src="${cover ? item.cover : item.thumb}" alt="" /><span class="thumb-format">PDF</span></span>`;
}

function paper(item) {
  return `<figure class="source-page"><a href="${item.slide}" target="_blank" rel="noopener noreferrer" aria-label="Открыть оригинальный слайд: ${escape(item.slideTitle)}"><img src="${item.slide}" alt="${escape(item.slideTitle)} — оригинальная страница ${item.pageNumber} из презентации ${escape(item.publisher)}" /></a><figcaption><span>${escape(item.slideTitle)}</span><span>${item.page} / ${item.pageCount}</span></figcaption></figure>`;
}

function metadata(item) {
  return `<dl class="source-metadata"><dt>Источник</dt><dd>${escape(item.filename)}</dd><dt>Коллекция</dt><dd>${collectionNames[item.collection]}</dd><dt>Год</dt><dd>${item.year}</dd><dt>Объём</dt><dd>${item.pageCount} стр.</dd><dt>Формат</dt><dd>PDF-презентация</dd></dl>`;
}

function extraction(item, expanded = false) {
  return `<p class="extracted-quote">${escape(item.excerpt)}</p>${expanded && item.series ? `<h3>Данные графиков</h3><table class="extracted-table"><thead><tr>${item.series.columns.map(column => `<th>${escape(column)}</th>`).join('')}</tr></thead><tbody>${item.series.rows.map(row => `<tr>${row.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="extraction-footnote">${escape(item.series.note)}</p>` : expanded && item.facts ? `<dl class="extracted-values">${item.facts.map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>` : ''}`;
}

function inspector(item) {
  return `<aside class="inspector"><div class="inspector-title">${fileIcon()}<span>${escape(item.title)}</span></div><div class="inspector-page"><strong>${item.page}</strong><button type="button" class="text-button" data-open-document="${item.id}">Открыть документ</button></div>${paper(item)}<h3>Содержание страницы</h3>${extraction(item)}<h3>Сведения об источнике</h3>${metadata(item)}</aside>`;
}

function searchScreen() {
  const found = results();
  const used = found.slice(0, 2);
  if (used.length && !used.some(item => item.id === state.selected)) state.selected = used[0].id;
  const item = selectedDocument();
  return `<div class="screen-search"><section class="search-main"><div class="screen-eyebrow">Поиск по материалам</div><h1>${escape(state.query || 'Найдите ответ в документах')}</h1><form class="search-form" id="product-search"><label for="product-query" class="visually-hidden">Вопрос к документам</label><input id="product-query" type="search" name="query" value="${escape(state.query)}" required maxlength="200" /><button class="primary-button" type="submit">Найти</button></form><div class="search-filters"><span class="filter-label">Все коллекции</span><select id="search-year" class="filter-select" aria-label="Год материалов">${yearOptions(state.year)}</select><span>Найдено: ${found.length}</span></div>
    <section class="answer"><h2>Ответ по найденным материалам</h2>${used.length ? used.map((document, index) => `<p>${escape(document.summary)} <button type="button" class="citation" data-inspect="${document.id}" aria-label="Открыть источник ${index + 1}">[${index + 1}]</button></p>`).join('') : '<p class="empty-result">Материалы не найдены. Попробуйте спросить про кредитование, города или музыку.</p>'}<p class="answer-note">В этом примере ответ подготовлен по указанным страницам. Источники можно открыть и проверить.</p></section>
    <section class="source-list"><h2>Источники <span>${used.length}</span></h2><div>${used.map((document, index) => `<button type="button" class="source-row" data-inspect="${document.id}" aria-pressed="${document.id === item.id}">${thumbnail(document)}<span><strong>[${index + 1}] ${escape(document.title)}</strong><small>${escape(document.slideTitle)}</small></span><span>${document.page}</span></button>`).join('')}</div></section></section>${inspector(item)}</div>`;
}

function filteredLibrary() {
  const needle = state.libraryQuery.toLocaleLowerCase('ru');
  return documents.filter(item => (state.collection === 'all' || item.collection === state.collection) && (state.libraryYear === 'all' || item.year === state.libraryYear) && (!needle || (canRead(item) && [item.title, item.slideTitle, ...item.keywords].join(' ').toLocaleLowerCase('ru').includes(needle))));
}

function libraryRows() {
  return filteredLibrary().map(item => {
    const allowed = canRead(item);
    return `<tr class="${allowed ? '' : 'is-restricted'}"><td><button class="file-button" type="button" ${allowed ? `data-open-document="${item.id}"` : 'disabled'}>${allowed ? thumbnail(item, true) : `<span class="restricted-thumb">${fileIcon()}</span>`}<span class="file-description"><strong>${allowed ? escape(item.title) : 'Материал с ограниченным доступом'}</strong><small>${allowed ? escape(item.slideTitle) : 'Доступен роли «Руководитель» в демо'}</small><span class="file-details">${fileIcon()} PDF <span>·</span> ${item.pageCount} стр.</span></span></button></td><td>${collectionNames[item.collection]}</td><td>${item.year}</td><td><span class="access-label ${allowed ? '' : 'restricted'}">${allowed ? 'Доступен' : 'Ограничен'}</span></td></tr>`;
  }).join('') || '<tr><td colspan="4" class="empty-result">Материалы не найдены. Измените запрос или фильтры.</td></tr>';
}

function libraryScreen() {
  return `<section class="library-screen"><div class="screen-eyebrow">Библиотека / ${documents.length} материалов</div><h1>Материалы команды</h1><p class="screen-description">Отчётность компаний, отраслевые исследования и прогнозы.</p><div class="library-tabs" role="group" aria-label="Коллекция">${Object.entries(collectionNames).map(([id, label]) => `<button type="button" data-collection="${id}" aria-pressed="${state.collection === id}">${label}</button>`).join('')}</div><div class="library-filter"><input type="search" id="library-query" value="${escape(state.libraryQuery)}" placeholder="Найти документ или тему" aria-label="Название документа или тема" /><label>Год<select id="library-year" class="filter-select">${yearOptions(state.libraryYear)}</select></label></div><table class="document-table"><thead><tr><th>Документ</th><th>Коллекция</th><th>Год</th><th>Демо-доступ</th></tr></thead><tbody id="library-rows">${libraryRows()}</tbody></table><p class="table-summary" id="library-summary">${filteredLibrary().length} материалов · оригинальные обложки и страницы</p></section>`;
}

function documentScreen() {
  const item = selectedDocument();
  const related = accessible().filter(document => ['ttech', 'sber', 'yandex'].includes(document.id));
  return `<div class="document-screen"><section class="document-canvas"><div class="document-toolbar"><div><div class="screen-eyebrow">Документ / оригинальная страница</div><h1>${escape(item.title)}</h1><p>${item.page} из ${item.pageCount} · ${item.year} · ${collectionNames[item.collection]}</p></div><button type="button" class="text-button" data-back-search>К ответу</button></div>${paper(item)}<div class="related-documents"><h2>Другие материалы</h2><div>${related.map(document => `<button type="button" data-document-select="${document.id}" aria-pressed="${document.id === item.id}">${thumbnail(document)}<span><strong>${escape(document.publisher)}</strong><small>${document.page}</small></span></button>`).join('')}</div></div></section><aside class="document-notes"><div class="extraction-label"><span></span>Распознано со слайда</div><h2>${escape(item.slideTitle)}</h2>${extraction(item, true)}<h3>Источник</h3>${metadata(item)}<p class="extraction-footnote">Оригинальная страница и подготовленный разбор. Обложки и слайды взяты из предоставленных PDF.</p></aside></div>`;
}

function render() {
  const view = currentView();
  document.querySelectorAll('[data-view]').forEach(link => { if (link.dataset.view === view) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); });
  document.querySelectorAll('[data-collection-count]').forEach(element => { element.textContent = documents.filter(item => item.collection === element.dataset.collectionCount).length; });
  document.querySelector('#current-section').textContent = { search: 'Поиск', library: 'Библиотека', document: 'Документ' }[view];
  screen.innerHTML = { search: searchScreen, library: libraryScreen, document: documentScreen }[view]();
  screen.scrollTop = 0;
  document.documentElement.dataset.productView = view;
}

document.addEventListener('click', event => {
  const inspect = event.target.closest('[data-inspect]');
  if (inspect && accessible().some(item => item.id === inspect.dataset.inspect)) { state.selected = inspect.dataset.inspect; render(); }
  const open = event.target.closest('[data-open-document]');
  if (open && accessible().some(item => item.id === open.dataset.openDocument)) { state.selected = open.dataset.openDocument; if (currentView() === 'document') render(); else location.hash = 'document'; }
  const select = event.target.closest('[data-document-select]');
  if (select && accessible().some(item => item.id === select.dataset.documentSelect)) { state.selected = select.dataset.documentSelect; render(); }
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
  document.querySelector('#library-summary').textContent = `${filteredLibrary().length} материалов · оригинальные обложки и страницы`;
});
window.addEventListener('hashchange', render);
render();
