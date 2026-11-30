import example from './data/apple-video-demo.json';
import { escapeHtml } from './utils.js';

const symbols = {
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4m-4 6h4M17 9h4m-4 6h4"/><path d="m10 9 5 3-5 3Z"/>',
  audio: '<path d="M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4"/>',
  text: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10m-10 4h6"/>',
  vision: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><rect x="7" y="7" width="10" height="10" rx="2"/>',
  merge: '<path d="M4 4v4c0 3 8 1 8 6m0-12v12m8-10v4c0 3-8 1-8 6m0 0v8m-4-4 4 4 4-4"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;

// Connectors are decorative; reading order in the HTML carries the complete process.
const connector = (kind = 'single') => `<div class="video-flow-connector video-flow-connector--${kind}" aria-hidden="true"><svg viewBox="0 0 600 34" preserveAspectRatio="none">${kind === 'split'
  ? '<path d="M300 0v12H100v17m200-17v17m0-17h200v17"/><path class="flow-arrow" d="m96 25 4 4 4-4m192 0 4 4 4-4m192 0 4 4 4-4"/>'
  : kind === 'merge'
    ? '<path d="M100 0v12h400V0m-200 12v17"/><path class="flow-arrow" d="m296 25 4 4 4-4"/>'
    : '<path d="M300 0v29"/><path class="flow-arrow" d="m296 25 4 4 4-4"/>'}</svg></div>`;

export function renderVideoCaseProcess() {
  const output = ['brand', 'advertised_object', 'key_benefits'].map(id => example.features.find(feature => feature.id === id));
  const channels = [
    { key: 'audio', title: 'Аудио', method: 'Транскрибация', description: 'Распознавание речи в звуковой дорожке.', output: 'Текст речи' },
    { key: 'text', title: 'Текст в кадре', method: 'OCR', description: 'Чтение надписей и названий на экране.', output: 'Экранный текст' },
    { key: 'vision', title: 'Видеоряд', method: 'Компьютерное зрение', description: 'Выделение логотипов и визуальных объектов.', output: 'Логотипы и объекты' },
  ];
  return `<aside class="case-process" aria-labelledby="video-process-title">
    <figure class="video-case-flow">
      <figcaption class="video-flow-heading"><span>Схема сервиса</span><h3 id="video-process-title">Как ролик становится данными</h3></figcaption>
      <div class="video-flow-input">
        <div class="video-flow-source-image"><img src="${example.poster}" width="320" height="180" alt="Кадр рекламного ролика Don’t Blink" /><span aria-hidden="true">${icon('film')}</span></div>
        <div><span class="video-flow-label">Входные данные</span><h4>Рекламный видеоролик</h4><p>Видеоряд и звуковая дорожка</p><small>Пример: Apple, Don’t Blink</small></div>
      </div>
      ${connector('split')}
      <div class="video-flow-processing" role="group" aria-label="Извлечение сигналов"><ul class="video-flow-channels">${channels.map(channel => `<li class="video-flow-channel video-flow-channel--${channel.key}"><div class="video-flow-channel-title">${icon(channel.key)}<h4>${channel.title}</h4></div><strong>${channel.method}</strong><p>${channel.description}</p><div class="video-flow-channel-output"><span>На выходе</span>${channel.output}</div></li>`).join('')}</ul></div>
      ${connector('merge')}
      <div class="video-flow-fusion">${icon('merge')}<div><h4>Объединение сигналов</h4><p>Речь, надписи и объекты сопоставляются, чтобы сформировать общее описание содержания рекламы.</p></div></div>
      ${connector()}
      <div class="video-flow-result"><header><div><span class="video-flow-label">Результат обработки</span><h4>Карточка рекламного ролика</h4></div><strong>40–50<span>бизнес-признаков</span></strong></header><dl>${output.map(feature => `<div><dt>${escapeHtml(feature.label)}</dt><dd>${escapeHtml(feature.value)}</dd></div>`).join('')}</dl><p class="video-flow-other-fields">Также: тематика, формат, целевая аудитория и другие признаки.</p></div>
    </figure>
  </aside>`;
}
