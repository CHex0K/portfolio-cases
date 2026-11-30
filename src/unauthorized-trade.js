import { escapeHtml } from './utils.js';
import { tradeRecordings, tradeRoomLayout } from './data/unauthorized-trade.js';

const clock = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const cameraIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m4 5 14 3-2 8-14-3L4 5Z"/><path d="m18 9 4 1-1 5-4-1M8 15l-1 4H3"/></svg>';
const screenStyle = rectangle => `left:${rectangle.left}px;top:${rectangle.top}px;width:${rectangle.width}px;height:${rectangle.height}px`;

function renderWallMonitors() {
  return `<div class="trade-wall-monitors" role="group" aria-label="Камеры на стене, выберите эпизод">${tradeRecordings.map((recording, index) => `<button type="button" class="trade-wall-monitor" style="${screenStyle(tradeRoomLayout.cameras[recording.id])}" data-trade-record="${recording.id}" aria-pressed="${index === 0}" aria-label="Открыть запись: ${recording.title}"><video muted loop playsinline preload="none" poster="${recording.poster}" data-trade-preview="${recording.id}" data-preview-source="${recording.source}" aria-hidden="true" tabindex="-1"></video><span><b>${recording.number}</b>${recording.title}</span></button>`).join('')}
    <div class="trade-wall-standby" style="${screenStyle(tradeRoomLayout.standby)}" aria-hidden="true"><svg viewBox="0 0 48 40" fill="none" stroke="currentColor" stroke-width="2"><path d="M29 11H7v20h26V17l9-5v18l-9-5M5 36 42 3"/></svg></div></div>`;
}

function renderMoments(recording) {
  return recording.moments.map((moment, index) => `<button type="button" data-trade-moment="${index}" aria-label="Ключевой кадр ${index + 1}, ${clock(moment.time)}"><img src="${moment.image}" alt="" width="934" height="702" loading="lazy" /><span>${clock(moment.time)}</span></button>`).join('');
}

function renderObservation(recording) {
  return `<div class="trade-detail-heading"><span class="trade-kicker">Объект в кадре</span><span class="trade-rectangle-key" aria-hidden="true"></span></div>
    <figure class="trade-detail"><img src="${recording.detail}" alt="Увеличенная область: ${escapeHtml(recording.object)}. Исходная красная рамка алгоритма." width="360" height="360" loading="lazy" /><figcaption>${recording.detailCaption}</figcaption></figure>
    <h5>${recording.object}</h5><p>${recording.description}</p>`;
}

export function renderUnauthorizedTrade(project) {
  const recording = tradeRecordings[0];
  return `<section class="chapter case-slot trade-detection" id="${project.slug}" data-case-slot="${project.id}" aria-labelledby="title-${project.slug}">
    <div class="trade-world"><div class="trade-room-stage" data-trade-room-stage>
      <img class="trade-room-plate" src="${tradeRoomLayout.image}" alt="" width="1672" height="941" loading="lazy" />
      <div class="trade-case-copy"><h3 id="title-${project.slug}">Выявление <br />уличной торговли.</h3><p>Нахожу объекты на записях уличных камер, чтобы выделить эпизоды возможной несанкционированной торговли для проверки.</p><button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button></div>
      ${renderWallMonitors()}
      <div class="trade-console" style="${screenStyle(tradeRoomLayout.console)}">
        <header class="trade-console-header"><div>${cameraIcon}<strong>Уличные камеры</strong></div><div class="trade-current-camera"><span class="trade-camera-id" data-trade-camera-id>01</span><h4 data-trade-title>${recording.title}</h4><span data-trade-light>${recording.light}</span></div></header>
        <div class="trade-console-body">
          <div class="trade-monitor">
            <div class="trade-video-wrap"><video controls playsinline preload="metadata" poster="${recording.poster}" aria-label="${recording.title}: запись работы алгоритма обнаружения объектов" data-trade-video><source src="${recording.source}" type="video/mp4" /></video><p class="trade-media-error" data-trade-error hidden>Не удалось загрузить видео. <a href="${recording.source}" data-trade-direct>Открыть файл</a></p></div>
            <div class="trade-frame-strip"><div class="trade-strip-heading"><span>Ключевые кадры</span><span data-trade-playback>Нажмите воспроизведение</span></div><div class="trade-moments" data-trade-moments>${renderMoments(recording)}</div></div>
          </div>
          <aside class="trade-inspector" aria-label="Эпизоды и обнаруженный объект" data-lenis-prevent>
            <div class="trade-recordings"><span class="trade-kicker">Эпизоды</span><div role="group" aria-label="Выберите запись">${tradeRecordings.map(item => `<button type="button" data-trade-record="${item.id}" aria-pressed="${item.id === recording.id}"><img src="${item.poster}" alt="" width="934" height="702" loading="lazy" /><span><strong>${item.title}</strong><small>${item.light}, ${clock(item.duration)}</small></span><b aria-hidden="true">${item.number}</b></button>`).join('')}</div></div>
            <div class="trade-observation" data-trade-observation>${renderObservation(recording)}</div>
          </aside>
        </div>
        <footer class="trade-console-footer"><span><i class="trade-rectangle-key" aria-hidden="true"></i>Рамки детекции из исходной записи</span><span data-trade-time>00:00 / ${clock(recording.duration)}</span></footer>
      </div>
    </div></div>
    <p class="visually-hidden" role="status" aria-live="polite" data-trade-status></p>
  </section>`;
}

export function initUnauthorizedTrade() {
  const root = document.querySelector('.trade-detection');
  if (!root) return;
  const video = root.querySelector('[data-trade-video]');
  const status = root.querySelector('[data-trade-status]');
  const source = video.querySelector('source');
  const previews = [...root.querySelectorAll('[data-trade-preview]')];
  let recording = tradeRecordings[0];
  let pendingSeek = null;
  let selectedMoment = -1;
  video.volume = 0.05;

  function fitRoom() {
    if (root.clientWidth <= 1100) return;
    const scale = Math.max(root.clientWidth / tradeRoomLayout.width, root.clientHeight / tradeRoomLayout.height);
    root.style.setProperty('--trade-room-scale', scale);
    root.style.setProperty('--trade-room-top', `${Math.max(0, 92 - tradeRoomLayout.cameras.embankment.top * scale)}px`);
    root.style.setProperty('--trade-screen-unit', `${1 / scale}px`);
  }

  function pausePreviews() {
    previews.forEach(preview => preview.pause());
  }

  function syncSelectedPreview() {
    const preview = previews.find(item => item.dataset.tradePreview === recording.id);
    if (preview?.readyState >= 1) preview.currentTime = Math.min(video.currentTime, preview.duration || recording.duration);
  }

  function playPreviews() {
    previews.forEach(preview => {
      if (!preview.getAttribute('src')) preview.src = preview.dataset.previewSource;
      preview.muted = true;
      // Preview decoding is optional; the actual source poster remains the fallback.
      preview.play().catch(error => {
        if (error.name !== 'AbortError' && error.name !== 'NotAllowedError') console.warn('Не удалось запустить обзор камеры:', error.message);
      });
    });
    syncSelectedPreview();
  }

  function updatePlayback() {
    const duration = Number.isFinite(video.duration) ? video.duration : recording.duration;
    root.querySelector('[data-trade-time]').textContent = `${clock(video.currentTime)} / ${clock(duration)}`;
    root.querySelector('[data-trade-playback]').textContent = video.ended ? 'Просмотр завершён' : video.paused ? (video.currentTime > 0 ? 'Пауза' : 'Нажмите воспроизведение') : 'Воспроизведение';
  }

  function chooseRecording(id) {
    const next = tradeRecordings.find(item => item.id === id);
    if (!next || next === recording) return;
    video.pause();
    recording = next;
    pendingSeek = null;
    selectedMoment = -1;
    video.poster = recording.poster;
    video.setAttribute('aria-label', `${recording.title}: запись работы алгоритма обнаружения объектов`);
    source.src = recording.source;
    root.querySelector('[data-trade-direct]').href = recording.source;
    root.querySelector('[data-trade-error]').hidden = true;
    root.querySelector('[data-trade-title]').textContent = recording.title;
    root.querySelector('[data-trade-camera-id]').textContent = recording.number;
    root.querySelector('[data-trade-light]').textContent = recording.light;
    root.querySelector('[data-trade-observation]').innerHTML = renderObservation(recording);
    root.querySelector('[data-trade-moments]').innerHTML = renderMoments(recording);
    root.querySelectorAll('[data-trade-record]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tradeRecord === recording.id)));
    video.load();
    updatePlayback();
    status.textContent = `Выбрана запись: ${recording.title}. ${recording.object}.`;
  }

  function seekMoment(index) {
    const moment = recording.moments[index];
    if (!moment) return;
    video.pause();
    selectedMoment = index;
    root.querySelectorAll('[data-trade-moment]').forEach(button => button.setAttribute('aria-current', String(Number(button.dataset.tradeMoment) === index)));
    if (video.readyState >= 1) video.currentTime = moment.time;
    else pendingSeek = moment.time;
    status.textContent = `${recording.title}, ключевой кадр ${index + 1}, ${clock(moment.time)}.`;
  }

  root.addEventListener('click', event => {
    const picker = event.target.closest('[data-trade-record]');
    if (picker) chooseRecording(picker.dataset.tradeRecord);
    const moment = event.target.closest('[data-trade-moment]');
    if (moment) seekMoment(Number(moment.dataset.tradeMoment));
  });
  video.addEventListener('loadedmetadata', () => {
    if (pendingSeek !== null) {
      video.currentTime = pendingSeek;
      pendingSeek = null;
    }
    updatePlayback();
  });
  for (const name of ['timeupdate', 'seeked', 'play', 'pause', 'ended']) video.addEventListener(name, updatePlayback);
  video.addEventListener('play', () => {
    playPreviews();
    if (selectedMoment !== -1) {
      root.querySelectorAll('[data-trade-moment]').forEach(button => button.removeAttribute('aria-current'));
      selectedMoment = -1;
    }
  });
  video.addEventListener('pause', pausePreviews);
  video.addEventListener('ended', pausePreviews);
  video.addEventListener('seeked', syncSelectedPreview);
  previews.forEach(preview => preview.addEventListener('loadedmetadata', () => {
    if (preview.dataset.tradePreview === recording.id) syncSelectedPreview();
    if (video.paused) preview.pause();
  }));
  video.addEventListener('error', () => { root.querySelector('[data-trade-error]').hidden = false; });
  new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) video.pause();
  }, { threshold: 0.05 }).observe(root.querySelector('.trade-console'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  new ResizeObserver(fitRoom).observe(root);
  fitRoom();
  updatePlayback();
}
