import { initFeedbackRain } from './feedback-rain.js';
import { initDrivePlayer, renderDrivePlayer } from './drive-player.js';

export function renderFeedbackVideo() {
  return `<section class="feedback-video" id="demo-feedback" aria-label="Видео сервиса анализа отзывов">
    <header class="feedback-video-header"><h3>Видео сервиса</h3><span>Анализ отзывов</span></header>
    <div class="feedback-video-player">
      ${renderDrivePlayer('feedback', { title: 'Демонстрация сервиса анализа отзывов' })}
    </div>
    <footer class="feedback-video-footer"><div class="feedback-video-actions"><button type="button" data-feedback-flow-toggle aria-label="Анимация отзывов на фоне" aria-pressed="true" disabled>Пауза фона</button><a href="https://drive.google.com/file/d/14fYtDX0tuuCPMwi6VKtQwujRsSEW5pfA/view" target="_blank" rel="noopener noreferrer">Открыть видео</a></div></footer>
  </section>`;
}

export function initFeedbackVideo() {
  const player = document.querySelector('#demo-feedback [data-drive-player]');
  if (!player) return;
  initFeedbackRain(player.closest('.chapter-feedback'));
  initDrivePlayer(player);
}
