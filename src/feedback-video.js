import { initFeedbackRain } from './feedback-rain.js';

const previewUrl = 'https://drive.google.com/file/d/14fYtDX0tuuCPMwi6VKtQwujRsSEW5pfA/preview';

export function renderFeedbackVideo() {
  return `<section class="feedback-video" id="demo-feedback" aria-label="Видео сервиса анализа отзывов">
    <header class="feedback-video-header"><h3>Видео сервиса</h3><span>Анализ отзывов</span></header>
    <div class="feedback-video-player">
      <iframe title="Демонстрация сервиса анализа отзывов" src="about:blank" data-feedback-preview="${previewUrl}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>
    </div>
    <footer class="feedback-video-footer"><span>Демонстрационные отзывы</span><div class="feedback-video-actions"><button type="button" data-feedback-flow-toggle aria-label="Анимация отзывов на фоне" aria-pressed="true" disabled>Пауза фона</button><a href="https://drive.google.com/file/d/14fYtDX0tuuCPMwi6VKtQwujRsSEW5pfA/view" target="_blank" rel="noopener noreferrer">Открыть видео ↗</a></div></footer>
  </section>`;
}

export function initFeedbackVideo() {
  const frame = document.querySelector('[data-feedback-preview]');
  if (!frame) return;
  initFeedbackRain(frame.closest('.chapter-feedback'));
  let visible = false;

  function update() {
    // Drive is cross-origin: unloading its frame stops playback on chapter exit.
    const next = visible && !document.hidden ? previewUrl : 'about:blank';
    if (frame.getAttribute('src') !== next) frame.src = next;
  }

  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    update();
  }).observe(frame.closest('.feedback-video-player'));
  document.addEventListener('visibilitychange', update);
}
