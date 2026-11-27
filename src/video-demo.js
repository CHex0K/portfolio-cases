import apple from './data/apple-video-demo.json';
import nasa from './data/video-demo.json';
import { escapeHtml } from './utils.js';
import { initRobotEmotions } from './video-robots.js';
import './video-demo.css';

const examples = [apple, nasa];
export const videoDemoDisclosure = 'Из-за подписанного NDA в демо используются другие ролики и признаки. Они показывают принцип работы решения.';
const featureKinds = { observation: 'Наблюдение', interpretation: 'Интерпретация', metadata: 'Метаданные источника' };

export function formatTime(value) {
  const seconds = Math.max(0, Math.floor(Number(value) || 0));
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function featureRows(example) {
  return example.features.map(feature => `
    <li class="analysis-feature" data-feature="${feature.id}">
      <div class="feature-heading"><span>${escapeHtml(feature.label)}</span>${feature.time === null ? '' : `<button type="button" class="evidence-time" data-seek="${feature.time}" aria-label="Показать подтверждение: ${escapeHtml(feature.label)}, ${formatTime(feature.time)}">${formatTime(feature.time)}</button>`}</div>
      <strong>${escapeHtml(feature.value)}</strong>
      <p>${escapeHtml(feature.basis)}</p>
      <span class="feature-kind">${featureKinds[feature.type]}</span>
    </li>
  `).join('');
}

function renderExample(example) {
  const summary = ['brand', 'advertised_object', 'key_benefits'].map(id => example.features.find(feature => feature.id === id));
  const scenes = example.transcriptKind === 'scenes';
  return `
    <div class="analysis-tv"><div class="tv-ui">
    <header class="analysis-toolbar">
      <h3>${escapeHtml(example.title)}</h3>
      <div class="video-examples" role="group" aria-label="Выбрать ролик для разбора">
        ${examples.map(item => `<button type="button" data-video-example="${item.id}" aria-pressed="${item.id === example.id}"><span>${escapeHtml(item.shortLabel)}</span><small>${formatTime(item.duration)}</small></button>`).join('')}
      </div>
    </header>
        <video id="analysis-video" controls playsinline preload="metadata" poster="${example.poster}" width="640" height="360" aria-label="${escapeHtml(example.author)} — ${escapeHtml(example.title)}, со звуком">
          <source src="${example.media}" type="video/mp4" />
          <p>Ваш браузер не поддерживает этот плеер. <a href="${example.media}">Скачать видео</a>.</p>
        </video>
        <p class="video-status visually-hidden" id="video-playback-status" role="status" aria-live="polite">Нажмите воспроизведение</p>
        <div class="tv-keyframes"><span>Ключевые кадры</span><div class="keyframes" role="group" aria-label="Ключевые кадры: нажмите для перехода к моменту">
          ${example.frames.map(frame => `<button class="keyframe" type="button" data-seek="${frame.time}" aria-label="${escapeHtml(frame.label)}, ${formatTime(frame.time)}"><img src="/media/${frame.file}" width="320" height="180" alt="${escapeHtml(frame.label)}" loading="lazy" /><span>${formatTime(frame.time)}</span></button>`).join('')}
        </div></div>
      </div><img class="mobile-device tv-device" src="/images/video-graphite-tv.png" width="764" height="514" alt="" aria-hidden="true" loading="lazy" /></div>
      <aside class="analysis-results" aria-label="Результаты разбора"><div class="tablet-ui">
        <div class="analysis-tabs" role="tablist" aria-label="Вид результата">
          <button type="button" role="tab" id="transcript-tab" aria-controls="transcript-panel" aria-selected="true" tabindex="0" data-analysis-tab="transcript">${scenes ? 'Описание сцен' : 'Транскрипт'}</button>
          <button type="button" role="tab" id="features-tab" aria-controls="features-panel" aria-selected="false" tabindex="-1" data-analysis-tab="features">Признаки <span>${example.features.length}</span></button>
        </div>
        <div id="transcript-panel" class="analysis-panel" role="tabpanel" aria-labelledby="transcript-tab" data-lenis-prevent>
          <div class="transcript-tools"><span id="transcript-language-label">${scenes ? 'Сцены · RU' : 'Перевод речи'}</span><div role="group" aria-label="Язык ${scenes ? 'описания' : 'транскрипта'}"><button type="button" data-transcript-language="ru" aria-label="RU: русский" aria-pressed="true">RU</button><button type="button" data-transcript-language="en" aria-label="EN: English" aria-pressed="false">EN</button></div></div>
          <ol class="transcript-cues" aria-label="${scenes ? 'Описание сцен' : 'Фразы'} с таймкодами"></ol>
          <p class="analysis-hint">${scenes ? 'Краткое описание происходящего, не дословная речь. Нажмите на сцену, чтобы посмотреть её в ролике.' : 'Нажмите на фразу, чтобы воспроизвести её в ролике.'}</p>
        </div>
        <div id="features-panel" class="analysis-panel" role="tabpanel" aria-labelledby="features-tab" data-lenis-prevent hidden><ul class="analysis-features">${featureRows(example)}</ul></div>
        <div class="feature-summary">
          <div class="summary-heading"><h4 class="visually-hidden">Извлечённые признаки</h4><button class="more-features" type="button" data-more-features aria-controls="features-panel" aria-label="Ещё признаки: показать полный список" title="Показать остальные признаки"><span aria-hidden="true">···</span><span class="more-label visually-hidden">Ещё</span></button></div>
          <dl>${summary.map(feature => `<div class="summary-${feature.id}"><dt>${escapeHtml(feature.label)}</dt><dd>${escapeHtml(feature.value)}</dd></div>`).join('')}</dl>
        </div>
      </div><img class="mobile-device tablet-device" src="/images/video-graphite-tablet.png" width="360" height="506" alt="" aria-hidden="true" loading="lazy" /></aside>
  `;
}

export function renderVideoDemo() {
  return `
    <div class="analysis-stage">
      <img class="analysis-film-ribbon" src="/images/video-film-ribbon.png" alt="" loading="lazy" decoding="async" aria-hidden="true" />
      <section class="video-workspace" id="video-workspace" aria-label="Демонстрационный интерфейс видеоаналитики">
        <div class="analysis-contact-shadows" aria-hidden="true"><span class="analysis-contact-shadow analysis-contact-shadow--tv"></span><span class="analysis-contact-shadow analysis-contact-shadow--tablet"></span><span class="analysis-contact-shadow analysis-contact-shadow--tv-left"></span><span class="analysis-contact-shadow analysis-contact-shadow--tv-right"></span><span class="analysis-contact-shadow analysis-contact-shadow--cable"></span></div>
        <div class="analysis-native" data-video-content>${renderExample(examples[0])}</div>
        <img class="video-apparatus" src="/images/video-graphite-hardware-open.png" width="1732" height="908" alt="" loading="lazy" decoding="async" aria-hidden="true" />
        <div class="robot-cast" id="robot-cast" aria-hidden="true">
          <div class="video-robot video-robot--scribe"><img class="mobile-robot" src="/images/video-graphite-note.png" width="316" height="346" alt="" loading="lazy" /><span class="robot-face" data-robot-face="scribe" data-emotion="attentive">(・_・)</span></div>
          <div class="video-robot video-robot--left"><img class="mobile-robot" src="/images/video-graphite-helper-left.png" width="279" height="322" alt="" loading="lazy" /><span class="robot-face" data-robot-face="left" data-emotion="calm">(^_^)</span></div>
          <div class="video-robot video-robot--right"><img class="mobile-robot" src="/images/video-graphite-helper-right.png" width="279" height="324" alt="" loading="lazy" /><span class="robot-face" data-robot-face="right" data-emotion="calm">(•‿•)</span></div>
        </div>
        <button class="robot-motion-control" data-robot-motion type="button" aria-controls="robot-cast" aria-pressed="false" disabled>Включить эмоции</button>
      </section>
    </div>
  `;
}

export function initVideoDemo() {
  const workspace = document.querySelector('#video-workspace');
  if (!workspace) return;
  let example = examples[0];
  let video;
  let list;
  let status;
  let language = 'ru';
  let activeCue = -2;
  let playbackStarted = false;
  let mediaEvents;
  let transcriptResizeObserver;

  function sync() {
    const current = video.currentTime;
    const nextCue = example.cues.findIndex(cue => current >= cue.start && current < cue.end);
    if (nextCue !== activeCue) {
      list.querySelectorAll('button').forEach((button, index) => {
        if (index === nextCue) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
      activeCue = nextCue;
      revealCurrentCue();
    }
    const frameIndex = example.frames.findLastIndex(frame => frame.time <= current + .05);
    workspace.querySelectorAll('.keyframe').forEach((button, index) => button.classList.toggle('is-current', index === frameIndex));
    workspace.querySelectorAll('.analysis-feature').forEach((row, index) => {
      const time = example.features[index].time;
      row.classList.toggle('is-current', time !== null && current + .05 >= time && current < time + 1.7);
    });
  }

  function revealCurrentCue() {
    const panel = workspace.querySelector('#transcript-panel');
    const buttons = list.querySelectorAll('.transcript-cue');
    const current = buttons[activeCue];
    if (!current || panel.hidden || !panel.clientHeight) return;
    const bounds = panel.getBoundingClientRect();
    const toolsHeight = panel.querySelector('.transcript-tools').offsetHeight;
    const cueBounds = current.getBoundingClientRect();
    const visibleTop = bounds.top + toolsHeight + 5;
    const visibleBottom = bounds.bottom - 5;
    if (cueBounds.top >= visibleTop && cueBounds.bottom <= visibleBottom) return;

    // Scroll only the tablet, keeping a complete preceding cue where it fits.
    const previous = buttons[Math.max(0, activeCue - 1)].getBoundingClientRect();
    const available = panel.clientHeight - toolsHeight - 10;
    const groupFits = cueBounds.bottom - previous.top <= available;
    const delta = groupFits
      ? previous.top - visibleTop
      : cueBounds.bottom - visibleBottom;
    panel.scrollTop += delta;
  }

  function renderTranscript() {
    list.innerHTML = example.cues.map(cue => `
      <li><button type="button" class="transcript-cue" data-seek="${cue.start}" data-play="true"><time>${formatTime(cue.start)}</time><span>${escapeHtml(cue[language])}</span></button></li>
    `).join('');
    activeCue = -2;
    sync();
  }

  function mountExample(id, restoreFocus = false) {
    const next = examples.find(item => item.id === id);
    if (!next) return;
    // Retire old event handlers before replacing the media source.
    transcriptResizeObserver?.disconnect();
    mediaEvents?.abort();
    video?.pause();
    example = next;
    language = 'ru';
    playbackStarted = false;
    workspace.querySelector('[data-video-content]').innerHTML = renderExample(example);
    workspace.dataset.analysisView = 'transcript';
    video = workspace.querySelector('video');
    video.volume = 0.05;
    const bounds = workspace.getBoundingClientRect();
    if (bounds.top < innerHeight && bounds.bottom > 0) video.preload = 'auto';
    list = workspace.querySelector('.transcript-cues');
    status = workspace.querySelector('#video-playback-status');
    mediaEvents = new AbortController();
    const options = { signal: mediaEvents.signal };
    video.addEventListener('timeupdate', sync, options);
    video.addEventListener('seeked', () => {
      sync();
      revealCurrentCue();
      if (video.paused) status.textContent = `Кадр ${formatTime(video.currentTime)}`;
    }, options);
    video.addEventListener('playing', () => { playbackStarted = true; status.textContent = 'Воспроизведение'; }, options);
    video.addEventListener('pause', () => { if (playbackStarted && !video.ended) status.textContent = 'Пауза'; }, options);
    video.addEventListener('waiting', () => { status.textContent = video.paused ? 'Подготавливаем кадр…' : 'Загружаем видео…'; }, options);
    video.addEventListener('canplay', () => {
      if (video.paused && status.textContent.endsWith('…')) status.textContent = 'Готово к воспроизведению';
    }, options);
    video.addEventListener('ended', () => { status.textContent = 'Ролик завершён'; }, options);
    video.addEventListener('error', () => { status.textContent = 'Не удалось загрузить видео. Обновите страницу или выберите другой ролик.'; }, options);
    renderTranscript();
    transcriptResizeObserver = new ResizeObserver(revealCurrentCue);
    transcriptResizeObserver.observe(workspace.querySelector('#transcript-panel'));
    if (restoreFocus) workspace.querySelector(`[data-video-example="${id}"]`).focus({ preventScroll: true });
  }

  function seek(time, play) {
    if (!Number.isFinite(time)) return;
    video.currentTime = Math.min(time, Number.isFinite(video.duration) ? video.duration : example.duration);
    sync();
    if (play) {
      const currentVideo = video;
      currentVideo.play().catch(error => {
        if (currentVideo === video && error.name !== 'AbortError') status.textContent = 'Запустите воспроизведение кнопкой в плеере.';
      });
    }
  }

  function selectTab(name, focus = false) {
    workspace.dataset.analysisView = name;
    workspace.querySelectorAll('[data-analysis-tab]').forEach(tab => {
      const selected = tab.dataset.analysisTab === name;
      tab.setAttribute('aria-selected', selected);
      tab.tabIndex = selected ? 0 : -1;
      if (focus && selected) tab.focus({ preventScroll: true });
    });
    workspace.querySelector('#transcript-panel').hidden = name !== 'transcript';
    workspace.querySelector('#features-panel').hidden = name !== 'features';
    if (name === 'transcript') revealCurrentCue();
  }

  workspace.addEventListener('click', event => {
    const choice = event.target.closest('[data-video-example]');
    if (choice) {
      if (choice.dataset.videoExample !== example.id) mountExample(choice.dataset.videoExample, true);
      return;
    }
    const timestamp = event.target.closest('[data-seek]');
    if (timestamp) seek(Number(timestamp.dataset.seek), timestamp.dataset.play === 'true');
    const tab = event.target.closest('[data-analysis-tab]');
    if (tab) selectTab(tab.dataset.analysisTab);
    if (event.target.closest('[data-more-features]')) {
      selectTab('features', true);
      const panel = workspace.querySelector('#features-panel');
      panel.scrollTop = 0;
      if (matchMedia('(max-width: 640px)').matches) panel.scrollIntoView({ behavior: 'instant', block: 'nearest' });
    }
    const translation = event.target.closest('[data-transcript-language]');
    if (translation) {
      language = translation.dataset.transcriptLanguage;
      workspace.querySelectorAll('[data-transcript-language]').forEach(button => button.setAttribute('aria-pressed', button === translation));
      workspace.querySelector('#transcript-language-label').textContent = example.transcriptKind === 'scenes'
        ? `Сцены · ${language.toUpperCase()}` : language === 'ru' ? 'Перевод речи' : 'Оригинальная речь';
      renderTranscript();
    }
  });
  workspace.addEventListener('keydown', event => {
    if (!event.target.closest('.analysis-tabs') || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = workspace.querySelector('[data-analysis-tab][aria-selected="true"]').dataset.analysisTab;
    selectTab(event.key === 'Home' ? 'transcript' : event.key === 'End' ? 'features' : current === 'transcript' ? 'features' : 'transcript', true);
  });
  document.addEventListener('portfolio:chapterchange', event => {
    if (event.detail.id !== 'video') video.pause();
  });
  new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) video.pause();
    else video.preload = 'auto';
  }, { threshold: 0 }).observe(workspace);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  });
  mountExample(example.id);
  initRobotEmotions(workspace);
}
