import { escapeHtml } from './utils.js';
import { searchVideoLibrary, searchSuggestions, searchTopics, searchVideos } from './data/semantic-video-search.js';

const durationLabel = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const videoCount = count => `${count} видео`;
const playSymbol = '<circle r="28" fill="#0b1018" fill-opacity=".6" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/><path d="M-6.5-11.5 12.5 0-6.5 11.5Z" fill="#fff"/>';
// Coordinates share the background's viewBox so cover cropping keeps each mark on its print.
const scenePlaymarks = [
  { x: 320, y: 235, rotation: -10 },
  { x: 985, y: 170, rotation: 8 },
  { x: 1490, y: 310, rotation: -7 },
  { x: 230, y: 690, rotation: 13 },
  { x: 1020, y: 540, rotation: -8 },
  { x: 1340, y: 780, rotation: -12 },
];

function renderScenePlaymarks() {
  return `<svg class="semantic-scene-playmarks" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${scenePlaymarks.map(({ x, y, rotation }) => `<g transform="translate(${x} ${y}) rotate(${rotation})">${playSymbol}</g>`).join('')}</svg>`;
}

const thumbnailPlaymark = `<svg class="semantic-play-mark" viewBox="-30 -30 60 60" aria-hidden="true" focusable="false">${playSymbol}</svg>`;

const iconPaths = {
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.3 4.3"/>',
  catalog: '<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
  music: '<path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>',
  money: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 14h4M17 14h1"/>',
  travel: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
const navigation = [
  { id: 'search', label: 'Поиск', icon: 'search' },
  { id: 'catalog', label: 'Каталог', icon: 'catalog' },
  { id: 'music', label: 'Музыка', icon: 'music', suggestion: 0 },
  { id: 'money', label: 'Финансы', icon: 'money', suggestion: 1 },
  { id: 'travel', label: 'Путешествия', icon: 'travel', suggestion: 2 },
];

function renderNavigation() {
  return `<aside class="semantic-sidebar" id="semantic-library-nav" aria-label="Разделы видеотеки" data-lenis-prevent><nav>${navigation.map((item, index) => `${index === 2 ? '<span class="semantic-sidebar-heading">По темам</span>' : ''}<button type="button" data-semantic-nav="${item.id}" aria-pressed="${item.id === 'search'}" aria-label="${item.label}" title="${item.label}">${icon(item.icon)}<span>${item.label}</span></button>`).join('')}</nav><div class="semantic-sidebar-footer"><span>Видеотека</span><strong>${searchVideoLibrary.length} роликов</strong></div></aside>`;
}

function browseVideos(maxDuration) {
  const videos = searchVideoLibrary.filter(video => video.duration <= maxDuration);
  return { query: '', mode: 'catalog', candidates: videos, results: videos };
}

function renderResults(search, selected) {
  if (!search.results.length) {
    return `<div class="semantic-empty"><h4>${search.query ? 'Совпадений не найдено' : 'Что хотите посмотреть?'}</h4><p>${search.query ? 'Попробуйте запрос о музыке, бюджете или поездках. Можно также изменить способ поиска.' : 'Опишите тему своими словами или выберите один из запросов выше.'}</p></div>`;
  }
  return `<ul class="semantic-result-list">${search.results.map(video => `<li><button type="button" class="semantic-result" data-semantic-video="${video.id}" aria-pressed="${video.id === selected}" aria-label="${escapeHtml(video.title)}. Показать, почему видео подходит"><span class="semantic-thumbnail"><img src="${video.image}" alt="" width="640" height="360" loading="lazy" decoding="async" />${thumbnailPlaymark}<span class="semantic-duration">${durationLabel(video.duration)}</span></span><span class="semantic-result-copy"><strong>${escapeHtml(video.title)}</strong><span class="semantic-result-channel"><span class="semantic-topic-avatar">${icon(video.topic)}</span><span>${searchTopics.find(topic => topic.id === video.topic).label}</span></span><span class="semantic-result-format">${video.format}</span><span class="semantic-result-description">${escapeHtml(video.description)}</span></span></button></li>`).join('')}</ul>`;
}

function renderExplanation(search, selected) {
  const video = search.results.find(item => item.id === selected);
  if (!video) return `<div class="semantic-explanation-empty"><span>Почему подходит</span><p>Здесь появятся признаки, по которым выбран ролик.</p></div>`;
  const topic = searchTopics.find(item => item.id === video.topic);
  const excerpt = video.description.match(/^.*?[.!?](?:\s|$)/u)?.[0].trim() ?? video.description;
  return `<div class="semantic-match-intro"><span class="semantic-panel-label">${search.mode === 'catalog' ? 'О выбранном видео' : 'Почему подходит'}</span><h4>${search.mode === 'catalog' ? 'Тема видео' : search.mode === 'semantic' ? 'Совпала тема запроса' : 'Есть совпадения в тексте'}</h4><p>${search.mode !== 'words' ? escapeHtml(topic.label) : video.matchedWords.map(escapeHtml).join(', ')}</p></div>
    <div class="semantic-match-evidence"><span class="semantic-panel-label">Из описания ролика</span><blockquote>${escapeHtml(excerpt)}</blockquote></div>
    ${search.mode === 'catalog' ? '' : `<div class="semantic-ranking"><span class="semantic-panel-label">Путь в выдачу</span><dl><div><dt>После отбора кандидатов</dt><dd>${video.candidateRank}<small>место</small></dd></div><div><dt>После ранжирования</dt><dd>${video.rank}<small>место</small></dd></div></dl></div>`}`;
}

function renderWorkspace(search, selected, maxDuration) {
  return `<div class="semantic-results-column"><div class="semantic-results-toolbar"><span data-semantic-count>${videoCount(search.results.length)}</span><label>Длительность<select data-semantic-duration aria-label="Длительность видео"><option value="all"${maxDuration === Infinity ? ' selected' : ''}>Любая</option><option value="600"${maxDuration === 600 ? ' selected' : ''}>До 10 минут</option></select></label></div><div class="semantic-results-scroll" data-semantic-results data-lenis-prevent>${renderResults(search, selected)}</div></div>
    <aside class="semantic-explanation" data-semantic-explanation data-lenis-prevent aria-label="Объяснение выбранного результата">${renderExplanation(search, selected)}</aside>`;
}

export function renderSemanticVideoSearch(project) {
  const query = searchSuggestions[1].query;
  const search = searchVideos(query);
  const selected = search.results[0]?.id ?? null;
  return `<section class="chapter case-slot semantic-video-search" id="${project.slug}" data-case-slot="${project.id}" aria-labelledby="title-${project.slug}">
    <img class="semantic-scene-background" src="/images/semantic-search-scene-v2.webp" alt="" aria-hidden="true" width="1672" height="941" loading="lazy" decoding="async" />
    ${renderScenePlaymarks()}
    <div class="semantic-world page-width">
      <div class="semantic-case-copy"><span class="semantic-eyebrow">Поиск / Rutube</span><h3 id="title-${project.slug}"><span>Поиск видео</span> <span>по смыслу.</span></h3><p>Отбор кандидатов по смыслу запроса и ранжирование найденных роликов.</p><button type="button" class="button button-scene" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button></div>
      <div class="semantic-library-frame"><div class="semantic-app" data-menu-open="true">
        <header class="semantic-app-header"><div class="semantic-brand-controls"><button type="button" class="semantic-menu-toggle" data-semantic-menu aria-label="Свернуть меню" aria-controls="semantic-library-nav" aria-expanded="true">${icon('menu')}</button><img class="semantic-platform" src="/images/rutube-wordmark.svg" alt="RUTUBE" width="148" height="28" /></div><form class="semantic-search-form" data-semantic-form role="search" aria-label="Поиск по видеотеке"><label class="visually-hidden" for="semantic-video-query">Что хотите посмотреть?</label><div class="semantic-query-field"><input id="semantic-video-query" data-semantic-query type="search" value="${escapeHtml(query)}" maxlength="160" autocomplete="off" placeholder="Поиск" /><button type="button" class="semantic-clear-query" data-semantic-clear aria-label="Очистить запрос">×</button></div><button type="submit" aria-label="Найти">${icon('search')}</button></form><span class="semantic-library-size">Видеотека <span>${searchVideoLibrary.length}</span></span></header>
        <div class="semantic-app-shell">${renderNavigation()}<div class="semantic-app-main">
        <div class="semantic-search-controls"><div class="semantic-suggestions" role="group" aria-label="Примеры запросов">${searchSuggestions.map((item, index) => `<button type="button" data-semantic-suggestion="${index}">${item.label}</button>`).join('')}</div></div>
        <div class="semantic-mode-tabs" role="tablist" aria-label="Способ поиска"><button type="button" id="semantic-tab-meaning" role="tab" aria-selected="true" aria-controls="semantic-search-panel" data-semantic-mode="semantic" tabindex="0">По смыслу</button><button type="button" id="semantic-tab-words" role="tab" aria-selected="false" aria-controls="semantic-search-panel" data-semantic-mode="words" tabindex="-1">По словам</button></div>
        <div class="semantic-workspace" id="semantic-search-panel" role="tabpanel" aria-labelledby="semantic-tab-meaning" data-semantic-workspace>${renderWorkspace(search, selected, Infinity)}</div>
        </div></div>
      </div></div>
    </div>
    <p class="visually-hidden" role="status" aria-live="polite" data-semantic-status></p>
  </section>`;
}

export function initSemanticVideoSearch() {
  const root = document.querySelector('.semantic-video-search');
  if (!root) return;
  const input = root.querySelector('[data-semantic-query]');
  const workspace = root.querySelector('[data-semantic-workspace]');
  const status = root.querySelector('[data-semantic-status]');
  const app = root.querySelector('.semantic-app');
  const menuToggle = root.querySelector('[data-semantic-menu]');
  const compactMenu = matchMedia('(max-width: 1350px)');
  let menuOpen = !compactMenu.matches;
  let view = 'search';
  let activeNav = 'search';
  let lastQuery = input.value;
  let mode = 'semantic';
  let maxDuration = Infinity;
  let search = searchVideos(input.value);
  let selected = search.results[0]?.id ?? null;

  function updateMenu() {
    app.dataset.menuOpen = String(menuOpen);
    menuToggle.setAttribute('aria-expanded', String(menuOpen));
    menuToggle.setAttribute('aria-label', menuOpen ? 'Свернуть меню' : 'Развернуть меню');
  }

  function display(focusKey = null) {
    workspace.innerHTML = renderWorkspace(search, selected, maxDuration);
    const browsing = view === 'catalog';
    root.querySelector('.semantic-mode-tabs').hidden = browsing;
    workspace.setAttribute('role', browsing ? 'region' : 'tabpanel');
    if (browsing) { workspace.removeAttribute('aria-labelledby'); workspace.setAttribute('aria-label', 'Каталог видео'); }
    else { workspace.removeAttribute('aria-label'); workspace.setAttribute('aria-labelledby', mode === 'semantic' ? 'semantic-tab-meaning' : 'semantic-tab-words'); }
    root.querySelectorAll('[data-semantic-mode]').forEach(button => {
      const active = button.dataset.semanticMode === mode;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    root.querySelector('[data-semantic-clear]').hidden = !input.value;
    root.querySelectorAll('[data-semantic-nav]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.semanticNav === activeNav)));
    status.textContent = `${browsing ? 'Каталог видео' : mode === 'semantic' ? 'Поиск по смыслу' : 'Поиск по словам'}. Найдено: ${videoCount(search.results.length)}.`;
    if (focusKey) root.querySelector(focusKey)?.focus({ preventScroll: true });
  }

  function runSearch(focusKey = null) {
    view = 'search';
    if (input.value.trim()) lastQuery = input.value;
    search = searchVideos(input.value, { mode, maxDuration });
    selected = search.results[0]?.id ?? null;
    display(focusKey);
  }

  root.querySelector('[data-semantic-form]').addEventListener('submit', event => { event.preventDefault(); activeNav = 'search'; runSearch(); });
  input.addEventListener('search', () => { if (!input.value) { activeNav = 'search'; runSearch(); } });
  input.addEventListener('input', () => { root.querySelector('[data-semantic-clear]').hidden = !input.value; });
  root.addEventListener('click', event => {
    const suggestion = event.target.closest('[data-semantic-suggestion]');
    if (suggestion) { const index = Number(suggestion.dataset.semanticSuggestion); input.value = searchSuggestions[index].query; activeNav = ['music', 'money', 'travel'][index]; runSearch(); }
    const tab = event.target.closest('[data-semantic-mode]');
    if (tab) { mode = tab.dataset.semanticMode; activeNav = 'search'; runSearch(); }
    if (event.target.closest('[data-semantic-menu]')) { menuOpen = !menuOpen; updateMenu(); }
    if (event.target.closest('[data-semantic-clear]')) { input.value = ''; activeNav = 'search'; runSearch(); input.focus({ preventScroll: true }); }
    const nav = event.target.closest('[data-semantic-nav]');
    if (nav) {
      activeNav = nav.dataset.semanticNav;
      if (activeNav === 'catalog') {
        if (input.value.trim()) lastQuery = input.value;
        view = 'catalog'; input.value = ''; search = browseVideos(maxDuration); selected = search.results[0]?.id ?? null; display();
      } else {
        const item = navigation.find(item => item.id === activeNav);
        input.value = activeNav === 'search' ? lastQuery : searchSuggestions[item.suggestion].query;
        if (activeNav !== 'search') mode = 'semantic';
        runSearch();
      }
      if (compactMenu.matches) {
        const restoreFocus = menuOpen;
        menuOpen = false;
        updateMenu();
        if (restoreFocus) menuToggle.focus({ preventScroll: true });
      }
    }
    const result = event.target.closest('[data-semantic-video]');
    if (result) {
      selected = result.dataset.semanticVideo;
      root.querySelectorAll('[data-semantic-video]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.semanticVideo === selected)));
      root.querySelector('[data-semantic-explanation]').innerHTML = renderExplanation(search, selected);
      status.textContent = `Выбрано: ${search.results.find(video => video.id === selected).title}. Объяснение обновлено.`;
    }
    if (menuOpen && innerWidth <= 640 && event.target.closest('.semantic-app-main')) { menuOpen = false; updateMenu(); }
  });
  root.addEventListener('change', event => {
    if (!event.target.matches('[data-semantic-duration]')) return;
    maxDuration = event.target.value === 'all' ? Infinity : Number(event.target.value);
    if (view === 'catalog') { search = browseVideos(maxDuration); selected = search.results[0]?.id ?? null; display('[data-semantic-duration]'); }
    else runSearch('[data-semantic-duration]');
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuOpen) { event.preventDefault(); menuOpen = false; updateMenu(); menuToggle.focus({ preventScroll: true }); return; }
    const tab = event.target.closest('[data-semantic-mode]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    mode = ['ArrowRight', 'End'].includes(event.key) ? 'words' : 'semantic';
    activeNav = 'search';
    runSearch(`[data-semantic-mode="${mode}"]`);
  });
  compactMenu.addEventListener('change', () => { menuOpen = !compactMenu.matches; updateMenu(); });
  updateMenu();
}
