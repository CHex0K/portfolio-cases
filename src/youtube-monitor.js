import { escapeHtml } from './utils.js';
import { initDrivePlayer, renderDrivePlayer } from './drive-player.js';
import { youtubeIntegration as integration, videoTimestamp } from './data/youtube-integration.js';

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
            <div class="youtube-clip">${renderDrivePlayer('youtube-prime', { title: `Интеграция PRIME, ${interval} исходного ролика`, poster: integration.poster })}</div>
            <div class="youtube-clip-caption"><span>Фрагмент <strong>${interval}</strong></span><span>${integration.end - integration.start} сек.</span></div>
            <div class="youtube-source-timeline">
              <div class="youtube-timeline-title"><span>Весь ролик</span><span class="youtube-integration-label">PRIME <strong>${interval}</strong></span></div>
              <div class="youtube-timeline-track" aria-hidden="true"><span style="left:${position}%;width:${width}%"></span></div>
              <div class="youtube-timeline-ticks" aria-hidden="true"><span>00:00</span><span>06:30</span><span>12:59</span><span>19:29</span><span>25:59</span></div>
            </div>
          </div>
          <aside class="youtube-finding" aria-label="Найденная рекламная интеграция" data-lenis-prevent>
            <div class="youtube-finding-heading"><span>Рекламируемый бренд</span><h4>${integration.brand}</h4><span class="youtube-format">${integration.format}</span></div>
            <dl class="youtube-finding-facts"><div><dt>Рекламный объект</dt><dd>${integration.product}<span>${integration.category}</span></dd></div><div class="youtube-interval-fact"><dt>Интервал в ролике</dt><dd>${interval}<span>${integration.end - integration.start} сек.</span></dd></div></dl>
            <div class="youtube-evidence-heading">Почему это реклама</div>
            <div class="youtube-evidence">${integration.evidence.map(item => `<div class="youtube-evidence-item"><img src="${item.image}" width="480" height="270" alt="" loading="lazy" /><span><strong>${item.title}</strong><span>${item.detail}</span></span><time>${videoTimestamp(item.time)}</time></div>`).join('')}</div>
          </aside>
        </div>
        <footer class="youtube-console-footer"><a href="https://www.youtube.com/watch?v=${integration.videoId}&t=${integration.start}s" target="_blank" rel="noopener noreferrer">Ролик на YouTube</a></footer>
      </section>
      </div>
    </div>
  </section>`;
}

export function initYoutubeMonitor() {
  const root = document.querySelector('.youtube-monitor');
  if (root) initDrivePlayer(root.querySelector('[data-drive-player]'));
}
