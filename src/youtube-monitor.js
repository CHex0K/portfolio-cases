import { escapeHtml } from './utils.js';
import { youtubeIntegration as integration, videoTimestamp } from './data/youtube-integration.js';

const playIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m9 5 11 7-11 7z"/></svg>';
const pauseIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>';
const interval = `${videoTimestamp(integration.start)}–${videoTimestamp(integration.end)}`;

export function renderYoutubeMonitor(project) {
  const position = integration.start / integration.sourceDuration * 100;
  const width = (integration.end - integration.start) / integration.sourceDuration * 100;
  return `<section class="chapter case-slot youtube-monitor" id="${project.slug}" style="--scene:11" aria-labelledby="title-${project.slug}">
    <div class="youtube-monitor-world">
      <div class="youtube-monitor-copy">
        <h3 id="title-${project.slug}">Реклама <br />в YouTube.</h3>
        <p>Собираю ролики и нахожу рекламные интеграции: какой бренд, что рекламируют и в какой момент.</p>
        <button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button>
      </div>
      <div class="youtube-monitor-device">
      <picture class="youtube-monitor-scenery" aria-hidden="true"><img src="/images/youtube-monitor-desktop.webp" srcset="/images/youtube-monitor-desktop-1200.webp 1200w, /images/youtube-monitor-desktop.webp 1659w" sizes="100vw" width="1659" height="948" alt="" loading="lazy" decoding="async" /></picture>
      <section class="youtube-console" aria-label="Результат обнаружения рекламы в ролике MrBeast">
        <header class="youtube-console-header"><span class="youtube-console-name"><svg viewBox="0 0 24 18" aria-hidden="true"><rect width="24" height="18" rx="5" fill="#e95c4e"/><path d="m10 5 6 4-6 4z" fill="#fff"/></svg> Поиск интеграций</span><span class="youtube-detected">Интеграция найдена</span></header>
        <div class="youtube-console-body">
          <div class="youtube-viewer">
            <div class="youtube-source"><span class="youtube-channel-avatar" aria-hidden="true">M</span><div><strong>${integration.channel}</strong><span title="${escapeHtml(integration.title)}">${escapeHtml(integration.title)}</span></div><span class="youtube-source-duration">${videoTimestamp(integration.sourceDuration)}</span></div>
            <div class="youtube-clip"><video controls playsinline preload="none" poster="${integration.poster}" aria-label="Интеграция PRIME, ${interval} исходного ролика" data-integration-video><source src="${integration.clip}" type="video/mp4" /></video></div>
            <div class="youtube-clip-caption"><span>Фрагмент <strong>${interval}</strong></span><span><output data-integration-clock>${videoTimestamp(integration.start)}</output> / ${videoTimestamp(integration.end)}</span></div>
            <div class="youtube-source-timeline">
              <div class="youtube-timeline-title"><span>Весь ролик</span><button type="button" data-integration-seek="0">PRIME <strong>${interval}</strong></button></div>
              <div class="youtube-timeline-track" aria-hidden="true"><span style="left:${position}%;width:${width}%"></span></div>
              <div class="youtube-timeline-ticks" aria-hidden="true"><span>00:00</span><span>06:30</span><span>12:59</span><span>19:29</span><span>25:59</span></div>
            </div>
          </div>
          <aside class="youtube-finding" aria-label="Найденная рекламная интеграция" data-lenis-prevent>
            <div class="youtube-finding-heading"><span>Рекламируемый бренд</span><h4>${integration.brand}</h4><span class="youtube-format">${integration.format}</span></div>
            <dl class="youtube-finding-facts"><div><dt>Рекламный объект</dt><dd>${integration.product}<span>${integration.category}</span></dd></div><div class="youtube-interval-fact"><dt>Интервал в ролике</dt><dd>${interval}<span>${integration.end - integration.start} сек.</span></dd></div></dl>
            <div class="youtube-evidence-heading">Почему это реклама</div>
            <div class="youtube-evidence">${integration.evidence.map((item, index) => `<button class="youtube-evidence-item" type="button" data-integration-seek="${item.time - integration.start}" data-evidence-index="${index}" aria-label="${item.title}, перейти к ${videoTimestamp(item.time)}"><img src="${item.image}" width="480" height="270" alt="" loading="lazy" /><span><strong>${item.title}</strong><span>${item.detail}</span></span><time>${videoTimestamp(item.time)}</time></button>`).join('')}</div>
          </aside>
        </div>
        <footer class="youtube-console-footer"><button class="youtube-play" type="button" data-integration-play>${playIcon}<span>Смотреть интеграцию</span></button><p role="status" aria-live="polite" data-integration-status></p><a href="https://www.youtube.com/watch?v=${integration.videoId}&t=${integration.start}s" target="_blank" rel="noopener noreferrer">Ролик на YouTube</a></footer>
      </section>
      </div>
    </div>
  </section>`;
}

export function initYoutubeMonitor() {
  const root = document.querySelector('.youtube-monitor');
  if (!root) return;
  const video = root.querySelector('[data-integration-video]');
  const playButton = root.querySelector('[data-integration-play]');
  const clock = root.querySelector('[data-integration-clock]');
  const status = root.querySelector('[data-integration-status]');
  const evidence = [...root.querySelectorAll('[data-evidence-index]')];
  let seekIntent = 0;
  let ready = null;
  video.volume = .05;

  function setPlaybackState() {
    const playing = !video.paused && !video.ended;
    playButton.innerHTML = `${playing ? pauseIcon : playIcon}<span>${playing ? 'Пауза' : video.ended ? 'Смотреть ещё раз' : 'Смотреть интеграцию'}</span>`;
    playButton.setAttribute('aria-label', playing ? 'Поставить фрагмент на паузу' : 'Воспроизвести рекламную интеграцию');
  }

  function updateTime() {
    clock.value = videoTimestamp(Math.min(integration.end, integration.start + video.currentTime));
    const current = integration.start + video.currentTime;
    const index = integration.evidence.findLastIndex(item => current >= item.time);
    evidence.forEach((button, itemIndex) => {
      if (itemIndex === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function ensureMetadata() {
    if (video.readyState >= 1) return Promise.resolve();
    if (ready) return ready;
    ready = new Promise((resolve, reject) => {
      const clean = () => {
        video.removeEventListener('loadedmetadata', loaded);
        video.removeEventListener('error', failed);
        video.querySelector('source').removeEventListener('error', failed);
        ready = null;
      };
      const loaded = () => { clean(); resolve(); };
      const failed = () => { clean(); reject(new Error('Video metadata unavailable')); };
      video.addEventListener('loadedmetadata', loaded);
      video.addEventListener('error', failed);
      video.querySelector('source').addEventListener('error', failed);
      video.preload = 'metadata';
      video.load();
    });
    return ready;
  }

  async function startFragment(offset = null) {
    const intent = ++seekIntent;
    status.textContent = '';
    try {
      await ensureMetadata();
      if (intent !== seekIntent) return;
      if (offset !== null) video.currentTime = Math.max(0, Math.min(integration.end - integration.start, offset));
      else if (video.ended) video.currentTime = 0;
      await video.play();
    } catch (error) {
      if (error.name === 'AbortError' || intent !== seekIntent) return;
      status.textContent = 'Не удалось запустить фрагмент. Откройте ролик на YouTube.';
    }
  }

  root.addEventListener('click', event => {
    const seek = event.target.closest('[data-integration-seek]');
    if (seek) startFragment(Number(seek.dataset.integrationSeek));
  });
  playButton.addEventListener('click', () => {
    if (!video.paused) { seekIntent += 1; video.pause(); }
    else startFragment();
  });
  video.addEventListener('timeupdate', updateTime);
  video.addEventListener('seeked', updateTime);
  video.addEventListener('play', setPlaybackState);
  video.addEventListener('pause', setPlaybackState);
  video.addEventListener('ended', () => { setPlaybackState(); status.textContent = 'Фрагмент завершён.'; });
  video.addEventListener('error', () => { status.textContent = 'Видео недоступно. Откройте исходный ролик на YouTube.'; });

  const pause = () => { seekIntent += 1; video.pause(); };
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || entry.intersectionRatio < .01) pause();
    else if (video.preload === 'none') { video.preload = 'metadata'; video.load(); }
  }, { threshold: .01 }).observe(root);
  document.addEventListener('portfolio:chapterchange', event => {
    if (event.detail.id !== root.id) pause();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  document.querySelector('#case-dialog')?.addEventListener('toggle', event => { if (event.newState === 'open') pause(); });
  setPlaybackState();
}
