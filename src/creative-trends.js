import { escapeHtml } from './utils.js';
import { creativeTrends, trendFilters, trendFrequency } from './data/creative-trends.js';
import { renderTrendFeed, initTrendFeed } from './trend-feed.js';
import { renderTrendHistory, trendHistory } from './trend-history.js';

const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7z" fill="currentColor"/></svg>';
const bookmarkIcon = '<svg viewBox="0 0 20 22" fill="none" aria-hidden="true"><path d="M4 2h12v18l-6-4-6 4z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat('ru-RU');
const compact = new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 });
const storageKey = 'portfolio-trend-references';

const timestamp = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

function renderReferences(filter = 'all', selected = creativeTrends[0].id) {
  return creativeTrends.filter(record => filter === 'all' || record.category === filter).map(record => `<button type="button" class="trend-reference" data-trend-reference="${record.id}" aria-pressed="${record.id === selected}" aria-label="Выбрать ролик: ${escapeHtml(record.title)}">
    <span class="trend-reference-image"><img src="${record.poster}" alt="" width="240" height="320" loading="lazy" decoding="async" style="object-position:${record.position}" /><span class="trend-reference-play">${playIcon}</span><span class="trend-reference-duration">${timestamp(record.duration)}</span></span>
    <span class="trend-reference-title">${escapeHtml(record.title)}</span>
  </button>`).join('');
}

function renderSource(record) {
  const snapshot = record.snapshotDate.split('-').reverse().join('.');
  return `<div class="trend-source-author"><strong>${escapeHtml(record.author)}</strong><span>${timestamp(record.duration)}</span></div>
    <p class="trend-source-metrics" title="Просмотры и лайки по Revid на ${snapshot}"><span>${compact.format(record.views)} просмотров</span><span>♡ ${compact.format(record.likes)}</span></p>
    <div class="trend-source-links"><a href="${escapeHtml(record.sourceUrl)}" target="_blank" rel="noopener noreferrer">TikTok</a><a href="${escapeHtml(record.statisticsSource)}" target="_blank" rel="noopener noreferrer">Revid <time datetime="${record.snapshotDate}">${snapshot}</time></a></div>`;
}

export function renderCreativeTrends(project) {
  const record = creativeTrends[0];
  const frequency = trendFrequency(record);
  return `<section class="chapter case-slot creative-trends" id="${project.slug}" style="--scene:13" aria-labelledby="title-${project.slug}" data-selected-trend="${record.id}">
    ${renderTrendFeed()}
    <div class="creative-trends-world">
      <picture class="creative-trends-scenery" aria-hidden="true"><img src="/images/creative-trends-wall.webp" srcset="/images/creative-trends-wall-1200.webp 1200w, /images/creative-trends-wall.webp 1670w" sizes="100vw" width="1670" height="941" alt="" loading="lazy" decoding="async" /></picture>
      <div class="creative-trends-copy">
        <h3 id="title-${project.slug}">Трендовые <br />ролики.</h3>
        <p>Собираю ролики, объясняю повторяющиеся приёмы и сравниваю их распространение.</p>
        <button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button>
      </div>
      <div class="creative-trends-board" role="region" aria-label="Подборка роликов и анализ трендов">
        <span class="trend-board-screw trend-board-screw--tl" aria-hidden="true"></span><span class="trend-board-screw trend-board-screw--tr" aria-hidden="true"></span><span class="trend-board-screw trend-board-screw--bl" aria-hidden="true"></span><span class="trend-board-screw trend-board-screw--br" aria-hidden="true"></span>
        <div class="trend-toolbar"><h4>Подборка</h4><div class="trend-filters" role="group" aria-label="Тематика роликов">${trendFilters.map(filter => `<button type="button" data-trend-filter="${filter.id}" aria-pressed="${filter.id === 'all'}">${filter.label}</button>`).join('')}</div></div>
        <div class="trend-stage">
          <article class="trend-selected-card">
            <div class="trend-player">
              <video data-trend-video controls playsinline preload="none" poster="${record.poster}" src="${record.video}" aria-label="${escapeHtml(record.title)}" style="--video-position:${record.position}"></video>
              <span class="trend-video-source">${record.source}</span>
              <button class="trend-save" type="button" data-trend-save aria-pressed="false" aria-label="Сохранить выбранный ролик">${bookmarkIcon}<span>Сохранить</span></button>
              <button class="trend-main-play" type="button" data-trend-play aria-label="Воспроизвести выбранный ролик">${playIcon}</button>
            </div>
            <div class="trend-keyframes" role="group" aria-label="Ключевые кадры ролика">${record.frames.slice(0, 2).map((time, index) => `<button type="button" data-trend-frame="${index}" aria-label="Открыть ключевой кадр ${timestamp(time)}"><img src="${record.frameImages[index]}" alt="" width="240" height="140" loading="lazy" decoding="async" /><span>${timestamp(time)}</span></button>`).join('')}</div>
            <div class="trend-selected-label" data-trend-source>${renderSource(record)}</div>
          </article>
          <div class="trend-reference-list" role="group" aria-label="Ролики в подборке">${renderReferences()}</div>
          <article class="trend-analysis" aria-labelledby="trend-analysis-title">
            <div class="trend-analysis-explanation"><h4 id="trend-analysis-title">${escapeHtml(record.trend)}</h4><p data-trend-explanation>${escapeHtml(record.explanation)}</p><button class="trend-interval" type="button" data-trend-interval>В ролике: <span>${timestamp(record.interval[0])}–${timestamp(record.interval[1])}</span></button></div>
            <div class="trend-frequency">
              <div class="trend-frequency-numbers"><button type="button" class="trend-period" data-trend-period aria-label="Показать все годы публикации">Все годы</button><p data-trend-frequency-count>${integer.format(frequency.found)} из ${integer.format(frequency.total)} роликов</p><strong data-trend-frequency-share>${percent.format(frequency.share)}</strong></div>
              <div class="trend-chart" data-trend-chart>${renderTrendHistory(record)}</div>
            </div>
          </article>
        </div>
        <p class="trend-error" data-trend-error role="status" hidden></p>
      </div>
    </div>
    <button class="trend-feed-control" type="button" data-trend-feed-toggle aria-pressed="true" aria-label="Анимация лент на фоне" disabled>Пауза фона</button>
    <p class="visually-hidden" data-trend-status role="status" aria-live="polite"></p>
  </section>`;
}

export function initCreativeTrends() {
  const root = document.querySelector('.creative-trends');
  if (!root) return;
  initTrendFeed(root);
  const video = root.querySelector('[data-trend-video]');
  const references = root.querySelector('.trend-reference-list');
  const chart = root.querySelector('[data-trend-chart]');
  const status = root.querySelector('[data-trend-status]');
  const error = root.querySelector('[data-trend-error]');
  const save = root.querySelector('[data-trend-save]');
  let selected = creativeTrends[0];
  let selectedYear = null;
  let filter = 'all';
  let visible = false;
  let revision = 0;
  let pendingSeek = null;
  let saved = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(stored)) saved = new Set(stored.filter(id => creativeTrends.some(record => record.id === id)));
  } catch { /* Selection remains usable if browser storage is unavailable. */ }

  function updateSaved() {
    const active = saved.has(selected.id);
    save.setAttribute('aria-pressed', String(active));
    save.setAttribute('aria-label', active ? 'Убрать ролик из сохранённых' : 'Сохранить выбранный ролик');
    save.querySelector('span').textContent = active ? 'Сохранено' : 'Сохранить';
  }

  function updateFrequency() {
    const frequency = trendFrequency(selected, selectedYear);
    root.querySelector('[data-trend-period]').textContent = selectedYear === null ? 'Все годы' : selectedYear;
    root.querySelector('[data-trend-frequency-count]').textContent = `${integer.format(frequency.found)} из ${integer.format(frequency.total)} роликов`;
    root.querySelector('[data-trend-frequency-share]').textContent = percent.format(frequency.share);
    chart.querySelectorAll('[data-trend-year]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.trendYear) === selectedYear)));
    const history = trendHistory(selected);
    chart.querySelector('[data-trend-year-readout]').textContent = selectedYear === null
      ? `Максимум: ${history.peak.found} роликов в ${history.peak.year}`
      : `${selectedYear}: ${frequency.found} из ${frequency.total} роликов в подборке`;
  }

  function pause() {
    revision += 1;
    pendingSeek = null;
    video.pause();
  }

  function select(record) {
    pause();
    selected = record;
    selectedYear = null;
    error.hidden = true;
    root.dataset.selectedTrend = record.id;
    video.src = record.video;
    video.poster = record.poster;
    video.setAttribute('aria-label', record.title);
    video.style.setProperty('--video-position', record.position);
    video.preload = visible ? 'metadata' : 'none';
    video.load();
    root.querySelector('#trend-analysis-title').textContent = record.trend;
    root.querySelector('[data-trend-explanation]').textContent = record.explanation;
    root.querySelector('[data-trend-interval] span').textContent = `${timestamp(record.interval[0])}–${timestamp(record.interval[1])}`;
    root.querySelector('[data-trend-source]').innerHTML = renderSource(record);
    root.querySelectorAll('[data-trend-frame]').forEach((button, index) => {
      button.querySelector('img').src = record.frameImages[index];
      button.querySelector('span').textContent = timestamp(record.frames[index]);
      button.setAttribute('aria-label', `Открыть ключевой кадр ${timestamp(record.frames[index])}`);
    });
    references.querySelectorAll('[data-trend-reference]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.trendReference === record.id)));
    chart.innerHTML = renderTrendHistory(record);
    updateFrequency();
    updateSaved();
    status.textContent = `${record.title}. ${record.trend}. ${record.explanation}`;
  }

  async function play() {
    const token = revision;
    try {
      await video.play();
      if (token !== revision) video.pause();
    } catch (failure) {
      if (token !== revision || failure.name === 'AbortError') return;
      error.textContent = 'Не удалось запустить видео. Нажмите воспроизведение ещё раз.';
      error.hidden = false;
    }
  }

  function seekAndPlay(time) {
    error.hidden = true;
    if (video.readyState < 1) {
      pendingSeek = { time, revision };
      video.preload = 'metadata';
      video.load();
    } else {
      video.currentTime = Math.min(time, Math.max(0, video.duration - .05));
      play();
    }
  }

  root.addEventListener('click', event => {
    const filterButton = event.target.closest('[data-trend-filter]');
    if (filterButton) {
      filter = filterButton.dataset.trendFilter;
      root.querySelectorAll('[data-trend-filter]').forEach(button => button.setAttribute('aria-pressed', String(button === filterButton)));
      const candidates = creativeTrends.filter(record => filter === 'all' || record.category === filter);
      references.innerHTML = renderReferences(filter, selected.id);
      if (!candidates.includes(selected)) select(candidates[0]);
      return;
    }
    const reference = event.target.closest('[data-trend-reference]');
    if (reference) {
      const record = creativeTrends.find(item => item.id === reference.dataset.trendReference);
      if (record.id !== selected.id) select(record);
      return;
    }
    const year = event.target.closest('[data-trend-year]');
    if (year || event.target.closest('[data-trend-period]')) {
      selectedYear = year ? Number(year.dataset.trendYear) : null;
      updateFrequency();
      const frequency = trendFrequency(selected, selectedYear);
      status.textContent = `${selected.formatLabel}. ${selectedYear ?? 'Все годы'}: ${frequency.found} из ${frequency.total} роликов, ${percent.format(frequency.share)}.`;
    }
    if (event.target.closest('[data-trend-save]')) {
      if (saved.has(selected.id)) saved.delete(selected.id); else saved.add(selected.id);
      updateSaved();
      try { localStorage.setItem(storageKey, JSON.stringify([...saved])); }
      catch { status.textContent = 'Выбор сохранён на время просмотра страницы.'; return; }
      status.textContent = saved.has(selected.id) ? 'Ролик сохранён в подборку.' : 'Ролик убран из сохранённых.';
    }
    if (event.target.closest('[data-trend-play]')) seekAndPlay(video.ended ? 0 : video.currentTime);
    if (event.target.closest('[data-trend-interval]')) seekAndPlay(selected.interval[0]);
    const frame = event.target.closest('[data-trend-frame]');
    if (frame) seekAndPlay(selected.frames[Number(frame.dataset.trendFrame)]);
  });

  root.addEventListener('keydown', event => {
    const group = event.target.closest('.trend-filters, .trend-reference-list, .trend-timeline-points');
    if (!group || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const buttons = [...group.querySelectorAll('button')];
    const index = buttons.indexOf(event.target.closest('button'));
    if (index < 0) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next].focus({ preventScroll: true });
    buttons[next].click();
  });

  video.volume = .05;
  video.addEventListener('loadedmetadata', () => {
    if (!pendingSeek || pendingSeek.revision !== revision) return;
    const { time } = pendingSeek;
    pendingSeek = null;
    video.currentTime = Math.min(time, Math.max(0, video.duration - .05));
    play();
  });
  const updatePlayback = () => root.classList.toggle('is-trend-playing', !video.paused && !video.ended);
  video.addEventListener('play', updatePlayback);
  video.addEventListener('pause', updatePlayback);
  video.addEventListener('ended', updatePlayback);
  video.addEventListener('error', () => {
    pendingSeek = null;
    error.textContent = 'Видео недоступно. Выберите другой ролик или повторите запуск.';
    error.hidden = false;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) pause();
    else if (video.preload === 'none') { video.preload = 'metadata'; video.load(); }
  }, { threshold: .01 }).observe(root);
  document.addEventListener('portfolio:chapterchange', event => { if (event.detail.id !== root.id) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  document.querySelector('#case-dialog')?.addEventListener('toggle', event => { if (event.newState === 'open') pause(); });
  updateSaved();
}
