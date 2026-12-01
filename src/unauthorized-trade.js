import { escapeHtml } from './utils.js';
import { initDrivePlayer, renderDrivePlayer } from './drive-player.js';
import { tradeRecordings, tradeRoomLayout } from './data/unauthorized-trade.js';

const clock = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const cameraIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m4 5 14 3-2 8-14-3L4 5Z"/><path d="m18 9 4 1-1 5-4-1M8 15l-1 4H3"/></svg>';
const screenStyle = rectangle => `left:${rectangle.left}px;top:${rectangle.top}px;width:${rectangle.width}px;height:${rectangle.height}px`;

function renderWallMonitors() {
  return `<div class="trade-wall-monitors" role="group" aria-label="Камеры на стене, выберите эпизод">${tradeRecordings.map((recording, index) => `<button type="button" class="trade-wall-monitor" style="${screenStyle(tradeRoomLayout.cameras[recording.id])}" data-trade-record="${recording.id}" aria-pressed="${index === 0}" aria-label="Открыть запись: ${recording.title}"><img src="${recording.poster}" data-trade-preview="${recording.id}" alt="" width="934" height="702" loading="eager" /><span><b>${recording.number}</b>${recording.title}</span></button>`).join('')}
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
            <div class="trade-video-wrap">${renderDrivePlayer(recording.id, { title: `${recording.title}: запись работы алгоритма обнаружения объектов`, poster: recording.poster })}</div>
            <div class="trade-frame-strip"><div class="trade-strip-heading"><span>Ключевые кадры</span><span data-trade-playback>Выберите ключевой кадр</span></div><div class="trade-moments" data-trade-moments>${renderMoments(recording)}</div></div>
          </div>
          <aside class="trade-inspector" aria-label="Эпизоды и обнаруженный объект" data-lenis-prevent>
            <div class="trade-recordings"><span class="trade-kicker">Эпизоды</span><div role="group" aria-label="Выберите запись">${tradeRecordings.map(item => `<button type="button" data-trade-record="${item.id}" aria-pressed="${item.id === recording.id}"><img src="${item.poster}" alt="" width="934" height="702" loading="lazy" /><span><strong>${item.title}</strong><small>${item.light}, ${clock(item.duration)}</small></span><b aria-hidden="true">${item.number}</b></button>`).join('')}</div></div>
            <div class="trade-observation" data-trade-observation>${renderObservation(recording)}</div>
          </aside>
        </div>
        <footer class="trade-console-footer"><span><i class="trade-rectangle-key" aria-hidden="true"></i>Рамки детекции из исходной записи</span><span data-trade-time>Длительность ${clock(recording.duration)}</span></footer>
      </div>
    </div></div>
    <p class="visually-hidden" role="status" aria-live="polite" data-trade-status></p>
  </section>`;
}

export function initUnauthorizedTrade() {
  const root = document.querySelector('.trade-detection');
  if (!root) return;
  const player = initDrivePlayer(root.querySelector('[data-drive-player]'));
  const status = root.querySelector('[data-trade-status]');
  let recording = tradeRecordings[0];

  function fitRoom() {
    if (root.clientWidth <= 1100) {
      root.style.setProperty('--trade-player-scale', '1');
      return;
    }
    const scale = Math.max(root.clientWidth / tradeRoomLayout.width, root.clientHeight / tradeRoomLayout.height);
    root.style.setProperty('--trade-room-scale', scale);
    root.style.setProperty('--trade-room-top', `${Math.max(0, 92 - tradeRoomLayout.cameras.embankment.top * scale)}px`);
    root.style.setProperty('--trade-screen-unit', `${1 / scale}px`);
    // Drive's desktop controls need more height than the physical console pane.
    const playerHeight = root.querySelector('.trade-video-wrap').clientHeight;
    root.style.setProperty('--trade-player-scale', String(Math.min(1, playerHeight / 360)));
  }

  function chooseRecording(id) {
    const next = tradeRecordings.find(item => item.id === id);
    if (!next || next === recording) return;
    recording = next;
    player.setSource(recording.id, `${recording.title}: запись работы алгоритма обнаружения объектов`, recording.poster);
    root.querySelector('[data-trade-title]').textContent = recording.title;
    root.querySelector('[data-trade-camera-id]').textContent = recording.number;
    root.querySelector('[data-trade-light]').textContent = recording.light;
    root.querySelector('[data-trade-observation]').innerHTML = renderObservation(recording);
    root.querySelector('[data-trade-moments]').innerHTML = renderMoments(recording);
    root.querySelectorAll('[data-trade-record]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tradeRecord === recording.id)));
    root.querySelector('[data-trade-playback]').textContent = 'Выберите ключевой кадр';
    root.querySelector('[data-trade-time]').textContent = `Длительность ${clock(recording.duration)}`;
    status.textContent = `Выбрана запись: ${recording.title}. ${recording.object}.`;
  }

  function chooseMoment(index) {
    const moment = recording.moments[index];
    if (!moment) return;
    root.querySelectorAll('[data-trade-moment]').forEach(button => {
      if (Number(button.dataset.tradeMoment) === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    const image = root.querySelector('.trade-detail img');
    image.src = moment.image;
    image.style.objectFit = 'contain';
    image.alt = `${recording.title}, ключевой кадр ${clock(moment.time)} с рамкой детекции`;
    root.querySelector('.trade-detail figcaption').textContent = `Ключевой кадр ${clock(moment.time)}`;
    root.querySelector(`[data-trade-preview="${recording.id}"]`).src = moment.image;
    root.querySelector('[data-trade-playback]').textContent = `Кадр ${clock(moment.time)}`;
    status.textContent = `${recording.title}, ключевой кадр ${index + 1}, ${clock(moment.time)}.`;
  }

  root.addEventListener('click', event => {
    const picker = event.target.closest('[data-trade-record]');
    if (picker) chooseRecording(picker.dataset.tradeRecord);
    const moment = event.target.closest('[data-trade-moment]');
    if (moment) chooseMoment(Number(moment.dataset.tradeMoment));
  });
  const layoutObserver = new ResizeObserver(fitRoom);
  layoutObserver.observe(root);
  layoutObserver.observe(root.querySelector('.trade-video-wrap'));
  fitRoom();
}
